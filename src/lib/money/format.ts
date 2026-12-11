import { currencies } from './currencies';
import type { Money } from './types';

export type FormatMoneyOptions = {
  decimals?: boolean;
};

export const formatMoney = ({ amountMinor, currency }: Money, { decimals = true }: FormatMoneyOptions = {}): string => {
  if (!Number.isSafeInteger(amountMinor)) throw new RangeError('Money amount must be a safe integer in minor units.');

  const { symbol, minorDigits } = currencies[currency];
  const amount = BigInt(Math.abs(amountMinor));
  const factor = 10n ** BigInt(minorDigits);
  const whole = (amount / factor).toString();
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const fraction = (amount % factor).toString().padStart(minorDigits, '0');
  const sign = amountMinor < 0 ? '−' : '';

  return `${sign}${symbol}${grouped}${decimals && minorDigits > 0 ? `.${fraction}` : ''}`;
};
