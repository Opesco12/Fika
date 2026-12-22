import { Button, EmptyState, ErrorState, Screen, Skeleton } from "@/components/ui";
import { payoutArrivalLabel, payoutMethodLabel } from "@/features/recipients";
import { useTransferQuery } from "@/features/transfers";
import type { RecipientCountry } from "@/lib/api";
import { formatMoney } from "@/lib/money";
import {
  color,
  motion,
  radius,
  size,
  space,
  text,
} from "@/theme";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef } from "react";
import {
  AccessibilityInfo,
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
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { SentHero } from "../components/SentHero";

const fallbackCityForCountry = (country?: RecipientCountry): string => {
  switch (country) {
    case "GH":
      return "Accra";
    case "KE":
      return "Nairobi";
    case "ZA":
      return "Johannesburg";
    default:
      return "Destination";
  }
};

const standardEasing = Easing.bezier(...motion.easing.standard);

export const SentScreen = () => {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const transferId = typeof id === "string" ? id : undefined;
  const transferQuery = useTransferQuery(transferId, { poll: false });
  const transfer = transferQuery.data;

  const reduceMotion = useReducedMotion();
  const contentOpacity = useSharedValue<number>(reduceMotion ? 1 : 0);
  const contentOffset = useSharedValue<number>(reduceMotion ? 0 : space.lg);

  const announcedIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!transfer || announcedIdRef.current === transfer.id) return;
    announcedIdRef.current = transfer.id;
    void Haptics.notificationAsync(
      Haptics.NotificationFeedbackType.Success,
    ).catch(() => undefined);
    AccessibilityInfo.announceForAccessibility(
      `Transfer on its way. ${formatMoney(transfer.receive)} to ${transfer.recipientName}.`,
    );
    // TODO(phase 7): start Live Activity for this transfer.
  }, [transfer]);

  useEffect(() => {
    if (!transfer) return;
    if (reduceMotion) {
      contentOpacity.set(1);
      contentOffset.set(0);
      return;
    }

    contentOpacity.set(
      withDelay(
        motion.duration.base,
        withTiming(1, {
          duration: motion.duration.reveal,
          easing: standardEasing,
        }),
      ),
    );
    contentOffset.set(
      withDelay(
        motion.duration.base,
        withTiming(0, {
          duration: motion.duration.reveal,
          easing: standardEasing,
        }),
      ),
    );
  }, [contentOffset, contentOpacity, reduceMotion, transfer]);

  const riseStyle = useAnimatedStyle(() => ({
    opacity: contentOpacity.get(),
    transform: [{ translateY: contentOffset.get() }],
  }));

  const handleGoHome = () => {
    if (router.canDismiss()) router.dismissAll();
    else router.replace("/(tabs)/home");
  };

  const handleTrackTransfer = () => {
    if (!transfer) return;
    if (router.canDismiss()) router.dismissAll();
    router.push({
      pathname: "/transfers/[id]",
      params: { id: transfer.id },
    });
  };

  const handleShareReceipt = () => {
    if (!transfer) return;
    router.push({
      pathname: "/transfers/[id]/receipt",
      params: { id: transfer.id },
    });
  };

  if (!transferId) {
    return (
      <Screen backgroundColor={color.bg.app}>
        <EmptyState
          title="No transfer to show"
          description="Send a transfer to see its confirmation here."
          action={{ label: "Back to home", onPress: handleGoHome }}
        />
      </Screen>
    );
  }

  if (transferQuery.isLoading) {
    return (
      <Screen
        backgroundColor={color.bg.dark}
        scroll={false}
      >
        <View style={styles.loadingWrap}>
          <Skeleton
            height={size.skeletonBalanceCard}
            width="100%"
          />
          <Skeleton
            height={size.skeletonRatesCard}
            width="100%"
          />
        </View>
      </Screen>
    );
  }

  if (transferQuery.isError || !transfer) {
    return (
      <Screen backgroundColor={color.bg.app}>
        <ErrorState
          title="We couldn’t load your transfer"
          description="Your money was still processed. Try loading the confirmation again."
          onRetry={() => void transferQuery.refetch()}
        />
      </Screen>
    );
  }

  const destinationCity =
    transfer.recipientCity ?? fallbackCityForCountry(transfer.recipientCountry);
  const methodCopy = transfer.recipientPayoutMethod
    ? payoutMethodLabel(transfer.recipientPayoutMethod).toLowerCase()
    : "account";
  const arrivalCopy = transfer.recipientPayoutMethod
    ? payoutArrivalLabel(transfer.recipientPayoutMethod)
    : "Usually within minutes";

  return (
    <Screen
      backgroundColor={color.bg.dark}
      footer={
        <View style={styles.footer}>
          <Button
            label="Track transfer"
            variant="accent"
            onPress={handleTrackTransfer}
          />
          <Pressable
            onPress={handleShareReceipt}
            accessibilityRole="button"
            accessibilityLabel="Share receipt"
            style={({ pressed }) => [
              styles.outlineButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.outlineButtonLabel}>Share receipt</Text>
          </Pressable>
          <Pressable
            onPress={handleGoHome}
            accessibilityRole="button"
            accessibilityLabel="Back to home"
            style={({ pressed }) => [
              styles.homeButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.homeButtonLabel}>Back to home</Text>
          </Pressable>
        </View>
      }
    >
      <View style={styles.body}>
        <SentHero toCity={destinationCity} />

        <Animated.View style={[styles.copyBlock, riseStyle]}>
          <Text
            style={styles.headline}
            accessibilityRole="header"
          >
            On its way.
          </Text>
          <Text style={styles.summary}>
            {`${formatMoney(transfer.receive)} is heading to ${transfer.recipientName}’s ${methodCopy} in ${destinationCity}. We’ll let you know the moment it lands.`}
          </Text>
          <Text style={styles.paidLine}>
            {`${formatMoney(transfer.total)} paid (${formatMoney(transfer.send)} + ${formatMoney(transfer.fee)} fee)`}
          </Text>

          <View style={styles.pills}>
            <View style={styles.pill}>
              <Text style={styles.pillText}>{`Ref ${transfer.reference}`}</Text>
            </View>
            <View style={styles.pill}>
              <Text style={styles.pillText}>{arrivalCopy}</Text>
            </View>
          </View>
        </Animated.View>
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  body: {
    flex: 1,
    justifyContent: "center",
    paddingTop: space.xxxl,
    gap: space.xxl,
  },
  loadingWrap: {
    flex: 1,
    justifyContent: "center",
    gap: space.lg,
  },
  copyBlock: {
    alignItems: "center",
    gap: space.md,
  },
  headline: {
    ...text.hero,
    color: color.text.onDark,
    textAlign: "center",
  },
  summary: {
    ...text.bodyLg,
    color: color.text.onDarkSecondary,
    textAlign: "center",
    fontVariant: ["tabular-nums"],
  },
  paidLine: {
    ...text.caption,
    color: color.text.onDarkMuted,
    textAlign: "center",
    fontVariant: ["tabular-nums"],
  },
  pills: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: space.sm,
    marginTop: space.xs,
  },
  pill: {
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: radius.default,
    backgroundColor: color.surface.onDark,
  },
  pillText: {
    ...text.caption,
    color: color.text.onDark,
    fontVariant: ["tabular-nums"],
  },
  footer: {
    gap: space.md,
  },
  outlineButton: {
    minHeight: size.buttonLg,
    borderRadius: radius.default,
    // Filled, not outlined: Fika surfaces have no borders.
    backgroundColor: color.surface.onDark,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: space.xl,
  },
  outlineButtonLabel: {
    ...text.button,
    color: color.text.onDark,
  },
  homeButton: {
    minHeight: size.touchMin,
    alignItems: "center",
    justifyContent: "center",
  },
  homeButtonLabel: {
    ...text.rowTitle,
    color: color.text.onDarkSecondary,
  },
  pressed: {
    opacity: 0.78,
  },
});
