import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { clearSQLiteNamespace } from './sqlite';
import { preferences } from './preferences';

const currentResetVersion = 2;
const appSQLiteNamespaces = ['fika-preferences', 'fika-demo-db'];
const secureStoreKeys = ['fika.pin-hash', 'fika.session-token'];

export const resetLegacyDataIfNeeded = async (): Promise<void> => {
  if (preferences.get('storageResetVersion') === currentResetVersion) return;

  appSQLiteNamespaces.forEach(clearSQLiteNamespace);

  if (Platform.OS !== 'web') {
    await Promise.all(secureStoreKeys.map((key) => SecureStore.deleteItemAsync(key)));
  }

  preferences.set('storageResetVersion', currentResetVersion);
};
