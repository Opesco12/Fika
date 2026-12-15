import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AmountText, Icon } from '@/components/ui';
import type { Wallet } from '@/lib/api';
import { currencies, formatMoney } from '@/lib/money';
import { color, fontFamily, radius, size, space, text } from '@/theme';
import { RouteArc } from './RouteArc';

export type BalanceCardProps = {
  naira: Wallet;
  others: readonly Wallet[];
  hidden: boolean;
  /** Omit to hide the eye toggle (first-time card). */
  onToggleHidden?: () => void;
};

const mask = '••••••';
const noWalletsNote = 'Your cedi, shilling and rand wallets appear after your first conversion.';

export const BalanceCard = ({ naira, others, hidden, onToggleHidden }: BalanceCardProps) => {
  const nairaLabel = currencies.NGN.walletName;
  const balanceLabel = hidden ? `${nairaLabel} balance hidden` : `${nairaLabel} balance ${formatMoney(naira.balance)}`;

  return (
    <View style={styles.card}>
      {onToggleHidden ? <RouteArc variant="balance" /> : null}
      <View style={styles.top}>
        <Text style={styles.label}>{nairaLabel}</Text>
        {onToggleHidden ? (
          <Pressable
            onPress={onToggleHidden}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show balances' : 'Hide balances'}
            hitSlop={space.xs}
            style={({ pressed }) => [styles.toggle, pressed && styles.pressed]}
          >
            <Icon name={hidden ? 'hide' : 'show'} color={color.text.onDarkSecondary} />
          </Pressable>
        ) : null}
      </View>

      <View accessible accessibilityLabel={balanceLabel}>
        {hidden ? (
          <Text style={styles.masked} numberOfLines={1}>
            {mask}
          </Text>
        ) : (
          <AmountText money={naira.balance} size="amountXl" color={color.text.onDark} mutedColor={color.text.onDarkMuted} muteDecimals fit />
        )}
      </View>

      {others.length > 0 ? (
        <View style={styles.pills}>
          {others.map((wallet) => {
            const name = currencies[wallet.currency].walletName;
            const amount = formatMoney(wallet.balance);
            return (
              <View key={wallet.id} accessible accessibilityLabel={hidden ? `${name} balance hidden` : `${name} ${amount}`} style={styles.pill}>
                <Text style={styles.pillText}>{hidden ? `${currencies[wallet.currency].symbol}${mask.slice(0, 4)}` : amount}</Text>
              </View>
            );
          })}
        </View>
      ) : (
        <Text style={styles.label}>{noWalletsNote}</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
    borderRadius: radius.default,
    backgroundColor: color.surface.inverse,
    padding: space.xl,
    gap: space.md,
  },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: size.icon.md },
  label: { ...text.caption, color: color.text.onDarkSecondary, flexShrink: 1 },
  toggle: {
    width: size.touchMin,
    height: size.touchMin,
    marginVertical: -space.md,
    marginRight: -space.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.default,
  },
  masked: { ...text.amountXl, color: color.text.onDark, letterSpacing: space.xxs },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  pill: { borderRadius: radius.chip, backgroundColor: color.surface.onDark, paddingVertical: space.xs + space.xxs, paddingHorizontal: space.md },
  pillText: { ...text.caption, fontFamily: fontFamily.bodyMedium, color: color.text.onDark, fontVariant: ['tabular-nums'] },
  pressed: { opacity: 0.72 },
});
