import { currencies } from './currencies';
import type { Money, Rate } from './types';

export type FormatMoneyOptions = {
  decimals?: boolean;
  /** Set false when the symbol is drawn separately (amount inputs). */
  symbol?: boolean;
};

export const formatMoney = ({ amountMinor, currency }: Money, { decimals = true, symbol: showSymbol = true }: FormatMoneyOptions = {}): string => {
  if (!Number.isSafeInteger(amountMinor)) throw new RangeError('Money amount must be a safe integer in minor units.');

  const { symbol, minorDigits } = currencies[currency];
  const amount = BigInt(Math.abs(amountMinor));
  const factor = 10n ** BigInt(minorDigits);
  const whole = (amount / factor).toString();
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const fraction = (amount % factor).toString().padStart(minorDigits, '0');
  const sign = amountMinor < 0 ? '−' : '';

  return `${sign}${showSymbol ? symbol : ''}${grouped}${decimals && minorDigits > 0 ? `.${fraction}` : ''}`;
};

export type FormatRateOptions = {
  /** Most decimals to show; the full rate string is still what amounts are computed with. Default 4. */
  maxDecimals?: number;
};

const roundDecimalString = (value: string, maxDecimals: number): string => {
  const match = value.match(/^(\d+)(?:\.(\d+))?$/);
  if (!match) throw new RangeError('Exchange rate must be a positive decimal string.');
  const fraction = match[2] ?? '';
  if (fraction.length <= maxDecimals) return value;
  const scaled = BigInt(`${match[1]}${fraction.slice(0, maxDecimals)}`) + (Number(fraction[maxDecimals]) >= 5 ? 1n : 0n);
  const digits = scaled.toString().padStart(maxDecimals + 1, '0');
  return maxDecimals > 0 ? `${digits.slice(0, -maxDecimals)}.${digits.slice(-maxDecimals)}` : digits;
};

/** The price part of a rate: "₦135.42" for 1 GHS. Same rounding rules as `formatRate`. */
export const formatRateValue = ({ fromCurrency, value }: Rate, { maxDecimals = 4 }: FormatRateOptions = {}): string => {
  const [whole, fraction = ''] = roundDecimalString(value, maxDecimals).split('.');
  const shownFraction = fraction.replace(/0+$/, '').padEnd(2, '0');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${currencies[fromCurrency].symbol}${grouped}.${shownFraction}`;
};

/**
 * "1 KES = ₦11.62": one unit of the rate's `toCurrency` priced in its `fromCurrency`.
 * Keeps at least 2 decimals, trims trailing zeros beyond that, rounds half-up past `maxDecimals`.
 */
export const formatRate = (rate: Rate, options: FormatRateOptions = {}): string => `1 ${rate.toCurrency} = ${formatRateValue(rate, options)}`;
