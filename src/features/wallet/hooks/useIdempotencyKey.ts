import { useState } from 'react';
import * as Crypto from 'expo-crypto';

/**
 * One UUID per money movement: reused for every retry so the API never moves money twice (MONEY.md §5).
 * Call `renew` only after the movement succeeded or the user abandoned it.
 */
export const useIdempotencyKey = () => {
  const [key, setKey] = useState(() => Crypto.randomUUID());
  return { key, renew: () => setKey(Crypto.randomUUID()) };
};
