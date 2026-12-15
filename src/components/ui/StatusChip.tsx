import { StyleSheet, Text, View } from 'react-native';
import { color, radius, space, text } from '@/theme';

export type StatusTone = 'pending' | 'success' | 'neutral' | 'danger';
export type StatusChipProps = {
  status: StatusTone;
  label: string;
  showDot?: boolean;
};

const statusStyles = {
  pending: { background: color.status.pending.bg, foreground: color.status.pending.fg, dot: color.status.pending.dot },
  success: { background: color.status.success.bg, foreground: color.status.success.fg, dot: color.status.success.fg },
  neutral: { background: color.status.neutral.bg, foreground: color.status.neutral.fg, dot: color.status.neutral.fg },
  danger: { background: color.status.danger.bg, foreground: color.status.danger.fg, dot: color.status.danger.fg },
} as const;

export const StatusChip = ({ status, label, showDot = false }: StatusChipProps) => {
  const selected = statusStyles[status];
  return (
    <View accessibilityRole="text" style={[styles.chip, { backgroundColor: selected.background }]}>
      {showDot ? <View style={[styles.dot, { backgroundColor: selected.dot }]} /> : null}
      <Text maxFontSizeMultiplier={1.5} style={[text.chip, { color: selected.foreground }]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  // Read-only label, not a control: compact (design: 3/8 padding), so no 44pt touch target.
  chip: { borderRadius: radius.chip, paddingHorizontal: space.sm, paddingVertical: space.xxs, flexDirection: 'row', alignItems: 'center', gap: space.xs, alignSelf: 'flex-start' },
  dot: { width: space.xs, height: space.xs, borderRadius: radius.full },
});
