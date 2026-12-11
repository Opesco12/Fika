import { View, StyleSheet, Text } from 'react-native';
import { Button } from './Button';
import { color, space, text } from '@/theme';

export type ErrorStateProps = {
  title?: string;
  description: string;
  onRetry?: () => void;
  retryLabel?: string;
};

export const ErrorState = ({ title = 'That didn’t load', description, onRetry, retryLabel = 'Try again' }: ErrorStateProps) => (
  <View accessibilityRole="alert" style={styles.container}>
    <Text accessibilityRole="header" style={styles.title}>{title}</Text>
    <Text style={styles.description}>{description}</Text>
    {onRetry ? <Button label={retryLabel} onPress={onRetry} variant="secondary" /> : null}
  </View>
);

const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center', gap: space.md, paddingVertical: space.xxxl },
  title: { ...text.headerTitle, color: color.text.primary, textAlign: 'center' },
  description: { ...text.body, color: color.text.secondary, textAlign: 'center' },
});
