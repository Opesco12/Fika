import {
  createApiError,
  type ActivityFilter,
  type ConversionQuote,
  type CreateTransferInput,
  type FikaApi,
  type MoneyRequest,
  type NewRecipient,
  type Recipient,
  type RecipientCountry,
  type Transfer,
  type Wallet,
} from "@/lib/api";
import {
  conversionAmounts,
  convertAtRate,
  currencies,
  findRate,
  type CurrencyCode,
  type Money,
  type Rate,
} from "@/lib/money";
import { readDbValue, removeDbValue, writeDbValue } from "./db";
import {
  createDemoTransfers,
  demoContacts,
  demoFundingAccount,
  demoRates,
  demoRecipients,
  demoWallets,
  pinnedDemoTransferIds,
} from "./fixtures/demo";
import { waitForMockLatency, waitForMockTimeout } from "./latency";
import { createEmailOtpService, createOtpService } from "./otp";
import { consumeScenario, getMockScenarios } from "./scenarios";
import { advanceTransferStatus } from "./statusEngine";

const keys = {
  wallets: "wallets",
  rates: "rates",
  recipients: "recipients",
  transfers: "transfers",
  idempotency: "idempotency",
  refundedTransfers: "refundedTransfers",
  conversionQuotes: "conversionQuotes",
  moneyRequests: "moneyRequests",
  seedVersion: "seedVersion",
} as const;

/** Bump when fixtures change shape or content so existing installs re-seed the demo data. */
const currentSeedVersion = 3;
let seedVersionChecked = false;

const ensureSeedVersion = (): void => {
  if (seedVersionChecked) return;
  seedVersionChecked = true;
  if (readDbValue<number>(keys.seedVersion) === currentSeedVersion) return;
  Object.values(keys).forEach(removeDbValue);
  writeDbValue(keys.seedVersion, currentSeedVersion);
};

const ensureSeeded = <T>(key: string, fixtures: T): T => {
  ensureSeedVersion();
  const existing = readDbValue<T>(key);
  if (existing) return existing;
  writeDbValue(key, fixtures);
  return fixtures;
};

const prepareRequest = async (): Promise<void> => {
  if (consumeScenario("timeoutNextRequest")) {
    await waitForMockTimeout();
    throw createApiError("TIMEOUT", "The request timed out.");
  }
  await waitForMockLatency();
  if (consumeScenario("failNextRequest"))
    throw new Error("The mock service could not complete the request.");
};

const getAllRates = (): Rate[] => ensureSeeded(keys.rates, demoRates);
const getRates = (from: CurrencyCode) =>
  getAllRates().filter((rate) => rate.fromCurrency === from);
const newAccountWallets: Wallet[] = [
  {
    id: "wallet-ngn",
    currency: "NGN",
    balance: { amountMinor: 0, currency: "NGN" },
  },
];
const isNewAccount = (): boolean => getMockScenarios().newAccount;
/** The new-account scenario is a read-only preview: it never overwrites the persisted demo wallets, recipients or transfers. */
const persist = <T>(
  key: typeof keys.wallets | typeof keys.transfers | typeof keys.recipients,
  value: T,
): void => {
  if (!isNewAccount()) writeDbValue(key, value);
};
let newAccountRecipients: Recipient[] = [];
const getWallets = (): Wallet[] =>
  isNewAccount()
    ? newAccountWallets
    : ensureSeeded<Wallet[]>(keys.wallets, demoWallets);
const getRecipients = (): Recipient[] =>
  isNewAccount()
    ? newAccountRecipients
    : ensureSeeded<Recipient[]>(keys.recipients, demoRecipients);
const getTransfers = (): Transfer[] =>
  isNewAccount()
    ? []
    : ensureSeeded<Transfer[]>(keys.transfers, createDemoTransfers());
const getIdempotency = (): Record<string, string> =>
  ensureSeeded<Record<string, string>>(keys.idempotency, {});
const getRefundedTransfers = (): Record<string, boolean> =>
  ensureSeeded<Record<string, boolean>>(keys.refundedTransfers, {});
