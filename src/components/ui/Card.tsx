import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { border, color, radius, space } from '@/theme';

export type CardProps = {
  children: ReactNode;
  padding?: keyof typeof space;
  accessible?: boolean;
};

export const Card = ({ children, padding = 'lg', accessible }: CardProps) => (
  <View accessible={accessible} style={[styles.card, { padding: space[padding] }]}>
    {children}
  </View>
);

const styles = StyleSheet.create({
  card: { backgroundColor: color.surface.card, borderColor: color.border.default, borderWidth: border.hairline, borderRadius: radius.default, gap: space.md },
});
