import { useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api';

export const useStartEmailVerification = () => useMutation({
  mutationFn: api.startEmailVerification,
});

export const useVerifyEmailOtp = () => useMutation({
  mutationFn: api.verifyEmailOtp,
});

export const useResendEmailOtp = () => useMutation({
  mutationFn: api.resendEmailOtp,
});

export const useStartPhoneVerification = () => useMutation({
  mutationFn: api.startPhoneVerification,
});

export const useVerifyPhoneOtp = () => useMutation({
  mutationFn: api.verifyPhoneOtp,
});

export const useResendPhoneOtp = () => useMutation({
  mutationFn: api.resendPhoneOtp,
});
