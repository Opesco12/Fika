import { Pressable, StyleSheet } from 'react-native';
import { Icon } from '@/components/ui';
import { border, color, radius, size } from '@/theme';

export type SwapButtonProps = { onPress: () => void; accessibilityLabel: string };

/** Navy square that sits over the seam between the From and To cards, ringed in the page colour. */
export const SwapButton = ({ onPress, accessibilityLabel }: SwapButtonProps) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="button"
    accessibilityLabel={accessibilityLabel}
    hitSlop={border.focus}
    style={({ pressed }) => [styles.button, pressed && styles.pressed]}
  >
    <Icon name="swapVertical" color={color.accent.default} />
  </Pressable>
);

const styles = StyleSheet.create({
  button: {
    width: size.touchMin,
    height: size.touchMin,
    borderRadius: radius.default,
    borderWidth: border.focus * 2,
    borderColor: color.bg.app,
    backgroundColor: color.surface.inverse,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.84 },
});
