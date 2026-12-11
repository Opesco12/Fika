import { describe, expect, it } from 'vitest';
import { createOtpService } from './otp';

describe('mock OTP service', () => {
  it('verifies the demo code and returns the signup identity', () => {
    const now = 1_000;
    const otp = createOtpService({ now: () => now });
    const challenge = otp.startSignUp('NG', '+2348012345678');

    expect(challenge).toEqual({ expiresAt: 301_000, resendAvailableAt: 31_000 });
    expect(() => otp.verifyOtp('654321')).toThrow('incorrect');
    expect(otp.verifyOtp('123456')).toEqual({ country: 'NG', phone: '+2348012345678' });
    expect(() => otp.verifyOtp('123456')).toThrow('Start sign-up');
  });

  it('expires codes and allows resend after the cooldown', () => {
    let now = 5_000;
    const otp = createOtpService({ now: () => now, lifetimeMs: 1_000, resendDelayMs: 500 });
    otp.startSignUp('GH', '+233201234567');

    now += 500;
    const resent = otp.resendOtp();
    expect(resent).toEqual({ expiresAt: 6_500, resendAvailableAt: 6_000 });

    now += 1_000;
    expect(() => otp.verifyOtp('123456')).toThrow('expired');

    now += 500;
    expect(otp.resendOtp()).toEqual({ expiresAt: 8_000, resendAvailableAt: 7_500 });
  });

  it('rejects resend before cooldown and requests without an active signup', () => {
    const otp = createOtpService({ now: () => 10_000 });

    expect(() => otp.verifyOtp('123456')).toThrow('Start sign-up');
    expect(() => otp.resendOtp()).toThrow('Start sign-up');
    otp.startSignUp('KE', '+254712345678');
    expect(() => otp.resendOtp()).toThrow('wait');
  });
});
