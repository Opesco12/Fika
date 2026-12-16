import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, ErrorState, OfflineBanner, RateLockPill, Screen, Skeleton } from '@/components/ui';
import { payoutArrivalLabel, useRecipientsQuery } from '@/features/recipients';
import { useWalletsQuery, WalletPickerSheet } from '@/features/wallet';
import { useDebouncedValue, useNetworkStatus, useRateLock } from '@/hooks';
import type { Wallet } from '@/lib/api';
import { currencies, formatAmountInput, formatMoney, formatRate, parseMoney } from '@/lib/money';
import { usePreferencesStore } from '@/lib/preferences';
import { getFirstName } from '@/lib/utils';
import { color, size, space, text } from '@/theme';
import { useQuoteQuery, useRefreshQuoteMutation } from '../api';
import { FeeBreakdown, RecipientSummary, SendAmountCard } from '../components';
import { buildQuoteInput, getDisplayAmount, quoteMatchesDraft, walletBalanceFor } from '../sendMath';
import { useSendDraftStore } from '../store';
import type { SendAmountSide } from '../types';

const quoteDebounceMs = 250;
const maskedBalance = '••••••';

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
  const refreshQuote = useRefreshQuoteMutation();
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

  const quoteQuery = useQuoteQuery(debouncedInput, { enabled: !isOffline && !isWaitingDebounce });

  // Sync newly fetched live quotes into the draft store.
  useEffect(() => {
    if (quoteQuery.data && quoteMatchesDraft(quoteQuery.data, draft) && draft.quote?.id !== quoteQuery.data.id) {
      setQuote(quoteQuery.data);
    }
  }, [draft, quoteQuery.data, setQuote]);

  const activeQuote = quoteMatchesDraft(draft.quote, draft)
    ? draft.quote
    : quoteMatchesDraft(quoteQuery.data, draft)
      ? (quoteQuery.data ?? null)
      : null;

  const lock = useRateLock(activeQuote?.expiresAt);

  // When the 30s lock runs out on this screen, fetch a fresh quote automatically.
  useEffect(() => {
    if (!activeQuote || !lock.isExpired || isOffline || !liveInput || refreshQuote.isPending) return;
    let cancelled = false;
    void refreshQuote
      .mutateAsync(liveInput)
      .then((fresh) => {
        if (!cancelled) setQuote(fresh);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only trigger once when the active quote expires
  }, [activeQuote?.id, lock.isExpired, isOffline]);

  const handleBack = () => {
    resetDraft();
    if (router.canGoBack()) router.back();
    else router.replace('/home');
  };

  const handleType = (side: SendAmountSide, typed: string) => {
    const targetCurrency = side === 'send' ? draft.fromCurrency : draft.recipient?.currency;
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

  const handleContinue = () => {
    if (!activeQuote || !draft.recipient || lock.isExpired || isOffline) return;
    setQuote(activeQuote);
    router.push('/send/review');
  };

  if (!wallets.data) {
    return (
      <Screen title="Send money" onBack={handleBack}>
        {wallets.isError ? (
          <ErrorState
            title="We couldn’t load your wallets"
            description="Check your connection and try again."
            onRetry={() => void wallets.refetch()}
          />
        ) : (
          <View style={styles.loading}>
            <Skeleton height={size.rowMinHeight + space.md} accessibilityLabel="Loading recipient" />
            <Skeleton height={size.skeletonRatesCard + space.xl} accessibilityLabel="Loading amount fields" />
            <Skeleton height={size.skeletonRatesCard + space.xl} accessibilityLabel="Loading amount fields" />
          </View>
        )}
      </Screen>
    );
  }

  const recipient = draft.recipient;
  const toCurrency = recipient?.currency ?? 'GHS';
  const sendBalance = walletBalanceFor(wallets.data, draft.fromCurrency);
  const balanceLabel = `Balance ${hideBalances ? maskedBalance : formatMoney(sendBalance)}`;
  const sendDisplay = getDisplayAmount('send', draft, activeQuote);
  const receiveDisplay = getDisplayAmount('receive', draft, activeQuote);
  const receiveLabel = recipient ? `${getFirstName(recipient.name)} gets` : 'They get';
  const arrivalLabel = recipient ? payoutArrivalLabel(recipient.payoutMethod) : 'Usually within minutes';
  const isQuoting = liveInput !== null && (isWaitingDebounce || quoteQuery.isFetching || refreshQuote.isPending);
  const quoteError = quoteQuery.error ?? refreshQuote.error;
  const canContinue = Boolean(recipient && activeQuote) && !lock.isExpired && !isQuoting && !isOffline;

  const renderRatePill = () => {
    if (!liveInput) return null;
    if (quoteError && !activeQuote) {
      return (
        <View style={styles.rateError} accessibilityRole="alert">
          <Text style={styles.errorText}>We couldn’t get a live quote.</Text>
          <Pressable
            onPress={() => void quoteQuery.refetch()}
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
          isRefreshing={refreshQuote.isPending || (lock.isExpired && quoteQuery.isFetching)}
        />
      );
    }
    return <Skeleton width="62%" height={size.touchMin} style={styles.rateSkeleton} accessibilityLabel="Getting a live quote" />;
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
          accessibilityHint={isOffline ? 'Sending is paused until you reconnect' : undefined}
        />
      }
    >
      {isOffline ? <OfflineBanner message="You’re offline. Sending is paused until you reconnect." /> : null}

      <RecipientSummary recipient={recipient} onChange={() => router.push('/send/recipients')} />

      <View style={styles.amounts}>
        <SendAmountCard
          label="You send"
          currency={draft.fromCurrency}
          balanceLabel={balanceLabel}
          value={sendDisplay}
          onChangeText={(typed) => handleType('send', typed)}
          onPressCurrency={() => setWalletPickerVisible(true)}
          accessibilityLabel={`You send in ${currencies[draft.fromCurrency].walletName}, ${draft.fromCurrency}`}
        />

        {renderRatePill()}

        <SendAmountCard
          label={receiveLabel}
          currency={toCurrency}
          value={receiveDisplay}
          onChangeText={(typed) => handleType('receive', typed)}
          editable={Boolean(recipient)}
          accessibilityLabel={`${receiveLabel}, amount in ${toCurrency}`}
        />
      </View>

      <FeeBreakdown quote={activeQuote} arrivalLabel={arrivalLabel} />

      <Text style={styles.note}>
        The rate refreshes every 30 seconds. You’ll confirm the final amounts on the next screen before anything is sent.
      </Text>

      <WalletPickerSheet
        visible={isWalletPickerVisible}
        title="Send from"
        wallets={wallets.data}
        selected={draft.fromCurrency}
        onSelect={handlePickWallet}
        onClose={() => setWalletPickerVisible(false)}
        hideBalances={hideBalances}
      />
    </Screen>
  );
};

const styles = StyleSheet.create({
  amounts: {
    gap: space.md,
  },
  loading: {
    gap: space.lg,
  },
  rateSkeleton: {
    alignSelf: 'center',
  },
  rateError: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
  },
  errorText: {
    ...text.caption,
    color: color.text.danger,
  },
  retry: {
    minHeight: size.touchMin,
    justifyContent: 'center',
  },
  retryLabel: {
    ...text.label,
    color: color.text.link,
    textDecorationLine: 'underline',
  },
  note: {
    ...text.caption,
    color: color.text.secondary,
  },
});
