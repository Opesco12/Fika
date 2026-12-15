import * as Yup from 'yup';
import { currencies, formatMoney, parseMoney, type CurrencyCode, type Money, type Rate } from '@/lib/money';
import { previewConversion, type ConvertSide } from '../conversion';

const currencyCodes: CurrencyCode[] = ['NGN', 'GHS', 'KES', 'ZAR'];

/** Live values the schema needs but the form doesn't own. Pass with Formik's `validateYupSchema`. */
export type ConvertSchemaContext = {
  rate?: Rate;
  fromBalance?: Money;
};

export const convertSchema = Yup.object({
  from: Yup.mixed<CurrencyCode>().oneOf(currencyCodes).required(),
  to: Yup.mixed<CurrencyCode>()
    .oneOf(currencyCodes)
    .required()
    .notOneOf([Yup.ref('from')], 'Choose two different wallets'),
  side: Yup.mixed<ConvertSide>().oneOf(['from', 'to']).required(),
  amount: Yup.string()
    .default('')
    .required('Enter an amount to convert')
    .test('valid-amount', 'Enter a valid amount', function (amount) {
      const { side, from, to } = this.parent as { side: ConvertSide; from: CurrencyCode; to: CurrencyCode };
      return parseMoney(amount, side === 'from' ? from : to) !== null;
    })
    .test('positive', 'Enter an amount to convert', function (amount) {
      const { side, from, to } = this.parent as { side: ConvertSide; from: CurrencyCode; to: CurrencyCode };
      const money = parseMoney(amount, side === 'from' ? from : to);
      return money === null || money.amountMinor > 0;
    })
    .test('within-balance', 'Not enough money', function (amount) {
      const { rate, fromBalance } = (this.options.context ?? {}) as ConvertSchemaContext;
      const { side, from, to } = this.parent as { side: ConvertSide; from: CurrencyCode; to: CurrencyCode };
      if (!rate || !fromBalance) return true;
      const preview = previewConversion({ amount, side, from, to, rate });
      if (!preview || preview.from.amountMinor <= fromBalance.amountMinor) return true;
      const over = { amountMinor: preview.from.amountMinor - fromBalance.amountMinor, currency: from };
      return this.createError({ message: `That’s ${formatMoney(over)} more than your ${currencies[from].walletName} holds.` });
    }),
});

export type ConvertValues = Yup.InferType<typeof convertSchema>;
