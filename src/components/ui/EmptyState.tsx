import { View, StyleSheet, Text } from 'react-native';
import { Button, type ButtonProps } from './Button';
import { color, space, text } from '@/theme';

export type EmptyStateProps = {
  title: string;
  description: string;
  action?: Pick<ButtonProps, 'label' | 'onPress'>;
};

export const EmptyState = ({ title, description, action }: EmptyStateProps) => (
  <View style={styles.container}>
    <Text accessibilityRole="header" style={styles.title}>{title}</Text>
    <Text style={styles.description}>{description}</Text>
    {action ? <Button label={action.label} onPress={action.onPress} variant="secondary" /> : null}
  </View>
);

const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center', gap: space.md, paddingVertical: space.xxxl },
  title: { ...text.headerTitle, color: color.text.primary, textAlign: 'center' },
  description: { ...text.body, color: color.text.secondary, textAlign: 'center' },
});
