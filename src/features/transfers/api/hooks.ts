import { useQuery } from '@tanstack/react-query';
import { api, queryKeys, type Transfer } from '@/lib/api';

/** The latest sent transfers for Home, newest first. */
export const useRecentTransfersQuery = (limit = 3) => useQuery({
  queryKey: queryKeys.transfers('sent'),
  queryFn: () => api.listTransfers('sent'),
  select: (transfers: Transfer[]) => transfers.slice(0, limit),
});
