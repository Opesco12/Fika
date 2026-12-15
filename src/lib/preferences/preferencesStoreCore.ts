import { create } from "zustand";

export type HideBalancesStorage = {
  get: (key: "hideBalances") => boolean | null;
  set: (key: "hideBalances", value: boolean) => void;
  remove: (key: "hideBalances") => void;
};

export type PreferencesStoreState = {
  hideBalances: boolean;
  hydrate: () => void;
  setHideBalances: (hidden: boolean) => void;
  toggleHideBalances: () => void;
  clear: () => void;
};

export const createPreferencesStore = (storage: HideBalancesStorage) =>
  create<PreferencesStoreState>((set, get) => ({
    hideBalances: false,
    hydrate: () => {
      set({ hideBalances: storage.get("hideBalances") ?? false });
    },
    setHideBalances: (hidden) => {
      storage.set("hideBalances", hidden);
      set({ hideBalances: hidden });
    },
    toggleHideBalances: () => {
      const next = !get().hideBalances;
      storage.set("hideBalances", next);
      set({ hideBalances: next });
    },
    clear: () => {
      storage.remove("hideBalances");
      set({ hideBalances: false });
    },
  }));
