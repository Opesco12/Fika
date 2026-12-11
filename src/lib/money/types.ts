export type CurrencyCode = 'NGN' | 'GHS' | 'KES' | 'ZAR';

export type Money = {
  amountMinor: number;
  currency: CurrencyCode;
};

export type Rate = {
  fromCurrency: CurrencyCode;
  toCurrency: CurrencyCode;
  value: string;
};
