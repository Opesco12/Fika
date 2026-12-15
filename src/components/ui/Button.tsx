import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { border, color, radius, size, space, text } from '@/theme';

type ButtonVariant = 'primary' | 'accent' | 'secondary' | 'ghost';
export type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  accessibilityHint?: string;
};

export const Button = ({ label, onPress, variant = 'primary', loading = false, disabled = false, accessibilityHint }: ButtonProps) => {
  const isInactive = disabled || loading;
  const selected = variants[variant];
  return (
    <Pressable
      onPress={onPress}
      disabled={isInactive}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isInactive, busy: loading }}
      style={({ pressed }) => [styles.base, selected.container, pressed && !isInactive && styles.pressed, isInactive && styles.inactive]}
    >
      {loading ? <ActivityIndicator color={selected.spinner} /> : <Text style={[text.button, styles.label, selected.label]}>{label}</Text>}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: { minHeight: size.buttonLg, borderRadius: radius.default, paddingHorizontal: space.xl, paddingVertical: space.sm, alignItems: 'center', justifyContent: 'center' },
  // Large text can wrap the label; keep both lines centred inside the padding.
  label: { textAlign: 'center' },
  primary: { backgroundColor: color.button.primaryBg },
  primaryLabel: { color: color.button.primaryFg },
  accent: { backgroundColor: color.button.accentBg },
  accentLabel: { color: color.button.accentFg },
  secondary: { backgroundColor: color.button.secondaryBg, borderWidth: border.hairline, borderColor: color.button.secondaryBorder },
  secondaryLabel: { color: color.button.secondaryFg },
  ghost: { backgroundColor: color.surface.clear },
  ghostLabel: { color: color.text.primary },
  pressed: { opacity: 0.84 },
  inactive: { opacity: 0.5 },
});

const variants = {
  primary: { container: styles.primary, label: styles.primaryLabel, spinner: color.button.primaryFg },
  accent: { container: styles.accent, label: styles.accentLabel, spinner: color.button.accentFg },
  secondary: { container: styles.secondary, label: styles.secondaryLabel, spinner: color.button.secondaryFg },
  ghost: { container: styles.ghost, label: styles.ghostLabel, spinner: color.text.primary },
} as const;
