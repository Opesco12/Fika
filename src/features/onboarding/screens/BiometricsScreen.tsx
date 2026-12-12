import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Icon, Screen } from '@/components/ui';
import { authenticate, completeOnboarding, isAvailable, setBiometricsEnabled } from '@/lib/auth';
import { color, radius, size, space, text } from '@/theme';

export const BiometricsScreen = () => {
  const router = useRouter();
  const [isCheckingAvailability, setIsCheckingAvailability] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>();

  const finishOnboarding = useCallback(async () => {
    setIsSubmitting(true);
    setErrorMessage(undefined);
    try {
      await completeOnboarding();
      router.replace('/(tabs)/home');
    } catch {
      setErrorMessage('We couldn’t finish setup. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }, [router]);

  useEffect(() => {
    let isMounted = true;

    const checkAvailability = async () => {
      const available = await isAvailable();
      if (!isMounted) return;

      setIsCheckingAvailability(false);
      if (!available) void finishOnboarding();
    };

    void checkAvailability();
    return () => {
      isMounted = false;
    };
  }, [finishOnboarding]);

  const handleEnableBiometrics = async () => {
    if (isSubmitting) return;

    setIsSubmitting(true);
    setErrorMessage(undefined);
    try {
      const didAuthenticate = await authenticate('Use biometrics to secure Fika');
      if (!didAuthenticate) {
        setErrorMessage('Biometrics weren’t enabled. Try again or choose Not now.');
        return;
      }

      setBiometricsEnabled(true);
      await completeOnboarding();
      router.replace('/(tabs)/home');
    } catch {
      setErrorMessage('We couldn’t enable biometrics. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isCheckingAvailability) {
    return (
      <Screen scroll={false}>
        <View style={styles.loading} accessibilityLabel="Checking biometric availability">
          <ActivityIndicator color={color.accent.default} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen scroll={false} footer={(
      <>
        {errorMessage ? (
          <Text accessibilityRole="alert" style={[text.caption, styles.error]}>
            {errorMessage}
          </Text>
        ) : null}
        <Button label="Turn on" onPress={() => void handleEnableBiometrics()} loading={isSubmitting} disabled={isSubmitting} />
        <Button label="Not now" variant="ghost" onPress={() => void finishOnboarding()} disabled={isSubmitting} />
      </>
    )}>
      <View style={styles.content}>
        <View style={styles.illustration} accessible={false}>
          <View style={styles.iconTile}>
            <Icon name="biometrics" size={size.biometricIcon} color={color.accent.default} />
          </View>
        </View>
        <View style={styles.copy}>
          <Text accessibilityRole="header" style={[text.title, styles.title]}>
            Turn on biometrics
          </Text>
          <Text style={[text.body, styles.description]}>
            Confirm transfers with your face or fingerprint instead of typing your PIN each time. Your PIN still works as a backup.
          </Text>
        </View>
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.xxxl },
  illustration: {
    width: size.biometricIllustration,
    height: size.biometricIllustration,
    borderRadius: radius.full,
    backgroundColor: color.status.pending.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconTile: {
    width: size.biometricTile,
    height: size.biometricTile,
    borderRadius: radius.default,
    backgroundColor: color.surface.inverse,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: { alignItems: 'center', gap: space.md },
  title: { color: color.text.primary, textAlign: 'center' },
  description: { color: color.text.secondary, textAlign: 'center' },
  error: { color: color.text.danger, textAlign: 'center' },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
