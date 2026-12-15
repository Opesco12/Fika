import type { Wallet } from '@/lib/api';
import { conversionAmounts, parseMoney, type ConversionAmounts, type CurrencyCode, type Money, type Rate } from '@/lib/money';

/** Which card the user typed in; the other side is derived from the locked rate. */
export type ConvertSide = 'from' | 'to';

export type ConversionPreviewInput = {
  amount: string;
  side: ConvertSide;
  from: CurrencyCode;
  to: CurrencyCode;
  rate: Rate | undefined;
};

/** Both sides of a conversion, or null until there is a rate and a positive, valid amount. */
export const previewConversion = ({ amount, side, from, to, rate }: ConversionPreviewInput): ConversionAmounts | null => {
  if (!rate || from === to) return null;
  const typed = parseMoney(amount, side === 'from' ? from : to);
  if (!typed || typed.amountMinor <= 0) return null;
  try {
    return conversionAmounts(typed, from, to, rate);
  } catch {
    return null;
  }
};

/** A wallet's balance, or zero for a currency the user has no wallet in yet. */
export const balanceIn = (wallets: readonly Wallet[], currency: CurrencyCode): Money =>
  wallets.find((wallet) => wallet.currency === currency)?.balance ?? { amountMinor: 0, currency };

/** Every currency as a wallet, in a fixed order; missing ones at zero so "Convert to" can open a new wallet. */
export const walletsForPicker = (wallets: readonly Wallet[], currencies: readonly CurrencyCode[]): Wallet[] =>
  currencies.map(
    (currency) => wallets.find((wallet) => wallet.currency === currency) ?? { id: `wallet-${currency.toLowerCase()}`, currency, balance: balanceIn(wallets, currency) },
  );
