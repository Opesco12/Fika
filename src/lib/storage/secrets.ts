import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const secretStorageKeys = {
  pinHash: 'fika.pin-hash',
  sessionToken: 'fika.session-token',
} as const;

export type SecretKey = keyof typeof secretStorageKeys;

const assertSecureStorageSupported = (): void => {
  if (Platform.OS === 'web') {
    throw new Error('Secure storage is available on iOS and Android only.');
  }
};

export const getSecret = async (key: SecretKey): Promise<string | null> => {
  assertSecureStorageSupported();
  return SecureStore.getItemAsync(secretStorageKeys[key]);
};

export const setSecret = async (key: SecretKey, value: string): Promise<void> => {
  assertSecureStorageSupported();
  await SecureStore.setItemAsync(secretStorageKeys[key], value);
};

export const removeSecret = async (key: SecretKey): Promise<void> => {
  assertSecureStorageSupported();
  await SecureStore.deleteItemAsync(secretStorageKeys[key]);
};
