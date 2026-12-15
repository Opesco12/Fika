import { create } from 'zustand';
import { preferences } from '@/lib/storage/preferences';

type ProfileStore = {
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  hydrate: () => void;
  setProfile: (profile: { firstName: string; lastName: string; email: string }) => void;
  clear: () => void;
};

export const useProfileStore = create<ProfileStore>((set) => ({
  firstName: null,
  lastName: null,
  email: null,
  hydrate: () => set({
    firstName: preferences.get('userFirstName'),
    lastName: preferences.get('userLastName'),
    email: preferences.get('userEmail'),
  }),
  setProfile: (profile) => {
    const normalizedProfile = {
      firstName: profile.firstName.trim().replace(/\s+/g, ' '),
      lastName: profile.lastName.trim().replace(/\s+/g, ' '),
      email: profile.email.trim().toLowerCase(),
    };
    preferences.set('userFirstName', normalizedProfile.firstName);
    preferences.set('userLastName', normalizedProfile.lastName);
    preferences.set('userEmail', normalizedProfile.email);
    set(normalizedProfile);
  },
  clear: () => {
    preferences.remove('userFirstName');
    preferences.remove('userLastName');
    preferences.remove('userEmail');
    set({ firstName: null, lastName: null, email: null });
  },
}));

export { getFirstName, getInitials } from '@/lib/utils/names';
