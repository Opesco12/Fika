import { beforeEach, describe, expect, it } from 'vitest';
import { initialSessionSnapshot, useSessionStore } from './sessionStore';

describe('session store', () => {
  beforeEach(() => {
    useSessionStore.setState(initialSessionSnapshot);
  });

  it('starts in loading and hydrates to signed out with the saved onboarding step', () => {
    expect(useSessionStore.getState().status).toBe('loading');

    useSessionStore.getState().hydrate({ status: 'signedOut', onboardingStep: 'verify' });

    expect(useSessionStore.getState()).toMatchObject({ status: 'signedOut', onboardingStep: 'verify' });
  });

  it('transitions through a fresh session, completion, lock, and unlock', () => {
    const session = useSessionStore.getState();
    session.startSession();
    expect(useSessionStore.getState().status).toBe('unlocked');

    useSessionStore.getState().completeOnboarding();
    expect(useSessionStore.getState()).toMatchObject({ status: 'unlocked', onboardingStep: 'complete' });

    useSessionStore.getState().lock();
    expect(useSessionStore.getState().status).toBe('locked');
    useSessionStore.getState().unlock();
    expect(useSessionStore.getState().status).toBe('unlocked');
  });

  it('does not unlock a signed-out session', () => {
    useSessionStore.getState().hydrate({ status: 'signedOut', onboardingStep: 'welcome' });
    useSessionStore.getState().unlock();
    expect(useSessionStore.getState().status).toBe('signedOut');
  });
});
