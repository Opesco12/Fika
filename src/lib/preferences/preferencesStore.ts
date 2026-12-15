import { preferences } from "@/lib/storage/preferences";
import { createPreferencesStore } from "./preferencesStoreCore";

export const usePreferencesStore = createPreferencesStore(preferences);
