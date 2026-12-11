import { Pressable, StyleSheet } from 'react-native';
import { border, color, radius, size } from '@/theme';
import { Icon, type IconName } from './Icon';

export type IconButtonProps = {
  icon: IconName;
  accessibilityLabel: string;
  onPress: () => void;
  disabled?: boolean;
};

export const IconButton = ({ icon, accessibilityLabel, onPress, disabled = false }: IconButtonProps) => (
  <Pressable
    onPress={onPress}
    disabled={disabled}
    accessibilityRole="button"
    accessibilityLabel={accessibilityLabel}
    accessibilityState={{ disabled }}
    style={({ pressed }) => [styles.button, pressed && !disabled && styles.pressed, disabled && styles.disabled]}
  >
    <Icon name={icon} />
  </Pressable>
);

const styles = StyleSheet.create({
  button: { width: size.iconButton, height: size.iconButton, borderRadius: radius.default, alignItems: 'center', justifyContent: 'center', backgroundColor: color.surface.card, borderWidth: border.hairline, borderColor: color.border.default },
  pressed: { opacity: 0.84 },
  disabled: { opacity: 0.5 },
});
