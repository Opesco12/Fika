import {
  Button,
  ErrorState,
  OfflineBanner,
  RateLockPill,
  Screen,
  Skeleton,
} from "@/components/ui";
import { useNetworkStatus, useRateLock } from "@/hooks";
import type { Wallet } from "@/lib/api";
import {
  currencies,
  formatAmountInput,
  formatMoney,
  formatRate,
  parseMoney,
  type CurrencyCode,
} from "@/lib/money";
import { usePreferencesStore } from "@/lib/preferences";
import { color, size, space, text } from "@/theme";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import {
  Formik,
  useFormikContext,
  validateYupSchema,
  yupToFormErrors,
  type FormikErrors,
} from "formik";
import { useEffect, useRef, useState, type RefObject } from "react";
import {
  AccessibilityInfo,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  useConversionQuoteQuery,
  useConvertMutation,
  useWalletsQuery,
} from "../api";
import {
  ConversionSummary,
  ConvertAmountCard,
  SwapButton,
  WalletPickerSheet,
} from "../components";
import {
  balanceIn,
  previewConversion,
  walletsForPicker,
  type ConvertSide,
} from "../conversion";
import { useIdempotencyKey } from "../hooks/useIdempotencyKey";
import {
  convertSchema,
  type ConvertSchemaContext,
  type ConvertValues,
} from "../schemas/convertSchema";

const allCurrencies: CurrencyCode[] = ["NGN", "GHS", "KES", "ZAR"];
const initialValues: ConvertValues = {
  from: "NGN",
  to: "KES",
  side: "from",
  amount: "",
};
const masked = "••••••";

type ConvertFormProps = {
  wallets: readonly Wallet[];
  /** Receives the live rate and From balance so Formik's `validate` can check the balance. */
  schemaContextRef: RefObject<ConvertSchemaContext>;
};

