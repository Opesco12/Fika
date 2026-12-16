import { Button, Icon, IconButton, Sheet } from "@/components/ui";
import { getFirstName } from "@/lib/utils";
import { border, color, fontFamily, radius, size, space, text } from "@/theme";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { transferReasons, type TransferReason } from "../types";

export type ReasonPickerSheetProps = {
  visible: boolean;
  recipientName: string;
  selected: TransferReason;
  onSelect: (reason: TransferReason) => void;
  onClose: () => void;
};

export const ReasonPickerSheet = ({
  visible,
  recipientName,
  selected,
  onSelect,
  onClose,
}: ReasonPickerSheetProps) => {
  const firstName = getFirstName(recipientName);

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
    >
      <View style={styles.header}>
        <Text
          accessibilityRole="header"
          style={styles.title}
        >
          Reason for transfer
        </Text>
        <IconButton
          icon="close"
          accessibilityLabel="Close reason picker"
          onPress={onClose}
        />
      </View>

      <Text style={styles.description}>
        Payment partners ask for this on cross-border transfers. {firstName}{" "}
        won’t see it.
      </Text>

      <ScrollView
        bounces={false}
        showsVerticalScrollIndicator={false}
        style={styles.listScroll}
        contentContainerStyle={styles.list}
      >
        <View
          accessibilityRole="radiogroup"
          accessibilityLabel="Reason for transfer"
        >
          {transferReasons.map((reason, index) => {
            const isSelected = reason === selected;
            return (
              <Pressable
                key={reason}
                onPress={() => onSelect(reason)}
                accessibilityRole="radio"
                accessibilityState={{
                  selected: isSelected,
                  checked: isSelected,
                }}
                accessibilityLabel={reason}
                style={({ pressed }) => [
                  styles.row,
                  index < transferReasons.length - 1 && styles.rowDivided,
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  style={[
                    styles.rowLabel,
                    isSelected && styles.rowLabelSelected,
                  ]}
                >
                  {reason}
                </Text>
                <View style={[styles.mark, isSelected && styles.markSelected]}>
                  {isSelected ? (
                    <Icon
                      name="success"
                      size={size.icon.sm}
                      color={color.text.onDark}
                      variant="Bold"
                    />
                  ) : null}
                </View>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      <Button
        label="Done"
        onPress={onClose}
      />
    </Sheet>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: space.md,
  },
  title: {
    ...text.headerTitle,
    color: color.text.primary,
    flex: 1,
  },
  description: {
    ...text.caption,
    color: color.text.secondary,
  },
  listScroll: {
    flexShrink: 1,
  },
  list: {
    flexGrow: 0,
  },
  row: {
    minHeight: size.buttonMd,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: space.md,
    paddingVertical: space.sm,
  },
  rowDivided: {
    borderBottomWidth: border.hairline,
    borderBottomColor: color.border.divider,
  },
  rowLabel: {
    ...text.body,
    fontFamily: fontFamily.bodyMedium,
    color: color.text.primary,
    flex: 1,
  },
  rowLabelSelected: {
    fontFamily: fontFamily.bodySemibold,
  },
  mark: {
    width: size.selectionMark,
    height: size.selectionMark,
    borderRadius: radius.full,
    borderWidth: border.focus,
    borderColor: color.border.pending,
    alignItems: "center",
    justifyContent: "center",
  },
  markSelected: {
    backgroundColor: color.surface.inverse,
    borderColor: color.surface.inverse,
  },
  pressed: {
    opacity: 0.72,
  },
});
