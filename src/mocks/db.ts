import { createMMKV } from 'react-native-mmkv';

export const mockDb = createMMKV({ id: 'fika-demo-db' });

export const readDbValue = <T>(key: string): T | null => {
  const serialized = mockDb.getString(key);
  if (!serialized) return null;

  try {
    return JSON.parse(serialized) as T;
  } catch {
    mockDb.remove(key);
    return null;
  }
};

export const writeDbValue = <T>(key: string, value: T): void => {
  mockDb.set(key, JSON.stringify(value));
};

export const removeDbValue = (key: string): void => {
  mockDb.remove(key);
};

export const clearMockDb = (): void => {
  mockDb.clearAll();
};
