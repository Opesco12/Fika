import { clearSQLiteNamespace, createSQLiteJsonStorage } from '@/lib/storage/sqlite';

const mockDbNamespace = 'fika-demo-db';
const jsonStorage = createSQLiteJsonStorage<Record<string, unknown>>(mockDbNamespace);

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
  clearSQLiteNamespace(mockDbNamespace);
};
