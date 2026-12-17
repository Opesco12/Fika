import {
  Button,
  ErrorState,
  OfflineBanner,
  RateLockPill,
  Screen,
  Skeleton,
} from "@/components/ui";
import { payoutArrivalLabel, useRecipientsQuery } from "@/features/recipients";
import { useRecentTransfersQuery } from "@/features/transfers";
import {
  useRatesQuery,
  useWalletsQuery,
  WalletPickerSheet,
} from "@/features/wallet";
import { useDebouncedValue, useNetworkStatus, useRateLock } from "@/hooks";
import type { Wallet } from "@/lib/api";
import {
  currencies,
  formatAmountInput,
  formatMoney,
  formatRate,
  parseMoney,
  type Money,
} from "@/lib/money";
import { usePreferencesStore } from "@/lib/preferences";
import { getFirstName } from "@/lib/utils";
import { color, size, space, text } from "@/theme";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useQuoteQuery } from "../api";
import {
  AmountIssueBanner,
  FeeBreakdown,
  RateChangedSheet,
  RecipientSummary,
  SendAmountCard,
  SendMaxSuggestion,
} from "../components";
import { useQuoteExpiryRefresh } from "../hooks";
import {
  buildQuoteInput,
  getDisplayAmount,
  quoteMatchesDraft,
  sentTodayNgnMinor,
  validateSendAmount,
  walletBalanceFor,
} from "../sendMath";
import { useSendDraftStore } from "../store";
import type { SendAmountSide } from "../types";

const quoteDebounceMs = 250;
const maskedBalance = "••••••";