const refundTransferOnce = (transfer: Transfer): void => {
  if (transfer.status !== "refunded" || transfer.activityType !== "sent") return;
  const refunded = getRefundedTransfers();
  if (refunded[transfer.id]) return;
  const nextWallets = creditWallet(getWallets(), transfer.total);
  persist(keys.wallets, nextWallets);
  writeDbValue(keys.refundedTransfers, { ...refunded, [transfer.id]: true });
};
const advance = (transfer: Transfer): Transfer => {
  const updated = advanceTransferStatus(
    transfer,
    Date.now(),
    getMockScenarios().payoutFails,
    pinnedDemoTransferIds,
  );
  refundTransferOnce(updated);
  return updated;
};

/** Advances every transfer to its current status (crediting any refund that's due) and persists the result. */
const settleTransfers = (): Transfer[] => {
  const transfers = getTransfers().map(advance);
  persist(keys.transfers, transfers);
  return transfers;
};

let idCounter = 0;
const nextId = (prefix: string): string =>
  `${prefix}-${Date.now()}-${++idCounter}`;

/**
 * Adds a whole-hundredths delta (e.g. +15 = +0.15) to a positive decimal string using BigInt math only.
 * Preserves at least 2 decimal places so quotes never touch floating-point numbers.
 */
const shiftRateDecimal = (value: string, deltaHundredths: number): string => {
  const [whole, fraction = ""] = value.split(".");
  const scale = Math.max(fraction.length, 2);
  const baseScaled = BigInt(`${whole}${fraction.padEnd(scale, "0")}`);
  const shifted =
    baseScaled + BigInt(deltaHundredths) * 10n ** BigInt(scale - 2);
  const digits = shifted.toString().padStart(scale + 1, "0");
  const nextWhole = digits.slice(0, digits.length - scale);
  const nextFraction = digits
    .slice(digits.length - scale)
    .replace(/0+$/, "")
    .padEnd(2, "0");
  return `${nextWhole}.${nextFraction}`;
};

let rateShiftTick = 0;

/**
 * The "rate changes mid-quote" scenario shifts the rate on every quote call (oscillating +0.15 / +0.30).
 * That way a quote taken after toggling the scenario differs from the base rate (135.42 → 135.57),
 * and consecutive quotes taken while the toggle stays on still differ from each other (135.57 → 135.72).
 */
const applyRateScenario = (rate: Rate): Rate => {
  if (
    !getMockScenarios().rateChangesMidQuote ||
    rate.fromCurrency === rate.toCurrency
  )
    return rate;
  rateShiftTick += 1;
  const deltaHundredths = rateShiftTick % 2 === 1 ? 15 : 30;
  return { ...rate, value: shiftRateDecimal(rate.value, deltaHundredths) };
};

const countryDialCodes: Record<RecipientCountry, string> = {
  GH: "233",
  KE: "254",
  ZA: "27",
};

const directoryNames: Record<RecipientCountry, readonly string[]> = {
  GH: [
    "Akosua Boateng",
    "Kofi Asante",
    "Yaa Mensah",
    "Kojo Appiah",
    "Abena Osei",
  ],
  KE: [
    "Amina Hassan",
    "Kamau Njoroge",
    "Zuri Ochieng",
    "Njeri Mwangi",
    "Baraka Mutua",
  ],
  ZA: [
    "Naledi Dlamini",
    "Sipho Mthembu",
    "Zanele Khumalo",
    "Lethabo Molefe",
    "Bongani Sithole",
  ],
};

/** Reduces an account or phone number to its local digits for resilient demo lookup. */
const normalizeAccountDigits = (
  country: RecipientCountry,
  raw: string,
): string => {
  let digits = raw.replace(/\D/g, "");
  const dial = countryDialCodes[country];
  if (digits.startsWith(dial)) digits = digits.slice(dial.length);
  if (digits.startsWith("0")) digits = digits.slice(1);
  return digits;
};

const pickDirectoryName = (
  country: RecipientCountry,
  digits: string,
): string => {
  const pool = directoryNames[country];
  let hash = 0;
  for (let i = 0; i < digits.length; i += 1) {
    hash = (hash * 31 + digits.charCodeAt(i)) % pool.length;
  }
  return pool[hash];
};

const quoteLifetimeMs = 30000;
const conversionPrefix = "conversion:";
const newReference = (): string =>
  `FK-${Date.now().toString(36).toUpperCase()}`;

