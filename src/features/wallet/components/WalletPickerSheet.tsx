import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Icon, IconButton, Sheet } from '@/components/ui';
import type { Wallet } from '@/lib/api';
import { currencies, formatMoney, type CurrencyCode } from '@/lib/money';
import { border, color, fontFamily, radius, size, space, text } from '@/theme';

export type WalletPickerSheetProps = {
  visible: boolean;
  /** Sheet heading, e.g. "Send from", "Convert from", "Convert to". */
  title: string;
  wallets: readonly Wallet[];
  selected: CurrencyCode;
  onSelect: (wallet: Wallet) => void;
  onClose: () => void;
  hideBalances?: boolean;
};

const hiddenBalance = '••••••';

export const WalletPickerSheet = ({ visible, title, wallets, selected, onSelect, onClose, hideBalances = false }: WalletPickerSheetProps) => (
  <Sheet visible={visible} onClose={onClose}>
    <View style={styles.header}>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      <IconButton icon="close" accessibilityLabel="Close wallet picker" onPress={onClose} />
    </View>

    <View accessibilityRole="radiogroup" accessibilityLabel={title} style={styles.list}>
      {wallets.length === 0 ? <Text style={styles.empty}>You don’t have any wallets yet.</Text> : null}
      {wallets.map((wallet) => {
        const info = currencies[wallet.currency];
        const isSelected = wallet.currency === selected;
        const balance = hideBalances ? hiddenBalance : formatMoney(wallet.balance);
        return (
          <Pressable
            key={wallet.id}
            onPress={() => onSelect(wallet)}
            accessibilityRole="radio"
            accessibilityState={{ selected: isSelected, checked: isSelected }}
            accessibilityLabel={`${info.walletName}, ${wallet.currency}, ${hideBalances ? 'balance hidden' : `balance ${balance}`}`}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
          >
            <View style={[styles.badge, isSelected && styles.badgeSelected]}>
              <Text style={[styles.badgeLabel, isSelected && styles.badgeLabelSelected]} maxFontSizeMultiplier={1.2}>
                {info.countryCode}
              </Text>
            </View>
            <View style={styles.copy}>
              <Text style={styles.name}>{info.walletName}</Text>
              <Text style={styles.code}>{wallet.currency}</Text>
            </View>
            <Text style={styles.balance}>{balance}</Text>
            <View style={[styles.mark, isSelected && styles.markSelected]}>
              {isSelected ? <Icon name="success" size={size.icon.sm} color={color.text.onDark} variant="Bold" /> : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  </Sheet>
);

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md },
  title: { ...text.headerTitle, color: color.text.primary, flex: 1 },
  list: { flexShrink: 1 },
  row: {
    minHeight: size.rowMinHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingVertical: space.sm,
    borderBottomWidth: border.hairline,
    borderBottomColor: color.border.divider,
  },
  badge: {
    width: size.walletBadge,
    height: size.walletBadge,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: color.surface.muted,
  },
  badgeSelected: { backgroundColor: color.surface.inverse },
  badgeLabel: { ...text.tabLabel, fontFamily: fontFamily.bodySemibold, color: color.text.primary },
  badgeLabelSelected: { color: color.text.onDark },
  copy: { flex: 1, minWidth: 0, gap: space.xxs },
  name: { ...text.rowTitle, color: color.text.primary },
  code: { ...text.caption, color: color.text.secondary },
  balance: { ...text.label, color: color.text.primary, fontVariant: ['tabular-nums'], flexShrink: 1, textAlign: 'right' },
  mark: {
    width: size.selectionMark,
    height: size.selectionMark,
    borderRadius: radius.full,
    borderWidth: border.focus,
    borderColor: color.border.pending,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markSelected: { backgroundColor: color.surface.inverse, borderColor: color.surface.inverse },
  empty: { ...text.body, color: color.text.secondary, paddingVertical: space.lg },
  pressed: { opacity: 0.72 },
});
