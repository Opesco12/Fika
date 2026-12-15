import { StyleSheet, Text, View } from 'react-native';
import { Card } from '@/components/ui';
import { border, color, fontFamily, space, text } from '@/theme';

export type ConversionSummaryProps = {
  /** "New shilling balance". */
  newBalanceLabel: string;
  /** Formatted, or masked when balances are hidden. */
  newBalance: string;
};

export const ConversionSummary = ({ newBalanceLabel, newBalance }: ConversionSummaryProps) => (
  <Card>
    <View style={styles.row}>
      <Text style={styles.label}>Fee</Text>
      <Text style={styles.value}>No fee between your wallets</Text>
    </View>
    <View style={styles.row}>
      <Text style={styles.label}>Arrives</Text>
      <Text style={styles.value}>Instantly</Text>
    </View>
    <View style={styles.divider} />
    <View style={styles.row} accessible accessibilityLabel={`${newBalanceLabel}, ${newBalance}`}>
      <Text style={styles.total}>{newBalanceLabel}</Text>
      <Text style={[styles.total, styles.amount]}>{newBalance}</Text>
    </View>
  </Card>
);

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', columnGap: space.md, rowGap: space.xxs },
  label: { ...text.label, fontFamily: fontFamily.body, color: color.text.secondary },
  value: { ...text.label, color: color.text.primary, textAlign: 'right', flexShrink: 1 },
  divider: { height: border.hairline, backgroundColor: color.border.default },
  total: { ...text.rowTitle, color: color.text.primary },
  amount: { fontVariant: ['tabular-nums'], textAlign: 'right', flexShrink: 1 },
});
