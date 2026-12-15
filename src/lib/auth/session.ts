import * as Crypto from "expo-crypto";
import { preferences } from "@/lib/storage/preferences";
import { getSecret, removeSecret, setSecret } from "@/lib/storage/secrets";
import { authenticate } from "./biometrics";
import { hasPin, verifyPin } from "./pin";
import { useSessionStore } from "./sessionStore";
import { usePreferencesStore } from "@/lib/preferences";
import { useProfileStore } from "@/lib/profile/profileStore";
import type { OnboardingStep } from "./types";

export const defaultAutoLockSeconds = 60;

export const hydrateSession = async (): Promise<void> => {
  let onboardingStep: OnboardingStep = "welcome";
  try {
    onboardingStep = preferences.get("onboardingStep") ?? "welcome";
    const [sessionToken, pinExists] = await Promise.all([
      getSecret("sessionToken"),
      hasPin(),
    ]);
    const status = sessionToken !== null && pinExists ? "locked" : "signedOut";
    useSessionStore.getState().hydrate({ status, onboardingStep });
  } catch (error) {
    useSessionStore.getState().hydrate({ status: "signedOut", onboardingStep });
    throw error;
  }
};

export const setOnboardingStep = async (
  step: OnboardingStep,
): Promise<void> => {
  preferences.set("onboardingStep", step);
  useSessionStore.getState().setOnboardingStep(step);
};

export const createSession = async (): Promise<void> => {
  await setSecret("sessionToken", Crypto.randomUUID());
  useSessionStore.getState().startSession();
};

export const completeOnboarding = async (): Promise<void> => {
  preferences.set("onboardingStep", "complete");
  useSessionStore.getState().completeOnboarding();
};

export const lockSession = (): void => {
  useSessionStore.getState().lock();
};

export const unlockSession = async (pin: string): Promise<boolean> => {
  if (useSessionStore.getState().status !== "locked") return false;
  const isValidPin = await verifyPin(pin);
  if (!isValidPin) return false;
  useSessionStore.getState().unlock();
  return true;
};

export const unlockWithBiometrics = async (): Promise<boolean> => {
  if (useSessionStore.getState().status !== "locked" || !getBiometricsEnabled())
    return false;
  if (!(await authenticate("Unlock Fika"))) return false;
  useSessionStore.getState().unlock();
  return true;
};

export const clearSession = async (): Promise<void> => {
  await removeSecret("sessionToken");
  useProfileStore.getState().clear();
  usePreferencesStore.getState().clear();
  useSessionStore
    .getState()
    .hydrate({ status: "signedOut", onboardingStep: "welcome" });
};

export const getAutoLockSeconds = (): number =>
  preferences.get("autoLockSeconds") ?? defaultAutoLockSeconds;

export const setAutoLockSeconds = (seconds: number): void => {
  if (!Number.isFinite(seconds) || seconds < 0)
    throw new RangeError("Auto-lock duration must be zero or greater.");
  preferences.set("autoLockSeconds", seconds);
};

export const getBiometricsEnabled = (): boolean =>
  preferences.get("biometricsEnabled") ?? false;

export const setBiometricsEnabled = (enabled: boolean): void => {
  preferences.set("biometricsEnabled", enabled);
};
