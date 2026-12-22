import type { Rate } from '@/lib/money';
import type { Contact, FundingAccount, Recipient, Transfer, Wallet } from '@/lib/api';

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
  { id: 'recipient-kwame', name: 'Kwame Mensah', country: 'GH', currency: 'GHS', payoutMethod: 'mobile_money', accountNumber: '+233 24 555 5871', city: 'Accra' },
  { id: 'recipient-wanjiru', name: 'Wanjiru Kamau', country: 'KE', currency: 'KES', payoutMethod: 'bank_account', accountNumber: '0012 3456 789', city: 'Nairobi' },
  { id: 'recipient-thabo', name: 'Thabo Nkosi', country: 'ZA', currency: 'ZAR', payoutMethod: 'bank_account', accountNumber: '100 123 456', city: 'Johannesburg' },
  { id: 'recipient-ama', name: 'Ama Owusu', country: 'GH', currency: 'GHS', payoutMethod: 'bank_account', accountNumber: 'GH00 0000 0000', city: 'Kumasi' },
  { id: 'recipient-otieno', name: 'Otieno Odhiambo', country: 'KE', currency: 'KES', payoutMethod: 'mobile_money', accountNumber: '+254 700 000 4410', city: 'Mombasa' },
];

const minute = 60 * 1000;
const day = 24 * 60 * minute;

/** Epoch ms for `hours:minutes` local time, `daysAgo` days before `now`. */
const localTimeDaysAgo = (now: number, daysAgo: number, hours: number, minutes: number): number => {
  const date = new Date(now - daysAgo * day);
  date.setHours(hours, minutes, 0, 0);
  return date.getTime();
};

const fee = { amountMinor: 150000, currency: 'NGN' } as const;

/**
 * The three transfers on Home (design: Home.dc.html). Amounts are derived from the fixture rates:
 * ₦500,000 / 135.42 = ₵3,692.22 · KSh25,000 × 11.62 = ₦290,500 · R3,500 × 84.70 = ₦296,450.
 * Built at seed time so "today" and "yesterday" stay true for a fresh install.
 */
export const createDemoTransfers = (now: number = Date.now()): Transfer[] => {
  const kwameCreated = now - 15 * minute;
  const wanjiruCreated = localTimeDaysAgo(now, 1, 18, 3);
  const thaboCreated = localTimeDaysAgo(now, 12, 16, 47);

  return [
    {
      id: 'transfer-demo',
      reference: 'FK-7Q2M-91X4',
      recipientId: 'recipient-kwame',
      recipientName: 'Kwame Mensah',
      recipientCity: 'Accra',
      recipientCountry: 'GH',
      recipientPayoutMethod: 'mobile_money',
      recipientAccountNumber: '+233 24 555 5871',
      send: { amountMinor: 50000000, currency: 'NGN' },
      fee,
      total: { amountMinor: 50150000, currency: 'NGN' },
      receive: { amountMinor: 369222, currency: 'GHS' },
      rate: { fromCurrency: 'NGN', toCurrency: 'GHS', value: '135.42' },
      status: 'payout_pending',
      statusTimestamps: {
        created: kwameCreated,
        paid: kwameCreated,
        converted: kwameCreated + minute,
        payout_pending: kwameCreated + 2 * minute,
      },
      activityType: 'sent',
      createdAt: kwameCreated,
      idempotencyKey: 'demo-idempotency-kwame',
    },
    {
      id: 'transfer-demo-wanjiru',
      reference: 'FK-3K8D-22LP',
      recipientId: 'recipient-wanjiru',
      recipientName: 'Wanjiru Kamau',
      recipientCity: 'Nairobi',
      recipientCountry: 'KE',
      recipientPayoutMethod: 'bank_account',
      recipientAccountNumber: '0012 3456 789',
      send: { amountMinor: 29050000, currency: 'NGN' },
      fee,
      total: { amountMinor: 29200000, currency: 'NGN' },
      receive: { amountMinor: 2500000, currency: 'KES' },
      rate: { fromCurrency: 'NGN', toCurrency: 'KES', value: '11.62' },
      status: 'delivered',
      statusTimestamps: {
        created: wanjiruCreated,
        paid: wanjiruCreated,
        converted: wanjiruCreated + minute,
        payout_pending: wanjiruCreated + 2 * minute,
        delivered: wanjiruCreated + 5 * minute,
      },
      activityType: 'sent',
      createdAt: wanjiruCreated,
      idempotencyKey: 'demo-idempotency-wanjiru',
    },
    {
      id: 'transfer-demo-thabo',
      reference: 'FK-9T4R-07ZA',
      recipientId: 'recipient-thabo',
      recipientName: 'Thabo Nkosi',
      recipientCity: 'Johannesburg',
      recipientCountry: 'ZA',
      recipientPayoutMethod: 'bank_account',
      recipientAccountNumber: '100 123 456',
      send: { amountMinor: 29645000, currency: 'NGN' },
      fee,
      total: { amountMinor: 29795000, currency: 'NGN' },
      receive: { amountMinor: 350000, currency: 'ZAR' },
      rate: { fromCurrency: 'NGN', toCurrency: 'ZAR', value: '84.70' },
      status: 'delivered',
      statusTimestamps: {
        created: thaboCreated,
        paid: thaboCreated,
        converted: thaboCreated + minute,
        payout_pending: thaboCreated + 2 * minute,
        delivered: thaboCreated + 6 * minute,
      },
      activityType: 'sent',
      createdAt: thaboCreated,
      idempotencyKey: 'demo-idempotency-thabo',
    },
  ];
};

/** Demo transfers whose status is frozen so Home always shows one "On its way". */
export const pinnedDemoTransferIds: readonly string[] = ['transfer-demo'];

/** People the user can request money from (design: Request.dc.html). */
export const demoContacts: Contact[] = [
  { id: 'contact-kofi', name: 'Kofi Boateng', country: 'GH', currency: 'GHS', onFika: true },
  { id: 'contact-akinyi', name: 'Akinyi Otieno', country: 'KE', currency: 'KES', onFika: false },
  { id: 'contact-lerato', name: 'Lerato Dlamini', country: 'ZA', currency: 'ZAR', onFika: true },
];

/** Fictional account at a fictional bank (design: AddMoney.dc.html). */
export const demoFundingAccount: FundingAccount = { accountNumber: '9012345678', bankName: 'Fika Demo Bank' };

export const demoUser = {
  id: 'demo-user',
  name: 'Amara Okafor',
  city: 'Lagos',
  phone: '+234 803 ••• 4567',
};
