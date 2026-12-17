import type { CurrencyCode } from "@/lib/money";
import type { ActivityFilter, PayoutMethod, RecipientCountry } from "./types";

export const queryKeys = {
  wallets: ["wallets"] as const,
  rates: (from: CurrencyCode) => ["rates", from] as const,
  quote: (draftId: string) => ["quote", draftId] as const,
  conversionQuote: (from: CurrencyCode, to: CurrencyCode) =>
    ["conversion-quote", from, to] as const,
  recipients: ["recipients"] as const,
  accountLookup: (
    country: RecipientCountry,
    payoutMethod: PayoutMethod,
    accountNumber: string,
  ) => ["account-lookup", country, payoutMethod, accountNumber] as const,
  contacts: ["contacts"] as const,
  fundingAccount: ["funding-account"] as const,
  transfers: (filter: ActivityFilter) => ["transfers", filter] as const,
  transfer: (id: string) => ["transfer", id] as const,
};
