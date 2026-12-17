import { api, queryKeys, type Quote, type QuoteInput } from "@/lib/api";
import { useMutation, useQuery } from "@tanstack/react-query";

const msUntilExpiry = (quote: Quote | undefined): number =>
  quote ? Math.max(0, quote.expiresAt - Date.now()) : 0;

export const quoteDraftKey = (input: QuoteInput | null): string => {
  if (!input) return "empty";
  return `${input.fromCurrency}:${input.toCurrency}:${input.amount.currency}:${input.amount.amountMinor}`;
};

export const useQuoteQuery = (
  input: QuoteInput | null,
  { enabled = true }: { enabled?: boolean } = {},
) => {
  const isReady = enabled && input !== null && input.amount.amountMinor > 0;
  return useQuery({
    queryKey: queryKeys.quote(quoteDraftKey(input)),
    queryFn: () => {
      if (!input) throw new Error("Enter an amount to get a quote.");
      return api.createQuote(input);
    },
    enabled: isReady,
    staleTime: (query) => msUntilExpiry(query.state.data),
    gcTime: 0,
    retry: false,
  });
};

/** Fetches a fresh quote on demand (for example, when a 30-second rate lock expires). */
export const useRefreshQuoteMutation = () =>
  useMutation({
    mutationFn: api.createQuote,
  });
