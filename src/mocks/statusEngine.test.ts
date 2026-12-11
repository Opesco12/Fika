import { describe, expect, it } from 'vitest';
import { advanceTransferStatus } from './statusEngine';
import type { Transfer } from '@/lib/api';

const transfer: Transfer = {
  id: 'transfer-test',
  reference: 'FK-TEST',
  recipientId: 'recipient-test',
  recipientName: 'Kwame Mensah',
  send: { amountMinor: 50000000, currency: 'NGN' },
  fee: { amountMinor: 150000, currency: 'NGN' },
  total: { amountMinor: 50150000, currency: 'NGN' },
  receive: { amountMinor: 369222, currency: 'GHS' },
  rate: { fromCurrency: 'NGN', toCurrency: 'GHS', value: '135.42' },
  status: 'created',
  activityType: 'sent',
  createdAt: 1000,
  idempotencyKey: 'idempotency-test',
};

describe('advanceTransferStatus', () => {
  it('progresses a transfer to delivery based on elapsed time', () => {
    expect(advanceTransferStatus(transfer, 1000, false).status).toBe('created');
    expect(advanceTransferStatus(transfer, 11000, false).status).toBe('delivered');
  });

  it('moves payout failures through failed to refunded', () => {
    expect(advanceTransferStatus(transfer, 11000, true).status).toBe('failed');
    expect(advanceTransferStatus(transfer, 13500, true).status).toBe('refunded');
  });

  it('does not regress when the supplied time precedes creation', () => {
    expect(advanceTransferStatus(transfer, 500, false).status).toBe('created');
  });
});
