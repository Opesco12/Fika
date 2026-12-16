import type { Quote, QuoteInput, Wallet } from '@/lib/api';
import { formatMoney, type CurrencyCode, type Money } from '@/lib/money';
import type { SendAmountSide, SendDraft } from './types';

/** Builds the live QuoteInput from the current draft, or null until a recipient and positive amount exist. */
export const buildQuoteInput = (draft: Pick<SendDraft, 'recipient' | 'fromCurrency' | 'amountMinor' | 'side'>): QuoteInput | null => {
  if (!draft.recipient || !draft.amountMinor || draft.amountMinor <= 0) return null;
  const activeCurrency: CurrencyCode = draft.side === 'send' ? draft.fromCurrency : draft.recipient.currency;
  return {
    amount: { amountMinor: draft.amountMinor, currency: activeCurrency },
    fromCurrency: draft.fromCurrency,
    toCurrency: draft.recipient.currency,
  };
};

/** Checks whether a quote matches the current draft's currencies, side, and typed minor-unit amount. */
export const quoteMatchesDraft = (
  quote: Quote | null | undefined,
  draft: Pick<SendDraft, 'recipient' | 'fromCurrency' | 'amountMinor' | 'side'>,
): boolean => {
  if (!quote || !draft.recipient || !draft.amountMinor || draft.amountMinor <= 0) return false;
  if (quote.send.currency !== draft.fromCurrency || quote.receive.currency !== draft.recipient.currency) return false;
  const expected = draft.side === 'send' ? quote.send.amountMinor : quote.receive.amountMinor;
  return expected === draft.amountMinor;
};

/** Returns the display string for either side of the two-way amount form, using minor units only. */
export const getDisplayAmount = (
  side: SendAmountSide,
  draft: Pick<SendDraft, 'side' | 'amountInput'>,
  activeQuote: Quote | null,
): string => {
  if (draft.side === side) return draft.amountInput;
  if (!activeQuote) return '';
  const money = side === 'send' ? activeQuote.send : activeQuote.receive;
  return formatMoney(money, { symbol: false });
};

/** Returns a wallet's balance in minor units, or zero when the user doesn't hold that currency yet. */
export const walletBalanceFor = (wallets: readonly Wallet[], currency: CurrencyCode): Money =>
  wallets.find((wallet) => wallet.currency === currency)?.balance ?? { amountMinor: 0, currency };
