import { currencies } from './currencies';
import type { CurrencyCode, Money } from './types';

const decimalToRatio = (decimal: string): { numerator: bigint; denominator: bigint } | null => {
  const match = decimal.match(/^(\d+)(?:\.(\d+))?$/);
  if (!match) return null;
  const fractionalDigits = match[2] ?? '';
  const denominator = 10n ** BigInt(fractionalDigits.length);
  const numerator = BigInt(`${match[1]}${fractionalDigits}`);
  return numerator > 0n ? { numerator, denominator } : null;
};

const roundHalfUp = (numerator: bigint, denominator: bigint): bigint => {
  const sign = numerator < 0n ? -1n : 1n;
  const absolute = numerator < 0n ? -numerator : numerator;
  const rounded = (absolute + denominator / 2n) / denominator;
  return sign * rounded;
};

export const convertMoney = (money: Money, toCurrency: CurrencyCode, rate: string): Money => {
  if (!Number.isSafeInteger(money.amountMinor)) throw new RangeError('Money amount must be a safe integer in minor units.');
  const ratio = decimalToRatio(rate);
  if (!ratio) throw new RangeError('Exchange rate must be a positive decimal string.');

  const fromDigits = currencies[money.currency].minorDigits;
  const toDigits = currencies[toCurrency].minorDigits;
  const numerator = BigInt(money.amountMinor) * 10n ** BigInt(toDigits) * ratio.denominator;
  const denominator = 10n ** BigInt(fromDigits) * ratio.numerator;
  const amountMinor = Number(roundHalfUp(numerator, denominator));

  if (!Number.isSafeInteger(amountMinor)) throw new RangeError('Converted amount exceeds the safe integer range.');
  return { amountMinor, currency: toCurrency };
};
