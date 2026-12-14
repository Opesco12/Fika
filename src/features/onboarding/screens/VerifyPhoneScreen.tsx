import { useCallback, useMemo } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { preferences } from '@/lib/storage/preferences';
import { setOnboardingStep } from '@/lib/auth';
import { useProfileStore } from '@/lib/profile/profileStore';
import {
  useResendPhoneOtp,
  useStartPhoneVerification,
  useVerifyPhoneOtp,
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

export const VerifyPhoneScreen = () => {
  const router = useRouter();
  const params = useLocalSearchParams<{
    phone?: string | string[];
    expiresAt?: string | string[];
    resendAvailableAt?: string | string[];
    resume?: string | string[];
  }>();
  const signup = useMemo(() => preferences.get('pendingSignup'), []);
  const startVerification = useStartPhoneVerification();
  const startVerificationRequest = startVerification.mutateAsync;
  const verifyOtp = useVerifyPhoneOtp();
  const resendOtp = useResendPhoneOtp();
  const shouldResume = readParam(params.resume) === '1';
  const destination = readParam(params.phone) ?? signup?.displayPhone;

  const requestChallenge = useCallback(() => {
    if (!signup) throw new Error('Signup details are missing.');
    return startVerificationRequest({ country: signup.country, phone: signup.phone });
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
    useProfileStore.getState().setProfile({
      firstName: pendingSignup.firstName,
      lastName: pendingSignup.lastName,
      email: pendingSignup.email,
    });
    preferences.remove('pendingSignup');
    await setOnboardingStep('create-pin');
    router.replace('/(onboarding)/create-pin');
  }, [router]);

  return (
    <OtpVerificationScreen
      channel="phone"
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
