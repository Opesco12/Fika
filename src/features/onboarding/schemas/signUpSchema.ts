import * as Yup from 'yup';
import type { OnboardingCountry } from '@/lib/api/types';

const phonePatterns: Record<OnboardingCountry, RegExp> = {
  NG: /^[789]\d{9}$/,
  GH: /^[235]\d{8}$/,
  KE: /^[17]\d{8}$/,
  ZA: /^[678]\d{8}$/,
};

const phoneLengths: Record<OnboardingCountry, number> = {
  NG: 10,
  GH: 9,
  KE: 9,
  ZA: 9,
};

export const signUpSchema = Yup.object({
  firstName: Yup.string()
    .transform((value: unknown) => typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : value)
    .min(1, 'Enter your first name')
    .max(60, 'First name must be 60 characters or fewer')
    .required('Enter your first name'),
  lastName: Yup.string()
    .transform((value: unknown) => typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : value)
    .min(1, 'Enter your last name')
    .max(60, 'Last name must be 60 characters or fewer')
    .required('Enter your last name'),
  email: Yup.string()
    .transform((value: unknown) => typeof value === 'string' ? value.trim().toLowerCase() : value)
    .email('Enter a valid email address')
    .max(254, 'Email address is too long')
    .required('Enter your email address'),
  acceptedTerms: Yup.boolean()
    .oneOf([true], 'Accept the Terms and Privacy Policy to continue')
    .required('Accept the Terms and Privacy Policy to continue'),
  country: Yup.mixed<OnboardingCountry>()
    .oneOf(['NG', 'GH', 'KE', 'ZA'], 'Choose your country')
    .required('Choose your country'),
  phone: Yup.string()
    .transform((value: unknown) => typeof value === 'string' ? value.replace(/\D/g, '') : value)
    .required('Enter your phone number')
    .test('country-phone', 'Enter a valid phone number for this country', function (phone) {
      const country = this.parent.country as OnboardingCountry | undefined;
      if (!country || !phone) return true;
      return phone.length === phoneLengths[country] && phonePatterns[country].test(phone);
    }),
});

export type SignUpValues = Yup.InferType<typeof signUpSchema>;
