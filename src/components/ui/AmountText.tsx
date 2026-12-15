import { StyleSheet, Text, type TextStyle } from 'react-native';
import { formatMoney, type Money } from '@/lib/money';
import { color as colorTokens, text } from '@/theme';

export type AmountTextProps = {
  money: Money;
  size?: keyof typeof text;
  muteDecimals?: boolean;
  mutedColor?: string;
  color?: string;
  /** Keep on one line and shrink to fit the width (hero balances at large text sizes). */
  fit?: boolean;
};

export const AmountText = ({ money, size: sizeToken = 'amountMd', muteDecimals = false, mutedColor = colorTokens.text.secondary, color: foreground = colorTokens.text.primary, fit = false }: AmountTextProps) => {
  const formatted = formatMoney(money);
  const decimalIndex = formatted.lastIndexOf('.');
  const integerPart = decimalIndex >= 0 ? formatted.slice(0, decimalIndex) : formatted;
  const decimalPart = decimalIndex >= 0 ? formatted.slice(decimalIndex) : '';
  const styleToken = text[sizeToken] as TextStyle;

  return (
    <Text
      numberOfLines={fit ? 1 : undefined}
      adjustsFontSizeToFit={fit}
      minimumFontScale={fit ? 0.5 : undefined}
      style={[styles.amount, styleToken, { color: foreground }]}
    >
      {integerPart}{muteDecimals && decimalPart ? <Text style={{ color: mutedColor }}>{decimalPart}</Text> : decimalPart}
    </Text>
  );
};

const styles = StyleSheet.create({
  amount: { fontVariant: ['tabular-nums'], flexShrink: 1 },
});
