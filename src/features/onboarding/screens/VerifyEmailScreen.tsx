import { useCallback, useMemo } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { preferences } from '@/lib/storage/preferences';
import { setOnboardingStep } from '@/lib/auth';
import {
  useResendEmailOtp,
  useStartEmailVerification,
  useVerifyEmailOtp,
} from '../api';
import { OtpVerificationScreen } from './OtpVerificationScreen';

const readParam = (param: string | string[] | undefined) =>
  Array.isArray(param) ? param[0] : param;

const parseTimestamp = (param: string | string[] | undefined) => {
  const value = readParam(param);
  if (!value) return undefined;
  const timestamp = Number(value);
  return Number.isFinite(timestamp) ? timestamp : undefined;
};

export const VerifyEmailScreen = () => {
  const router = useRouter();
  const params = useLocalSearchParams<{
    email?: string | string[];
    expiresAt?: string | string[];
    resendAvailableAt?: string | string[];
    resume?: string | string[];
  }>();
  const signup = useMemo(() => preferences.get('pendingSignup'), []);
  const startVerification = useStartEmailVerification();
  const startVerificationRequest = startVerification.mutateAsync;
  const verifyOtp = useVerifyEmailOtp();
  const resendOtp = useResendEmailOtp();
  const shouldResume = readParam(params.resume) === '1';
  const destination = readParam(params.email) ?? signup?.email;

  const requestChallenge = useCallback(() => {
    if (!signup) throw new Error('Signup details are missing.');
    return startVerificationRequest({ email: signup.email });
  }, [signup, startVerificationRequest]);

  const handleBack = useCallback(() => {
    preferences.remove('pendingSignup');
    void setOnboardingStep('sign-up');
    if (router.canGoBack()) router.back();
    else router.replace('/(onboarding)/sign-up');
  }, [router]);

  const handleVerified = useCallback(async () => {
    const pendingSignup = preferences.get('pendingSignup');
    if (!pendingSignup) {
      router.replace('/(onboarding)/sign-up');
      return;
    }
    await setOnboardingStep('verify');
    router.replace({
      pathname: '/(onboarding)/verify',
      params: { phone: pendingSignup.displayPhone, resume: '1' },
    });
  }, [router]);

  return (
    <OtpVerificationScreen
      channel="email"
      destination={destination}
      initialExpiresAt={parseTimestamp(params.expiresAt)}
      initialResendAvailableAt={parseTimestamp(params.resendAvailableAt)}
      shouldResume={shouldResume}
      isVerifying={verifyOtp.isPending}
      isResending={resendOtp.isPending}
      requestChallenge={requestChallenge}
      verifyCode={verifyOtp.mutateAsync}
      resendCode={resendOtp.mutateAsync}
      resetVerification={verifyOtp.reset}
      resetResend={resendOtp.reset}
      onVerified={handleVerified}
      onBack={handleBack}
      onEditDestination={handleBack}
    />
  );
};
