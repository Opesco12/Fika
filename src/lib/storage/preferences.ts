import { createSQLiteJsonStorage } from './sqlite';
import type { OnboardingStep } from '@/lib/auth/types';

export type PreferenceValues = {
  hasSeenWelcomeAnimation: boolean;
  biometricsEnabled: boolean;
  autoLockSeconds: number;
  onboardingStep: OnboardingStep;
};

export const preferences = createSQLiteJsonStorage<PreferenceValues>('fika-preferences');
