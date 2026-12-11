import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { color, size, space, text } from '@/theme';

export type ListRowProps = {
  leading?: ReactNode;
  title: string;
  subtitle?: string;
  trailing?: ReactNode;
  onPress?: () => void;
  accessibilityLabel?: string;
};

export const ListRow = ({ leading, title, subtitle, trailing, onPress, accessibilityLabel }: ListRowProps) => {
  const content = (
    <>
      {leading ? <View style={styles.leading}>{leading}</View> : null}
      <View style={styles.copy}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {trailing ? <View style={styles.trailing}>{trailing}</View> : null}
    </>
  );

  return onPress ? (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? [title, subtitle].filter(Boolean).join(', ')}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  ) : (
    <View style={styles.row}>{content}</View>
  );
};

const styles = StyleSheet.create({
  row: { minHeight: size.rowMinHeight, flexDirection: 'row', alignItems: 'center', gap: space.md },
  leading: { alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1, gap: space.xxs },
  title: { ...text.rowTitle, color: color.text.primary },
  subtitle: { ...text.caption, color: color.text.secondary },
  trailing: { alignItems: 'flex-end', justifyContent: 'center' },
  pressed: { opacity: 0.72 },
});
