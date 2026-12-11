import { StyleSheet, Text, View } from 'react-native';
import { color, radius, size, space, text } from '@/theme';
import { Icon } from './Icon';

export type OfflineBannerProps = {
  message?: string;
};

export const OfflineBanner = ({ message = 'You’re offline. Sending is paused.' }: OfflineBannerProps) => (
  <View accessibilityRole="alert" style={styles.banner}>
    <Icon name="warning" size={size.icon.md} color={color.status.pending.fg} />
    <Text style={styles.message}>{message}</Text>
  </View>
);

const styles = StyleSheet.create({
  banner: { minHeight: size.touchMin, flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.md, paddingVertical: space.sm, borderRadius: radius.default, backgroundColor: color.status.pending.bg },
  message: { ...text.caption, color: color.status.pending.fg, flex: 1 },
});
