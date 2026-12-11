import { createMMKVJsonStorage } from './mmkv';
import type { OnboardingStep } from '@/lib/auth/types';

export type PreferenceValues = {
  hasSeenWelcomeAnimation: boolean;
  biometricsEnabled: boolean;
  autoLockSeconds: number;
  onboardingStep: OnboardingStep;
};

export const preferences = createMMKVJsonStorage<PreferenceValues>('fika-preferences');
