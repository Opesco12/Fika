import { currencies } from './currencies';
import type { CurrencyCode } from './types';

/** Longest whole part accepted while typing (keeps amounts well inside the safe integer range). */
const maxWholeDigits = 12;

/**
 * Cleans what the user types into an amount field and groups it: "116200.5" → "116,200.5".
 * Keeps one decimal point, at most the currency's minor digits after it, and drops leading zeros.
 * The result stays a string for Formik; convert with `parseMoney` only on submit or preview.
 */
export const formatAmountInput = (typed: string, currency: CurrencyCode): string => {
  const { minorDigits } = currencies[currency];
  const cleaned = typed.replace(/[^\d.]/g, '');
  if (!cleaned) return '';

  const pointIndex = cleaned.indexOf('.');
  const hasPoint = pointIndex >= 0 && minorDigits > 0;
  const wholeRaw = (hasPoint ? cleaned.slice(0, pointIndex) : cleaned.replace(/\./g, '')).slice(0, maxWholeDigits);
  const fraction = hasPoint ? cleaned.slice(pointIndex + 1).replace(/\./g, '').slice(0, minorDigits) : '';

  const whole = wholeRaw.replace(/^0+(?=\d)/, '') || (hasPoint ? '0' : '');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return hasPoint ? `${grouped}.${fraction}` : grouped;
};
