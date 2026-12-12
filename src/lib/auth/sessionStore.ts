import { create } from 'zustand';
import type { OnboardingStep, SessionStatus } from './types';

export type SessionSnapshot = {
  status: SessionStatus;
  onboardingStep: OnboardingStep;
};

type SessionStore = SessionSnapshot & {
  hydrate: (snapshot: SessionSnapshot) => void;
  setOnboardingStep: (step: OnboardingStep) => void;
  startSession: () => void;
  completeOnboarding: () => void;
  lock: () => void;
  unlock: () => void;
};

export const initialSessionSnapshot: SessionSnapshot = {
  status: 'loading',
  onboardingStep: 'welcome',
};

export const useSessionStore = create<SessionStore>((set) => ({
  ...initialSessionSnapshot,
  hydrate: (snapshot) => set(snapshot),
  setOnboardingStep: (onboardingStep) => set({ onboardingStep }),
  startSession: () => set({ status: 'unlocked' }),
  completeOnboarding: () => set({ status: 'unlocked', onboardingStep: 'complete' }),
  lock: () => set((state) => state.status === 'unlocked' ? { status: 'locked' } : state),
  unlock: () => set((state) => state.status === 'locked' ? { status: 'unlocked' } : state),
}));
