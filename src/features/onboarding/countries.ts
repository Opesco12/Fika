import type { OnboardingCountry } from '@/lib/api/types';

export type CountryOption = {
  code: OnboardingCountry;
  name: string;
  dialCode: string;
  subtitle: string;
  phoneExample: string;
};

export const onboardingCountries: readonly CountryOption[] = [
  { code: 'NG', name: 'Nigeria', dialCode: '+234', subtitle: 'Naira · NG', phoneExample: '803 123 4567' },
  { code: 'GH', name: 'Ghana', dialCode: '+233', subtitle: 'Cedi · GH', phoneExample: '24 123 4567' },
  { code: 'KE', name: 'Kenya', dialCode: '+254', subtitle: 'Shilling · KE', phoneExample: '712 345 678' },
  { code: 'ZA', name: 'South Africa', dialCode: '+27', subtitle: 'Rand · ZA', phoneExample: '82 123 4567' },
];

export const getCountryOption = (country: OnboardingCountry): CountryOption =>
  onboardingCountries.find((option) => option.code === country) ?? onboardingCountries[0]!;
