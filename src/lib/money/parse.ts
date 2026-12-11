import { currencies } from './currencies';
import type { CurrencyCode, Money } from './types';

export const parseMoney = (value: string, currency: CurrencyCode): Money | null => {
  const { minorDigits } = currencies[currency];
  const normalized = value.trim().replace(/[\u00a0\s]/g, '');
  if (!normalized) return null;

  const fractionPattern = minorDigits > 0 ? `(?:\\.(\\d{1,${minorDigits}}))?` : '';
  const match = normalized.match(new RegExp(`^(-?)(?:(\\d{1,3}(?:,\\d{3})+|\\d+))${fractionPattern}$`));
  if (!match) return null;

  const sign = match[1] === '-' ? -1n : 1n;
  const whole = BigInt(match[2].replace(/,/g, ''));
  const fractionText = minorDigits > 0 ? (match[3] ?? '').padEnd(minorDigits, '0') : '';
  const factor = 10n ** BigInt(minorDigits);
  const fraction = fractionText ? BigInt(fractionText) : 0n;
  const amountMinor = sign * (whole * factor + fraction);
  const numericAmount = Number(amountMinor);

  if (!Number.isSafeInteger(numericAmount)) return null;
  return { amountMinor: numericAmount, currency };
};
