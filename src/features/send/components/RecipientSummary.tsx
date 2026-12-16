import { Avatar, Icon } from "@/components/ui";
import {
  formatRecipientSubtitle,
  recipientCountryName,
} from "@/features/recipients";
import type { Recipient } from "@/lib/api";
import { getInitials } from "@/lib/utils";
import {
  color,
  fontFamily,
  fontScale,
  radius,
  size,
  space,
  text,
} from "@/theme";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

export type RecipientSummaryProps = {
  recipient: Recipient | null;
  /** Shown on Send amount ("Change" link). Omit on Review where the recipient is read-only. */
  onChange?: () => void;
  /** Shown on Review instead of "Change". */
  showCountryChip?: boolean;
};

export const RecipientSummary = ({
  recipient,
  onChange,
  showCountryChip = false,
}: RecipientSummaryProps) => {
  const stacked = useWindowDimensions().fontScale >= fontScale.stackedLayout;

  if (!recipient) {
    return (
      <Pressable
        onPress={onChange}
        disabled={!onChange}
        accessibilityRole="button"
        accessibilityLabel="Choose a recipient"
        style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      >
        <View
          style={styles.emptyBadge}
          importantForAccessibility="no"
          accessibilityElementsHidden
        >
          <Icon
            name="profile"
            size={size.icon.md}
            color={color.text.primary}
          />
        </View>
        <View style={styles.copy}>
          <Text style={styles.name}>Choose a recipient</Text>
          <Text style={styles.subtitle}>
            Pick someone saved or add a new account
          </Text>
        </View>
        <Icon
          name="chevronRight"
          size={size.icon.sm}
          color={color.text.secondary}
        />
      </Pressable>
    );
  }

  const subtitle = formatRecipientSubtitle(recipient);
  const country = recipientCountryName(recipient.country);

  const trailing = onChange ? (
    <Pressable
      onPress={onChange}
      accessibilityRole="button"
      accessibilityLabel={`Change recipient, currently ${recipient.name}`}
      style={({ pressed }) => [styles.changeButton, pressed && styles.pressed]}
    >
      <Text style={styles.changeLabel}>Change</Text>
    </Pressable>
  ) : showCountryChip ? (
    <View style={styles.countryPill}>
      <Text style={styles.countryLabel}>{country}</Text>
    </View>
  ) : null;

  return (
    <View style={styles.card}>
      <Avatar
        initials={getInitials(recipient.name)}
        tone="neutral"
      />
      <View style={styles.content}>
        <View style={styles.copy}>
          <Text style={styles.name}>{recipient.name}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
        </View>
        {stacked && trailing ? (
          <View style={styles.stackedTrailing}>{trailing}</View>
        ) : null}
      </View>
      {!stacked && trailing ? trailing : null}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    minHeight: size.rowMinHeight + space.sm,
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    paddingVertical: space.md,
    paddingHorizontal: space.md,
    borderRadius: radius.default,
    backgroundColor: color.surface.card,
  },
  emptyBadge: {
    width: size.avatar,
    height: size.avatar,
    borderRadius: radius.full,
    backgroundColor: color.surface.muted,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
    minWidth: 0,
    gap: space.xs,
  },
  copy: {
    flex: 1,
    minWidth: 0,
    gap: space.xxs,
  },
  name: {
    ...text.rowTitle,
    color: color.text.primary,
  },
  subtitle: {
    ...text.caption,
    color: color.text.secondary,
  },
  changeButton: {
    minHeight: size.touchMin,
    justifyContent: "center",
    paddingHorizontal: space.xs,
  },
  changeLabel: {
    ...text.label,
    fontFamily: fontFamily.bodySemibold,
    color: color.text.link,
  },
  countryPill: {
    borderRadius: radius.chip,
    backgroundColor: color.surface.sunken,
    paddingHorizontal: space.sm,
    paddingVertical: space.xs,
  },
  countryLabel: {
    ...text.chip,
    color: color.text.primary,
  },
  stackedTrailing: {
    alignSelf: "flex-start",
  },
  pressed: {
    opacity: 0.72,
  },
});
