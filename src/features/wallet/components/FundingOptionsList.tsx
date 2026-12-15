import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Icon, type IconName } from '@/components/ui';
import { border, color, fontFamily, radius, size, space, text } from '@/theme';

export type FundingOption = {
  key: string;
  title: string;
  subtitle: string;
  /** An icon, or a short glyph such as "*#" for USSD. */
  leading: { icon: IconName } | { glyph: string };
  onPress: () => void;
};

export type FundingOptionsListProps = { options: readonly FundingOption[] };

export const FundingOptionsList = ({ options }: FundingOptionsListProps) => (
  <View style={styles.list}>
    {options.map((option, index) => (
      <Pressable
        key={option.key}
        onPress={option.onPress}
        accessibilityRole="button"
        accessibilityLabel={`${option.title}, ${option.subtitle}`}
        style={({ pressed }) => [styles.row, index > 0 && styles.divided, pressed && styles.pressed]}
      >
        <View style={styles.tile}>
          {'icon' in option.leading ? (
            <Icon name={option.leading.icon} />
          ) : (
            <Text style={styles.glyph} maxFontSizeMultiplier={1.2}>
              {option.leading.glyph}
            </Text>
          )}
        </View>
        <View style={styles.copy}>
          <Text style={styles.title}>{option.title}</Text>
          <Text style={styles.subtitle}>{option.subtitle}</Text>
        </View>
        <Icon name="chevronRight" size={size.icon.sm} color={color.text.secondary} />
      </Pressable>
    ))}
  </View>
);

const styles = StyleSheet.create({
  list: { backgroundColor: color.surface.card, borderRadius: radius.default, borderWidth: border.hairline, borderColor: color.border.default, overflow: 'hidden' },
  row: { minHeight: size.rowMinHeight, flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.md, paddingVertical: space.md },
  divided: { borderTopWidth: border.hairline, borderTopColor: color.border.divider },
  tile: { width: size.listTile, height: size.listTile, borderRadius: radius.default, backgroundColor: color.surface.muted, alignItems: 'center', justifyContent: 'center' },
  glyph: { ...text.label, fontFamily: fontFamily.displayBold, color: color.text.primary },
  copy: { flex: 1, minWidth: 0, gap: space.xxs },
  title: { ...text.rowTitle, color: color.text.primary },
  subtitle: { ...text.caption, color: color.text.secondary },
  pressed: { opacity: 0.72 },
});
