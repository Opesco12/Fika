import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Card, Icon, StatusChip } from '@/components/ui';
import { border, color, fontFamily, radius, size, space, text } from '@/theme';
import { formatAccountNumber, spokenAccountNumber } from '../accountNumber';

export type AccountDetailsCardProps = {
  accountNumber: string;
  accountName: string | null;
  bankName: string;
  copied: boolean;
  onCopy: () => void;
};

export const AccountDetailsCard = ({ accountNumber, accountName, bankName, copied, onCopy }: AccountDetailsCardProps) => (
  <Card>
    <View style={styles.top}>
      <Text accessibilityRole="header" style={styles.section}>
        YOUR ACCOUNT
      </Text>
      <View accessible accessibilityLabel="Free to top up">
        <StatusChip status="success" label="Free" />
      </View>
    </View>

    <View style={styles.numberRow}>
      <View accessible accessibilityLabel={`Account number ${spokenAccountNumber(accountNumber)}`} style={styles.numberCopy}>
        <Text style={styles.caption}>Account number</Text>
        <Text style={styles.number} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6} selectable>
          {formatAccountNumber(accountNumber)}
        </Text>
      </View>
      <Pressable
        onPress={onCopy}
        accessibilityRole="button"
        accessibilityLabel={copied ? 'Account number copied' : 'Copy account number'}
        style={({ pressed }) => [styles.copy, copied && styles.copyDone, pressed && styles.pressed]}
      >
        <Icon name={copied ? 'success' : 'copy'} color={copied ? color.status.success.fg : color.text.primary} variant={copied ? 'Bold' : 'Linear'} />
      </Pressable>
    </View>

    <View style={styles.divider} />

    <View style={styles.details}>
      {accountName ? (
        <View style={styles.detail}>
          <Text style={styles.detailLabel}>Account name</Text>
          <Text style={styles.detailValue}>{accountName}</Text>
        </View>
      ) : null}
      <View style={styles.detail}>
        <Text style={styles.detailLabel}>Bank</Text>
        <Text style={styles.detailValue}>{bankName}</Text>
      </View>
    </View>
  </Card>
);

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md },
  section: { ...text.sectionLabel, color: color.text.secondary },
  numberRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md },
  numberCopy: { flex: 1, minWidth: 0, gap: space.xxs },
  caption: { ...text.chip, fontFamily: fontFamily.body, color: color.text.secondary },
  number: { ...text.accountNumber, color: color.text.primary, fontVariant: ['tabular-nums'] },
  copy: {
    width: size.iconButton,
    height: size.iconButton,
    borderRadius: radius.default,
    borderWidth: border.hairline,
    borderColor: color.border.default,
    backgroundColor: color.surface.sunken,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copyDone: { backgroundColor: color.status.success.bg, borderColor: color.status.success.bg },
  divider: { height: border.hairline, backgroundColor: color.border.divider },
  details: { gap: space.sm },
  detail: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', columnGap: space.md },
  detailLabel: { ...text.label, fontFamily: fontFamily.body, color: color.text.secondary },
  detailValue: { ...text.label, color: color.text.primary, textAlign: 'right', flexShrink: 1 },
  pressed: { opacity: 0.72 },
});
