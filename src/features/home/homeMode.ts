import type { Transfer, Wallet } from '@/lib/api';
import type { CurrencyCode } from '@/lib/money';

export type HomeMode = 'firstTime' | 'regular';

const foreignOrder: CurrencyCode[] = ['GHS', 'KES', 'ZAR'];

/** First time = nothing has happened yet: no transfers and every wallet empty (Screen 27). */
export const getHomeMode = (wallets: readonly Wallet[], transfers: readonly Transfer[]): HomeMode =>
  transfers.length === 0 && wallets.every((wallet) => wallet.balance.amountMinor === 0) ? 'firstTime' : 'regular';

export type HomeWallets = { naira: Wallet; others: Wallet[] };

/** The Naira wallet leads the balance card; the others follow as pills in GHS, KES, ZAR order. */
export const splitHomeWallets = (wallets: readonly Wallet[]): HomeWallets => {
  const naira = wallets.find((wallet) => wallet.currency === 'NGN') ?? {
    id: 'wallet-ngn',
    currency: 'NGN',
    balance: { amountMinor: 0, currency: 'NGN' },
  };
  const others = wallets
    .filter((wallet) => wallet.currency !== 'NGN')
    .sort((a, b) => foreignOrder.indexOf(a.currency) - foreignOrder.indexOf(b.currency));
  return { naira, others };
};
