import type { CurrencyCode } from './types';

export type CurrencyInfo = {
  code: CurrencyCode;
  symbol: string;
  country: string;
  /** ISO 3166-1 alpha-2, shown in currency badges. */
  countryCode: 'NG' | 'GH' | 'KE' | 'ZA';
  minorDigits: number;
  /** Wallet label, e.g. "Naira wallet". */
  walletName: string;
  /** Singular unit name for copy, e.g. "New shilling balance". */
  unitName: string;
};

export const currencies: Record<CurrencyCode, CurrencyInfo> = {
  NGN: { code: 'NGN', symbol: '₦', country: 'Nigeria', countryCode: 'NG', minorDigits: 2, walletName: 'Naira wallet', unitName: 'naira' },
  GHS: { code: 'GHS', symbol: '₵', country: 'Ghana', countryCode: 'GH', minorDigits: 2, walletName: 'Cedi wallet', unitName: 'cedi' },
  KES: { code: 'KES', symbol: 'KSh', country: 'Kenya', countryCode: 'KE', minorDigits: 2, walletName: 'Shilling wallet', unitName: 'shilling' },
  ZAR: { code: 'ZAR', symbol: 'R', country: 'South Africa', countryCode: 'ZA', minorDigits: 2, walletName: 'Rand wallet', unitName: 'rand' },
};

export const currencyInfo = (code: CurrencyCode): CurrencyInfo => currencies[code];