const creditWallet = (wallets: Wallet[], money: Money): Wallet[] => {
  const existing = wallets.find((wallet) => wallet.currency === money.currency);
  if (!existing) {
    const created: Wallet = {
      id: `wallet-${money.currency.toLowerCase()}`,
      currency: money.currency,
      balance: money,
    };
    return [...wallets, created];
  }
  return wallets.map((wallet) =>
    wallet.id === existing.id
      ? {
          ...wallet,
          balance: {
            ...wallet.balance,
            amountMinor: wallet.balance.amountMinor + money.amountMinor,
          },
        }
      : wallet,
  );
};

const debitWallet = (wallets: Wallet[], money: Money): Wallet[] => {
  const existing = wallets.find((wallet) => wallet.currency === money.currency);
  const walletName = currencies[money.currency].walletName;
  if (!existing || existing.balance.amountMinor < money.amountMinor)
    throw createApiError(
      "INSUFFICIENT_BALANCE",
      `There isn’t enough money in your ${walletName}.`,
    );
  return wallets.map((wallet) =>
    wallet.id === existing.id
      ? {
          ...wallet,
          balance: {
            ...wallet.balance,
            amountMinor: wallet.balance.amountMinor - money.amountMinor,
          },
        }
      : wallet,
  );
};

const createOtpApi = (): Pick<
  FikaApi,
  | "startEmailVerification"
  | "verifyEmailOtp"
  | "resendEmailOtp"
  | "startPhoneVerification"
  | "verifyPhoneOtp"
  | "resendPhoneOtp"
> => {
  const emailOtp = createEmailOtpService();
  const phoneOtp = createOtpService();
  return {
    startEmailVerification: async ({ email }) => {
      await prepareRequest();
      return emailOtp.start(email);
    },
    verifyEmailOtp: async (code) => {
      await prepareRequest();
      emailOtp.verify(code);
    },
    resendEmailOtp: async () => {
      await prepareRequest();
      return emailOtp.resend();
    },
    startPhoneVerification: async ({ country, phone }) => {
      await prepareRequest();
      return phoneOtp.startSignUp(country, phone);
    },
    verifyPhoneOtp: async (code) => {
      await prepareRequest();
      return phoneOtp.verifyOtp(code);
    },
    resendPhoneOtp: async () => {
      await prepareRequest();
      return phoneOtp.resendOtp();
    },
  };
};

