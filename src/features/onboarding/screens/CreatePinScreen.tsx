import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button, PinDots, PinPad, Screen } from '@/components/ui';
import { createSession, setOnboardingStep, setPin, validatePin, type PinValidationError } from '@/lib/auth';
import { color, space, text } from '@/theme';

type PinStage = 'create' | 'confirm';

const validationMessages: Record<PinValidationError, string> = {
  format: 'Enter a 4-digit PIN.',
  repeated: 'Choose a PIN that doesn’t repeat the same digit.',
  sequence: 'Choose a PIN that isn’t an easy sequence.',
  year: 'Don’t use a year as your PIN.',
};

export const CreatePinScreen = () => {
  const router = useRouter();
  const [stage, setStage] = useState<PinStage>('create');
  const [pin, setPinValue] = useState('');
  const [initialPin, setInitialPin] = useState('');
  const [errorMessage, setErrorMessage] = useState<string>();
  const [isSaving, setIsSaving] = useState(false);

  const handleBack = () => {
    if (stage === 'confirm') {
      setStage('create');
      setPinValue('');
      setInitialPin('');
      setErrorMessage(undefined);
      return;
    }

    if (router.canGoBack()) router.back();
    else router.replace('/(onboarding)/verify');
  };

  const handleDigit = (digit: string) => {
    if (isSaving || pin.length >= 4) return;
    setPinValue((current) => `${current}${digit}`);
    setErrorMessage(undefined);
  };

  const handleDelete = () => {
    if (isSaving) return;
    setPinValue((current) => current.slice(0, -1));
    setErrorMessage(undefined);
  };

  const handleContinue = async () => {
    if (pin.length !== 4 || isSaving) return;

    if (stage === 'create') {
      const validationError = validatePin(pin);
      if (validationError) {
        setErrorMessage(validationMessages[validationError]);
        return;
      }

      setInitialPin(pin);
      setPinValue('');
      setErrorMessage(undefined);
      setStage('confirm');
      return;
    }

    if (pin !== initialPin) {
      setPinValue('');
      setErrorMessage('Those PINs don’t match. Enter your PIN again to confirm.');
      return;
    }

    setIsSaving(true);
    setErrorMessage(undefined);
    try {
      await setPin(pin);
      await createSession();
      await setOnboardingStep('biometrics');
      router.replace('/(onboarding)/biometrics');
    } catch {
      setErrorMessage('We couldn’t save your PIN. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const isPinComplete = pin.length === 4;

  return (
    <Screen onBack={handleBack} footer={(
      <Button
        label={stage === 'create' ? 'Continue' : 'Create PIN'}
        onPress={() => void handleContinue()}
        disabled={!isPinComplete || isSaving}
        loading={isSaving}
      />
    )}>
      <View style={styles.content}>
        <View style={styles.intro}>
          <Text accessibilityRole="header" style={[text.title, styles.title]}>
            {stage === 'create' ? 'Create a PIN' : 'Confirm your PIN'}
          </Text>
          <Text style={[text.body, styles.description]}>
            {stage === 'create'
              ? 'You’ll use this 4-digit PIN to confirm every transfer. Avoid your birthday or 1234.'
              : 'Enter your 4-digit PIN once more to make sure it’s right.'}
          </Text>
        </View>

        <View style={styles.entry}>
          <PinDots value={pin} state={errorMessage ? 'error' : 'default'} />
          {errorMessage ? (
            <Text accessibilityRole="alert" style={[text.caption, styles.error]}>
              {errorMessage}
            </Text>
          ) : null}
        </View>

        <View style={styles.keypad}>
          <PinPad value={pin} onDigit={handleDigit} onDelete={handleDelete} />
        </View>
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  content: { flex: 1, justifyContent: 'space-between', gap: space.xl },
  intro: { gap: space.sm },
  title: { color: color.text.primary },
  description: { color: color.text.secondary },
  entry: { alignItems: 'center', gap: space.md },
  error: { color: color.text.danger, textAlign: 'center' },
  keypad: { paddingBottom: space.sm },
});
