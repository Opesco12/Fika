import type { Quote, Recipient } from '@/lib/api';
import type { CurrencyCode } from '@/lib/money';

export type SendAmountSide = 'send' | 'receive';

export const transferReasons = [
  'Family support',
  'Paying a supplier',
  'School fees',
  'Rent or bills',
  'Business services',
  'Gift',
  'Something else',
] as const;

export type TransferReason = (typeof transferReasons)[number];

export const defaultTransferReason: TransferReason = 'Paying a supplier';

export type SendDraft = {
  recipient: Recipient | null;
  fromCurrency: CurrencyCode;
  /** Raw formatted string currently shown in the active input field. */
  amountInput: string;
  /** Parsed integer minor units for the active side (`fromCurrency` when `side === 'send'`, recipient's currency when `side === 'receive'`). */
  amountMinor: number | null;
  side: SendAmountSide;
  reason: TransferReason;
  quote: Quote | null;
  idempotencyKey: string;
};
