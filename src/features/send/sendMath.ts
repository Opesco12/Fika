import type { Quote, QuoteInput, Transfer, Wallet } from "@/lib/api";
import {
  convertAtRate,
  currencies,
  findRate,
  formatMoney,
  type CurrencyCode,
  type Money,
  type Rate,
} from "@/lib/money";
import type { SendAmountSide, SendDraft } from "./types";

/** Tier 1 daily send limit in NGN minor units: ₦2,000,000.00 (MONEY.md §8). */
export const dailySendLimitNgnMinor = 200_000_000;

/** Builds the live QuoteInput from the current draft, or null until a recipient and positive amount exist. */
export const buildQuoteInput = (
  draft: Pick<SendDraft, "recipient" | "fromCurrency" | "amountMinor" | "side">,
): QuoteInput | null => {
  if (!draft.recipient || !draft.amountMinor || draft.amountMinor <= 0)
    return null;
  const activeCurrency: CurrencyCode =
    draft.side === "send" ? draft.fromCurrency : draft.recipient.currency;
  return {
    amount: { amountMinor: draft.amountMinor, currency: activeCurrency },
    fromCurrency: draft.fromCurrency,
    toCurrency: draft.recipient.currency,
  };
};

/** Checks whether a quote matches the current draft's currencies, side, and typed minor-unit amount. */
export const quoteMatchesDraft = (
  quote: Quote | null | undefined,
  draft: Pick<SendDraft, "recipient" | "fromCurrency" | "amountMinor" | "side">,
): boolean => {
  if (
    !quote ||
    !draft.recipient ||
    !draft.amountMinor ||
    draft.amountMinor <= 0
  )
    return false;
  if (
    quote.send.currency !== draft.fromCurrency ||
    quote.receive.currency !== draft.recipient.currency
  )
    return false;
  const expected =
    draft.side === "send" ? quote.send.amountMinor : quote.receive.amountMinor;
  return expected === draft.amountMinor;
};

/** Returns the display string for either side of the two-way amount form, using minor units only. */
export const getDisplayAmount = (
  side: SendAmountSide,
  draft: Pick<SendDraft, "side" | "amountInput">,
  activeQuote: Quote | null,
): string => {
  if (draft.side === side) return draft.amountInput;
  if (!activeQuote) return "";
  const money = side === "send" ? activeQuote.send : activeQuote.receive;
  return formatMoney(money, { symbol: false });
};

/** Returns a wallet's balance in minor units, or zero when the user doesn't hold that currency yet. */
export const walletBalanceFor = (
  wallets: readonly Wallet[],
  currency: CurrencyCode,
): Money =>
  wallets.find((wallet) => wallet.currency === currency)?.balance ?? {
    amountMinor: 0,
    currency,
  };

const isSameLocalDay = (a: Date, b: Date): boolean =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

/** Total NGN minor units sent today across active or delivered transfers. */
export const sentTodayNgnMinor = (
  transfers: readonly Transfer[],
  now: number = Date.now(),
): number => {
  const today = new Date(now);
  return transfers.reduce((sum, transfer) => {
    if (transfer.activityType !== "sent") return sum;
    if (transfer.status === "failed" || transfer.status === "refunded")
      return sum;
    if (transfer.total.currency !== "NGN") return sum;
    if (!isSameLocalDay(new Date(transfer.createdAt), today)) return sum;
    return sum + transfer.total.amountMinor;
  }, 0);
};

export type SendAmountIssue =
  | {
      kind: "over_balance";
      message: string;
      actionLabel: "Add money";
      actionRoute: "/wallet/add";
      maxSend: Money | null;
    }
  | {
      kind: "over_daily_limit";
      message: string;
      actionLabel: "Raise your limit";
      actionRoute: "/verify";
      maxSend: Money | null;
    };

export type ValidateSendAmountInput = {
  send: Money;
  fee: Money;
  total: Money;
  balance: Money;
  usedTodayNgnMinor: number;
  rates?: readonly Rate[];
  dailyLimitNgnMinor?: number;
};

const toNgnMinor = (
  money: Money,
  rates: readonly Rate[] | undefined,
): number | null => {
  if (money.currency === "NGN") return money.amountMinor;
  if (!rates || rates.length === 0) return null;
  const rate = findRate(rates, money.currency, "NGN");
  if (!rate) return null;
  return convertAtRate(money, rate).amountMinor;
};

