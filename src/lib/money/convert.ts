import { currencies } from './currencies';
import type { CurrencyCode, Money, Rate } from './types';

/** Decimal places kept when a cross rate is derived from two base rates. */
export const crossRateScale = 6;

type Ratio = { numerator: bigint; denominator: bigint };

const decimalToRatio = (decimal: string): Ratio | null => {
  const match = decimal.match(/^(\d+)(?:\.(\d+))?$/);
  if (!match) return null;
  const fractionalDigits = match[2] ?? '';
  const denominator = 10n ** BigInt(fractionalDigits.length);
  const numerator = BigInt(`${match[1]}${fractionalDigits}`);
  return numerator > 0n ? { numerator, denominator } : null;
};

const parseRate = (rate: string): Ratio => {
  const ratio = decimalToRatio(rate);
  if (!ratio) throw new RangeError('Exchange rate must be a positive decimal string.');
  return ratio;
};

const roundHalfUp = (numerator: bigint, denominator: bigint): bigint => {
  const sign = numerator < 0n ? -1n : 1n;
  const absolute = numerator < 0n ? -numerator : numerator;
  const rounded = (absolute + denominator / 2n) / denominator;
  return sign * rounded;
};

const assertSafeMinor = (amountMinor: number, message: string): void => {
  if (!Number.isSafeInteger(amountMinor)) throw new RangeError(message);
};

/** Multiplies `money` by `factor` into `toCurrency`, rescaling minor digits and rounding half-up once at the end. */
const scaleMoney = (money: Money, toCurrency: CurrencyCode, factor: Ratio): Money => {
  assertSafeMinor(money.amountMinor, 'Money amount must be a safe integer in minor units.');
  const fromDigits = currencies[money.currency].minorDigits;
  const toDigits = currencies[toCurrency].minorDigits;
  const numerator = BigInt(money.amountMinor) * 10n ** BigInt(toDigits) * factor.numerator;
  const denominator = 10n ** BigInt(fromDigits) * factor.denominator;
  const amountMinor = Number(roundHalfUp(numerator, denominator));
  assertSafeMinor(amountMinor, 'Converted amount exceeds the safe integer range.');
  return { amountMinor, currency: toCurrency };
};

/**
 * Converts send-currency money into `toCurrency`, where `rate` is how many send units buy one `toCurrency` unit.
 * Example: ₦500,000 at "135.42" → ₵3,692.22.
 */
export const convertMoney = (money: Money, toCurrency: CurrencyCode, rate: string): Money => {
  const { numerator, denominator } = parseRate(rate);
  return scaleMoney(money, toCurrency, { numerator: denominator, denominator: numerator });
};

/**
 * Converts across a `Rate` in either direction. A rate reads "1 `toCurrency` = `value` `fromCurrency`",
 * so money in `fromCurrency` is divided by the value and money in `toCurrency` is multiplied by it.
 */
export const convertAtRate = (money: Money, rate: Rate): Money => {
  const ratio = parseRate(rate.value);
  if (money.currency === rate.fromCurrency) {
    return scaleMoney(money, rate.toCurrency, { numerator: ratio.denominator, denominator: ratio.numerator });
  }
  if (money.currency === rate.toCurrency) return scaleMoney(money, rate.fromCurrency, ratio);
  throw new RangeError(`A ${rate.fromCurrency}/${rate.toCurrency} rate cannot convert ${money.currency}.`);
};

const ratioToDecimal = ({ numerator, denominator }: Ratio, scale: number): string => {
  const scaled = roundHalfUp(numerator * 10n ** BigInt(scale), denominator).toString().padStart(scale + 1, '0');
  const whole = scaled.slice(0, scaled.length - scale);
  const fraction = scaled.slice(scaled.length - scale).replace(/0+$/, '').padEnd(2, '0');
  return `${whole}.${fraction}`;
};

const pairMatches = (rate: Rate, a: CurrencyCode, b: CurrencyCode): boolean =>
  (rate.fromCurrency === a && rate.toCurrency === b) || (rate.fromCurrency === b && rate.toCurrency === a);

/**
 * Finds a rate that can convert between `a` and `b` in either direction. Uses a direct rate when one exists,
 * otherwise derives a cross rate through a shared base currency (e.g. GHS ⇄ KES through NGN).
 * Cross rates are oriented so their value is ≥ 1 and rounded half-up to `crossRateScale` places.
 */
export const findRate = (rates: readonly Rate[], a: CurrencyCode, b: CurrencyCode): Rate | null => {
  if (a === b) return null;
  const direct = rates.find((rate) => pairMatches(rate, a, b));
  if (direct) return direct;

  for (const rateA of rates) {
    if (rateA.toCurrency !== a) continue;
    const rateB = rates.find((rate) => rate.fromCurrency === rateA.fromCurrency && rate.toCurrency === b);
    if (!rateB) continue;

    const priceA = parseRate(rateA.value);
    const priceB = parseRate(rateB.value);
    // 1 A = priceA base and 1 B = priceB base, so 1 A = priceA / priceB B.
    const bPerA: Ratio = { numerator: priceA.numerator * priceB.denominator, denominator: priceA.denominator * priceB.numerator };
    const aIsStronger = bPerA.numerator >= bPerA.denominator;
    return aIsStronger
      ? { fromCurrency: b, toCurrency: a, value: ratioToDecimal(bPerA, crossRateScale) }
      : { fromCurrency: a, toCurrency: b, value: ratioToDecimal({ numerator: bPerA.denominator, denominator: bPerA.numerator }, crossRateScale) };
  }
  return null;
};

export type ConversionAmounts = { from: Money; to: Money };

/**
 * Two-way entry for a wallet conversion: the user types either side and the other is derived at `rate`.
 * `amount` must be in `from` or `to`.
 */
export const conversionAmounts = (amount: Money, from: CurrencyCode, to: CurrencyCode, rate: Rate): ConversionAmounts => {
  if (!pairMatches(rate, from, to)) throw new RangeError(`That rate does not convert ${from} to ${to}.`);
  if (amount.currency === from) return { from: amount, to: convertAtRate(amount, rate) };
  if (amount.currency === to) return { from: convertAtRate(amount, rate), to: amount };
  throw new RangeError(`Enter the amount in ${from} or ${to}.`);
};
