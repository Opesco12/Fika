import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Icon, type IconName } from '@/components/ui';
import { border, color, fontFamily, fontScale, radius, size, space, text } from '@/theme';

export type QuickAction = {
  key: string;
  label: string;
  icon: IconName;
  onPress: () => void;
  /** The one amber action (Send). */
  primary?: boolean;
  disabled?: boolean;
  /** Read out when disabled, e.g. why sending is paused. */
  accessibilityHint?: string;
};

export type QuickActionsProps = { actions: readonly QuickAction[] };

export const QuickActions = ({ actions }: QuickActionsProps) => (
  <View style={styles.row}>
    {actions.map((action) => (
      <Pressable
        key={action.key}
        onPress={action.onPress}
        disabled={action.disabled}
        accessibilityRole="button"
        accessibilityLabel={action.label}
        accessibilityHint={action.accessibilityHint}
        accessibilityState={{ disabled: Boolean(action.disabled) }}
        style={({ pressed }) => [styles.action, pressed && styles.pressed, action.disabled && styles.disabled]}
      >
        <View style={[styles.tile, action.primary ? styles.tilePrimary : styles.tileDefault]}>
          <Icon name={action.icon} size={size.icon.lg} color={action.primary ? color.text.onAccent : color.text.primary} />
        </View>
        {/* Capped so labels never break mid-word in a quarter-width slot. */}
        <Text style={styles.label} numberOfLines={2} maxFontSizeMultiplier={fontScale.compactLabel}>
          {action.label}
        </Text>
      </Pressable>
    ))}
  </View>
);

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.sm },
  action: { flex: 1, minWidth: 0, alignItems: 'center', gap: space.sm },
  tile: { width: size.quickAction, height: size.quickAction, borderRadius: radius.default, alignItems: 'center', justifyContent: 'center' },
  tilePrimary: { backgroundColor: color.accent.default },
  tileDefault: { backgroundColor: color.surface.card, borderWidth: border.hairline, borderColor: color.border.default },
  label: { ...text.caption, fontFamily: fontFamily.bodyMedium, color: color.text.primary, textAlign: 'center' },
  pressed: { opacity: 0.72 },
  disabled: { opacity: 0.5 },
});
