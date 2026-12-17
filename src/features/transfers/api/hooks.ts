import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { api, queryKeys, type Transfer } from "@/lib/api";
import {
  getTransferPollIntervalMs,
  upsertTransferInList,
} from "./polling";

/** The latest sent transfers for Home, newest first. */
export const useRecentTransfersQuery = (limit = 3) =>
  useQuery({
    queryKey: queryKeys.transfers("sent"),
    queryFn: () => api.listTransfers("sent"),
    select: (transfers: Transfer[]) => transfers.slice(0, limit),
  });

export type UseTransferQueryOptions = {
  poll?: boolean;
};

/**
 * Fetches a single transfer and optionally polls with increasing backoff until
 * it reaches a terminal state (`delivered` or `refunded`), keeping Home and
 * Activity transfer lists (and wallets on refund) in sync.
 */
export const useTransferQuery = (
  id: string | undefined,
  { poll = true }: UseTransferQueryOptions = {},
) => {
  const queryClient = useQueryClient();
  const [pollCount, setPollCount] = useState(0);

  const query = useQuery({
    queryKey: queryKeys.transfer(id ?? ""),
    queryFn: async () => {
      if (!id) throw new Error("Missing transfer ID.");
      const previous = queryClient.getQueryData<Transfer>(
        queryKeys.transfer(id),
      );
      const transfer = await api.getTransfer(id);

      queryClient.setQueryData<Transfer[]>(
        queryKeys.transfers("all"),
        (current) => upsertTransferInList(current, transfer),
      );
      queryClient.setQueryData<Transfer[]>(
        queryKeys.transfers(transfer.activityType),
        (current) => upsertTransferInList(current, transfer),
      );
      if (
        transfer.status === "refunded" &&
        previous?.status !== "refunded"
      ) {
        void queryClient.invalidateQueries({ queryKey: queryKeys.wallets });
      }
      return transfer;
    },
    enabled: Boolean(id),
  });

  const { data, dataUpdatedAt, isFetching, refetch } = query;
  const nextDelayMs = poll
    ? getTransferPollIntervalMs(data, pollCount)
    : false;

  useEffect(() => {
    if (!id || !poll || nextDelayMs === false || isFetching) return;

    const timer = setTimeout(() => {
      setPollCount((count) => count + 1);
      void refetch();
    }, nextDelayMs);

    return () => clearTimeout(timer);
  }, [dataUpdatedAt, id, isFetching, nextDelayMs, poll, pollCount, refetch]);

  return query;
};
