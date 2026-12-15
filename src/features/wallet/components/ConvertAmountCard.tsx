import { useState } from 'react';
import { StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { CurrencyPill } from '@/components/ui';
import { currencies, type CurrencyCode } from '@/lib/money';
import { border, color, fontScale, radius, space, text } from '@/theme';

export type ConvertAmountCardProps = {
  label: 'From' | 'To';
  currency: CurrencyCode;
  /** "Balance ₦1,284,500.00", or masked when balances are hidden. */
  balanceLabel: string;
  value: string;
  onChangeText: (value: string) => void;
  onPressCurrency: () => void;
  error?: string;
  editable?: boolean;
};

export const ConvertAmountCard = ({ label, currency, balanceLabel, value, onChangeText, onPressCurrency, error, editable = true }: ConvertAmountCardProps) => {
  const [isFocused, setIsFocused] = useState(false);
  const { symbol, walletName } = currencies[currency];
  // With large text, the balance moves under the label instead of squeezing it.
  const stacked = useWindowDimensions().fontScale >= fontScale.stackedLayout;

  return (
    <View style={[styles.card, isFocused && styles.focused, Boolean(error) && styles.invalid]}>
      <View style={stacked ? styles.topStacked : styles.top}>
        <Text style={[styles.caption, styles.label]}>{label}</Text>
        <Text style={styles.caption} numberOfLines={stacked ? 2 : 1}>
          {balanceLabel}
        </Text>
      </View>
      <View style={styles.inputRow}>
        <Text style={styles.symbol} importantForAccessibility="no" accessibilityElementsHidden>
          {symbol}
        </Text>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          editable={editable}
          keyboardType="decimal-pad"
          inputMode="decimal"
          placeholder="0.00"
          placeholderTextColor={color.text.secondary}
          accessibilityLabel={`${label === 'From' ? 'Convert from' : 'Convert to'} ${walletName}, amount in ${currency}`}
          accessibilityHint={error}
          style={styles.input}
          maxFontSizeMultiplier={1.6}
        />
        <CurrencyPill code={currency} onPress={onPressCurrency} accessibilityLabel={`${label === 'From' ? 'Convert from' : 'Convert to'} ${walletName}. Change wallet`} />
      </View>
      {error ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: color.surface.card,
    borderRadius: radius.default,
    // Invisible at rest; the focus and error outlines reuse it so the card never shifts.
    borderWidth: border.focus,
    borderColor: color.surface.card,
    padding: space.lg,
    gap: space.sm,
  },
  focused: { borderColor: color.border.strong },
  invalid: { borderColor: color.text.danger },
  top: { flexDirection: 'row', justifyContent: 'space-between', gap: space.md },
  topStacked: { gap: space.xxs },
  caption: { ...text.caption, color: color.text.secondary, flexShrink: 1 },
  label: { flexShrink: 0 },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  symbol: { ...text.amountMd, color: color.text.secondary },
  input: { ...text.amountLg, flex: 1, minWidth: 0, padding: 0, color: color.text.primary, fontVariant: ['tabular-nums'] },
  error: { ...text.caption, color: color.text.danger },
});
