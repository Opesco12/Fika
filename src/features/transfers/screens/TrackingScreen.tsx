import {
  AmountText,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Icon,
  IconButton,
  OfflineBanner,
  Screen,
  Skeleton,
  StatusChip,
  Timeline,
} from "@/components/ui";
import { payoutArrivalLabel } from "@/features/recipients";
import { useNetworkStatus, useNow } from "@/hooks";
import { currencies, formatMoney } from "@/lib/money";
import { getFirstName } from "@/lib/utils";
import { color, fontFamily, fontScale, size, space, text } from "@/theme";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { useIsFocused, useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { useTransferQuery } from "../api";
import { RouteLine } from "../components";
import { useTransferSideEffects } from "../hooks";
import {
  buildTransferTimeline,
  destinationCityForTransfer,
  routeProgressForStatus,
} from "../timeline";
import { transferStatusChip } from "../transferStatus";

export const TrackingScreen = () => {
  const router = useRouter();
  const isFocused = useIsFocused();
  const { isOffline } = useNetworkStatus();
  const now = useNow(60_000);
  const stacked = useWindowDimensions().fontScale >= fontScale.stackedLayout;
  const { id } = useLocalSearchParams<{ id?: string }>();
  const transferId = typeof id === "string" ? id : undefined;

  const transferQuery = useTransferQuery(transferId, { poll: isFocused });
  const transfer = transferQuery.data;
  useTransferSideEffects(transfer);

  const [copiedRef, setCopiedRef] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );

  useEffect(() => () => clearTimeout(copyTimerRef.current), []);

  const handleBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/(tabs)/home");
  };

  const handleHelp = () => {
    const reference = transfer?.reference ?? "";
    Alert.alert(
      "Need help with this transfer?",
      reference
        ? `Share reference ${reference} with Fika support in the real app. This is a demo preview.`
        : "Support is demo-only in Fika.",
    );
  };

  const handleCopyReference = async () => {
    if (!transfer) return;
    try {
      await Clipboard.setStringAsync(transfer.reference);
    } catch {
      return;
    }
    void Haptics.notificationAsync(
      Haptics.NotificationFeedbackType.Success,
    ).catch(() => undefined);
    AccessibilityInfo.announceForAccessibility(
      `Reference ${transfer.reference} copied`,
    );
    setCopiedRef(true);
    clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopiedRef(false), 2000);
  };

  const handleOpenReceipt = () => {
    if (!transfer) return;
    router.push({
      pathname: "/transfers/[id]/receipt",
      params: { id: transfer.id },
    });
  };

  const handleTryAgain = () => {
    router.push("/send/add-recipient");
  };

  if (!transferId) {
    return (
      <Screen
        title="Transfer details"
        onBack={handleBack}
      >
        <EmptyState
          title="Transfer not found"
          description="Pick a transfer from Home or Activity to view its progress."
          action={{ label: "Back to home", onPress: handleBack }}
        />
      </Screen>
    );
  }

  if (transferQuery.isLoading) {
    return (
      <Screen
        title="Transfer details"
        onBack={handleBack}
      >
        <Skeleton
          height={size.skeletonBalanceCard}
          width="100%"
        />
        <Skeleton
          height={size.skeletonDetailsCard}
          width="100%"
        />
        <Skeleton
          height={size.rowMinHeight}
          width="100%"
        />
      </Screen>
    );
  }

  if (transferQuery.isError || !transfer) {
    return (
      <Screen
        title="Transfer details"
        onBack={handleBack}
      >
        <ErrorState
          title="We couldn’t load this transfer"
          description="Check your connection and try again."
          onRetry={() => void transferQuery.refetch()}
        />
      </Screen>
    );
  }

  const chip = transferStatusChip(transfer.status);
  const destinationCity = destinationCityForTransfer(transfer);
  const firstName = getFirstName(transfer.recipientName);
  const walletName = currencies[transfer.total.currency].walletName;
  const isDelivered = transfer.status === "delivered";
  const isRefunded = transfer.status === "refunded";
  const isFailedOrRefunded = transfer.status === "failed" || isRefunded;
  const arrivalCopy = transfer.recipientPayoutMethod
    ? payoutArrivalLabel(transfer.recipientPayoutMethod).toLowerCase()
    : "usually arrives within minutes";
  const heroSubtitle = isRefunded
    ? `to ${transfer.recipientName} didn’t go through. Your ${formatMoney(transfer.total)} is back in your ${walletName}.`
    : transfer.status === "failed"
      ? `to ${transfer.recipientName} didn’t go through. We’re returning ${formatMoney(transfer.total)} to your ${walletName}.`
      : isDelivered
        ? `to ${transfer.recipientName} · delivered`
        : `to ${transfer.recipientName} · ${arrivalCopy}`;
  const steps = buildTransferTimeline(transfer, now);

  return (
    <Screen
      title="Transfer details"
      onBack={handleBack}
      right={
        isFailedOrRefunded ? undefined : (
          <IconButton
            icon="help"
            accessibilityLabel="Get help"
            onPress={handleHelp}
          />
        )
      }
      refreshing={transferQuery.isRefetching}
      onRefresh={() => void transferQuery.refetch()}
      footer={
        isFailedOrRefunded ? (
          <View style={stacked ? styles.footerStacked : styles.footerRow}>
            <View style={styles.footerItem}>
              <Button
                label="Get help"
                variant="secondary"
                onPress={handleHelp}
              />
            </View>
            <View style={styles.footerItem}>
              <Button
                label="Try again"
                variant="primary"
                onPress={handleTryAgain}
              />
            </View>
          </View>
        ) : (
          <View style={stacked ? styles.footerStacked : styles.footerRow}>
            <View style={styles.footerItem}>
              <Button
                label="Share receipt"
                variant="secondary"
                onPress={handleOpenReceipt}
              />
            </View>
            <View style={styles.footerItem}>
              <Button
                label="Done"
                variant="primary"
                onPress={handleBack}
              />
            </View>
          </View>
        )
      }
    >
      {isOffline ? (
        <OfflineBanner message="You’re offline. Live updates will resume when you reconnect." />
      ) : null}

      <Card>
        <View style={styles.hero}>
          <View>
            <StatusChip
              status={chip.tone}
              label={chip.label}
              showDot={chip.tone === "pending"}
            />
          </View>
          <AmountText
            money={transfer.receive}
            size="hero"
            fit
          />
          <Text style={styles.heroSubtitle}>{heroSubtitle}</Text>
          {!isFailedOrRefunded ? (
            <RouteLine
              toCity={destinationCity}
              progress={routeProgressForStatus(transfer.status)}
              isDelivered={isDelivered}
            />
          ) : null}
        </View>
      </Card>

      <Card>
        <Timeline steps={steps} />
      </Card>

      {isFailedOrRefunded ? (
        <Text style={styles.refundGuidance}>
          {`Check ${firstName}’s details with ${firstName}, then try again. Reference ${transfer.reference}.`}
        </Text>
      ) : (
        <Card padding="md">
          <View style={styles.referenceRow}>
            <View style={styles.referenceCopy}>
              <Text style={styles.referenceLabel}>Reference</Text>
              <Text style={styles.referenceValue}>{transfer.reference}</Text>
            </View>
            <Pressable
              onPress={() => void handleCopyReference()}
              accessibilityRole="button"
              accessibilityLabel={
                copiedRef ? "Reference copied" : "Copy reference"
              }
              style={({ pressed }) => [
                styles.copyButton,
                pressed && styles.pressed,
              ]}
            >
              <Icon
                name={copiedRef ? "success" : "copy"}
                size={size.icon.md}
                color={copiedRef ? color.status.success.fg : color.text.primary}
              />
            </Pressable>
          </View>
        </Card>
      )}
    </Screen>
  );
};

const styles = StyleSheet.create({
  hero: {
    alignItems: "center",
    gap: space.sm,
  },
  heroSubtitle: {
    ...text.label,
    color: color.text.secondary,
    textAlign: "center",
    fontVariant: ["tabular-nums"],
  },
  refundGuidance: {
    ...text.caption,
    color: color.text.secondary,
  },
  referenceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: space.md,
    paddingLeft: space.xs,
  },
  referenceCopy: {
    flex: 1,
    minWidth: 0,
    gap: space.xxs,
  },
  referenceLabel: {
    ...text.chip,
    fontFamily: fontFamily.body,
    color: color.text.secondary,
  },
  referenceValue: {
    ...text.label,
    fontFamily: fontFamily.bodySemibold,
    color: color.text.primary,
    letterSpacing: 0.6,
    fontVariant: ["tabular-nums"],
  },
  copyButton: {
    width: size.iconButton,
    height: size.iconButton,
    alignItems: "center",
    justifyContent: "center",
  },
  footerRow: {
    flexDirection: "row",
    gap: space.md,
  },
  footerStacked: {
    gap: space.md,
  },
  footerItem: {
    flex: 1,
  },
  pressed: {
    opacity: 0.72,
  },
});