export const createMockApi = (): FikaApi => ({
  ...createOtpApi(),
  getWallets: async () => {
    await prepareRequest();
    // Settle transfer statuses first so a refund that's due is already in the balance, as on a real backend.
    settleTransfers();
    return getWallets();
  },
  getRates: async (from) => {
    await prepareRequest();
    return getRates(from);
  },
  createQuote: async ({ amount, fromCurrency, toCurrency }) => {
    await prepareRequest();
    if (amount.amountMinor <= 0) throw new Error("Enter an amount to send.");
    if (amount.currency !== fromCurrency && amount.currency !== toCurrency) {
      throw new Error(`Enter the amount in ${fromCurrency} or ${toCurrency}.`);
    }

    const baseRate: Rate | null =
      fromCurrency === toCurrency
        ? { fromCurrency, toCurrency, value: "1.00" }
        : findRate(getAllRates(), fromCurrency, toCurrency);
    if (!baseRate)
      throw new Error(
        `No rate is available for ${fromCurrency} to ${toCurrency}.`,
      );

    const exchangeRate = applyRateScenario(baseRate);
    const { from: send, to: receive } =
      fromCurrency === toCurrency
        ? { from: amount, to: amount }
        : conversionAmounts(amount, fromCurrency, toCurrency, exchangeRate);

    const feeAmount = fromCurrency === "NGN" ? 150000 : 0;
    const fee: Money = { amountMinor: feeAmount, currency: fromCurrency };
    return {
      id: nextId("quote"),
      send,
      fee,
      total: {
        amountMinor: send.amountMinor + fee.amountMinor,
        currency: fromCurrency,
      },
      receive,
      rate: exchangeRate.value,
      exchangeRate,
      expiresAt: Date.now() + quoteLifetimeMs,
    };
  },
  getRecipients: async () => {
    await prepareRequest();
    return getRecipients();
  },
  lookupAccount: async ({ country, accountNumber }) => {
    await prepareRequest();
    if (getMockScenarios().accountLookupFails) return null;
    const digits = normalizeAccountDigits(country, accountNumber);
    if (digits.length < 7 || digits.endsWith("0000")) return null;

    const existing = getRecipients().find(
      (item) =>
        item.country === country &&
        normalizeAccountDigits(item.country, item.accountNumber) === digits,
    );
    if (existing) return { name: existing.name };
    return { name: pickDirectoryName(country, digits) };
  },
  createRecipient: async (input: NewRecipient) => {
    await prepareRequest();
    const name = input.name.trim();
    const accountNumber = input.accountNumber.trim();
    const city = input.city?.trim();
    if (!name) throw new Error("Confirm the recipient name before saving.");
    if (!accountNumber)
      throw new Error("Enter an account or mobile money number.");

    // Saving a number that's already saved returns that recipient instead of listing it twice.
    const digits = normalizeAccountDigits(input.country, accountNumber);
    const existing = getRecipients().find(
      (item) =>
        item.country === input.country &&
        item.payoutMethod === input.payoutMethod &&
        normalizeAccountDigits(item.country, item.accountNumber) === digits,
    );
    if (existing) return existing;

    const recipient: Recipient = {
      ...input,
      id: nextId("recipient"),
      name,
      accountNumber,
      ...(city ? { city } : {}),
    };
    const nextRecipients = [recipient, ...getRecipients()];
    if (isNewAccount()) {
      newAccountRecipients = nextRecipients;
    } else {
      persist(keys.recipients, nextRecipients);
    }
    return recipient;
  },
  createTransfer: async ({
    recipientId,
    quote,
    idempotencyKey,
    reason,
  }: CreateTransferInput) => {
    const shouldTimeout = consumeScenario("timeoutNextRequest");
    if (shouldTimeout) {
      await waitForMockLatency();
    } else {
      await prepareRequest();
    }

    const idempotency = getIdempotency();
    const priorId = idempotency[idempotencyKey];
    const transfers = getTransfers();
    if (priorId) {
      const previous = transfers.find((item) => item.id === priorId);
      if (previous) {
        const updated = advance(previous);
        persist(
          keys.transfers,
          transfers.map((item) => (item.id === previous.id ? updated : item)),
        );
        if (shouldTimeout) {
          await waitForMockTimeout();
          throw createApiError("TIMEOUT", "The request timed out.");
        }
        return updated;
      }
    }

    const recipient = getRecipients().find((item) => item.id === recipientId);
    if (!recipient) throw new Error("Choose a saved recipient before sending.");
    if (quote.expiresAt <= Date.now()) {
      throw createApiError("QUOTE_EXPIRED", "This quote has expired.");
    }

    const nextWallets = debitWallet(getWallets(), quote.total);
    const createdAt = Date.now();
    const trimmedReason = reason?.trim();
    const transfer: Transfer = {
      id: nextId("transfer"),
      reference: newReference(),
      recipientId,
      recipientName: recipient.name,
      recipientCity: recipient.city,
      recipientCountry: recipient.country,
      recipientPayoutMethod: recipient.payoutMethod,
      recipientAccountNumber: recipient.accountNumber,
      ...(trimmedReason ? { reason: trimmedReason } : {}),
      send: quote.send,
      fee: quote.fee,
      total: quote.total,
      receive: quote.receive,
      rate: quote.exchangeRate,
      status: "created",
      statusTimestamps: { created: createdAt },
      activityType: "sent",
      createdAt,
      idempotencyKey,
    };
    persist(keys.wallets, nextWallets);
    persist(keys.transfers, [transfer, ...transfers]);
    writeDbValue(keys.idempotency, {
      ...idempotency,
      [idempotencyKey]: transfer.id,
    });

    if (shouldTimeout) {
      await waitForMockTimeout();
      throw createApiError("TIMEOUT", "The request timed out.");
    }
    return transfer;
  },
  getTransfer: async (id) => {
    await prepareRequest();
    const transfers = getTransfers();
    const existing = transfers.find((item) => item.id === id);
    if (!existing)
      throw createApiError("NOT_FOUND", "That transfer could not be found.");
    const updated = advance(existing);
    persist(
      keys.transfers,
      transfers.map((item) => (item.id === id ? updated : item)),
    );
    return updated;
  },
  getTransferByIdempotencyKey: async (idempotencyKey) => {
    await prepareRequest();
    const idempotency = getIdempotency();
    const priorId = idempotency[idempotencyKey];
    if (!priorId) return null;
    const transfers = getTransfers();
    const existing = transfers.find((item) => item.id === priorId);
    if (!existing) return null;
    const updated = advance(existing);
    persist(
      keys.transfers,
      transfers.map((item) => (item.id === existing.id ? updated : item)),
    );
    return updated;
  },
  listTransfers: async (filter: ActivityFilter) => {
    await prepareRequest();
    const transfers = settleTransfers();
    const sorted = [...transfers].sort((a, b) => b.createdAt - a.createdAt);
    if (filter === "all") return sorted;
    return sorted.filter((item) => item.activityType === filter);
  },
  createConversionQuote: async ({ from, to }) => {
    await prepareRequest();
    if (from === to) throw new Error("Choose two different wallets.");
    const rate = findRate(getAllRates(), from, to);
    if (!rate) throw new Error(`No rate is available for ${from} to ${to}.`);
    const quote: ConversionQuote = {
      id: `conversion-quote-${Date.now()}`,
      from,
      to,
      rate: applyRateScenario(rate),
      fee: { amountMinor: 0, currency: from },
      expiresAt: Date.now() + quoteLifetimeMs,
    };
    const stored = readDbValue<ConversionQuote[]>(keys.conversionQuotes) ?? [];
    const live = stored.filter((item) => item.expiresAt > Date.now());
    writeDbValue(keys.conversionQuotes, [...live, quote]);
    return quote;
  },
  convertWallet: async ({ quoteId, amount, idempotencyKey }) => {
    await prepareRequest();
    const idempotency = getIdempotency();
    const transfers = getTransfers();
    const priorId = idempotency[`${conversionPrefix}${idempotencyKey}`];
    const previous = priorId
      ? transfers.find((item) => item.id === priorId)
      : undefined;
    if (previous) return { wallets: getWallets(), activity: previous };

    const quote = (
      readDbValue<ConversionQuote[]>(keys.conversionQuotes) ?? []
    ).find((item) => item.id === quoteId);
    if (!quote)
      throw new Error(
        "That rate is no longer available. Get a new rate and try again.",
      );
    if (quote.expiresAt <= Date.now())
      throw new Error("This rate has expired. Get a new rate and try again.");

    const { from, to } = conversionAmounts(
      amount,
      quote.from,
      quote.to,
      quote.rate,
    );
    if (from.amountMinor <= 0 || to.amountMinor <= 0)
      throw new Error("Enter an amount to convert.");
    const wallets = creditWallet(debitWallet(getWallets(), from), to);

    const activity: Transfer = {
      id: `conversion-${Date.now()}`,
      reference: newReference(),
      recipientId: `wallet-${to.currency.toLowerCase()}`,
      recipientName: currencies[to.currency].walletName,
      send: from,
      fee: quote.fee,
      total: from,
      receive: to,
      rate: quote.rate,
      status: "delivered",
      activityType: "converted",
      createdAt: Date.now(),
      idempotencyKey,
    };
    persist(keys.wallets, wallets);
    persist(keys.transfers, [activity, ...transfers]);
    writeDbValue(keys.idempotency, {
      ...idempotency,
      [`${conversionPrefix}${idempotencyKey}`]: activity.id,
    });
    return { wallets, activity };
  },
  getContacts: async () => {
    await prepareRequest();
    return demoContacts;
  },
  getFundingAccount: async () => {
    await prepareRequest();
    return demoFundingAccount;
  },
  createMoneyRequest: async ({ contactId, amount, note }) => {
    await prepareRequest();
    const contact = demoContacts.find((item) => item.id === contactId);
    if (!contact) throw new Error("Choose who to request money from.");
    if (amount.currency !== "NGN")
      throw new Error("Requests are made in naira.");
    if (amount.amountMinor <= 0) throw new Error("Enter an amount to request.");
    const rate = findRate(getAllRates(), amount.currency, contact.currency);
    if (!rate) throw new Error(`No rate is available for ${contact.currency}.`);

    const trimmedNote = note?.trim();
    const request: MoneyRequest = {
      id: `request-${Date.now()}`,
      contactId: contact.id,
      contactName: contact.name,
      amount,
      payerEstimate: convertAtRate(amount, rate),
      note: trimmedNote ? trimmedNote : null,
      channel: contact.onFika ? "in_app" : "payment_link",
      status: "pending",
      createdAt: Date.now(),
    };
    const requests = readDbValue<MoneyRequest[]>(keys.moneyRequests) ?? [];
    writeDbValue(keys.moneyRequests, [request, ...requests]);
    return request;
  },
});

export const mockApi = createMockApi();
