import type { PayoutMethod, RecipientCountry } from "@/lib/api";
import * as Yup from "yup";
import { recipientCountryMeta } from "../format";

const countLocalDigits = (country: RecipientCountry, raw: string): number => {
  let digits = raw.replace(/\D/g, "");
  const dialDigits = recipientCountryMeta(country).dialCode.replace(/\D/g, "");
  if (digits.startsWith(dialDigits)) digits = digits.slice(dialDigits.length);
  return digits.length;
};

export const isAccountNumberLookupReady = (
  country: RecipientCountry,
  payoutMethod: PayoutMethod,
  rawValue: string,
): boolean => {
  const meta = recipientCountryMeta(country);
  const digits =
    payoutMethod === "mobile_money"
      ? countLocalDigits(country, rawValue)
      : rawValue.replace(/\D/g, "").length;
  const min =
    payoutMethod === "mobile_money" ? meta.momoMinDigits : meta.bankMinDigits;
  const max =
    payoutMethod === "mobile_money" ? meta.momoMaxDigits : meta.bankMaxDigits;
  return digits >= min && digits <= max;
};

export const addRecipientSchema = Yup.object({
  country: Yup.mixed<RecipientCountry>().oneOf(["GH", "KE", "ZA"]).required(),
  payoutMethod: Yup.mixed<PayoutMethod>()
    .oneOf(["mobile_money", "bank_account"])
    .required(),
  accountNumber: Yup.string()
    .transform((value: string) => value.trim())
    .required("Enter a number")
    .test(
      "valid-length",
      "That number doesn’t look right",
      function validateLength(value) {
        const { country, payoutMethod } = this.parent as {
          country?: RecipientCountry;
          payoutMethod?: PayoutMethod;
        };
        if (!value || !country || !payoutMethod) return false;
        return isAccountNumberLookupReady(country, payoutMethod, value);
      },
    ),
});

export type AddRecipientValues = Yup.InferType<typeof addRecipientSchema>;
