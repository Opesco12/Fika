import type { PayoutMethod, Recipient, RecipientCountry } from "@/lib/api";
import type { CurrencyCode } from "@/lib/money";

export type RecipientCountryMeta = {
  code: RecipientCountry;
  name: string;
  currency: Exclude<CurrencyCode, "NGN">;
  dialCode: string;
  momoPlaceholder: string;
  bankPlaceholder: string;
  momoMinDigits: number;
  momoMaxDigits: number;
  bankMinDigits: number;
  bankMaxDigits: number;
};

export const recipientCountries: readonly RecipientCountryMeta[] = [
  {
    code: "GH",
    name: "Ghana",
    currency: "GHS",
    dialCode: "+233",
    momoPlaceholder: "+233 24 555 0192",
    bankPlaceholder: "1021 4477 0915",
    momoMinDigits: 9,
    momoMaxDigits: 12,
    bankMinDigits: 8,
    bankMaxDigits: 16,
  },
  {
    code: "KE",
    name: "Kenya",
    currency: "KES",
    dialCode: "+254",
    momoPlaceholder: "+254 712 450 302",
    bankPlaceholder: "0110 2938 4410",
    momoMinDigits: 9,
    momoMaxDigits: 12,
    bankMinDigits: 8,
    bankMaxDigits: 16,
  },
  {
    code: "ZA",
    name: "South Africa",
    currency: "ZAR",
    dialCode: "+27",
    momoPlaceholder: "+27 82 431 2093",
    bankPlaceholder: "6230 4412 093",
    momoMinDigits: 9,
    momoMaxDigits: 11,
    bankMinDigits: 8,
    bankMaxDigits: 14,
  },
] as const;

export const recipientCountryMeta = (
  country: RecipientCountry,
): RecipientCountryMeta =>
  recipientCountries.find((item) => item.code === country) ??
  recipientCountries[0];

export const recipientCountryName = (country: RecipientCountry): string =>
  recipientCountryMeta(country).name;

export const recipientCurrency = (
  country: RecipientCountry,
): Exclude<CurrencyCode, "NGN"> => recipientCountryMeta(country).currency;

export const payoutMethodLabel = (method: PayoutMethod): string =>
  method === "mobile_money" ? "Mobile money" : "Bank account";

export const payoutMethodShortSpeed = (method: PayoutMethod): string =>
  method === "mobile_money" ? "Usually minutes" : "Same day";

export const payoutArrivalLabel = (method: PayoutMethod): string =>
  method === "mobile_money" ? "Usually within minutes" : "Same day";

/** Masks stored numbers for lists and summaries (MONEY.md §7): `+233 24 ••• 5871` or `••• 4410`. */
export const maskAccountNumber = (
  accountNumber: string,
  payoutMethod: PayoutMethod,
): string => {
  const trimmed = accountNumber.trim();
  const digits = trimmed.replace(/\D/g, "");
  if (digits.length < 4) return trimmed;
  const lastFour = digits.slice(-4);

  if (payoutMethod === "bank_account") return `••• ${lastFour}`;

  const intlMatch = trimmed.match(/^(\+\d{2,3})\s*(\d{1,2})/);
  if (intlMatch) return `${intlMatch[1]} ${intlMatch[2]} ••• ${lastFour}`;
  return `••• ${lastFour}`;
};

export const formatRecipientSubtitle = (
  recipient: Pick<Recipient, "payoutMethod" | "accountNumber">,
): string =>
  `${payoutMethodLabel(recipient.payoutMethod)} · ${maskAccountNumber(recipient.accountNumber, recipient.payoutMethod)}`;

export const filterRecipients = (
  recipients: readonly Recipient[],
  query: string,
): Recipient[] => {
  const normalized = query.trim().toLocaleLowerCase();
  if (!normalized) return [...recipients];
  const queryDigits = normalized.replace(/\D/g, "");

  return recipients.filter((recipient) => {
    const searchable = [
      recipient.name,
      recipient.accountNumber,
      recipientCountryName(recipient.country),
      payoutMethodLabel(recipient.payoutMethod),
      recipient.city ?? "",
    ]
      .join(" ")
      .toLocaleLowerCase();

    if (searchable.includes(normalized)) return true;
    if (queryDigits.length >= 2) {
      const accountDigits = recipient.accountNumber.replace(/\D/g, "");
      if (accountDigits.includes(queryDigits)) return true;
    }
    return false;
  });
};
