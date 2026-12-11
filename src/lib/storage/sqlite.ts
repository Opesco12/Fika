import Storage from 'expo-sqlite/kv-store';
import { createJsonStorage } from './jsonStorage';
import type { JsonStorage } from './jsonStorage';

export { createJsonStorage } from './jsonStorage';
export type { JsonStorage } from './jsonStorage';

const namespacedKey = (namespace: string, key: string): string => `${namespace}:${key}`;

export const createSQLiteJsonStorage = <T extends object>(namespace: string): JsonStorage<T> =>
  createJsonStorage<T>({
    getString: (key) => Storage.getItemSync(namespacedKey(namespace, key)) ?? undefined,
    set: (key, value) => Storage.setItemSync(namespacedKey(namespace, key), value),
    remove: (key) => {
      Storage.removeItemSync(namespacedKey(namespace, key));
    },
  });

export const clearSQLiteNamespace = (namespace: string): void => {
  const prefix = `${namespace}:`;
  Storage.getAllKeysSync()
    .filter((key) => key.startsWith(prefix))
    .forEach((key) => {
      Storage.removeItemSync(key);
    });
};
