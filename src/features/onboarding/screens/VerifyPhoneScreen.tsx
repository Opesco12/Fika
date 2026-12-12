import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { Button, OtpInput, Screen } from "@/components/ui";
import { color, size, text } from "@/theme";
import { setOnboardingStep } from "@/lib/auth";
import { preferences } from "@/lib/storage/preferences";
import { useResendOtp, useStartSignUp, useVerifyOtp } from "../api";
import { useOtpResendCountdown } from "../hooks/useOtpResendCountdown";

const otpLength = 6;

const readParam = (param: string | string[] | undefined) =>
  Array.isArray(param) ? param[0] : param;

const parseTimestamp = (param: string | string[] | undefined) => {
  const value = readParam(param);
  if (!value) return undefined;
  const timestamp = Number(value);
  return Number.isFinite(timestamp) ? timestamp : undefined;
};

const formatCountdown = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

const getErrorMessage = (error: unknown, fallback: string) =>
  error instanceof Error ? error.message : fallback;

export const VerifyPhoneScreen = () => {
  const router = useRouter();
  const params = useLocalSearchParams<{
    phone?: string | string[];
    expiresAt?: string | string[];
    resendAvailableAt?: string | string[];
    resume?: string | string[];
  }>();
  const shouldResume = readParam(params.resume) === "1";
  const [phone, setPhone] = useState(readParam(params.phone));
  const [expiresAt, setExpiresAt] = useState(parseTimestamp(params.expiresAt));
  const initialResendAvailableAt = parseTimestamp(params.resendAvailableAt);
  const [resendAvailableAt, setResendAvailableAt] = useState(initialResendAvailableAt);
  const [code, setCode] = useState("");
  const [errorMessage, setErrorMessage] = useState<string>();
  const [hasOtpError, setHasOtpError] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [otpFocusRequest, setOtpFocusRequest] = useState(0);
  const [isRestoringChallenge, setIsRestoringChallenge] = useState(shouldResume);
  const startSignUpMutation = useStartSignUp();
  const startSignUpRequest = startSignUpMutation.mutateAsync;
  const verifyOtp = useVerifyOtp();
  const resendOtp = useResendOtp();
  const countdown = useOtpResendCountdown(resendAvailableAt);
  const hasChallenge = Boolean(phone && expiresAt !== undefined && resendAvailableAt !== undefined);

  useEffect(() => {
    if (!shouldResume) return;
    const signup = preferences.get("pendingSignup");
    if (!signup) {
      router.replace("/(onboarding)/sign-up");
      return;
    }

    let isMounted = true;
    const resumeChallenge = async () => {
      try {
        const challenge = await startSignUpRequest({ country: signup.country, phone: signup.phone });
        if (!isMounted) return;
        setPhone(signup.displayPhone);
        setExpiresAt(challenge.expiresAt);
        setResendAvailableAt(challenge.resendAvailableAt);
      } catch {
        if (isMounted) router.replace("/(onboarding)/sign-up");
      } finally {
        if (isMounted) setIsRestoringChallenge(false);
      }
    };

    void resumeChallenge();
    return () => {
      isMounted = false;
    };
  }, [router, shouldResume, startSignUpRequest]);

  const handleBack = () => {
    preferences.remove("pendingSignup");
    void setOnboardingStep("sign-up");
    if (router.canGoBack()) router.back();
    else router.replace("/(onboarding)/sign-up");
  };

  const handleVerify = async (submittedCode = code) => {
    if (!hasChallenge || submittedCode.length !== otpLength || isVerifying) return;

    setIsVerifying(true);
    setErrorMessage(undefined);
    setHasOtpError(false);
    verifyOtp.reset();
    try {
      await verifyOtp.mutateAsync(submittedCode);
      await setOnboardingStep("create-pin");
      preferences.remove("pendingSignup");
      router.replace("/(onboarding)/create-pin");
    } catch (error: unknown) {
      setCode("");
      setHasOtpError(true);
      setOtpFocusRequest((request) => request + 1);
      setErrorMessage(getErrorMessage(error, "We couldn’t verify that code. Try again."));
      verifyOtp.reset();
    } finally {
      setIsVerifying(false);
    }
  };

  const handleCodeChange = (nextCode: string) => {
    setCode(nextCode);
    if (errorMessage) setErrorMessage(undefined);
    if (hasOtpError) setHasOtpError(false);
    if (verifyOtp.isError) verifyOtp.reset();
    if (nextCode.length === otpLength) void handleVerify(nextCode);
  };

  const handleResend = async () => {
    if (!hasChallenge || !countdown.isReady || resendOtp.isPending) return;

    setErrorMessage(undefined);
    verifyOtp.reset();
    resendOtp.reset();
    try {
      const challenge = await resendOtp.mutateAsync();
      setResendAvailableAt(challenge.resendAvailableAt);
      setCode("");
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error, "We couldn’t resend the code. Try again."));
    }
  };

  const handleEditNumber = () => {
    preferences.remove("pendingSignup");
    void setOnboardingStep("sign-up");
    if (router.canGoBack()) router.back();
    else router.replace("/(onboarding)/sign-up");
  };

  return (
    <Screen
      onBack={handleBack}
      footer={(
        <>
          {errorMessage ? (
            <Text accessibilityRole="alert" style={[text.caption, styles.error]}>
              {errorMessage}
            </Text>
          ) : null}
          <Button
            label="Verify"
            onPress={() => void handleVerify()}
            loading={isVerifying}
            disabled={!hasChallenge || code.length !== otpLength || isVerifying}
          />
        </>
      )}
    >
      {isRestoringChallenge ? (
        <View style={styles.restoring} accessibilityLabel="Restoring verification request">
          <ActivityIndicator color={color.accent.default} />
        </View>
      ) : hasChallenge ? (
        <>
          <Text accessibilityRole="header" style={[text.title, styles.title]}>
            Enter the code
          </Text>
          <View style={styles.descriptionRow}>
            <Text style={[text.body, styles.description]}>
              We sent 6 digits to {phone}.
            </Text>
            <Pressable
              onPress={handleEditNumber}
              accessibilityRole="link"
              accessibilityLabel="Edit phone number"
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
              Didn’t get it? You can resend in{" "}
              <Text style={styles.countdown}>{formatCountdown(countdown.secondsLeft)}</Text>
            </Text>
          ) : (
            <Pressable
              onPress={() => void handleResend()}
              disabled={resendOtp.isPending}
              accessibilityRole="button"
              accessibilityLabel="Resend verification code"
              accessibilityState={{ disabled: resendOtp.isPending, busy: resendOtp.isPending }}
              style={styles.resendButton}
            >
              <Text style={[text.label, styles.resendText]}>
                {resendOtp.isPending ? "Sending code…" : "Resend code"}
              </Text>
            </Pressable>
          )}
        </>
      ) : (
        <>
          <Text accessibilityRole="header" style={[text.title, styles.title]}>
            Verification unavailable
          </Text>
          <Text style={[text.body, styles.description]}>
            We couldn’t load your verification request. Go back and send a new code.
          </Text>
        </>
      )}
    </Screen>
  );
};

const styles = StyleSheet.create({
  title: { color: color.text.primary },
  description: { color: color.text.secondary },
  descriptionRow: { flexDirection: "row", flexWrap: "wrap", alignItems: "center" },
  editLink: { minHeight: size.touchMin, justifyContent: "center" },
  editText: { color: color.text.primary, textDecorationLine: "underline" },
  resendCopy: { color: color.text.secondary },
  countdown: { color: color.text.primary, fontWeight: "600" },
  resendButton: { minHeight: size.touchMin, alignSelf: "flex-start", justifyContent: "center" },
  resendText: { color: color.text.primary, textDecorationLine: "underline" },
  error: { color: color.text.danger },
  restoring: { minHeight: size.otpCell, alignItems: "center", justifyContent: "center" },
});
