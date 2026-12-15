import * as Yup from 'yup';
import { parseMoney } from '@/lib/money';

export const requestNoteMaxLength = 80;

/** Request money (Screen 18): amounts are what the user gets, always in naira. */
export const requestSchema = Yup.object({
  contactId: Yup.string().required('Choose who to request from'),
  amount: Yup.string()
    .default('')
    .required('Enter an amount to request')
    .test('valid-amount', 'Enter a valid amount', (amount) => parseMoney(amount, 'NGN') !== null)
    .test('positive', 'Enter an amount to request', (amount) => {
      const money = parseMoney(amount, 'NGN');
      return money === null || money.amountMinor > 0;
    }),
  note: Yup.string()
    .default('')
    .transform((value: unknown) => (typeof value === 'string' ? value.replace(/\s+/g, ' ') : value))
    .max(requestNoteMaxLength, `Keep the note to ${requestNoteMaxLength} characters or fewer`),
});

export type RequestValues = Yup.InferType<typeof requestSchema>;
