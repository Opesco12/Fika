import {
  AmountText,
  Button,
  Card,
  EmptyState,
  Icon,
  OfflineBanner,
  RateLockBar,
  Screen,
  StatusChip,
} from "@/components/ui";
import { payoutArrivalLabel } from "@/features/recipients";
import { useNetworkStatus, useRateLock } from "@/hooks";
import { currencies, formatMoney, formatRate } from "@/lib/money";
import { getFirstName } from "@/lib/utils";
import {
  border,
  color,
  fontFamily,
  fontScale,
  radius,
  size,
  space,
  text,
} from "@/theme";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { useCreateTransfer } from "../api";
import {
  ConfirmSheet,
  RateChangedSheet,
  ReasonPickerSheet,
  RecipientSummary,
} from "../components";
import { useQuoteExpiryRefresh } from "../hooks";
import { buildQuoteInput } from "../sendMath";
import { useSendDraftStore } from "../store";

export const ReviewScreen = () => {
  const router = useRouter();
  const { isOffline } = useNetworkStatus();
  const stacked = useWindowDimensions().fontScale >= fontScale.stackedLayout;
  const draft = useSendDraftStore((state) => state.draft);
  const setQuote = useSendDraftStore((state) => state.setQuote);
  const setReason = useSendDraftStore((state) => state.setReason);
  const resetDraft = useSendDraftStore((state) => state.reset);
  const createTransfer = useCreateTransfer();
  const [isReasonSheetVisible, setReasonSheetVisible] = useState(false);
  const [isConfirmSheetVisible, setConfirmSheetVisible] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [needsStatusCheck, setNeedsStatusCheck] = useState(false);

  const quote = draft.quote;
  const recipient = draft.recipient;
  const quoteInput = useMemo(
    () =>
      buildQuoteInput({
        recipient: draft.recipient,
        fromCurrency: draft.fromCurrency,
        amountMinor: draft.amountMinor,
        side: draft.side,
      }),
    [draft.amountMinor, draft.fromCurrency, draft.recipient, draft.side],
  );

  const lock = useRateLock(quote?.expiresAt);
  const expiryRefresh = useQuoteExpiryRefresh({
    activeQuote: quote,
    quoteInput,
    isExpired: lock.isExpired,
    isOffline,
    enabled: Boolean(recipient && quote),
    onReplaceQuote: setQuote,
  });

  const handleCancelRateChange = () => {
    // Back on Send amount the user edits against the current rate; keeping the expired quote would re-open this sheet there.
    const fresh = expiryRefresh.pendingChange?.next;
    expiryRefresh.dismissChange();
    if (fresh) setQuote(fresh);
    if (router.canGoBack()) router.back();
    else router.replace("/send/amount");
  };

  const handleConfirm = () => {
    if (
      !quote ||
      !recipient ||
      lock.isExpired ||
      expiryRefresh.isRefreshing ||
      isOffline
    )
      return;
    setSubmitError(null);
    setNeedsStatusCheck(false);
    setConfirmSheetVisible(true);
  };

  const handleTransferOutcome = (
    outcome: Awaited<ReturnType<typeof createTransfer.sendTransfer>>,
  ) => {
    if (outcome.status === "succeeded") {
      setConfirmSheetVisible(false);
      setSubmitError(null);
      setNeedsStatusCheck(false);
      resetDraft();
      router.replace({
        pathname: "/send/sent",
        params: { id: outcome.transfer.id },
      });
      return;
    }

    if (outcome.status === "quote_expired") {
      setConfirmSheetVisible(false);
      setSubmitError(null);
      setNeedsStatusCheck(false);
      expiryRefresh.retryRefresh();
      return;
    }

    setSubmitError(outcome.message);
    setNeedsStatusCheck(outcome.status === "timeout_unresolved");
  };

  const handleAuthenticated = async () => {
    if (!quote || !recipient || isOffline) {
      setSubmitError("You’re offline. Reconnect before sending.");
      return;
    }
    setSubmitError(null);
    const outcome = await createTransfer.sendTransfer({
      recipientId: recipient.id,
      quote,
      idempotencyKey: draft.idempotencyKey,
      reason: draft.reason,
    });
    handleTransferOutcome(outcome);
  };

  const handleRetrySubmit = async () => {
    if (needsStatusCheck) {
      const outcome = await createTransfer.checkTransferStatus(
        draft.idempotencyKey,
      );
      handleTransferOutcome(outcome);
      return;
    }
    await handleAuthenticated();
  };

  if (!recipient || !quote) {
    return (
      <Screen
        title="Review transfer"
        onBack={() => router.back()}
      >
        <EmptyState
          title="Nothing to review yet"
          description="Choose a recipient and enter an amount to lock your rate."
          action={{
            label: "Enter amount",
            onPress: () => router.replace("/send/amount"),
          }}
        />
      </Screen>
    );
  }

  const firstName = getFirstName(recipient.name);
  const rowStyle = stacked ? styles.rowStacked : styles.row;
  const canConfirm =
    !lock.isExpired &&
    !expiryRefresh.isRefreshing &&
    expiryRefresh.pendingChange === null &&
    !isOffline;

  return (
    <Screen
      title="Review transfer"
      onBack={() => router.back()}
      footer={
        <View style={styles.footer}>
          <RateLockBar
            secondsLeft={lock.secondsLeft}
            progress={lock.progress}
            isRefreshing={expiryRefresh.isRefreshing}
          />
          {expiryRefresh.refreshError && lock.isExpired ? (
            <View
              style={styles.refreshError}
              accessibilityRole="alert"
            >
              <Text style={styles.errorText}>
                We couldn’t refresh your rate.
              </Text>
              <Pressable
                onPress={expiryRefresh.retryRefresh}
                accessibilityRole="button"
                style={styles.retry}
              >
                <Text style={styles.retryLabel}>Try again</Text>
              </Pressable>
            </View>
          ) : null}
          <Button
            label="Confirm and send"
            icon="lock"
            onPress={handleConfirm}
            disabled={!canConfirm}
            accessibilityHint={
              isOffline
                ? "Sending is paused until you reconnect"
                : lock.isExpired
                  ? "Waiting for a refreshed rate lock"
                  : undefined
            }
          />
          <Text style={styles.footerNote}>
            You’ll confirm with your PIN or biometrics.
          </Text>
        </View>
      }
    >
      {isOffline ? (
        <OfflineBanner message="You’re offline. Sending is paused until you reconnect." />
      ) : null}

      <View style={styles.hero}>
        <Text style={styles.heroLabel}>{firstName} gets</Text>
        <AmountText
          money={quote.receive}
          size="hero"
          fit
        />
        <Text style={styles.heroSublabel}>
          You pay {formatMoney(quote.total)}
        </Text>
      </View>

      <RecipientSummary
        recipient={recipient}
        showCountryChip
      />

      <Card>
        <View style={styles.summaryList}>
          <View style={rowStyle}>
            <Text style={styles.label}>You send</Text>
            <Text style={styles.value}>{formatMoney(quote.send)}</Text>
          </View>
          <View style={rowStyle}>
            <Text style={styles.label}>Transfer fee</Text>
            <Text style={styles.value}>{formatMoney(quote.fee)}</Text>
          </View>
          <View style={rowStyle}>
            <Text style={styles.label}>Exchange rate</Text>
            <View style={styles.rateValueRow}>
              <Text style={styles.value}>{formatRate(quote.exchangeRate)}</Text>
              {!lock.isExpired ? (
                <StatusChip
                  status="pending"
                  label="Locked"
                />
              ) : null}
            </View>
          </View>
          <View style={rowStyle}>
            <Text style={styles.label}>Paying from</Text>
            <Text style={styles.value}>
              {currencies[quote.send.currency].walletName}
            </Text>
          </View>
          <View style={rowStyle}>
            <Text style={styles.label}>Arrives</Text>
            <Text style={styles.value}>
              {payoutArrivalLabel(recipient.payoutMethod)}
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={rowStyle}>
            <Text style={styles.totalLabel}>Total to pay</Text>
            <Text style={styles.totalValue}>{formatMoney(quote.total)}</Text>
          </View>
        </View>
      </Card>

      <Pressable
        onPress={() => setReasonSheetVisible(true)}
        accessibilityRole="button"
        accessibilityLabel={`Reason for transfer: ${draft.reason}. Change reason`}
        style={({ pressed }) => [styles.reasonCard, pressed && styles.pressed]}
      >
        <View style={styles.reasonCopy}>
          <Text style={styles.reasonLabel}>Reason for transfer</Text>
          <Text style={styles.reasonValue}>{draft.reason}</Text>
        </View>
        <Icon
          name="chevronRight"
          size={size.icon.sm}
          color={color.text.secondary}
        />
      </Pressable>

      <ReasonPickerSheet
        visible={isReasonSheetVisible}
        recipientName={recipient.name}
        selected={draft.reason}
        onSelect={setReason}
        onClose={() => setReasonSheetVisible(false)}
      />

      <RateChangedSheet
        visible={expiryRefresh.pendingChange !== null}
        recipientName={recipient.name}
        previousQuote={expiryRefresh.pendingChange?.previous ?? null}
        nextQuote={expiryRefresh.pendingChange?.next ?? null}
        onAccept={expiryRefresh.acceptChange}
        onCancel={handleCancelRateChange}
      />

      <ConfirmSheet
        visible={isConfirmSheetVisible}
        recipientName={recipient.name}
        quote={quote}
        isSubmitting={createTransfer.isPending}
        submitError={submitError}
        submitRetryLabel={needsStatusCheck ? "Check status" : "Try again"}
        onRetrySubmit={() => void handleRetrySubmit()}
        onAuthenticated={handleAuthenticated}
        onClose={() => {
          setConfirmSheetVisible(false);
          setSubmitError(null);
          setNeedsStatusCheck(false);
        }}
      />
    </Screen>
  );
};

