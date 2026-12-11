import { createMMKV } from 'react-native-mmkv';
import { createJsonStorage } from './jsonStorage';
import type { JsonStorage } from './jsonStorage';

export { createJsonStorage } from './jsonStorage';
export type { JsonStorage } from './jsonStorage';

export const createMMKVJsonStorage = <T extends object>(id: string): JsonStorage<T> =>
  createJsonStorage<T>(createMMKV({ id }));
