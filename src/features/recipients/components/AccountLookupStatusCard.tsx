import { Icon } from "@/components/ui";
import type { PayoutMethod, RecipientCountry } from "@/lib/api";
import { color, fontFamily, radius, size, space, text } from "@/theme";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { recipientCountryName } from "../format";

export type AccountLookupStatus =
  | "idle"
  | "checking"
  | "found"
  | "not_found"
  | "error";

export type AccountLookupStatusCardProps = {
  status: AccountLookupStatus;
  country: RecipientCountry;
  payoutMethod: PayoutMethod;
  matchedName?: string;
  onRetry: () => void;
  onSwitchMethod: () => void;
};

export const AccountLookupStatusCard = ({
  status,
  country,
  payoutMethod,
  matchedName,
  onRetry,
  onSwitchMethod,
}: AccountLookupStatusCardProps) => {
  if (status === "idle") {
    return (
      <Text style={styles.hint}>
        We’ll check the name on this account before you save.
      </Text>
    );
  }

  if (status === "checking") {
    return (
      <View
        accessible
        accessibilityLiveRegion="polite"
        accessibilityLabel="Checking account name"
        style={styles.checkingCard}
      >
        <ActivityIndicator
          color={color.text.primary}
          size="small"
        />
        <Text style={styles.checkingText}>Checking…</Text>
      </View>
    );
  }

  if (status === "found" && matchedName) {
    return (
      <View style={styles.section}>
        <View
          accessible
          accessibilityLiveRegion="polite"
          accessibilityLabel={`Name on this account: ${matchedName}`}
          style={styles.successCard}
        >
          <View
            style={styles.successBadge}
            importantForAccessibility="no"
            accessibilityElementsHidden
          >
            <Icon
              name="success"
              size={size.icon.sm}
              color={color.text.onDark}
              variant="Bold"
            />
          </View>
          <View style={styles.copy}>
            <Text style={styles.successLabel}>Name on this account</Text>
            <Text style={styles.matchedName}>{matchedName.toUpperCase()}</Text>
          </View>
        </View>
        <Text style={styles.hint}>
          Check this is the person you mean. Money sent to the wrong account can
          be hard to get back.
        </Text>
      </View>
    );
  }

  const countryName = recipientCountryName(country);
  const isError = status === "error";
  const title = isError ? "We couldn’t check this account" : "No account found";
  const body = isError
    ? "Something went wrong while checking that number. Try again in a moment."
    : payoutMethod === "mobile_money"
      ? `We couldn’t find a mobile money account for this number in ${countryName}. Check the number, or send to their bank account instead.`
      : `We couldn’t find a bank account for this number in ${countryName}. Check the number, or send to their mobile money instead.`;
  const switchLabel =
    payoutMethod === "mobile_money" ? "Use bank account" : "Use mobile money";

  return (
    <View style={styles.section}>
      <View
        accessibilityRole="alert"
        style={styles.dangerCard}
      >
        <View
          style={styles.dangerBadge}
          importantForAccessibility="no"
          accessibilityElementsHidden
        >
          <Icon
            name="close"
            size={size.icon.md}
            color={color.status.danger.fg}
          />
        </View>
        <View style={styles.copy}>
          <Text style={styles.dangerTitle}>{title}</Text>
          <Text style={styles.dangerBody}>{body}</Text>
        </View>
      </View>
      <View style={styles.actions}>
        <Pressable
          onPress={onRetry}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.actionChip,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.actionChipLabel}>Try again</Text>
        </Pressable>
        {!isError ? (
          <Pressable
            onPress={onSwitchMethod}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.actionChip,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.actionChipLabel}>{switchLabel}</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    gap: space.md,
  },
  checkingCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    padding: space.md,
    borderRadius: radius.default,
    backgroundColor: color.surface.card,
  },
  checkingText: {
    ...text.label,
    color: color.text.secondary,
  },
  successCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    paddingVertical: space.md,
    paddingHorizontal: space.md,
    borderRadius: radius.default,
    backgroundColor: color.status.success.bg,
  },
  successBadge: {
    width: size.walletBadge,
    height: size.walletBadge,
    borderRadius: radius.full,
    backgroundColor: color.status.success.fg,
    alignItems: "center",
    justifyContent: "center",
  },
  successLabel: {
    ...text.chip,
    color: color.status.success.fg,
  },
  matchedName: {
    ...text.rowTitle,
    color: color.text.primary,
  },
  dangerCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: space.md,
    padding: space.md,
    borderRadius: radius.default,
    backgroundColor: color.status.danger.bg,
  },
  dangerBadge: {
    width: size.listTile,
    height: size.listTile,
    borderRadius: radius.default,
    backgroundColor: color.surface.card,
    alignItems: "center",
    justifyContent: "center",
  },
  dangerTitle: {
    ...text.rowTitle,
    color: color.status.danger.fg,
  },
  dangerBody: {
    ...text.caption,
    color: color.status.danger.fg,
  },
  copy: {
    flex: 1,
    minWidth: 0,
    gap: space.xxs,
  },
  hint: {
    ...text.caption,
    color: color.text.secondary,
  },
  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: space.sm,
  },
  actionChip: {
    minHeight: size.touchMin,
    paddingHorizontal: space.md,
    borderRadius: radius.default,
    backgroundColor: color.surface.card,
    alignItems: "center",
    justifyContent: "center",
  },
  actionChipLabel: {
    ...text.label,
    fontFamily: fontFamily.bodySemibold,
    color: color.text.primary,
  },
  pressed: {
    opacity: 0.78,
  },
});
