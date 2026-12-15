import type { TransferStatus } from '@/lib/api';
import type { StatusTone } from '@/components/ui';

export type TransferStatusChip = { label: string; tone: StatusTone };

/** Chip label and tone per docs/MONEY.md §6. Every in-flight status reads "On its way". */
export const transferStatusChip = (status: TransferStatus): TransferStatusChip => {
  switch (status) {
    case 'delivered':
      return { label: 'Delivered', tone: 'success' };
    case 'failed':
      return { label: 'Failed', tone: 'danger' };
    case 'refunded':
      return { label: 'Refunded', tone: 'neutral' };
    case 'created':
    case 'paid':
    case 'converted':
    case 'payout_pending':
      return { label: 'On its way', tone: 'pending' };
  }
};

export const isTransferInFlight = (status: TransferStatus): boolean => transferStatusChip(status).tone === 'pending';
