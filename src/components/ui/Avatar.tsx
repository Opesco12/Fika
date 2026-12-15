import { StyleSheet, Text, View } from 'react-native';
import { color, fontFamily, radius, size, text } from '@/theme';

type AvatarTone = 'neutral' | 'accent' | 'success' | 'brand';
export type AvatarProps = {
  initials: string;
  tone?: AvatarTone;
};

export const Avatar = ({ initials, tone = 'neutral' }: AvatarProps) => (
  <View accessibilityRole="image" accessibilityLabel={`Avatar for ${initials}`} style={[styles.avatar, toneStyles[tone]]}>
    <Text style={[styles.initials, tone === 'brand' && styles.initialsBrand]} maxFontSizeMultiplier={1.2}>{initials}</Text>
  </View>
);

const styles = StyleSheet.create({
  avatar: { width: size.avatar, height: size.avatar, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  neutral: { backgroundColor: color.surface.muted },
  accent: { backgroundColor: color.accent.default },
  success: { backgroundColor: color.status.success.bg },
  brand: { backgroundColor: color.surface.inverse },
  initials: { ...text.label, color: color.text.primary },
  initialsBrand: { fontFamily: fontFamily.bodySemibold, color: color.accent.default },
});

const toneStyles = {
  neutral: styles.neutral,
  accent: styles.accent,
  success: styles.success,
  brand: styles.brand,
} as const;
