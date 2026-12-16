import { border, color, radius, size, space, text } from "@/theme";
import type { ReactNode } from "react";
import { useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  View,
} from "react-native";

export type TextFieldProps = Omit<
  TextInputProps,
  "value" | "onChangeText" | "onBlur" | "onFocus"
> & {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  onBlur?: () => void;
  error?: string;
  /** Highlights the input border in danger red when an external alert card explains the error. */
  invalid?: boolean;
  leadingAccessory?: ReactNode;
};

export const TextField = ({
  label,
  value,
  onChangeText,
  onBlur,
  error,
  invalid = false,
  leadingAccessory,
  ...inputProps
}: TextFieldProps) => {
  const [isFocused, setIsFocused] = useState(false);
  const hasError = Boolean(error) || invalid;

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      {leadingAccessory ? (
        <View style={styles.inputRow}>
          <View style={styles.leadingAccessory}>{leadingAccessory}</View>
          <TextInput
            {...inputProps}
            value={value}
            onChangeText={onChangeText}
            onFocus={() => setIsFocused(true)}
            onBlur={() => {
              setIsFocused(false);
              onBlur?.();
            }}
            accessibilityLabel={label}
            accessibilityHint={error}
            style={[
              styles.input,
              styles.inputFlex,
              isFocused && styles.focused,
              hasError && styles.invalid,
            ]}
            placeholderTextColor={color.text.secondary}
          />
        </View>
      ) : (
        <TextInput
          {...inputProps}
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setIsFocused(true)}
          onBlur={() => {
            setIsFocused(false);
            onBlur?.();
          }}
          accessibilityLabel={label}
          accessibilityHint={error}
          style={[
            styles.input,
            isFocused && styles.focused,
            hasError && styles.invalid,
          ]}
          placeholderTextColor={color.text.secondary}
        />
      )}
      {error ? (
        <Text
          accessibilityRole="alert"
          style={styles.error}
        >
          {error}
        </Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { gap: space.xs },
  label: { ...text.label, color: color.text.primary },
  input: {
    minHeight: size.input,
    borderRadius: radius.default,
    borderWidth: border.focus,
    borderColor: color.surface.card,
    backgroundColor: color.surface.card,
    paddingHorizontal: space.lg,
    color: color.text.primary,
    ...text.body,
  },
  inputRow: { flexDirection: "row", alignItems: "center", gap: space.sm },
  inputFlex: { flex: 1, minWidth: 0 },
  leadingAccessory: {
    minHeight: size.input,
    minWidth: size.input,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.default,
    backgroundColor: color.surface.card,
    paddingHorizontal: space.md,
  },
  focused: { borderColor: color.border.strong },
  invalid: { borderColor: color.text.danger },
  error: { ...text.caption, color: color.text.danger },
});
