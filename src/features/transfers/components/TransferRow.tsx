import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Avatar, StatusChip } from '@/components/ui';
import type { Transfer } from '@/lib/api';
import { currencies, formatMoney } from '@/lib/money';
import { formatActivityTime, getInitials } from '@/lib/utils';
import { color, fontScale, size, space, text } from '@/theme';
import { transferStatusChip } from '../transferStatus';

export type TransferRowProps = {
  transfer: Transfer;
  /** Reference time for "10:42" / "Yesterday" / "2 Dec". */
  now: number;
  onPress: (transfer: Transfer) => void;
};

const placeFor = ({ recipientCity, receive }: Transfer): string => {
  const country = currencies[receive.currency].country;
  return recipientCity ? `${recipientCity}, ${country}` : country;
};

export const TransferRow = ({ transfer, now, onPress }: TransferRowProps) => {
  const chip = transferStatusChip(transfer.status);
  const subtitle = `${placeFor(transfer)} · ${formatActivityTime(transfer.createdAt, now)}`;
  const amount = formatMoney(transfer.receive);
  // With large text there's no room beside the name, so the amount and status move underneath it.
  const stacked = useWindowDimensions().fontScale >= fontScale.stackedLayout;

  const trailing = (
    <View style={stacked ? styles.trailingStacked : styles.trailing}>
      <Text style={[styles.amount, stacked && styles.amountStacked]}>{amount}</Text>
      <StatusChip status={chip.tone} label={chip.label} />
    </View>
  );

  return (
    <Pressable
      onPress={() => onPress(transfer)}
      accessibilityRole="button"
      accessibilityLabel={`${transfer.recipientName}, ${amount}, ${chip.label}. ${subtitle}`}
      accessibilityHint="Opens the transfer"
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        <Avatar initials={getInitials(transfer.recipientName)} />
      </View>
      <View style={styles.copy}>
        <Text style={styles.name} numberOfLines={stacked ? 2 : 1}>
          {transfer.recipientName}
        </Text>
        <Text style={styles.meta} numberOfLines={stacked ? undefined : 2}>
          {subtitle}
        </Text>
        {stacked ? trailing : null}
      </View>
      {stacked ? null : trailing}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  row: { minHeight: size.rowMinHeight, flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.sm },
  copy: { flex: 1, minWidth: 0, gap: space.xxs },
  name: { ...text.rowTitle, color: color.text.primary },
  meta: { ...text.caption, color: color.text.secondary },
  trailing: { alignItems: 'flex-end', gap: space.xs, flexShrink: 0, maxWidth: '50%' },
  trailingStacked: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.sm, marginTop: space.xs },
  amount: { ...text.rowTitle, color: color.text.primary, fontVariant: ['tabular-nums'], textAlign: 'right' },
  amountStacked: { textAlign: 'left' },
  pressed: { opacity: 0.72 },
});
