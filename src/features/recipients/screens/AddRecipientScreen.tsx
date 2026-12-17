import { Button, FormTextField, OfflineBanner, Screen } from "@/components/ui";
import { useSendDraftStore } from "@/features/send";
import { useDebouncedValue, useNetworkStatus } from "@/hooks";
import type { PayoutMethod, RecipientCountry } from "@/lib/api";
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
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { Formik, useFormikContext } from "formik";
import {
  AccessibilityInfo,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { useAccountLookupQuery, useCreateRecipientMutation } from "../api";
import {
  AccountLookupStatusCard,
  type AccountLookupStatus,
} from "../components/AccountLookupStatusCard";
import {
  payoutMethodLabel,
  payoutMethodShortSpeed,
  recipientCountries,
  recipientCountryMeta,
  recipientCurrency,
} from "../format";
import {
  addRecipientSchema,
  isAccountNumberLookupReady,
  type AddRecipientValues,
} from "../schemas/addRecipientSchema";

const initialValues: AddRecipientValues = {
  country: "GH",
  payoutMethod: "mobile_money",
  accountNumber: "",
};

const payoutMethods: readonly PayoutMethod[] = ["mobile_money", "bank_account"];
const lookupDebounceMs = 400;

const AddRecipientForm = () => {
  const router = useRouter();
  const { isOffline } = useNetworkStatus();
  const stacked = useWindowDimensions().fontScale >= fontScale.stackedLayout;
  const setRecipient = useSendDraftStore((state) => state.setRecipient);
  const createRecipient = useCreateRecipientMutation();
  const { values, setFieldValue, setFieldTouched, handleSubmit } =
    useFormikContext<AddRecipientValues>();

  const trimmedNumber = values.accountNumber.trim();
  const isNumberReady = isAccountNumberLookupReady(
    values.country,
    values.payoutMethod,
    trimmedNumber,
  );
  const debouncedNumber = useDebouncedValue(trimmedNumber, lookupDebounceMs);
  const isDebouncing = isNumberReady && debouncedNumber !== trimmedNumber;
  const isLookupEnabled =
    !isOffline &&
    !isDebouncing &&
    isAccountNumberLookupReady(
      values.country,
      values.payoutMethod,
      debouncedNumber,
    );

  const lookup = useAccountLookupQuery(
    {
      country: values.country,
      payoutMethod: values.payoutMethod,
      accountNumber: debouncedNumber,
    },
    { enabled: isLookupEnabled },
  );

  const matchedName =
    isLookupEnabled && lookup.data ? lookup.data.name : undefined;

  const lookupStatus: AccountLookupStatus = (() => {
    if (!isNumberReady || isOffline) return "idle";
    if (isDebouncing || lookup.isFetching) return "checking";
    if (lookup.isError) return "error";
    if (matchedName) return "found";
    if (lookup.isSuccess && lookup.data === null) return "not_found";
    return "idle";
  })();

  const meta = recipientCountryMeta(values.country);
  const fieldLabel =
    values.payoutMethod === "mobile_money"
      ? "Mobile money number"
      : "Account number";
  const fieldPlaceholder =
    values.payoutMethod === "mobile_money"
      ? meta.momoPlaceholder
      : meta.bankPlaceholder;
  const canSave =
    Boolean(matchedName) && !isOffline && !createRecipient.isPending;

  const handleSelectCountry = (country: RecipientCountry) => {
    if (country === values.country) return;
    createRecipient.reset();
    void setFieldValue("country", country);
    void setFieldValue("accountNumber", "");
    void setFieldTouched("accountNumber", false, false);
  };

  const handleSelectMethod = (method: PayoutMethod) => {
    if (method === values.payoutMethod) return;
    createRecipient.reset();
    void setFieldValue("payoutMethod", method);
    void setFieldValue("accountNumber", "");
    void setFieldTouched("accountNumber", false, false);
  };

  const handleSwitchMethod = () => {
    const alternate: PayoutMethod =
      values.payoutMethod === "mobile_money" ? "bank_account" : "mobile_money";
    handleSelectMethod(alternate);
  };

  const handleSave = async () => {
    if (!matchedName || isOffline) return;
    try {
      const created = await createRecipient.mutateAsync({
        name: matchedName,
        country: values.country,
        currency: recipientCurrency(values.country),
        payoutMethod: values.payoutMethod,
        accountNumber: trimmedNumber,
      });
      setRecipient(created);
      void Haptics.notificationAsync(
        Haptics.NotificationFeedbackType.Success,
      ).catch(() => undefined);
      AccessibilityInfo.announceForAccessibility(
        `${created.name} saved as a recipient`,
      );
      router.navigate("/send/amount");
    } catch {
      // Inline error below handles retry.
    }
  };

  return (
    <Screen
      title="New recipient"
      onBack={() => router.back()}
      footer={
        <>
          {createRecipient.error ? (
            <Text
              accessibilityRole="alert"
              style={styles.submitError}
            >
              {createRecipient.error.message}
            </Text>
          ) : null}
          <Button
            label="Save recipient"
            onPress={() => {
              handleSubmit();
              void handleSave();
            }}
            loading={createRecipient.isPending}
            disabled={!canSave}
            accessibilityHint={
              isOffline
                ? "Saving recipients is paused until you reconnect"
                : !matchedName
                  ? "Confirm the account name before saving"
                  : undefined
            }
          />
        </>
      }
    >
      {isOffline ? (
        <OfflineBanner message="You’re offline. Account checks are paused until you reconnect." />
      ) : null}

      <View style={styles.section}>
        <Text style={styles.fieldLabel}>Country</Text>
        <View
          accessibilityRole="radiogroup"
          accessibilityLabel="Recipient country"
          style={styles.countryRow}
        >
          {recipientCountries.map((country) => {
            const isSelected = country.code === values.country;
            return (
              <Pressable
                key={country.code}
                onPress={() => handleSelectCountry(country.code)}
                accessibilityRole="radio"
                accessibilityState={{
                  selected: isSelected,
                  checked: isSelected,
                }}
                style={({ pressed }) => [
                  styles.countryChip,
                  isSelected && styles.countryChipSelected,
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  style={[
                    styles.countryChipLabel,
                    isSelected && styles.countryChipLabelSelected,
                  ]}
                >
                  {country.name}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.fieldLabel}>Receives money by</Text>
        <View
          accessibilityRole="radiogroup"
          accessibilityLabel="Payout method"
          style={stacked ? styles.methodStack : styles.methodRow}
        >
          {payoutMethods.map((method) => {
            const isSelected = method === values.payoutMethod;
            return (
              <Pressable
                key={method}
                onPress={() => handleSelectMethod(method)}
                accessibilityRole="radio"
                accessibilityState={{
                  selected: isSelected,
                  checked: isSelected,
                }}
                accessibilityLabel={`${payoutMethodLabel(method)}, ${payoutMethodShortSpeed(method)}`}
                style={({ pressed }) => [
                  styles.methodCard,
                  !stacked && styles.methodCardFlex,
                  isSelected && styles.methodCardSelected,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.methodTitle}>
                  {payoutMethodLabel(method)}
                </Text>
                <Text style={styles.methodSubtitle}>
                  {payoutMethodShortSpeed(method)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <FormTextField
        name="accountNumber"
        label={fieldLabel}
        placeholder={fieldPlaceholder}
        keyboardType={
          values.payoutMethod === "mobile_money" ? "phone-pad" : "number-pad"
        }
        autoCorrect={false}
        invalid={lookupStatus === "not_found" || lookupStatus === "error"}
      />

      <AccountLookupStatusCard
        status={lookupStatus}
        country={values.country}
        payoutMethod={values.payoutMethod}
        matchedName={matchedName}
        onRetry={() => void lookup.refetch()}
        onSwitchMethod={handleSwitchMethod}
      />
    </Screen>
  );
};

export const AddRecipientScreen = () => (
  <Formik
    initialValues={initialValues}
    validationSchema={addRecipientSchema}
    onSubmit={() => undefined}
  >
    <AddRecipientForm />
  </Formik>
);

const styles = StyleSheet.create({
  section: {
    gap: space.sm,
  },
  fieldLabel: {
    ...text.caption,
    fontFamily: fontFamily.bodyMedium,
    color: color.text.secondary,
  },
  countryRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: space.sm,
  },
  countryChip: {
    minHeight: size.touchMin,
    paddingHorizontal: space.lg,
    borderRadius: radius.default,
    backgroundColor: color.surface.card,
    alignItems: "center",
    justifyContent: "center",
  },
  countryChipSelected: {
    backgroundColor: color.surface.inverse,
  },
  countryChipLabel: {
    ...text.label,
    fontFamily: fontFamily.bodySemibold,
    color: color.text.primary,
  },
  countryChipLabelSelected: {
    color: color.text.onDark,
  },
  methodRow: {
    flexDirection: "row",
    gap: space.sm,
  },
  methodStack: {
    gap: space.sm,
  },
  methodCard: {
    minHeight: size.rowMinHeight,
    padding: space.md,
    borderRadius: radius.default,
    backgroundColor: color.surface.card,
    borderWidth: border.focus,
    borderColor: color.surface.card,
    gap: space.xs,
    justifyContent: "center",
  },
  methodCardFlex: {
    flex: 1,
  },
  methodCardSelected: {
    borderColor: color.accent.default,
  },
  methodTitle: {
    ...text.rowTitle,
    color: color.text.primary,
  },
  methodSubtitle: {
    ...text.caption,
    color: color.text.secondary,
  },
  submitError: {
    ...text.caption,
    color: color.text.danger,
    textAlign: "center",
  },
  pressed: {
    opacity: 0.78,
  },
});
