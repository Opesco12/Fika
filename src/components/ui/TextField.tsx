import { useState } from 'react';
import { StyleSheet, Text, TextInput, type TextInputProps, View } from 'react-native';
import { border, color, radius, size, space, text } from '@/theme';

export type TextFieldProps = Omit<TextInputProps, 'value' | 'onChangeText' | 'onBlur' | 'onFocus'> & {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  onBlur?: () => void;
  error?: string;
};

export const TextField = ({ label, value, onChangeText, onBlur, error, ...inputProps }: TextFieldProps) => {
  const [isFocused, setIsFocused] = useState(false);
  const hasError = Boolean(error);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        {...inputProps}
        value={value}
        onChangeText={onChangeText}
        onFocus={() => setIsFocused(true)}
        onBlur={() => { setIsFocused(false); onBlur?.(); }}
        accessibilityLabel={label}
        accessibilityHint={error}
        style={[styles.input, isFocused && styles.focused, hasError && styles.invalid]}
        placeholderTextColor={color.text.secondary}
      />
      {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { gap: space.xs },
  label: { ...text.label, color: color.text.primary },
  input: { minHeight: size.input, borderRadius: radius.default, borderWidth: border.hairline, borderColor: color.border.default, backgroundColor: color.surface.card, paddingHorizontal: space.lg, color: color.text.primary, ...text.body },
  focused: { borderWidth: border.focus, borderColor: color.border.strong },
  invalid: { borderWidth: border.focus, borderColor: color.text.danger },
  error: { ...text.caption, color: color.text.danger },
});
