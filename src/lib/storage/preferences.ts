import type { OnboardingStep } from "@/lib/auth/types";
import type { PinAttemptRecord } from "@/lib/auth/pinLockoutCore";
import type { OnboardingCountry } from "@/lib/api/types";
import { createSQLiteJsonStorage } from "./sqlite";

export type PreferenceValues = {
  hideBalances: boolean;
  biometricsEnabled: boolean;
  autoLockSeconds: number;
  onboardingStep: OnboardingStep;
  storageResetVersion: number;
  pinLockout: PinAttemptRecord;
  userFirstName: string;
  userLastName: string;
  userEmail: string;
  pendingSignup: {
    firstName: string;
    lastName: string;
    email: string;
    country: OnboardingCountry;
    phone: string;
    displayPhone: string;
  };
};

export const preferences =
  createSQLiteJsonStorage<PreferenceValues>("fika-preferences");
