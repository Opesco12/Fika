import { createMMKV } from 'react-native-mmkv';
import { createJsonStorage } from '@/lib/storage/mmkv';

export const mockDb = createMMKV({ id: 'fika-demo-db' });
const jsonStorage = createJsonStorage<Record<string, unknown>>(mockDb);

export const readDbValue = <T>(key: string): T | null => {
  return jsonStorage.get(key) as T | null;
};

export const writeDbValue = <T>(key: string, value: T): void => {
  jsonStorage.set(key, value);
};

export const removeDbValue = (key: string): void => {
  jsonStorage.remove(key);
};

export const clearMockDb = (): void => {
  mockDb.clearAll();
};
