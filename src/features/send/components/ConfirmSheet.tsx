import { Button, Icon, PinDots, PinPad, Sheet } from "@/components/ui";
import { useNow } from "@/hooks";
import type { Quote } from "@/lib/api";
import {
  authenticate,
  formatPinAttemptError,
  getBiometricsEnabled,
  getPinLockoutStatus,
  isAvailable,
  resetPinLockout,
  verifyPinWithLockout,
} from "@/lib/auth";
import { currencies, formatMoney } from "@/lib/money";
import { getFirstName } from "@/lib/utils";
import {
  border,
  color,
  fontFamily,
  radius,
  size,
  space,
  text,
} from "@/theme";
import * as Haptics from "expo-haptics";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

type ConfirmMode = "biometrics" | "pin";

export type ConfirmSheetProps = {
  visible: boolean;
  recipientName: string;
  quote: Quote | null;
  isSubmitting?: boolean;
  submitError?: string | null;
  submitRetryLabel?: string;
  onRetrySubmit?: () => void;
  onAuthenticated: () => void | Promise<void>;
  onClose: () => void;
};

const scanTopOffset = space.lg;
const scanBottomOffset = size.biometricTile - space.lg - border.focus;

const BiometricsTile = ({
  disabled,
  onPress,
}: {
  disabled: boolean;
  onPress: () => void;
}) => {
  const reduceMotion = useReducedMotion();
  const scanY = useSharedValue<number>(scanTopOffset);

  useEffect(() => {
    if (reduceMotion) {
      scanY.set(scanTopOffset);
      return;
    }

    scanY.set(
      withRepeat(
        withSequence(
          withTiming(scanBottomOffset, {
            duration: 1100,
            easing: Easing.inOut(Easing.ease),
          }),
          withTiming(scanTopOffset, {
            duration: 1100,
            easing: Easing.inOut(Easing.ease),
          }),
        ),
        -1,
        false,
      ),
    );
  }, [reduceMotion, scanY]);

  const scanStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: scanY.get() }],
  }));

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel="Confirm with biometrics"
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.biometricTile,
        pressed && styles.pressed,
        disabled && styles.tileDisabled,
      ]}
    >
      <Icon
        name="biometrics"
        size={size.biometricIcon}
        color={color.accent.default}
      />
      {!reduceMotion ? (
        <Animated.View
          accessible={false}
          style={[styles.scanLine, scanStyle]}
        />
      ) : null}
    </Pressable>
  );
};

