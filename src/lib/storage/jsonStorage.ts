type StringStore = {
  getString: (key: string) => string | null | undefined;
  set: (key: string, value: string) => void;
  remove: (key: string) => void;
};

export type JsonStorage<T extends object> = {
  get: <K extends keyof T & string>(key: K) => T[K] | null;
  set: <K extends keyof T & string>(key: K, value: T[K]) => void;
  remove: <K extends keyof T & string>(key: K) => void;
};

export const createJsonStorage = <T extends object>(store: StringStore): JsonStorage<T> => ({
  get: <K extends keyof T & string>(key: K): T[K] | null => {
    const serialized = store.getString(key);
    if (serialized == null) return null;

    try {
      return JSON.parse(serialized) as T[K];
    } catch {
      store.remove(key);
      return null;
    }
  },
  set: <K extends keyof T & string>(key: K, value: T[K]): void => {
    const serialized = JSON.stringify(value);
    if (serialized === undefined) throw new TypeError(`Value for "${key}" is not JSON serializable.`);
    store.set(key, serialized);
  },
  remove: (key) => {
    store.remove(key);
  },
});
