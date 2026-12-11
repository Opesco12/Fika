import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { CurrencyCode } from '@/lib/money';
import { color, radius, size, space, text } from '@/theme';
import { Icon } from './Icon';

export type CurrencyPillProps = {
  code: CurrencyCode;
  onPress?: () => void;
};

const countryCodes: Record<CurrencyCode, string> = { NGN: 'NG', GHS: 'GH', KES: 'KE', ZAR: 'ZA' };

export const CurrencyPill = ({ code, onPress }: CurrencyPillProps) => {
  const content = (
    <>
      <View style={styles.country}><Text style={styles.countryLabel}>{countryCodes[code]}</Text></View>
      <Text style={styles.code}>{code}</Text>
      {onPress ? <Icon name="chevronDown" size={size.icon.sm} color={color.text.secondary} /> : null}
    </>
  );

  return onPress ? (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`Choose currency, ${code}`} style={({ pressed }) => [styles.pill, pressed && styles.pressed]}>
      {content}
    </Pressable>
  ) : <View style={styles.pill}>{content}</View>;
};

const styles = StyleSheet.create({
  pill: { minHeight: size.touchMin, borderRadius: radius.default, paddingHorizontal: space.sm, flexDirection: 'row', alignItems: 'center', gap: space.xs, backgroundColor: color.surface.sunken },
  country: { width: size.icon.md, height: size.icon.md, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center', backgroundColor: color.surface.muted },
  countryLabel: { ...text.tabLabel, color: color.text.primary, letterSpacing: 0 },
  code: { ...text.label, color: color.text.primary },
  pressed: { opacity: 0.75 },
});
