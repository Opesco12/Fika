import { createMMKVJsonStorage } from './mmkv';

export type PreferenceValues = {
  hasSeenWelcomeAnimation: boolean;
  biometricsEnabled: boolean;
  autoLockSeconds: number;
};

export const preferences = createMMKVJsonStorage<PreferenceValues>('fika-preferences');
