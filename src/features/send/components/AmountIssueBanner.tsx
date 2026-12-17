import { Icon } from "@/components/ui";
import { formatMoney, type Money } from "@/lib/money";
import { color, fontFamily, radius, size, space, text } from "@/theme";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { SendAmountIssue } from "../sendMath";

export type AmountIssueBannerProps = {
  issue: SendAmountIssue;
  onPressAction: () => void;
};

export const AmountIssueBanner = ({
  issue,
  onPressAction,
}: AmountIssueBannerProps) => (
  <View
    accessibilityRole="alert"
    style={styles.banner}
  >
    <View
      style={styles.iconWrap}
      importantForAccessibility="no"
      accessibilityElementsHidden
    >
      <Icon
        name="info"
        size={size.icon.sm}
        color={color.text.danger}
      />
    </View>
    <View style={styles.copy}>
      <Text style={styles.message}>{issue.message}</Text>
      <Pressable
        onPress={onPressAction}
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.actionButton,
          pressed && styles.pressed,
        ]}
      >
        <Text style={styles.actionLabel}>{issue.actionLabel}</Text>
      </Pressable>
    </View>
  </View>
);

export type SendMaxSuggestionProps = {
  maxSend: Money;
  onPress: (maxSend: Money) => void;
};

export const SendMaxSuggestion = ({
  maxSend,
  onPress,
}: SendMaxSuggestionProps) => {
  const formatted = formatMoney(maxSend);
  return (
    <View style={styles.suggestionRow}>
      <Text style={styles.tryLabel}>Try</Text>
      <Pressable
        onPress={() => onPress(maxSend)}
        accessibilityRole="button"
        accessibilityLabel={`Send max ${formatted}`}
        style={({ pressed }) => [styles.maxChip, pressed && styles.pressed]}
      >
        <Text style={styles.maxChipLabel}>Send max {formatted}</Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  banner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: space.sm,
  },
  iconWrap: {
    paddingTop: space.xxs,
  },
  copy: {
    flex: 1,
    minWidth: 0,
    gap: space.xs,
  },
  message: {
    ...text.caption,
    color: color.text.danger,
  },
  actionButton: {
    alignSelf: "flex-start",
    minHeight: size.touchMin,
    justifyContent: "center",
    marginTop: -space.sm,
  },
  actionLabel: {
    ...text.caption,
    fontFamily: fontFamily.bodySemibold,
    color: color.text.primary,
    textDecorationLine: "underline",
  },
  suggestionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: space.sm,
  },
  tryLabel: {
    ...text.caption,
    color: color.text.secondary,
  },
  maxChip: {
    minHeight: size.touchMin,
    paddingHorizontal: space.md,
    borderRadius: radius.default,
    backgroundColor: color.surface.card,
    alignItems: "center",
    justifyContent: "center",
  },
  maxChipLabel: {
    ...text.caption,
    fontFamily: fontFamily.bodySemibold,
    color: color.text.primary,
    fontVariant: ["tabular-nums"],
  },
  pressed: {
    opacity: 0.78,
  },
});