export const ConfirmSheet = ({
  visible,
  recipientName,
  quote,
  isSubmitting = false,
  submitError = null,
  submitRetryLabel = "Try again",
  onRetrySubmit,
  onAuthenticated,
  onClose,
}: ConfirmSheetProps) => {
  const now = useNow(15_000);
  const isVerifyingRef = useRef(false);
  const [mode, setMode] = useState<ConfirmMode>("pin");
  const [biometricsReady, setBiometricsReady] = useState(false);
  const [biometricsNote, setBiometricsNote] = useState<string | null>(null);
  const [pin, setPin] = useState("");
  const [hasWrongPin, setHasWrongPin] = useState(false);
  const [pinError, setPinError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  const lockout = getPinLockoutStatus(now);
  const isLockedOut = lockout.isLockedOut;
  const lockoutMessage =
    isLockedOut && lockout.lockedUntil !== null
      ? formatPinAttemptError({
          status: "locked",
          lockedUntil: lockout.lockedUntil,
          remainingLockoutMs: lockout.remainingLockoutMs,
        })
      : null;

  const isBusy = isSubmitting || isVerifying;

  const triggerBiometrics = useCallback(async () => {
    if (
      isVerifyingRef.current ||
      isSubmitting ||
      getPinLockoutStatus().isLockedOut
    ) {
      return;
    }
    isVerifyingRef.current = true;
    setIsVerifying(true);
    setBiometricsNote(null);
    try {
      const passed = await authenticate("Confirm transfer");
      if (passed) {
        resetPinLockout();
        await onAuthenticated();
        return;
      }
      setBiometricsNote("Tap the icon to try again, or use your PIN.");
    } catch {
      setBiometricsNote("Biometrics couldn’t run. Use your PIN instead.");
    } finally {
      isVerifyingRef.current = false;
      setIsVerifying(false);
    }
  }, [isSubmitting, onAuthenticated]);

  useEffect(() => {
    if (!visible) {
      isVerifyingRef.current = false;
      return;
    }

    let isMounted = true;
    const prepare = async () => {
      const currentLockout = getPinLockoutStatus();
      const canUseBiometrics =
        !currentLockout.isLockedOut &&
        getBiometricsEnabled() &&
        (await isAvailable());
      if (!isMounted) return;

      setBiometricsReady(canUseBiometrics);
      setPin("");
      setHasWrongPin(false);
      setPinError(null);
      setBiometricsNote(null);
      setIsVerifying(false);

      if (canUseBiometrics) {
        setMode("biometrics");
        void triggerBiometrics();
      } else {
        setMode("pin");
      }
    };

    void prepare();
    return () => {
      isMounted = false;
    };
  }, [triggerBiometrics, visible]);

  const handleClose = () => {
    if (isBusy) return;
    setPin("");
    setHasWrongPin(false);
    setPinError(null);
    setBiometricsNote(null);
    onClose();
  };

  const handleSwitchToPin = () => {
    if (isBusy) return;
    setMode("pin");
    setBiometricsNote(null);
  };

  const handleSwitchToBiometrics = () => {
    if (isBusy || !biometricsReady || isLockedOut) return;
    setMode("biometrics");
    setPin("");
    setHasWrongPin(false);
    setPinError(null);
    void triggerBiometrics();
  };

  const handleDigit = (digit: string) => {
    if (isBusy || isLockedOut) return;
    setPin((current) => {
      if (hasWrongPin) return digit;
      if (current.length >= 4) return current;
      return `${current}${digit}`;
    });
    setHasWrongPin(false);
    setPinError(null);
  };

  const handleDelete = () => {
    if (isBusy || isLockedOut) return;
    if (hasWrongPin) {
      setPin("");
      setHasWrongPin(false);
      setPinError(null);
      return;
    }
    setPin((current) => current.slice(0, -1));
    setPinError(null);
  };

  const handleSubmitPin = async () => {
    if (pin.length !== 4 || isVerifyingRef.current || isBusy || isLockedOut) {
      return;
    }
    isVerifyingRef.current = true;
    setIsVerifying(true);
    setPinError(null);
    try {
      const result = await verifyPinWithLockout(pin);
      if (result.status === "verified") {
        setPin("");
        setHasWrongPin(false);
        await onAuthenticated();
        return;
      }

      const message = formatPinAttemptError(result);
      setPin("");
      setHasWrongPin(true);
      setPinError(message);
      void Haptics.notificationAsync(
        Haptics.NotificationFeedbackType.Error,
      ).catch(() => undefined);
      AccessibilityInfo.announceForAccessibility(message);
    } catch {
      const message = "We couldn’t check your PIN. Try again.";
      setPin("");
      setHasWrongPin(true);
      setPinError(message);
      AccessibilityInfo.announceForAccessibility(message);
    } finally {
      isVerifyingRef.current = false;
      setIsVerifying(false);
    }
  };

  const handleForgotPin = () => {
    Alert.alert(
      "Forgot your PIN?",
      "In this demo app, you can reset your PIN by logging out from Profile and setting up a new one.",
    );
  };

  if (!quote) return null;

  const firstName = getFirstName(recipientName);
  const walletName = currencies[quote.total.currency].walletName;
  const activePinError = lockoutMessage ?? pinError;
  const showErrorDots = hasWrongPin || isLockedOut;
  const dotsValue = hasWrongPin ? "0000" : pin;
  const canSendWithPin =
    pin.length === 4 && !hasWrongPin && !isLockedOut && !isBusy;

  return (
    <Sheet
      visible={visible}
      onClose={handleClose}
      dismissible={!isBusy}
    >
      <View style={styles.header}>
        <View style={styles.headerCopy}>
          <Text style={styles.eyebrow}>Confirm transfer</Text>
          <Text
            style={styles.amountHeadline}
            accessibilityRole="header"
          >
            {`${formatMoney(quote.receive)} to ${firstName}`}
          </Text>
          <Text style={styles.fundingNote}>
            {`${formatMoney(quote.total)} from your ${walletName}`}
          </Text>
        </View>
        <Pressable
          onPress={handleClose}
          disabled={isBusy}
          accessibilityRole="button"
          accessibilityLabel="Cancel"
          accessibilityState={{ disabled: isBusy }}
          style={({ pressed }) => [
            styles.closeButton,
            pressed && styles.pressed,
            isBusy && styles.tileDisabled,
          ]}
        >
          <Icon
            name="close"
            size={size.icon.md}
            color={color.text.primary}
          />
        </Pressable>
      </View>

      {submitError ? (
        <View
          style={styles.submitErrorBox}
          accessibilityRole="alert"
        >
          <Text style={styles.submitErrorText}>{submitError}</Text>
          {onRetrySubmit ? (
            <Button
              label={submitRetryLabel}
              onPress={onRetrySubmit}
              loading={isSubmitting}
              disabled={isSubmitting}
            />
          ) : null}
        </View>
      ) : null}

      {mode === "biometrics" && !isLockedOut ? (
        <View style={styles.biometricsSection}>
          <View style={styles.biometricsBody}>
            <BiometricsTile
              disabled={isBusy}
              onPress={() => void triggerBiometrics()}
            />
            <Text style={styles.biometricsTitle}>
              {isSubmitting
                ? "Sending your transfer…"
                : "Look at your phone to confirm"}
            </Text>
            <Text style={styles.biometricsSubtitle}>
              {biometricsNote ?? "Tap the icon if nothing happens"}
            </Text>
          </View>

          <Button
            label="Use PIN instead"
            variant="secondary"
            onPress={handleSwitchToPin}
            disabled={isBusy}
          />
        </View>
      ) : (
        <View style={styles.pinSection}>
          <View style={styles.dotsSection}>
            {!activePinError ? (
              <Text style={styles.pinPrompt}>Enter your 4-digit PIN</Text>
            ) : null}
            <PinDots
              value={dotsValue}
              variant="light"
              state={showErrorDots ? "error" : "default"}
            />
            {activePinError ? (
              <Text
                accessibilityRole="alert"
                style={styles.pinErrorText}
              >
                {activePinError}
              </Text>
            ) : null}
          </View>

          <View style={styles.actionSlot}>
            {isSubmitting ? (
              <Button
                label="Sending…"
                onPress={() => undefined}
                loading
                disabled
              />
            ) : isLockedOut ? (
              <Button
                label="Close"
                variant="secondary"
                onPress={handleClose}
              />
            ) : canSendWithPin ? (
              <Button
                label={`Send ${formatMoney(quote.receive)}`}
                onPress={() => void handleSubmitPin()}
                loading={isVerifying}
                disabled={isVerifying}
              />
            ) : (
              <Pressable
                onPress={handleForgotPin}
                accessibilityRole="button"
                accessibilityLabel="Forgot PIN"
                style={({ pressed }) => [
                  styles.forgotButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.forgotLabel}>Forgot PIN?</Text>
              </Pressable>
            )}
          </View>

          <PinPad
            value={hasWrongPin ? "" : pin}
            onDigit={handleDigit}
            onDelete={handleDelete}
            variant="light"
            surface="app"
            density="compact"
            disabled={isLockedOut || isBusy}
            leftKey={
              biometricsReady && !isLockedOut
                ? {
                    accessibilityLabel: "Use biometrics instead",
                    onPress: handleSwitchToBiometrics,
                  }
                : undefined
            }
          />
        </View>
      )}
    </Sheet>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: space.md,
  },
  headerCopy: {
    flex: 1,
    minWidth: 0,
    gap: space.xs,
  },
  eyebrow: {
    ...text.label,
    color: color.text.secondary,
  },
  amountHeadline: {
    ...text.amountMd,
    color: color.text.primary,
    fontVariant: ["tabular-nums"],
  },
  fundingNote: {
    ...text.label,
    color: color.text.secondary,
    fontVariant: ["tabular-nums"],
  },
  closeButton: {
    width: size.iconButton,
    height: size.iconButton,
    borderRadius: radius.default,
    backgroundColor: color.surface.sunken,
    alignItems: "center",
    justifyContent: "center",
  },
  biometricsSection: {
    gap: space.lg,
  },
  biometricsBody: {
    alignItems: "center",
    gap: space.sm,
    paddingVertical: space.md,
  },
  biometricTile: {
    width: size.biometricTile,
    height: size.biometricTile,
    borderRadius: radius.default,
    backgroundColor: color.surface.inverse,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  scanLine: {
    position: "absolute",
    top: 0,
    left: space.lg,
    right: space.lg,
    height: border.focus,
    borderRadius: radius.full,
    backgroundColor: color.accent.onDark,
  },
  biometricsTitle: {
    ...text.rowTitle,
    color: color.text.primary,
    textAlign: "center",
    marginTop: space.xs,
  },
  biometricsSubtitle: {
    ...text.caption,
    color: color.text.secondary,
    textAlign: "center",
  },
  pinSection: {
    gap: space.md,
  },
  dotsSection: {
    alignItems: "center",
    gap: space.md,
  },
  pinPrompt: {
    ...text.label,
    color: color.text.secondary,
  },
  pinErrorText: {
    ...text.label,
    color: color.text.danger,
    textAlign: "center",
  },
  actionSlot: {
    minHeight: size.buttonMd,
    justifyContent: "center",
  },
  forgotButton: {
    minHeight: size.touchMin,
    alignSelf: "center",
    justifyContent: "center",
    paddingHorizontal: space.md,
  },
  forgotLabel: {
    ...text.label,
    fontFamily: fontFamily.bodySemibold,
    color: color.text.link,
    textDecorationLine: "underline",
  },
  submitErrorBox: {
    backgroundColor: color.status.danger.bg,
    borderRadius: radius.default,
    padding: space.md,
    gap: space.md,
  },
  submitErrorText: {
    ...text.label,
    color: color.text.danger,
    textAlign: "center",
  },
  pressed: {
    opacity: 0.78,
  },
  tileDisabled: {
    opacity: 0.5,
  },
});
