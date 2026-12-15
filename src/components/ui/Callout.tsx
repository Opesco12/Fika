import { StyleSheet, Text, View } from 'react-native';
import { color, radius, size, space, text } from '@/theme';
import { Icon, type IconName } from './Icon';

export type CalloutProps = {
  children: string;
  icon?: IconName;
};

/** Amber note that explains what happens next. Text is `status.pending.fg` on `status.pending.bg` (≥ 4.5:1). */
export const Callout = ({ children, icon = 'info' }: CalloutProps) => (
  <View accessible accessibilityRole="text" accessibilityLabel={children} style={styles.callout}>
    <Icon name={icon} size={size.icon.md} color={color.status.pending.fg} />
    <Text style={styles.text}>{children}</Text>
  </View>
);

const styles = StyleSheet.create({
  callout: { flexDirection: 'row', alignItems: 'flex-start', gap: space.md, padding: space.md, borderRadius: radius.default, backgroundColor: color.status.pending.bg },
  text: { ...text.caption, flex: 1, color: color.status.pending.fg },
});
