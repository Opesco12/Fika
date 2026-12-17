import type { Transfer, TransferStatus } from "@/lib/api";

export const transferPollBackoffMs = [3000, 3000, 5000, 7500, 10000] as const;

export const isTerminalTransferStatus = (status: TransferStatus): boolean =>
  status === "delivered" || status === "refunded";

export const getTransferPollIntervalMs = (
  transfer: Transfer | undefined,
  pollCount: number,
): number | false => {
  if (!transfer || isTerminalTransferStatus(transfer.status)) return false;
  const index = Math.min(
    Math.max(0, pollCount),
    transferPollBackoffMs.length - 1,
  );
  return transferPollBackoffMs[index];
};

export const upsertTransferInList = (
  list: Transfer[] | undefined,
  transfer: Transfer,
): Transfer[] | undefined => {
  if (!list) return undefined;
  const hasExisting = list.some((item) => item.id === transfer.id);
  const next = hasExisting
    ? list.map((item) => (item.id === transfer.id ? transfer : item))
    : [transfer, ...list];
  return [...next].sort((a, b) => b.createdAt - a.createdAt);
};
