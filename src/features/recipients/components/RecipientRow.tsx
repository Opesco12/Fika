import { Avatar } from "@/components/ui";
import type { Recipient } from "@/lib/api";
import { getInitials } from "@/lib/utils";
import { color, fontScale, radius, size, space, text } from "@/theme";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { formatRecipientSubtitle, recipientCountryName } from "../format";

export type RecipientRowProps = {
  recipient: Recipient;
  onPress: (recipient: Recipient) => void;
};

export const RecipientRow = ({ recipient, onPress }: RecipientRowProps) => {
  const stacked = useWindowDimensions().fontScale >= fontScale.stackedLayout;
  const subtitle = formatRecipientSubtitle(recipient);
  const country = recipientCountryName(recipient.country);

  return (
    <Pressable
      onPress={() => onPress(recipient)}
      accessibilityRole="button"
      accessibilityLabel={`${recipient.name}, ${subtitle}, ${country}`}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <Avatar
        initials={getInitials(recipient.name)}
        tone="neutral"
      />
      <View style={styles.content}>
        <View style={styles.copy}>
          <Text style={styles.name}>{recipient.name}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
        </View>
        {stacked ? (
          <View style={styles.countryPillStacked}>
            <Text style={styles.countryLabel}>{country}</Text>
          </View>
        ) : null}
      </View>
      {!stacked ? (
        <View style={styles.countryPill}>
          <Text style={styles.countryLabel}>{country}</Text>
        </View>
      ) : null}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  row: {
    minHeight: size.rowMinHeight,
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    paddingVertical: space.sm,
  },
  content: {
    flex: 1,
    minWidth: 0,
    gap: space.xs,
  },
  copy: {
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
  countryPill: {
    borderRadius: radius.chip,
    backgroundColor: color.surface.card,
    paddingHorizontal: space.sm,
    paddingVertical: space.xs,
  },
  countryPillStacked: {
    alignSelf: "flex-start",
    borderRadius: radius.chip,
    backgroundColor: color.surface.card,
    paddingHorizontal: space.sm,
    paddingVertical: space.xs,
  },
  countryLabel: {
    ...text.chip,
    color: color.text.primary,
  },
  pressed: {
    opacity: 0.72,
  },
});
