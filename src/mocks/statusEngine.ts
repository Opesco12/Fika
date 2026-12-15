import type { Transfer, TransferStatus } from '@/lib/api';

const regularStatuses: TransferStatus[] = ['created', 'paid', 'converted', 'payout_pending', 'delivered'];
const failureStatuses: TransferStatus[] = ['created', 'paid', 'converted', 'payout_pending', 'failed', 'refunded'];
const statusDurationMs = 2500;

export const advanceTransferStatus = (transfer: Transfer, now: number, payoutFails: boolean, pinnedIds: readonly string[] = []): Transfer => {
  if (pinnedIds.includes(transfer.id)) return transfer;
  if (transfer.status === 'delivered' || transfer.status === 'refunded') return transfer;
  const elapsed = Math.max(0, now - transfer.createdAt);
  const statuses = payoutFails ? failureStatuses : regularStatuses;
  const statusIndex = Math.min(Math.floor(elapsed / statusDurationMs), statuses.length - 1);
  return { ...transfer, status: statuses[statusIndex] };
};
