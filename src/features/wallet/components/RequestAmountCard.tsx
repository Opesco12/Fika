import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { currencies } from '@/lib/money';
import { border, color, fontFamily, radius, space, text } from '@/theme';

export type RequestAmountCardProps = {
  value: string;
  onChangeText: (value: string) => void;
  onBlur?: () => void;
  /** "Kofi pays about". */
  estimateLabel: string;
  /** "₵369.22", or null before an amount or rate is known. */
  estimate: string | null;
  error?: string;
};

const nairaSymbol = currencies.NGN.symbol;

export const RequestAmountCard = ({ value, onChangeText, onBlur, estimateLabel, estimate, error }: RequestAmountCardProps) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={[styles.card, isFocused && styles.focused, Boolean(error) && styles.invalid]}>
      <Text style={styles.caption}>You get</Text>
      <View style={styles.inputRow}>
        <Text style={styles.symbol} accessibilityElementsHidden importantForAccessibility="no">
          {nairaSymbol}
        </Text>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setIsFocused(true)}
          onBlur={() => {
            setIsFocused(false);
            onBlur?.();
          }}
          keyboardType="decimal-pad"
          inputMode="decimal"
          placeholder="0.00"
          placeholderTextColor={color.text.secondary}
          accessibilityLabel="Amount you get, in naira"
          accessibilityHint={error}
          style={styles.input}
          maxFontSizeMultiplier={1.6}
        />
      </View>
      {error ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      ) : null}
      <View style={styles.divider} />
      <View style={styles.estimate} accessible accessibilityLabel={estimate ? `${estimateLabel} ${estimate}` : `${estimateLabel}: enter an amount to see`}>
        <Text style={styles.estimateLabel}>{estimateLabel}</Text>
        <Text style={styles.estimateValue}>{estimate ?? '—'}</Text>
      </View>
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
  caption: { ...text.caption, color: color.text.secondary },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  symbol: { ...text.amountMd, color: color.text.secondary },
  input: { ...text.amountLg, flex: 1, minWidth: 0, padding: 0, color: color.text.primary, fontVariant: ['tabular-nums'] },
  error: { ...text.caption, color: color.text.danger },
  divider: { height: border.hairline, backgroundColor: color.border.divider },
  estimate: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', columnGap: space.md },
  estimateLabel: { ...text.label, fontFamily: fontFamily.body, color: color.text.secondary },
  estimateValue: { ...text.label, fontFamily: fontFamily.bodySemibold, color: color.text.primary, fontVariant: ['tabular-nums'] },
});