const styles = StyleSheet.create({
  hero: {
    alignItems: "center",
    gap: space.xs,
    paddingVertical: space.xs,
  },
  heroLabel: {
    ...text.label,
    color: color.text.secondary,
  },
  heroSublabel: {
    ...text.label,
    color: color.text.secondary,
    fontVariant: ["tabular-nums"],
  },
  summaryList: {
    gap: space.md,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: space.md,
  },
  rowStacked: {
    gap: space.xxs,
  },
  label: {
    ...text.label,
    color: color.text.secondary,
  },
  value: {
    ...text.label,
    fontFamily: fontFamily.bodyMedium,
    color: color.text.primary,
    fontVariant: ["tabular-nums"],
  },
  rateValueRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: space.sm,
  },
  divider: {
    height: border.hairline,
    backgroundColor: color.border.default,
  },
  totalLabel: {
    ...text.rowTitle,
    color: color.text.primary,
  },
  totalValue: {
    ...text.rowTitle,
    color: color.text.primary,
    fontVariant: ["tabular-nums"],
  },
  reasonCard: {
    minHeight: size.rowMinHeight,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: space.md,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    borderRadius: radius.default,
    backgroundColor: color.surface.card,
  },
  reasonCopy: {
    flex: 1,
    minWidth: 0,
    gap: space.xxs,
  },
  reasonLabel: {
    ...text.caption,
    color: color.text.secondary,
  },
  reasonValue: {
    ...text.rowTitle,
    color: color.text.primary,
  },
  footer: {
    gap: space.md,
  },
  footerNote: {
    ...text.caption,
    color: color.text.secondary,
    textAlign: "center",
  },
  refreshError: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: space.sm,
  },
  errorText: {
    ...text.caption,
    color: color.text.danger,
  },
  retry: {
    minHeight: size.touchMin,
    justifyContent: "center",
  },
  retryLabel: {
    ...text.label,
    color: color.text.link,
    textDecorationLine: "underline",
  },
  pressed: {
    opacity: 0.78,
  },
});
