import { useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api';

export const useStartSignUp = () => useMutation({
  mutationFn: api.startSignUp,
});

export const useVerifyOtp = () => useMutation({
  mutationFn: api.verifyOtp,
});

export const useResendOtp = () => useMutation({
  mutationFn: api.resendOtp,
});
