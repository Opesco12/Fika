import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { motion } from '@/theme';

export type RateLock = {
  /** Whole seconds left, rounded up, so the lock never shows 0:00 while still valid. */
  secondsLeft: number;
  /** 1 → 0 over `motion.rateLockSeconds`. */
  progress: number;
  isExpired: boolean;
};

/** Pure rate-lock state, derived only from the absolute expiry so it stays right after backgrounding. */
export const getRateLockState = (expiresAt: number | undefined, now: number): RateLock => {
  if (!expiresAt) return { secondsLeft: 0, progress: 0, isExpired: true };
  const msLeft = Math.max(0, expiresAt - now);
  const secondsLeft = Math.ceil(msLeft / 1000);
  return {
    secondsLeft,
    progress: Math.min(1, secondsLeft / motion.rateLockSeconds),
    isExpired: msLeft === 0,
  };
};

/** Milliseconds until `secondsLeft` next changes, so ticks land on whole-second boundaries of `expiresAt`. */
export const msUntilNextTick = (expiresAt: number, now: number): number => {
  const msLeft = expiresAt - now;
  if (msLeft <= 0) return 0;
  return msLeft % 1000 || 1000;
};

/**
 * Counts down a quote's rate lock. Pass the quote's `expiresAt`; a new value restarts the lock.
 * Re-renders once a second while locked and immediately when the app returns to the foreground.
 */
export const useRateLock = (expiresAt: number | undefined): RateLock => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!expiresAt) return undefined;

    let timer: ReturnType<typeof setTimeout> | undefined;
    const schedule = () => {
      const current = Date.now();
      setNow(current);
      if (current >= expiresAt) return;
      timer = setTimeout(schedule, msUntilNextTick(expiresAt, current));
    };
    // Sync right away (a new quote can arrive while `now` is stale), then tick on whole seconds.
    timer = setTimeout(schedule, 0);

    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return;
      if (timer) clearTimeout(timer);
      schedule();
    });

    return () => {
      if (timer) clearTimeout(timer);
      subscription.remove();
    };
  }, [expiresAt]);

  return getRateLockState(expiresAt, now);
};
