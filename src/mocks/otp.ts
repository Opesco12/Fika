import type { OnboardingCountry, OtpChallenge, OtpVerification } from '@/lib/api/types';

type OtpServiceDependencies = {
  now?: () => number;
  code?: string;
  lifetimeMs?: number;
  resendDelayMs?: number;
};

type PendingChallenge = OtpVerification & OtpChallenge;

const defaultLifetimeMs = 5 * 60 * 1000;
const defaultResendDelayMs = 30 * 1000;

export const createOtpService = ({
  now = Date.now,
  code = '123456',
  lifetimeMs = defaultLifetimeMs,
  resendDelayMs = defaultResendDelayMs,
}: OtpServiceDependencies = {}) => {
  let pending: PendingChallenge | null = null;

  const createChallenge = (identity: OtpVerification): PendingChallenge => {
    const createdAt = now();
    return {
      ...identity,
      expiresAt: createdAt + lifetimeMs,
      resendAvailableAt: createdAt + resendDelayMs,
    };
  };

  const challengeMetadata = ({ expiresAt, resendAvailableAt }: PendingChallenge): OtpChallenge => ({
    expiresAt,
    resendAvailableAt,
  });

  return {
    startSignUp: (country: OnboardingCountry, phone: string): OtpChallenge => {
      pending = createChallenge({ country, phone });
      return challengeMetadata(pending);
    },
    verifyOtp: (submittedCode: string): OtpVerification => {
      if (!pending) throw new Error('Start sign-up before verifying a code.');
      if (pending.expiresAt <= now()) throw new Error('That verification code has expired. Request a new code.');
      if (submittedCode !== code) throw new Error('That verification code is incorrect.');

      const identity = { country: pending.country, phone: pending.phone };
      pending = null;
      return identity;
    },
    resendOtp: (): OtpChallenge => {
      if (!pending) throw new Error('Start sign-up before requesting a new code.');
      if (pending.resendAvailableAt > now()) throw new Error('Please wait before requesting another code.');
      pending = createChallenge({ country: pending.country, phone: pending.phone });
      return challengeMetadata(pending);
    },
  };
};
