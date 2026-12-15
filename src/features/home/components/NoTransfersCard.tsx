import { StyleSheet, Text, View } from 'react-native';
import { Button, Card } from '@/components/ui';
import { color, space, text } from '@/theme';
import { RouteArc } from './RouteArc';

export type NoTransfersCardProps = { onAddMoney: () => void };

export const NoTransfersCard = ({ onAddMoney }: NoTransfersCardProps) => (
  <Card padding="xxl">
    <View style={styles.content}>
      <RouteArc variant="empty" />
      <Text accessibilityRole="header" style={styles.title}>
        No transfers yet
      </Text>
      <Text style={styles.body}>Add money to your Naira wallet, then send it to Ghana, Kenya or South Africa.</Text>
      <Button label="Add money" onPress={onAddMoney} />
    </View>
  </Card>
);

const styles = StyleSheet.create({
  content: { alignItems: 'center', gap: space.md },
  title: { ...text.headerTitle, color: color.text.primary, textAlign: 'center' },
  body: { ...text.body, color: color.text.secondary, textAlign: 'center' },
});
