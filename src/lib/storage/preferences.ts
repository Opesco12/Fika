import type { OnboardingStep } from "@/lib/auth/types";
import type { OnboardingCountry } from "@/lib/api/types";
import { createSQLiteJsonStorage } from "./sqlite";

export type PreferenceValues = {
  biometricsEnabled: boolean;
  autoLockSeconds: number;
  onboardingStep: OnboardingStep;
  pendingSignup: { country: OnboardingCountry; phone: string; displayPhone: string };
};

export const preferences =
  createSQLiteJsonStorage<PreferenceValues>("fika-preferences");