const ngnToCurrencyMinor = (
  ngnMinor: number,
  currency: CurrencyCode,
  rates: readonly Rate[] | undefined,
): number | null => {
  if (currency === "NGN") return ngnMinor;
  if (!rates || rates.length === 0) return null;
  const rate = findRate(rates, "NGN", currency);
  if (!rate) return null;
  return convertAtRate({ amountMinor: ngnMinor, currency: "NGN" }, rate)
    .amountMinor;
};

/** Validates a send quote against the chosen wallet balance and the user's daily send limit. */
export const validateSendAmount = ({
  send,
  fee,
  total,
  balance,
  usedTodayNgnMinor,
  rates,
  dailyLimitNgnMinor = dailySendLimitNgnMinor,
}: ValidateSendAmountInput): SendAmountIssue | null => {
  const currency = send.currency;
  const { walletName } = currencies[currency];
  const remainingNgnMinor = Math.max(0, dailyLimitNgnMinor - usedTodayNgnMinor);
  const remainingInCurrency = ngnToCurrencyMinor(
    remainingNgnMinor,
    currency,
    rates,
  );

  if (total.amountMinor > balance.amountMinor) {
    const maxByBalance = Math.max(0, balance.amountMinor - fee.amountMinor);
    const maxByLimit =
      remainingInCurrency !== null
        ? Math.max(0, remainingInCurrency - fee.amountMinor)
        : maxByBalance;
    const maxMinor = Math.min(maxByBalance, maxByLimit);
    const maxSend: Money | null =
      maxMinor > 0 ? { amountMinor: maxMinor, currency } : null;

    if (send.amountMinor > balance.amountMinor) {
      const shortfall = formatMoney({
        amountMinor: send.amountMinor - balance.amountMinor,
        currency,
      });
      return {
        kind: "over_balance",
        message: `That’s ${shortfall} more than your ${walletName} holds.`,
        actionLabel: "Add money",
        actionRoute: "/wallet/add",
        maxSend,
      };
    }

    const shortfall = formatMoney({
      amountMinor: total.amountMinor - balance.amountMinor,
      currency,
    });
    return {
      kind: "over_balance",
      message: `Including the ${formatMoney(fee)} fee, that’s ${shortfall} more than your ${walletName} holds.`,
      actionLabel: "Add money",
      actionRoute: "/wallet/add",
      maxSend,
    };
  }

  const totalNgn = toNgnMinor(total, rates);
  if (totalNgn !== null && totalNgn > remainingNgnMinor) {
    const limitLabel = formatMoney({
      amountMinor: dailyLimitNgnMinor,
      currency: "NGN",
    });
    const leftLabel = formatMoney({
      amountMinor: remainingNgnMinor,
      currency: "NGN",
    });
    const maxMinor =
      remainingInCurrency !== null
        ? Math.min(
            Math.max(0, balance.amountMinor - fee.amountMinor),
            Math.max(0, remainingInCurrency - fee.amountMinor),
          )
        : 0;

    return {
      kind: "over_daily_limit",
      message:
        remainingNgnMinor === 0
          ? `You’ve reached your ${limitLabel} daily send limit.`
          : `That’s over your ${limitLabel} daily limit (${leftLabel} left today).`,
      actionLabel: "Raise your limit",
      actionRoute: "/verify",
      maxSend: maxMinor > 0 ? { amountMinor: maxMinor, currency } : null,
    };
  }

  return null;
};

/** Returns true when a re-quoted transfer has a different rate, receive amount, or total to pay. */
export const hasQuoteChanged = (previous: Quote, next: Quote): boolean =>
  previous.rate !== next.rate ||
  previous.receive.amountMinor !== next.receive.amountMinor ||
  previous.total.amountMinor !== next.total.amountMinor;

/** Describes the receive-amount difference between two quotes, e.g. "₵4.09 less" or "₵2.10 more". */
export const formatReceiveDelta = (
  previous: Quote,
  next: Quote,
): string | null => {
  const diff = next.receive.amountMinor - previous.receive.amountMinor;
  if (diff === 0) return null;
  const amount = formatMoney({
    amountMinor: Math.abs(diff),
    currency: next.receive.currency,
  });
  return diff < 0 ? `${amount} less` : `${amount} more`;
};
