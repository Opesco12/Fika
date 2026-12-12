import type { OnboardingStep } from "@/lib/auth/types";
import { createSQLiteJsonStorage } from "./sqlite";

export type PreferenceValues = {
  biometricsEnabled: boolean;
  autoLockSeconds: number;
  onboardingStep: OnboardingStep;
};

export const preferences =
  createSQLiteJsonStorage<PreferenceValues>("fika-preferences");
