import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, queryKeys, type ConversionQuote } from '@/lib/api';
import type { CurrencyCode } from '@/lib/money';

export const useWalletsQuery = () => useQuery({
  queryKey: queryKeys.wallets,
  queryFn: api.getWallets,
});

/** Rates priced in `from` (default NGN): "1 GHS = ₦135.42". */
export const useRatesQuery = (from: CurrencyCode = 'NGN') => useQuery({
  queryKey: queryKeys.rates(from),
  queryFn: () => api.getRates(from),
});

const msUntilExpiry = (quote: ConversionQuote | undefined): number => (quote ? Math.max(0, quote.expiresAt - Date.now()) : 0);

/**
 * Locks a rate between two of the user's wallets. The quote is fresh until `expiresAt`, then refetches on its own,
 * so the rate lock restarts without the screen counting anything.
 */
export const useConversionQuoteQuery = (from: CurrencyCode, to: CurrencyCode, { enabled = true }: { enabled?: boolean } = {}) => useQuery({
  queryKey: queryKeys.conversionQuote(from, to),
  queryFn: () => api.createConversionQuote({ from, to }),
  enabled: enabled && from !== to,
  staleTime: (query) => msUntilExpiry(query.state.data),
  refetchInterval: (query) => (query.state.data ? Math.max(msUntilExpiry(query.state.data), 1000) : false),
  gcTime: 0,
});

export const useConvertMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.convertWallet,
    onSuccess: ({ wallets }) => {
      queryClient.setQueryData(queryKeys.wallets, wallets);
      void queryClient.invalidateQueries({ queryKey: ['transfers'] });
    },
  });
};

export const useContactsQuery = () => useQuery({
  queryKey: queryKeys.contacts,
  queryFn: api.getContacts,
});

/** The user's Fika account number never changes in a session, so keep it fresh for good. */
export const useFundingAccountQuery = () => useQuery({
  queryKey: queryKeys.fundingAccount,
  queryFn: api.getFundingAccount,
  staleTime: Infinity,
});

export const useRequestMoneyMutation = () => useMutation({
  mutationFn: api.createMoneyRequest,
});
