import * as Crypto from 'expo-crypto';
import { getSecret, removeSecret, setSecret } from '@/lib/storage/secrets';
import { createPinService } from './pinCore';

// Demo-only local verification for this frontend portfolio app; it is not payment authorization.
const pinService = createPinService({
  randomBytes: Crypto.getRandomBytesAsync,
  digest: (value) => Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, value),
  getStoredRecord: () => getSecret('pinHash'),
  setStoredRecord: (value) => setSecret('pinHash', value),
  removeStoredRecord: () => removeSecret('pinHash'),
});

export const setPin = pinService.setPin;
export const verifyPin = pinService.verifyPin;
export const hasPin = pinService.hasPin;
export const clearPin = pinService.clearPin;
