import type { CurrencyCode, Money, Rate } from "@/lib/money";

export type Wallet = {
  id: string;
  currency: CurrencyCode;
  balance: Money;
};

export type RecipientCountry = "GH" | "KE" | "ZA";
export type OnboardingCountry = "NG" | "GH" | "KE" | "ZA";
export type PayoutMethod = "mobile_money" | "bank_account";
export type Recipient = {
  id: string;
  name: string;
  country: RecipientCountry;
  currency: Exclude<CurrencyCode, "NGN">;
  payoutMethod: PayoutMethod;
  accountNumber: string;
  city?: string;
};

export type Quote = {
  id: string;
  send: Money;
  fee: Money;
  total: Money;
  receive: Money;
  rate: string;
  /** Oriented rate pair used to calculate this quote (supports cross rates and same-currency sends). */
  exchangeRate: Rate;
  expiresAt: number;
};

export type TransferStatus =
  | "created"
  | "paid"
  | "converted"
  | "payout_pending"
  | "delivered"
  | "failed"
  | "refunded";
export type ActivityFilter = "all" | "sent" | "received" | "converted";
export type Transfer = {
  id: string;
  reference: string;
  recipientId: string;
  recipientName: string;
  recipientCity?: string;
  recipientCountry?: RecipientCountry;
  recipientPayoutMethod?: PayoutMethod;
  recipientAccountNumber?: string;
  reason?: string;
  send: Money;
  fee: Money;
  total: Money;
  receive: Money;
  rate: Rate;
  status: TransferStatus;
  statusTimestamps?: Partial<Record<TransferStatus, number>>;
  failureReason?: string;
  activityType: Exclude<ActivityFilter, "all">;
  createdAt: number;
  idempotencyKey: string;
};

/** A rate locked for one wallet-to-wallet conversion. Amounts are derived on either side with `conversionAmounts`. */
export type ConversionQuote = {
  id: string;
  from: CurrencyCode;
  to: CurrencyCode;
  rate: Rate;
  fee: Money; // always zero between the user's own wallets, in `from`
  expiresAt: number;
};
export type ConversionQuoteInput = { from: CurrencyCode; to: CurrencyCode };
export type ConvertWalletInput = {
  quoteId: string;
  amount: Money; // in the quote's `from` or `to` currency (two-way entry)
  idempotencyKey: string;
};
export type ConvertWalletResult = {
  wallets: Wallet[];
  activity: Transfer;
};

/** The user's Fika account for bank-transfer top-ups (Add money). The account name is the user's own name. */
export type FundingAccount = {
  accountNumber: string; // digits only, e.g. "9012345678"
  bankName: string;
};

export type Contact = {
  id: string;
  name: string;
  country: RecipientCountry;
  currency: Exclude<CurrencyCode, "NGN">;
  onFika: boolean;
};
export type MoneyRequestInput = {
  contactId: string;
  amount: Money; // what the user gets, in NGN
  note?: string;
};
export type MoneyRequest = {
  id: string;
  contactId: string;
  contactName: string;
  amount: Money;
  payerEstimate: Money; // approximate, at today's rate; fixed when the payer pays
  note: string | null;
  channel: "in_app" | "payment_link";
  status: "pending";
  createdAt: number;
};

export type NewRecipient = Omit<Recipient, "id">;
export type QuoteInput = {
  /** The typed amount, in either `fromCurrency` ("You send") or `toCurrency` ("They get"). */
  amount: Money;
  fromCurrency: CurrencyCode;
  toCurrency: Exclude<CurrencyCode, "NGN">;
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
  reason?: string;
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
  startEmailVerification: (
    input: StartEmailVerificationInput,
  ) => Promise<OtpChallenge>;
  verifyEmailOtp: (code: string) => Promise<void>;
  resendEmailOtp: () => Promise<OtpChallenge>;
  startPhoneVerification: (
    input: StartPhoneVerificationInput,
  ) => Promise<OtpChallenge>;
  verifyPhoneOtp: (code: string) => Promise<OtpVerification>;
  resendPhoneOtp: () => Promise<OtpChallenge>;
  getWallets: () => Promise<Wallet[]>;
  getRates: (from: CurrencyCode) => Promise<Rate[]>;
  createQuote: (input: QuoteInput) => Promise<Quote>;
  getRecipients: () => Promise<Recipient[]>;
  lookupAccount: (
    input: AccountLookupInput,
  ) => Promise<{ name: string } | null>;
  createRecipient: (input: NewRecipient) => Promise<Recipient>;
  createTransfer: (input: CreateTransferInput) => Promise<Transfer>;
  getTransfer: (id: string) => Promise<Transfer>;
  getTransferByIdempotencyKey: (
    idempotencyKey: string,
  ) => Promise<Transfer | null>;
  listTransfers: (filter: ActivityFilter) => Promise<Transfer[]>;
  createConversionQuote: (
    input: ConversionQuoteInput,
  ) => Promise<ConversionQuote>;
  convertWallet: (input: ConvertWalletInput) => Promise<ConvertWalletResult>;
  getContacts: () => Promise<Contact[]>;
  getFundingAccount: () => Promise<FundingAccount>;
  createMoneyRequest: (input: MoneyRequestInput) => Promise<MoneyRequest>;
};