const ConvertForm = ({ wallets, schemaContextRef }: ConvertFormProps) => {
  const router = useRouter();
  const { isOffline } = useNetworkStatus();
  const hideBalances = usePreferencesStore((state) => state.hideBalances);
  const {
    values,
    errors,
    touched,
    submitCount,
    setValues,
    setFieldTouched,
    validateForm,
  } = useFormikContext<ConvertValues>();
  const quote = useConversionQuoteQuery(values.from, values.to);
  const lock = useRateLock(quote.data?.expiresAt);
  const convert = useConvertMutation();
  const idempotency = useIdempotencyKey();
  const [picker, setPicker] = useState<ConvertSide | null>(null);

  const rate = quote.data?.rate;
  const fromBalance = balanceIn(wallets, values.from);
  const toBalance = balanceIn(wallets, values.to);
  const preview = previewConversion({ ...values, rate });
  const isRefreshingRate = lock.isExpired && quote.isFetching;
  const amountError =
    (touched.amount || submitCount > 0) && errors.amount
      ? errors.amount
      : undefined;

  // Re-check the balance whenever a new rate or balance arrives.
  useEffect(() => {
    schemaContextRef.current = { rate, fromBalance };
    void validateForm();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fromBalance is derived; its amount is the real dependency
  }, [
    rate,
    fromBalance.amountMinor,
    fromBalance.currency,
    schemaContextRef,
    validateForm,
  ]);

  const shownAmount = (side: ConvertSide): string => {
    if (values.side === side) return values.amount;
    const derived = side === "from" ? preview?.from : preview?.to;
    return derived ? formatMoney(derived, { symbol: false }) : "";
  };

  const handleType = (side: ConvertSide, typed: string) => {
    const currency = side === "from" ? values.from : values.to;
    convert.reset();
    void setValues({
      ...values,
      side,
      amount: formatAmountInput(typed, currency),
    });
    void setFieldTouched("amount", true, false);
  };

  // The typed amount stays with its currency, so swapping also swaps which card holds it.
  const handleSwap = () => {
    convert.reset();
    void setValues({
      from: values.to,
      to: values.from,
      side: values.side === "from" ? "to" : "from",
      amount: values.amount,
    });
    AccessibilityInfo.announceForAccessibility(
      `Converting from ${currencies[values.to].walletName} to ${currencies[values.from].walletName}`,
    );
  };

  const handlePick = (wallet: Wallet) => {
    const side = picker;
    setPicker(null);
    if (!side) return;
    const other = side === "from" ? values.to : values.from;
    const current = side === "from" ? values.from : values.to;
    if (wallet.currency === current) return;
    if (wallet.currency === other) {
      handleSwap();
      return;
    }
    convert.reset();
    const typedCurrency =
      values.side === side
        ? wallet.currency
        : values.side === "from"
          ? values.from
          : values.to;
    void setValues({
      ...values,
      [side]: wallet.currency,
      amount: formatAmountInput(values.amount, typedCurrency),
    });
  };

  const handleConvert = async () => {
    const formErrors = await validateForm();
    void setFieldTouched("amount", true, false);
    if (Object.keys(formErrors).length > 0 || !quote.data || !preview) return;
    const typed = parseMoney(
      values.amount,
      values.side === "from" ? values.from : values.to,
    );
    if (!typed) return;

    try {
      const result = await convert.mutateAsync({
        quoteId: quote.data.id,
        amount: typed,
        idempotencyKey: idempotency.key,
      });
      idempotency.renew();
      void Haptics.notificationAsync(
        Haptics.NotificationFeedbackType.Success,
      ).catch(() => undefined);
      AccessibilityInfo.announceForAccessibility(
        `Converted ${formatMoney(result.activity.send)} to ${formatMoney(result.activity.receive)}`,
      );
      if (router.canGoBack()) router.back();
      else router.replace("/home");
    } catch {
      // A stale rate is replaced straight away; the message stays until the user changes something.
      if (lock.isExpired || quote.data.expiresAt <= Date.now())
        void quote.refetch();
    }
  };

  const balanceLabel = (currency: CurrencyCode) =>
    `Balance ${hideBalances ? masked : formatMoney(balanceIn(wallets, currency))}`;
  const newToBalance = {
    ...toBalance,
    amountMinor: toBalance.amountMinor + (preview?.to.amountMinor ?? 0),
  };
  const canConvert =
    Boolean(quote.data && preview) &&
    !lock.isExpired &&
    !isOffline &&
    !amountError;
  const fromPickerWallets =
    wallets.length > 0
      ? walletsForPicker(
          wallets,
          allCurrencies.filter((code) =>
            wallets.some((wallet) => wallet.currency === code),
          ),
        )
      : [];

  const renderRate = () => {
    if (
      quote.isError &&
      (!quote.data || (lock.isExpired && !quote.isFetching))
    ) {
      return (
        <View
          style={styles.rateError}
          accessibilityRole="alert"
        >
          <Text style={styles.errorText}>We couldn’t get a rate.</Text>
          <Pressable
            onPress={() => void quote.refetch()}
            accessibilityRole="button"
            style={styles.retry}
          >
            <Text style={styles.link}>Try again</Text>
          </Pressable>
        </View>
      );
    }
    if (quote.data) {
      return (
        <RateLockPill
          rateLabel={formatRate(quote.data.rate)}
          secondsLeft={lock.secondsLeft}
          progress={lock.progress}
          isRefreshing={isRefreshingRate}
        />
      );
    }
    return (
      <Skeleton
        width="60%"
        height={size.touchMin}
        style={styles.rateSkeleton}
        accessibilityLabel="Getting a rate"
      />
    );
  };

  return (
    <Screen
      title="Convert"
      onBack={() => router.back()}
      footer={
        <>
          {convert.error ? (
            <Text
              accessibilityRole="alert"
              style={styles.errorText}
            >
              {convert.error.message}
            </Text>
          ) : null}
          <Button
            label={preview ? `Convert ${formatMoney(preview.from)}` : "Convert"}
            onPress={() => void handleConvert()}
            loading={convert.isPending}
            disabled={!canConvert}
            accessibilityHint={
              isOffline ? "Converting is paused until you reconnect" : undefined
            }
          />
        </>
      }
    >
      {isOffline ? (
        <OfflineBanner message="You’re offline. Converting is paused until you reconnect." />
      ) : null}

      <View style={styles.pair}>
        <ConvertAmountCard
          label="From"
          currency={values.from}
          balanceLabel={balanceLabel(values.from)}
          value={shownAmount("from")}
          onChangeText={(typed) => handleType("from", typed)}
          onPressCurrency={() => setPicker("from")}
          error={values.side === "from" ? amountError : undefined}
        />
        <View
          style={styles.swap}
          pointerEvents="box-none"
        >
          <SwapButton
            onPress={handleSwap}
            accessibilityLabel="Swap wallets"
          />
        </View>
        <ConvertAmountCard
          label="To"
          currency={values.to}
          balanceLabel={balanceLabel(values.to)}
          value={shownAmount("to")}
          onChangeText={(typed) => handleType("to", typed)}
          onPressCurrency={() => setPicker("to")}
          error={values.side === "to" ? amountError : undefined}
        />
      </View>

      {renderRate()}

      <ConversionSummary
        newBalanceLabel={`New ${currencies[values.to].unitName} balance`}
        newBalance={hideBalances ? masked : formatMoney(newToBalance)}
      />

      <WalletPickerSheet
        visible={picker !== null}
        title={picker === "to" ? "Convert to" : "Convert from"}
        wallets={
          picker === "to"
            ? walletsForPicker(wallets, allCurrencies)
            : fromPickerWallets
        }
        selected={picker === "to" ? values.to : values.from}
        onSelect={handlePick}
        onClose={() => setPicker(null)}
        hideBalances={hideBalances}
      />
    </Screen>
  );
};

