import type { Transfer, TransferStatus } from "@/lib/api";

const regularStatuses: TransferStatus[] = [
  "created",
  "paid",
  "converted",
  "payout_pending",
  "delivered",
];
const failureStatuses: TransferStatus[] = [
  "created",
  "paid",
  "converted",
  "payout_pending",
  "failed",
  "refunded",
];

export const statusStepDurationMs = 2500;

export const advanceTransferStatus = (
  transfer: Transfer,
  now: number,
  payoutFails: boolean,
  pinnedIds: readonly string[] = [],
): Transfer => {
  if (pinnedIds.includes(transfer.id)) return transfer;
  if (transfer.status === "delivered" || transfer.status === "refunded") {
    return transfer;
  }

  const elapsed = Math.max(0, now - transfer.createdAt);
  const shouldFail = payoutFails || transfer.status === "failed";
  const statuses = shouldFail ? failureStatuses : regularStatuses;
  const statusIndex = Math.min(
    Math.floor(elapsed / statusStepDurationMs),
    statuses.length - 1,
  );
  const nextStatus = statuses[statusIndex];

  const statusTimestamps: Partial<Record<TransferStatus, number>> = {
    ...(transfer.statusTimestamps ?? {}),
  };
  for (let index = 0; index <= statusIndex; index += 1) {
    const step = statuses[index];
    if (statusTimestamps[step] === undefined) {
      statusTimestamps[step] = transfer.createdAt + index * statusStepDurationMs;
    }
  }

  const failureReason =
    nextStatus === "failed" || nextStatus === "refunded"
      ? (transfer.failureReason ??
        `The name on the account didn’t match ${transfer.recipientName}`)
      : transfer.failureReason;

  return {
    ...transfer,
    status: nextStatus,
    statusTimestamps,
    ...(failureReason ? { failureReason } : {}),
  };
};
