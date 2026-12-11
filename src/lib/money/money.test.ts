import { describe, expect, it } from 'vitest';
import { convertMoney } from './convert';
import { formatMoney } from './format';
import { parseMoney } from './parse';

describe('formatMoney', () => {
  it('formats grouped minor units with currency symbols', () => {
    expect(formatMoney({ amountMinor: 50150000, currency: 'NGN' })).toBe('₦501,500.00');
    expect(formatMoney({ amountMinor: 2500000, currency: 'KES' })).toBe('KSh25,000.00');
    expect(formatMoney({ amountMinor: -350000, currency: 'ZAR' })).toBe('−R3,500.00');
  });

  it('can omit decimal digits', () => {
    expect(formatMoney({ amountMinor: 369222, currency: 'GHS' }, { decimals: false })).toBe('₵3,692');
  });
});

describe('parseMoney', () => {
  it('parses grouped user input without floating point math', () => {
    expect(parseMoney('501,500.00', 'NGN')).toEqual({ amountMinor: 50150000, currency: 'NGN' });
    expect(parseMoney('18.2', 'KES')).toEqual({ amountMinor: 1820, currency: 'KES' });
  });

  it('rejects malformed grouping and excess decimal digits', () => {
    expect(parseMoney('50,15.00', 'NGN')).toBeNull();
    expect(parseMoney('1.005', 'GHS')).toBeNull();
  });
});

describe('convertMoney', () => {
  it('converts using a decimal string rate and rounds half up', () => {
    expect(convertMoney({ amountMinor: 50000000, currency: 'NGN' }, 'GHS', '135.42')).toEqual({ amountMinor: 369222, currency: 'GHS' });
    expect(convertMoney({ amountMinor: 1, currency: 'NGN' }, 'GHS', '2')).toEqual({ amountMinor: 1, currency: 'GHS' });
  });

  it('rejects zero and malformed exchange rates', () => {
    expect(() => convertMoney({ amountMinor: 100, currency: 'NGN' }, 'GHS', '0')).toThrow(RangeError);
    expect(() => convertMoney({ amountMinor: 100, currency: 'NGN' }, 'GHS', '1e2')).toThrow(RangeError);
  });
});
