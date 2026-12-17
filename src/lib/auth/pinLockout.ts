import { preferences } from "@/lib/storage/preferences";
import { verifyPin } from "./pin";
import {
  createPinAttemptLimiter,
  type PinLockoutStatus,
  type PinVerificationResult,
} from "./pinLockoutCore";

const limiter = createPinAttemptLimiter({
  getRecord: () => preferences.get("pinLockout"),
  setRecord: (record) => preferences.set("pinLockout", record),
  clearRecord: () => preferences.remove("pinLockout"),
});

export const getPinLockoutStatus = (at?: number): PinLockoutStatus =>
  limiter.getStatus(at);

export const resetPinLockout = (): void => {
  limiter.reset();
};

export const verifyPinWithLockout = (
  pin: string,
  at?: number,
): Promise<PinVerificationResult> => limiter.verifyWithLimit(pin, verifyPin, at);
