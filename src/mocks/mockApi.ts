import { conversionAmounts, convertAtRate, convertMoney, currencies, findRate, type CurrencyCode, type Money, type Rate } from '@/lib/money';
import type {
  ActivityFilter,
  ConversionQuote,
  CreateTransferInput,
  FikaApi,
  MoneyRequest,
  NewRecipient,
  Recipient,
  Transfer,
  Wallet,
} from '@/lib/api';
import { createDemoTransfers, demoContacts, demoFundingAccount, demoRates, demoRecipients, demoWallets, pinnedDemoTransferIds } from './fixtures/demo';
import { readDbValue, removeDbValue, writeDbValue } from './db';
import { consumeScenario, getMockScenarios } from './scenarios';
import { waitForMockLatency } from './latency';
import { advanceTransferStatus } from './statusEngine';
import { createEmailOtpService, createOtpService } from './otp';

const keys = {
  wallets: 'wallets',
  rates: 'rates',
  recipients: 'recipients',
  transfers: 'transfers',
  idempotency: 'idempotency',
  conversionQuotes: 'conversionQuotes',
  moneyRequests: 'moneyRequests',
  seedVersion: 'seedVersion',
} as const;

/** Bump when fixtures change shape or content so existing installs re-seed the demo data. */
const currentSeedVersion = 2;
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
  if (consumeScenario('timeoutNextRequest')) {
    await new Promise<void>((resolve) => setTimeout(resolve, 5000));
    throw new Error('The request timed out.');
  }
  await waitForMockLatency();
  if (consumeScenario('failNextRequest')) throw new Error('The mock service could not complete the request.');
};

const getAllRates = (): Rate[] => ensureSeeded(keys.rates, demoRates);
const getRates = (from: CurrencyCode) => getAllRates().filter((rate) => rate.fromCurrency === from);
const newAccountWallets: Wallet[] = [{ id: 'wallet-ngn', currency: 'NGN', balance: { amountMinor: 0, currency: 'NGN' } }];
const isNewAccount = (): boolean => getMockScenarios().newAccount;
/** The new-account scenario is a read-only preview: it never overwrites the persisted demo wallets or transfers. */
const persist = <T>(key: typeof keys.wallets | typeof keys.transfers, value: T): void => {
  if (!isNewAccount()) writeDbValue(key, value);
};
const getWallets = (): Wallet[] => (isNewAccount() ? newAccountWallets : ensureSeeded<Wallet[]>(keys.wallets, demoWallets));
const getTransfers = (): Transfer[] => (isNewAccount() ? [] : ensureSeeded<Transfer[]>(keys.transfers, createDemoTransfers()));
const getIdempotency = (): Record<string, string> => ensureSeeded<Record<string, string>>(keys.idempotency, {});
const advance = (transfer: Transfer): Transfer => advanceTransferStatus(transfer, Date.now(), getMockScenarios().payoutFails, pinnedDemoTransferIds);

/** The "rate changes mid-quote" scenario nudges the last digit so the UI has to re-confirm. */
const applyRateScenario = (rate: Rate): Rate => (getMockScenarios().rateChangesMidQuote ? { ...rate, value: `${rate.value}1` } : rate);

const quoteLifetimeMs = 30000;
const conversionPrefix = 'conversion:';
const newReference = (): string => `FK-${Date.now().toString(36).toUpperCase()}`;

const creditWallet = (wallets: Wallet[], money: Money): Wallet[] => {
  const existing = wallets.find((wallet) => wallet.currency === money.currency);
  if (!existing) {
    const created: Wallet = { id: `wallet-${money.currency.toLowerCase()}`, currency: money.currency, balance: money };
    return [...wallets, created];
  }
  return wallets.map((wallet) =>
    wallet.id === existing.id ? { ...wallet, balance: { ...wallet.balance, amountMinor: wallet.balance.amountMinor + money.amountMinor } } : wallet,
  );
};

const debitWallet = (wallets: Wallet[], money: Money): Wallet[] => {
  const existing = wallets.find((wallet) => wallet.currency === money.currency);
  const walletName = currencies[money.currency].walletName;
  if (!existing || existing.balance.amountMinor < money.amountMinor) throw new Error(`There isn’t enough money in your ${walletName}.`);
  return wallets.map((wallet) =>
    wallet.id === existing.id ? { ...wallet, balance: { ...wallet.balance, amountMinor: wallet.balance.amountMinor - money.amountMinor } } : wallet,
  );
};