export const SendAmountScreen = () => {
  const router = useRouter();
  const { isOffline } = useNetworkStatus();
  const hideBalances = usePreferencesStore((state) => state.hideBalances);
  const draft = useSendDraftStore((state) => state.draft);
  const setRecipient = useSendDraftStore((state) => state.setRecipient);
  const setFromCurrency = useSendDraftStore((state) => state.setFromCurrency);
  const setAmount = useSendDraftStore((state) => state.setAmount);
  const setQuote = useSendDraftStore((state) => state.setQuote);
  const resetDraft = useSendDraftStore((state) => state.reset);

  const wallets = useWalletsQuery();
  const recipients = useRecipientsQuery();
  const rates = useRatesQuery("NGN");
  const recentTransfers = useRecentTransfersQuery(50);
  const [isWalletPickerVisible, setWalletPickerVisible] = useState(false);

  // Auto-select the first saved recipient when starting a fresh send flow.
  useEffect(() => {
    if (!draft.recipient && recipients.data && recipients.data.length > 0) {
      setRecipient(recipients.data[0]);
    }
  }, [draft.recipient, recipients.data, setRecipient]);

  const liveInput = useMemo(
    () =>
      buildQuoteInput({
        recipient: draft.recipient,
        fromCurrency: draft.fromCurrency,
        amountMinor: draft.amountMinor,
        side: draft.side,
      }),
    [draft.amountMinor, draft.fromCurrency, draft.recipient, draft.side],
  );

  const debouncedInput = useDebouncedValue(liveInput, quoteDebounceMs);
  const isWaitingDebounce =
    liveInput !== null &&
    (debouncedInput === null ||
      debouncedInput.fromCurrency !== liveInput.fromCurrency ||
      debouncedInput.toCurrency !== liveInput.toCurrency ||
      debouncedInput.amount.currency !== liveInput.amount.currency ||
      debouncedInput.amount.amountMinor !== liveInput.amount.amountMinor);

  const quoteQuery = useQuoteQuery(debouncedInput, {
    enabled: !isOffline && !isWaitingDebounce,
  });

  // Sync newly fetched live quotes into the draft store. Only a newer quote wins: the expiry refresh (here or on
  // Review) replaces the draft's quote without touching this query, so its older, expired data must not overwrite it.
  useEffect(() => {
    const fetched = quoteQuery.data;
    if (!fetched || !quoteMatchesDraft(fetched, draft)) return;
    const current = quoteMatchesDraft(draft.quote, draft) ? draft.quote : null;
    if (current && current.expiresAt >= fetched.expiresAt) return;
    setQuote(fetched);
  }, [draft, quoteQuery.data, setQuote]);

  const activeQuote = quoteMatchesDraft(draft.quote, draft)
    ? draft.quote
    : quoteMatchesDraft(quoteQuery.data, draft)
      ? (quoteQuery.data ?? null)
      : null;

  const sendBalance = wallets.data
    ? walletBalanceFor(wallets.data, draft.fromCurrency)
    : null;
  const usedToday = sentTodayNgnMinor(recentTransfers.data ?? []);
  const fallbackFeeMinor = draft.fromCurrency === "NGN" ? 150000 : 0;
  const amountIssue = !sendBalance
    ? null
    : activeQuote
      ? validateSendAmount({
          send: activeQuote.send,
          fee: activeQuote.fee,
          total: activeQuote.total,
          balance: sendBalance,
          usedTodayNgnMinor: usedToday,
          rates: rates.data,
        })
      : draft.side === "send" && draft.amountMinor && draft.amountMinor > 0
        ? validateSendAmount({
            send: {
              amountMinor: draft.amountMinor,
              currency: draft.fromCurrency,
            },
            fee: {
              amountMinor: fallbackFeeMinor,
              currency: draft.fromCurrency,
            },
            total: {
              amountMinor: draft.amountMinor + fallbackFeeMinor,
              currency: draft.fromCurrency,
            },
            balance: sendBalance,
            usedTodayNgnMinor: usedToday,
            rates: rates.data,
          })
        : null;
  const hasAmountIssue = amountIssue !== null;

  const lock = useRateLock(activeQuote?.expiresAt);
  const expiryRefresh = useQuoteExpiryRefresh({
    activeQuote,
    quoteInput: liveInput,
    isExpired: lock.isExpired,
    isOffline,
    enabled: !isWaitingDebounce && !hasAmountIssue,
    onReplaceQuote: setQuote,
  });

  const handleBack = () => {
    resetDraft();
    if (router.canGoBack()) router.back();
    else router.replace("/home");
  };

  const handleType = (side: SendAmountSide, typed: string) => {
    const targetCurrency =
      side === "send" ? draft.fromCurrency : draft.recipient?.currency;
    if (!targetCurrency) return;
    const cleaned = formatAmountInput(typed, targetCurrency);
    const parsed = parseMoney(cleaned, targetCurrency);
    setAmount(side, cleaned, parsed?.amountMinor ?? null);
  };

  const handlePickWallet = (wallet: Wallet) => {
    setWalletPickerVisible(false);
    if (wallet.currency === draft.fromCurrency) return;
    setFromCurrency(wallet.currency);
  };

  const handleSendMax = (maxSend: Money) => {
    setAmount(
      "send",
      formatMoney(maxSend, { symbol: false }),
      maxSend.amountMinor,
    );
  };

  const handleCancelRateChange = () => {
    expiryRefresh.dismissChange();
    setAmount("send", "", null);
  };

  const handleContinue = () => {
    if (
      !activeQuote ||
      !draft.recipient ||
      lock.isExpired ||
      isOffline ||
      hasAmountIssue
    )
      return;
    setQuote(activeQuote);
    router.push("/send/review");
  };

  if (!wallets.data || !sendBalance) {
    return (
      <Screen
        title="Send money"
        onBack={handleBack}
      >
        {wallets.isError ? (
          <ErrorState
            title="We couldn’t load your wallets"
            description="Check your connection and try again."
            onRetry={() => void wallets.refetch()}
          />
        ) : (
          <View style={styles.loading}>
            <Skeleton
              height={size.rowMinHeight + space.md}
              accessibilityLabel="Loading recipient"
            />
            <Skeleton
              height={size.skeletonRatesCard + space.xl}
              accessibilityLabel="Loading amount fields"
            />
            <Skeleton
              height={size.skeletonRatesCard + space.xl}
              accessibilityLabel="Loading amount fields"
            />
          </View>
        )}
      </Screen>
    );
  }

  const recipient = draft.recipient;
  const toCurrency = recipient?.currency ?? "GHS";
  const balanceLabel = `Balance ${hideBalances ? maskedBalance : formatMoney(sendBalance)}`;
  const sendDisplay = getDisplayAmount("send", draft, activeQuote);
  const receiveDisplay = getDisplayAmount("receive", draft, activeQuote);
  const receiveLabel = recipient
    ? `${getFirstName(recipient.name)} ${hasAmountIssue ? "would get" : "gets"}`
    : hasAmountIssue
      ? "They would get"
      : "They get";
  const arrivalLabel = recipient
    ? payoutArrivalLabel(recipient.payoutMethod)
    : "Usually within minutes";
  const isQuoting =
    liveInput !== null &&
    (isWaitingDebounce || quoteQuery.isFetching || expiryRefresh.isRefreshing);
  const quoteError = quoteQuery.error ?? expiryRefresh.refreshError;
  const canContinue =
    Boolean(recipient && activeQuote) &&
    !hasAmountIssue &&
    !lock.isExpired &&
    !isQuoting &&
    !isOffline;

  const renderRatePill = () => {
    if (!liveInput) return null;
    if (
      quoteError &&
      (!activeQuote || (lock.isExpired && !expiryRefresh.isRefreshing))
    ) {
      return (
        <View
          style={styles.rateError}
          accessibilityRole="alert"
        >
          <Text style={styles.errorText}>We couldn’t get a live quote.</Text>
          <Pressable
            onPress={() =>
              activeQuote
                ? expiryRefresh.retryRefresh()
                : void quoteQuery.refetch()
            }
            accessibilityRole="button"
            style={styles.retry}
          >
            <Text style={styles.retryLabel}>Try again</Text>
          </Pressable>
        </View>
      );
    }
    if (activeQuote) {
      return (
        <RateLockPill
          rateLabel={formatRate(activeQuote.exchangeRate)}
          secondsLeft={lock.secondsLeft}
          progress={lock.progress}
          isRefreshing={
            expiryRefresh.isRefreshing ||
            (lock.isExpired && quoteQuery.isFetching)
          }
        />
      );
    }
    return (
      <Skeleton
        width="62%"
        height={size.touchMin}
        style={styles.rateSkeleton}
        accessibilityLabel="Getting a live quote"
      />
    );
  };

  return (
    <Screen
      title="Send money"
      onBack={handleBack}
      footer={
        <Button
          label="Continue"
          onPress={handleContinue}
          disabled={!canContinue}
          accessibilityHint={
            isOffline ? "Sending is paused until you reconnect" : undefined
          }
        />
      }
    >
      {isOffline ? (
        <OfflineBanner message="You’re offline. Sending is paused until you reconnect." />
      ) : null}

      <RecipientSummary
        recipient={recipient}
        onChange={() => router.push("/send/recipients")}
      />

      <View style={styles.amounts}>
        <View style={styles.sendGroup}>
          <SendAmountCard
            label="You send"
            currency={draft.fromCurrency}
            balanceLabel={balanceLabel}
            value={sendDisplay}
            onChangeText={(typed) => handleType("send", typed)}
            onPressCurrency={() => setWalletPickerVisible(true)}
            isInvalid={hasAmountIssue}
            accessibilityLabel={`You send in ${currencies[draft.fromCurrency].walletName}, ${draft.fromCurrency}`}
            accessibilityHint={amountIssue?.message}
          />
          {amountIssue ? (
            <AmountIssueBanner
              issue={amountIssue}
              onPressAction={() => router.push(amountIssue.actionRoute)}
            />
          ) : null}
        </View>

        {!hasAmountIssue ? renderRatePill() : null}

        <SendAmountCard
          label={receiveLabel}
          currency={toCurrency}
          value={receiveDisplay}
          onChangeText={(typed) => handleType("receive", typed)}
          editable={Boolean(recipient)}
          isMuted={hasAmountIssue}
          accessibilityLabel={`${receiveLabel}, amount in ${toCurrency}`}
        />
      </View>

      {amountIssue?.maxSend ? (
        <SendMaxSuggestion
          maxSend={amountIssue.maxSend}
          onPress={handleSendMax}
        />
      ) : null}

      {!hasAmountIssue ? (
        <>
          <FeeBreakdown
            quote={activeQuote}
            arrivalLabel={arrivalLabel}
          />

          <Text style={styles.note}>
            The rate refreshes every 30 seconds. You’ll confirm the final
            amounts on the next screen before anything is sent.
          </Text>
        </>
      ) : null}

      <WalletPickerSheet
        visible={isWalletPickerVisible}
        title="Send from"
        wallets={wallets.data}
        selected={draft.fromCurrency}
        onSelect={handlePickWallet}
        onClose={() => setWalletPickerVisible(false)}
        hideBalances={hideBalances}
      />

      <RateChangedSheet
        visible={expiryRefresh.pendingChange !== null}
        recipientName={recipient?.name ?? "Recipient"}
        previousQuote={expiryRefresh.pendingChange?.previous ?? null}
        nextQuote={expiryRefresh.pendingChange?.next ?? null}
        onAccept={expiryRefresh.acceptChange}
        onCancel={handleCancelRateChange}
      />
    </Screen>
  );
};

const styles = StyleSheet.create({
  amounts: {
    gap: space.md,
  },
  sendGroup: {
    gap: space.sm,
  },
  loading: {
    gap: space.lg,
  },
  rateSkeleton: {
    alignSelf: "center",
  },
  rateError: {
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
  note: {
    ...text.caption,
    color: color.text.secondary,
  },
});
