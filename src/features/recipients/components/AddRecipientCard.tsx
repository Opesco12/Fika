import { Icon } from "@/components/ui";
import { color, radius, size, space, text } from "@/theme";
import { Pressable, StyleSheet, Text, View } from "react-native";

export type AddRecipientCardProps = {
  onPress: () => void;
};

export const AddRecipientCard = ({ onPress }: AddRecipientCardProps) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="button"
    accessibilityLabel="Add a new recipient. Bank account or mobile money"
    style={({ pressed }) => [styles.card, pressed && styles.pressed]}
  >
    <View
      style={styles.iconTile}
      importantForAccessibility="no"
      accessibilityElementsHidden
    >
      <Icon
        name="add"
        size={size.icon.md}
        color={color.text.onAccent}
      />
    </View>
    <View style={styles.copy}>
      <Text style={styles.title}>Add a new recipient</Text>
      <Text style={styles.subtitle}>Bank account or mobile money</Text>
    </View>
    <Icon
      name="chevronRight"
      size={size.icon.sm}
      color={color.text.secondary}
    />
  </Pressable>
);

const styles = StyleSheet.create({
  card: {
    minHeight: size.rowMinHeight + space.xs,
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: radius.default,
    backgroundColor: color.surface.card,
  },
  iconTile: {
    width: size.iconButton,
    height: size.iconButton,
    borderRadius: radius.default,
    backgroundColor: color.accent.default,
    alignItems: "center",
    justifyContent: "center",
  },
  copy: {
    flex: 1,
    minWidth: 0,
    gap: space.xxs,
  },
  title: {
    ...text.rowTitle,
    color: color.text.primary,
  },
  subtitle: {
    ...text.caption,
    color: color.text.secondary,
  },
  pressed: {
    opacity: 0.78,
  },
});
