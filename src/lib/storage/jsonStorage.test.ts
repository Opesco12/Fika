import { describe, expect, it } from 'vitest';
import { createJsonStorage } from './jsonStorage';

type TestValues = {
  count: number;
  profile: { name: string };
};

const createMemoryStore = () => {
  const values = new Map<string, string>();

  return {
    values,
    getString: (key: string) => values.get(key),
    set: (key: string, value: string | number | boolean | ArrayBuffer) => {
      if (typeof value === 'string') values.set(key, value);
    },
    remove: (key: string) => values.delete(key),
  };
};

describe('createJsonStorage', () => {
  it('stores and reads typed values', () => {
    const store = createMemoryStore();
    const storage = createJsonStorage<TestValues>(store);

    storage.set('count', 3);
    storage.set('profile', { name: 'Amara' });

    expect(storage.get('count')).toBe(3);
    expect(storage.get('profile')).toEqual({ name: 'Amara' });
  });

  it('returns null for missing values and removes malformed JSON', () => {
    const store = createMemoryStore();
    const storage = createJsonStorage<TestValues>(store);
    store.values.set('count', '{bad json');

    expect(storage.get('profile')).toBeNull();
    expect(storage.get('count')).toBeNull();
    expect(store.values.has('count')).toBe(false);
  });

  it('removes stored values', () => {
    const store = createMemoryStore();
    const storage = createJsonStorage<TestValues>(store);
    storage.set('count', 3);

    storage.remove('count');

    expect(storage.get('count')).toBeNull();
  });
});
