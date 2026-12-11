import type { Rate } from '@/lib/money';
import type { Recipient, Transfer, Wallet } from '@/lib/api';

export const demoWallets: Wallet[] = [
  { id: 'wallet-ngn', currency: 'NGN', balance: { amountMinor: 128450000, currency: 'NGN' } },
  { id: 'wallet-ghs', currency: 'GHS', balance: { amountMinor: 241050, currency: 'GHS' } },
  { id: 'wallet-kes', currency: 'KES', balance: { amountMinor: 1820000, currency: 'KES' } },
  { id: 'wallet-zar', currency: 'ZAR', balance: { amountMinor: 96000, currency: 'ZAR' } },
];

export const demoRates: Rate[] = [
  { fromCurrency: 'NGN', toCurrency: 'GHS', value: '135.42' },
  { fromCurrency: 'NGN', toCurrency: 'KES', value: '11.62' },
  { fromCurrency: 'NGN', toCurrency: 'ZAR', value: '84.70' },
];

export const demoRecipients: Recipient[] = [
  { id: 'recipient-kwame', name: 'Kwame Mensah', country: 'GH', currency: 'GHS', payoutMethod: 'mobile_money', accountNumber: '+233 24 555 5871' },
  { id: 'recipient-wanjiru', name: 'Wanjiru Kamau', country: 'KE', currency: 'KES', payoutMethod: 'bank_account', accountNumber: '0012 3456 789' },
  { id: 'recipient-thabo', name: 'Thabo Nkosi', country: 'ZA', currency: 'ZAR', payoutMethod: 'bank_account', accountNumber: '100 123 456' },
  { id: 'recipient-ama', name: 'Ama Owusu', country: 'GH', currency: 'GHS', payoutMethod: 'bank_account', accountNumber: 'GH00 0000 0000' },
  { id: 'recipient-otieno', name: 'Otieno Odhiambo', country: 'KE', currency: 'KES', payoutMethod: 'mobile_money', accountNumber: '+254 700 000 4410' },
];

export const demoTransfers: Transfer[] = [
  {
    id: 'transfer-demo',
    reference: 'FK-7Q2M-91X4',
    recipientId: 'recipient-kwame',
    recipientName: 'Kwame Mensah',
    send: { amountMinor: 50000000, currency: 'NGN' },
    fee: { amountMinor: 150000, currency: 'NGN' },
    total: { amountMinor: 50150000, currency: 'NGN' },
    receive: { amountMinor: 369222, currency: 'GHS' },
    rate: { fromCurrency: 'NGN', toCurrency: 'GHS', value: '135.42' },
    status: 'delivered',
    activityType: 'sent',
    createdAt: Date.now() - 86400000,
    idempotencyKey: 'demo-idempotency-key',
  },
];

export const demoUser = {
  id: 'demo-user',
  name: 'Amara Okafor',
  city: 'Lagos',
  phone: '+234 803 ••• 4567',
};
