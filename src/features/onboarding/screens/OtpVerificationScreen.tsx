import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Button, OtpInput, Screen } from '@/components/ui';
import { color, size, text } from '@/theme';
import type { OtpChallenge } from '@/lib/api/types';
import { useOtpResendCountdown } from '../hooks/useOtpResendCountdown';

const otpLength = 6;

export type OtpVerificationScreenProps = {
  channel: 'email' | 'phone';
  destination?: string;
  initialExpiresAt?: number;
  initialResendAvailableAt?: number;
  shouldResume: boolean;
  isVerifying: boolean;
  isResending: boolean;
  requestChallenge: () => Promise<OtpChallenge>;
  verifyCode: (code: string) => Promise<unknown>;
  resendCode: () => Promise<OtpChallenge>;
  resetVerification: () => void;
  resetResend: () => void;
  onVerified: () => void | Promise<void>;
  onBack: () => void;
  onEditDestination: () => void;
};

const formatCountdown = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

const getErrorMessage = (error: unknown, fallback: string) =>
  error instanceof Error ? error.message : fallback;

export const OtpVerificationScreen = ({
  channel,
  destination,
  initialExpiresAt,
  initialResendAvailableAt,
  shouldResume,
  isVerifying,
  isResending,
  requestChallenge,
  verifyCode,
  resendCode,
  resetVerification,
  resetResend,
  onVerified,
  onBack,
  onEditDestination,
}: OtpVerificationScreenProps) => {
  const [expiresAt, setExpiresAt] = useState(initialExpiresAt);
  const [resendAvailableAt, setResendAvailableAt] = useState(initialResendAvailableAt);
  const [code, setCode] = useState('');
  const [errorMessage, setErrorMessage] = useState<string>();
  const [hasOtpError, setHasOtpError] = useState(false);
  const [otpFocusRequest, setOtpFocusRequest] = useState(0);
  const [isRestoringChallenge, setIsRestoringChallenge] = useState(shouldResume);
  const countdown = useOtpResendCountdown(resendAvailableAt);
  const hasChallenge = Boolean(destination && expiresAt !== undefined && resendAvailableAt !== undefined);

  useEffect(() => {
    if (!shouldResume) return;
    if (!destination) {
      onBack();
      return;
    }

    let isMounted = true;
    const restore = async () => {
      try {
        const challenge = await requestChallenge();
        if (!isMounted) return;
        setExpiresAt(challenge.expiresAt);
        setResendAvailableAt(challenge.resendAvailableAt);
      } catch {
        if (isMounted) onBack();
      } finally {
        if (isMounted) setIsRestoringChallenge(false);
      }
    };

    void restore();
    return () => {
      isMounted = false;
    };
  }, [destination, onBack, requestChallenge, shouldResume]);

  const handleVerify = async (submittedCode = code) => {
    if (!hasChallenge || submittedCode.length !== otpLength || isVerifying) return;

    setErrorMessage(undefined);
    setHasOtpError(false);
    resetVerification();
    try {
      await verifyCode(submittedCode);
      await onVerified();
    } catch (error: unknown) {
      setCode('');
      setHasOtpError(true);
      setOtpFocusRequest((request) => request + 1);
      setErrorMessage(getErrorMessage(error, `We couldn’t verify that ${channel} code. Try again.`));
      resetVerification();
    }
  };

  const handleCodeChange = (nextCode: string) => {
    setCode(nextCode);
    if (errorMessage) setErrorMessage(undefined);
    if (hasOtpError) setHasOtpError(false);
    if (nextCode.length === otpLength) void handleVerify(nextCode);
  };

  const handleResend = async () => {
    if (!hasChallenge || !countdown.isReady || isResending) return;

    setErrorMessage(undefined);
    resetVerification();
    resetResend();
    try {
      const challenge = await resendCode();
      setExpiresAt(challenge.expiresAt);
      setResendAvailableAt(challenge.resendAvailableAt);
      setCode('');
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error, `We couldn’t resend the ${channel} code. Try again.`));
    }
  };

  const label = channel === 'email' ? 'email address' : 'phone number';

  return (
    <Screen onBack={onBack} footer={(
      <>
        {errorMessage ? (
          <Text accessibilityRole="alert" style={[text.caption, styles.error]}>{errorMessage}</Text>
        ) : null}
        <Button
          label="Verify"
          onPress={() => void handleVerify()}
          loading={isVerifying}
          disabled={!hasChallenge || code.length !== otpLength || isVerifying}
        />
      </>
    )}>
      {isRestoringChallenge ? (
        <View style={styles.restoring} accessibilityLabel={`Restoring ${channel} verification request`}>
          <ActivityIndicator color={color.accent.default} />
        </View>
      ) : hasChallenge ? (
        <>
          <Text accessibilityRole="header" style={[text.title, styles.title]}>Verify your {label}</Text>
          <View style={styles.descriptionRow}>
            <Text style={[text.body, styles.description]}>We sent 6 digits to {destination}.</Text>
            <Pressable
              onPress={onEditDestination}
              accessibilityRole="link"
              accessibilityLabel={`Edit ${label}`}
              style={styles.editLink}
            >
              <Text style={[text.label, styles.editText]}>Edit</Text>
            </Pressable>
          </View>
          <OtpInput
            value={code}
            onChange={handleCodeChange}
            error={hasOtpError}
            disabled={isVerifying}
            autoFocus
            focusRequest={otpFocusRequest}
          />
          {countdown.secondsLeft > 0 ? (
            <Text style={[text.caption, styles.resendCopy]}>
              Didn’t get it? You can resend in{' '}
              <Text style={styles.countdown}>{formatCountdown(countdown.secondsLeft)}</Text>
            </Text>
          ) : (
            <Pressable
              onPress={() => void handleResend()}
              disabled={isResending}
              accessibilityRole="button"
              accessibilityLabel={`Resend ${channel} verification code`}
              accessibilityState={{ disabled: isResending, busy: isResending }}
              style={styles.resendButton}
            >
              <Text style={[text.label, styles.resendText]}>
                {isResending ? 'Sending code…' : 'Resend code'}
              </Text>
            </Pressable>
          )}
        </>
      ) : (
        <>
          <Text accessibilityRole="header" style={[text.title, styles.title]}>Verification unavailable</Text>
          <Text style={[text.body, styles.description]}>
            We couldn’t load your verification request. Go back and try again.
          </Text>
        </>
      )}
    </Screen>
  );
};

const styles = StyleSheet.create({
  title: { color: color.text.primary },
  description: { color: color.text.secondary },
  descriptionRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 4 },
  editLink: { minHeight: size.touchMin, justifyContent: 'center' },
  editText: { color: color.text.primary, textDecorationLine: 'underline' },
  resendCopy: { color: color.text.secondary },
  countdown: { color: color.text.primary, fontWeight: '600' },
  resendButton: { minHeight: size.touchMin, alignSelf: 'flex-start', justifyContent: 'center' },
  resendText: { color: color.text.primary, textDecorationLine: 'underline' },
  error: { color: color.text.danger },
  restoring: { minHeight: size.otpCell, alignItems: 'center', justifyContent: 'center' },
});
