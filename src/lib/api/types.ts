import type { CurrencyCode, Money, Rate } from '@/lib/money';

export type Wallet = {
  id: string;
  currency: CurrencyCode;
  balance: Money;
};

export type RecipientCountry = 'GH' | 'KE' | 'ZA';
export type OnboardingCountry = 'NG' | 'GH' | 'KE' | 'ZA';
export type PayoutMethod = 'mobile_money' | 'bank_account';
export type Recipient = {
  id: string;
  name: string;
  country: RecipientCountry;
  currency: Exclude<CurrencyCode, 'NGN'>;
  payoutMethod: PayoutMethod;
  accountNumber: string;
};

export type Quote = {
  id: string;
  send: Money;
  fee: Money;
  total: Money;
  receive: Money;
  rate: string;
  expiresAt: number;
};

export type TransferStatus = 'created' | 'paid' | 'converted' | 'payout_pending' | 'delivered' | 'failed' | 'refunded';
export type ActivityFilter = 'all' | 'sent' | 'received' | 'converted';
export type Transfer = {
  id: string;
  reference: string;
  recipientId: string;
  recipientName: string;
  send: Money;
  fee: Money;
  total: Money;
  receive: Money;
  rate: Rate;
  status: TransferStatus;
  activityType: Exclude<ActivityFilter, 'all'>;
  createdAt: number;
  idempotencyKey: string;
};

export type NewRecipient = Omit<Recipient, 'id'>;
export type QuoteInput = {
  send: Money;
  toCurrency: Exclude<CurrencyCode, 'NGN'>;
};
export type AccountLookupInput = {
  country: RecipientCountry;
  payoutMethod: PayoutMethod;
  accountNumber: string;
};
export type CreateTransferInput = {
  recipientId: string;
  quote: Quote;
  idempotencyKey: string;
};
export type StartPhoneVerificationInput = {
  country: OnboardingCountry;
  phone: string;
};
export type StartEmailVerificationInput = { email: string };
export type OtpChallenge = {
  expiresAt: number;
  resendAvailableAt: number;
};
export type OtpVerification = {
  country: OnboardingCountry;
  phone: string;
};

export type FikaApi = {
  startEmailVerification: (input: StartEmailVerificationInput) => Promise<OtpChallenge>;
  verifyEmailOtp: (code: string) => Promise<void>;
  resendEmailOtp: () => Promise<OtpChallenge>;
  startPhoneVerification: (input: StartPhoneVerificationInput) => Promise<OtpChallenge>;
  verifyPhoneOtp: (code: string) => Promise<OtpVerification>;
  resendPhoneOtp: () => Promise<OtpChallenge>;
  getWallets: () => Promise<Wallet[]>;
  getRates: (from: CurrencyCode) => Promise<Rate[]>;
  createQuote: (input: QuoteInput) => Promise<Quote>;
  getRecipients: () => Promise<Recipient[]>;
  lookupAccount: (input: AccountLookupInput) => Promise<{ name: string } | null>;
  createRecipient: (input: NewRecipient) => Promise<Recipient>;
  createTransfer: (input: CreateTransferInput) => Promise<Transfer>;
  getTransfer: (id: string) => Promise<Transfer>;
  listTransfers: (filter: ActivityFilter) => Promise<Transfer[]>;
};