export const ConvertScreen = () => {
  const router = useRouter();
  const wallets = useWalletsQuery();
  const schemaContextRef = useRef<ConvertSchemaContext>({});

  const validate = async (
    values: ConvertValues,
  ): Promise<FormikErrors<ConvertValues>> => {
    try {
      await validateYupSchema(
        values,
        convertSchema,
        false,
        schemaContextRef.current,
      );
      return {};
    } catch (error) {
      return yupToFormErrors<ConvertValues>(error);
    }
  };

  if (!wallets.data) {
    return (
      <Screen
        title="Convert"
        onBack={() => router.back()}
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
              height={size.skeletonRatesCard + space.xl}
              accessibilityLabel="Loading your wallets"
            />
            <Skeleton
              height={size.skeletonRatesCard + space.xl}
              accessibilityLabel="Loading your wallets"
            />
          </View>
        )}
      </Screen>
    );
  }

  return (
    <Formik
      initialValues={initialValues}
      validate={validate}
      validateOnMount={false}
      onSubmit={() => undefined}
    >
      <ConvertForm
        wallets={wallets.data}
        schemaContextRef={schemaContextRef}
      />
    </Formik>
  );
};

const styles = StyleSheet.create({
  pair: { gap: space.xxl },
  swap: {
    position: "absolute",
    left: 0,
    right: 0,
    top: "50%",
    marginTop: -size.touchMin / 2,
    alignItems: "center",
    zIndex: 1,
  },
  rateError: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: space.sm,
  },
  rateSkeleton: { alignSelf: "center" },
  retry: { minHeight: size.touchMin, justifyContent: "center" },
  link: {
    ...text.label,
    color: color.text.link,
    textDecorationLine: "underline",
  },
  errorText: { ...text.caption, color: color.text.danger, textAlign: "center" },
  loading: { gap: space.lg },
});
