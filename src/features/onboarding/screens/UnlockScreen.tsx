import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter, type Href } from 'expo-router';
import { Button, PinDots, PinPad, Screen } from '@/components/ui';
import { getBiometricsEnabled, isAvailable, takePendingRoute, unlockSession, unlockWithBiometrics, useSessionStore } from '@/lib/auth';
import { color, radius, size, space, text } from '@/theme';
import { getFirstName, getInitials, useProfileStore } from '@/lib/profile/profileStore';

export const UnlockScreen = () => {
  const router = useRouter();
  const isUnlockingRef = useRef(false);
  const [pin, setPin] = useState('');
  const [hasPinError, setHasPinError] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [biometricsEnabled, setBiometricsEnabledState] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>();
  const firstName = useProfileStore((state) => state.firstName);
  const lastName = useProfileStore((state) => state.lastName);

  const handleUnlocked = useCallback(() => {
    const onboardingStep = useSessionStore.getState().onboardingStep;
    const destination = onboardingStep !== 'complete'
      ? '/(onboarding)/biometrics'
      : takePendingRoute() ?? '/(tabs)/home';
    router.replace(destination as Href);
  }, [router]);

  const handleBiometricUnlock = useCallback(async () => {
    if (isUnlockingRef.current) return;
    isUnlockingRef.current = true;
    setIsUnlocking(true);
    try {
      if (await unlockWithBiometrics()) handleUnlocked();
    } finally {
      isUnlockingRef.current = false;
      setIsUnlocking(false);
    }
  }, [handleUnlocked]);

  useEffect(() => {
    let isMounted = true;
    const prepareBiometrics = async () => {
      const enabled = getBiometricsEnabled() && await isAvailable();
      if (!isMounted) return;
      setBiometricsEnabledState(enabled);
      if (enabled) void handleBiometricUnlock();
    };

    void prepareBiometrics();
    return () => {
      isMounted = false;
    };
  }, [handleBiometricUnlock]);

  const handleDigit = (digit: string) => {
    if (isUnlockingRef.current || pin.length >= 4) return;
    setPin((current) => `${current}${digit}`);
    setHasPinError(false);
    setErrorMessage(undefined);
  };

  const handleDelete = () => {
    if (isUnlockingRef.current) return;
    setPin((current) => current.slice(0, -1));
    setHasPinError(false);
    setErrorMessage(undefined);
  };

  const handleUnlock = async () => {
    if (pin.length !== 4 || isUnlockingRef.current) return;
    isUnlockingRef.current = true;
    setIsUnlocking(true);
    setErrorMessage(undefined);
    try {
      const didUnlock = await unlockSession(pin);
      if (didUnlock) {
        handleUnlocked();
        return;
      }

      // TODO(phase 5): Apply the confirm-sheet PIN lockout policy here.
      const attempt = failedAttempts + 1;
      setFailedAttempts(attempt);
      setPin('');
      setHasPinError(true);
      setErrorMessage(`Incorrect PIN. Try again. (${attempt} ${attempt === 1 ? 'attempt' : 'attempts'})`);
    } catch {
      setPin('');
      setHasPinError(true);
      setErrorMessage('We couldn’t unlock Fika. Try again.');
    } finally {
      isUnlockingRef.current = false;
      setIsUnlocking(false);
    }
  };

  const isPinComplete = pin.length === 4;

  return (
    <Screen
      scroll={false}
      backgroundColor={color.bg.dark}
      footer={(
        <>
          {errorMessage ? (
            <Text accessibilityRole="alert" style={[text.caption, styles.error]}>
              {errorMessage}
            </Text>
          ) : null}
          <Button
            label="Unlock"
            variant="accent"
            onPress={() => void handleUnlock()}
            disabled={!isPinComplete || isUnlocking}
            loading={isUnlocking}
          />
        </>
      )}
    >
      <View style={styles.content}>
        <View style={styles.intro}>
          <View accessible={false} style={styles.avatar}>
            <Text style={[text.rowTitle, styles.avatarText]}>{getInitials(`${firstName ?? ''} ${lastName ?? ''}`)}</Text>
          </View>
          <Text accessibilityRole="header" style={[text.tabTitle, styles.title]}>
            Welcome back, {getFirstName(firstName)}
          </Text>
          <Text style={[text.body, styles.description]}>Enter your PIN to unlock Fika</Text>
          <PinDots value={pin} variant="dark" state={hasPinError ? 'error' : 'default'} />
        </View>

        <View style={styles.keypad}>
          <PinPad
            value={pin}
            onDigit={handleDigit}
            onDelete={handleDelete}
            variant="dark"
            leftKey={biometricsEnabled ? {
              accessibilityLabel: 'Unlock with biometrics',
              onPress: () => void handleBiometricUnlock(),
            } : undefined}
          />
        </View>
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  content: { flex: 1, justifyContent: 'space-between', gap: space.xl },
  intro: { alignItems: 'center', gap: space.md },
  avatar: {
    width: size.avatarLg,
    height: size.avatarLg,
    borderRadius: radius.full,
    borderWidth: 2,
    borderColor: color.accent.default,
    backgroundColor: color.surface.inverse,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: color.accent.onDark },
  title: { color: color.text.onDark, textAlign: 'center' },
  description: { color: color.text.onDarkSecondary, textAlign: 'center' },
  keypad: { paddingBottom: space.sm },
  error: { color: color.accent.onDark, textAlign: 'center' },
});
