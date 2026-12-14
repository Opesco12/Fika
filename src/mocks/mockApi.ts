import { convertMoney, type CurrencyCode } from '@/lib/money';
import type { ActivityFilter, CreateTransferInput, FikaApi, NewRecipient, Recipient, Transfer, Wallet } from '@/lib/api';
import { demoRates, demoRecipients, demoTransfers, demoWallets } from './fixtures/demo';
import { readDbValue, writeDbValue } from './db';
import { consumeScenario, getMockScenarios } from './scenarios';
import { waitForMockLatency } from './latency';
import { advanceTransferStatus } from './statusEngine';
import { createEmailOtpService, createOtpService } from './otp';

const keys = { wallets: 'wallets', rates: 'rates', recipients: 'recipients', transfers: 'transfers', idempotency: 'idempotency' } as const;

const ensureSeeded = <T>(key: string, fixtures: T): T => {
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

const getRates = (from: CurrencyCode) => ensureSeeded(keys.rates, demoRates).filter((rate) => rate.fromCurrency === from);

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
    return ensureSeeded<Wallet[]>(keys.wallets, demoWallets);
  },
  getRates: async (from) => {
    await prepareRequest();
    return getRates(from);
  },
  createQuote: async ({ send, toCurrency }) => {
    await prepareRequest();
    const rate = getRates(send.currency).find((item) => item.toCurrency === toCurrency);
    if (!rate) throw new Error(`No rate is available for ${send.currency} to ${toCurrency}.`);
    const rateChanges = getMockScenarios().rateChangesMidQuote;
    const effectiveRate = rateChanges ? `${rate.value}1` : rate.value;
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
    const idempotency = ensureSeeded<Record<string, string>>(keys.idempotency, {});
    const priorId = idempotency[idempotencyKey];
    const transfers = ensureSeeded<Transfer[]>(keys.transfers, demoTransfers);
    if (priorId) {
      const previous = transfers.find((item) => item.id === priorId);
      if (previous) return previous;
    }

    const recipient = ensureSeeded<Recipient[]>(keys.recipients, demoRecipients).find((item) => item.id === recipientId);
    if (!recipient) throw new Error('Choose a saved recipient before sending.');
    if (quote.expiresAt <= Date.now()) throw new Error('This quote has expired.');

    const transfer: Transfer = {
      id: `transfer-${Date.now()}`,
      reference: `FK-${Date.now().toString(36).toUpperCase()}`,
      recipientId,
      recipientName: recipient.name,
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
    writeDbValue(keys.transfers, [transfer, ...transfers]);
    writeDbValue(keys.idempotency, { ...idempotency, [idempotencyKey]: transfer.id });
    return transfer;
  },
  getTransfer: async (id) => {
    await prepareRequest();
    const transfers = ensureSeeded<Transfer[]>(keys.transfers, demoTransfers);
    const existing = transfers.find((item) => item.id === id);
    if (!existing) throw new Error('That transfer could not be found.');
    const updated = advanceTransferStatus(existing, Date.now(), getMockScenarios().payoutFails);
    writeDbValue(keys.transfers, transfers.map((item) => item.id === id ? updated : item));
    return updated;
  },
  listTransfers: async (filter: ActivityFilter) => {
    await prepareRequest();
    const transfers = ensureSeeded<Transfer[]>(keys.transfers, demoTransfers).map((item) => advanceTransferStatus(item, Date.now(), getMockScenarios().payoutFails));
    writeDbValue(keys.transfers, transfers);
    if (filter === 'all') return transfers;
    return transfers.filter((item) => item.activityType === filter);
  },
});

export const mockApi = createMockApi();
