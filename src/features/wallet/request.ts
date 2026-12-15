import type { Contact } from '@/lib/api';
import { convertAtRate, currencies, findRate, parseMoney, type Money, type Rate } from '@/lib/money';

/** What the payer would pay today for a naira request; null until there is a rate and a positive amount. */
export const estimatePayerAmount = (amount: string, payerCurrency: Contact['currency'], rates: readonly Rate[] | undefined): Money | null => {
  const money = parseMoney(amount, 'NGN');
  if (!money || money.amountMinor <= 0 || !rates) return null;
  const rate = findRate(rates, 'NGN', payerCurrency);
  return rate ? convertAtRate(money, rate) : null;
};

/** First name only, for short copy: "Kofi pays about". */
export const contactFirstName = ({ name }: Contact): string => name.trim().split(/\s+/)[0] ?? name;

/**
 * Explains how the request reaches the payer. Uses the name rather than a pronoun:
 * contacts don't record pronouns, so the copy never guesses.
 */
export const requestDeliveryNote = (contact: Contact): string => {
  const name = contactFirstName(contact);
  const unit = currencies[contact.currency].unitName;
  const delivery = contact.onFika
    ? `${name} gets a notification in Fika.`
    : `${name} isn’t on Fika yet, so ${name} gets a payment link.`;
  return `${delivery} The ${unit} amount is set at today’s rate when ${name} pays.`;
};
