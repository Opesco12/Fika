import type { CurrencyCode } from './types';

export type CurrencyInfo = {
  code: CurrencyCode;
  symbol: string;
  country: string;
  minorDigits: number;
};

export const currencies: Record<CurrencyCode, CurrencyInfo> = {
  NGN: { code: 'NGN', symbol: '₦', country: 'Nigeria', minorDigits: 2 },
  GHS: { code: 'GHS', symbol: '₵', country: 'Ghana', minorDigits: 2 },
  KES: { code: 'KES', symbol: 'KSh', country: 'Kenya', minorDigits: 2 },
  ZAR: { code: 'ZAR', symbol: 'R', country: 'South Africa', minorDigits: 2 },
};

export const currencyInfo = (code: CurrencyCode): CurrencyInfo => currencies[code];
