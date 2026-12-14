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

export const getFirstName = (name: string | null | undefined): string =>
  name?.trim().split(/\s+/)[0] || 'there';

export const getInitials = (name: string | null | undefined): string => {
  const parts = name?.trim().split(/\s+/).filter(Boolean) ?? [];
  if (parts.length === 0) return 'F';
  return parts.length === 1
    ? (parts[0]?.slice(0, 1) ?? 'F').toUpperCase()
    : `${parts[0]?.[0] ?? ''}${parts[parts.length - 1]?.[0] ?? ''}`.toUpperCase();
};