const createOtpApi = (): Pick<FikaApi, 'startEmailVerification' | 'verifyEmailOtp' | 'resendEmailOtp' | 'startPhoneVerification' | 'verifyPhoneOtp' | 'resendPhoneOtp'> => {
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
    return getWallets();
  },
  getRates: async (from) => {
    await prepareRequest();
    return getRates(from);
  },
  createQuote: async ({ send, toCurrency }) => {
    await prepareRequest();
    const rate = getRates(send.currency).find((item) => item.toCurrency === toCurrency);
    if (!rate) throw new Error(`No rate is available for ${send.currency} to ${toCurrency}.`);
    const effectiveRate = applyRateScenario(rate).value;
    const receive = convertMoney(send, toCurrency, effectiveRate);
    const feeAmount = send.currency === 'NGN' ? 150000 : 0;
    const fee = { amountMinor: feeAmount, currency: send.currency };
    return {
      id: `quote-${Date.now()}`,
      send,
      fee,
      total: { amountMinor: send.amountMinor + fee.amountMinor, currency: send.currency },
      receive,
      rate: effectiveRate,
      expiresAt: Date.now() + 30000,
    };
  },
  getRecipients: async () => {
    await prepareRequest();
    return ensureSeeded<Recipient[]>(keys.recipients, demoRecipients);
  },
  lookupAccount: async ({ country, accountNumber }) => {
    await prepareRequest();
    if (getMockScenarios().accountLookupFails) throw new Error('We could not verify that account.');
    const recipient = ensureSeeded<Recipient[]>(keys.recipients, demoRecipients).find((item) => item.country === country && item.accountNumber === accountNumber);
    return recipient ? { name: recipient.name } : null;
  },
  createRecipient: async (input: NewRecipient) => {
    await prepareRequest();
    const recipients = ensureSeeded<Recipient[]>(keys.recipients, demoRecipients);
    const recipient = { ...input, id: `recipient-${Date.now()}` };
    writeDbValue(keys.recipients, [...recipients, recipient]);
    return recipient;
  },
  createTransfer: async ({ recipientId, quote, idempotencyKey }: CreateTransferInput) => {
    await prepareRequest();
    const idempotency = getIdempotency();
    const priorId = idempotency[idempotencyKey];
    const transfers = getTransfers();
    if (priorId) {
      const previous = transfers.find((item) => item.id === priorId);
      if (previous) return previous;
    }

    const recipient = ensureSeeded<Recipient[]>(keys.recipients, demoRecipients).find((item) => item.id === recipientId);
    if (!recipient) throw new Error('Choose a saved recipient before sending.');
    if (quote.expiresAt <= Date.now()) throw new Error('This quote has expired.');

    const transfer: Transfer = {
      id: `transfer-${Date.now()}`,
      reference: newReference(),
      recipientId,
      recipientName: recipient.name,
      recipientCity: recipient.city,
      recipientCountry: recipient.country,
      send: quote.send,
      fee: quote.fee,
      total: quote.total,
      receive: quote.receive,
      rate: { fromCurrency: quote.send.currency, toCurrency: quote.receive.currency, value: quote.rate },
      status: 'created',
      activityType: 'sent',
      createdAt: Date.now(),
      idempotencyKey,
    };
    persist(keys.transfers, [transfer, ...transfers]);
    writeDbValue(keys.idempotency, { ...idempotency, [idempotencyKey]: transfer.id });
    return transfer;
  },
  getTransfer: async (id) => {
    await prepareRequest();
    const transfers = getTransfers();
    const existing = transfers.find((item) => item.id === id);
    if (!existing) throw new Error('That transfer could not be found.');
    const updated = advance(existing);
    persist(keys.transfers, transfers.map((item) => item.id === id ? updated : item));
    return updated;
  },
  listTransfers: async (filter: ActivityFilter) => {
    await prepareRequest();
    const transfers = getTransfers().map(advance);
    persist(keys.transfers, transfers);
    const sorted = [...transfers].sort((a, b) => b.createdAt - a.createdAt);
    if (filter === 'all') return sorted;
    return sorted.filter((item) => item.activityType === filter);
  },
  createConversionQuote: async ({ from, to }) => {
    await prepareRequest();
    if (from === to) throw new Error('Choose two different wallets.');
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
    const previous = priorId ? transfers.find((item) => item.id === priorId) : undefined;
    if (previous) return { wallets: getWallets(), activity: previous };

    const quote = (readDbValue<ConversionQuote[]>(keys.conversionQuotes) ?? []).find((item) => item.id === quoteId);
    if (!quote) throw new Error('That rate is no longer available. Get a new rate and try again.');
    if (quote.expiresAt <= Date.now()) throw new Error('This rate has expired. Get a new rate and try again.');

    const { from, to } = conversionAmounts(amount, quote.from, quote.to, quote.rate);
    if (from.amountMinor <= 0 || to.amountMinor <= 0) throw new Error('Enter an amount to convert.');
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
      status: 'delivered',
      activityType: 'converted',
      createdAt: Date.now(),
      idempotencyKey,
    };
    persist(keys.wallets, wallets);
    persist(keys.transfers, [activity, ...transfers]);
    writeDbValue(keys.idempotency, { ...idempotency, [`${conversionPrefix}${idempotencyKey}`]: activity.id });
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
    if (!contact) throw new Error('Choose who to request money from.');
    if (amount.currency !== 'NGN') throw new Error('Requests are made in naira.');
    if (amount.amountMinor <= 0) throw new Error('Enter an amount to request.');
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
      channel: contact.onFika ? 'in_app' : 'payment_link',
      status: 'pending',
      createdAt: Date.now(),
    };
    const requests = readDbValue<MoneyRequest[]>(keys.moneyRequests) ?? [];
    writeDbValue(keys.moneyRequests, [request, ...requests]);
    return request;
  },
});

export const mockApi = createMockApi();
