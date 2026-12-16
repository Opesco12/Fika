import { CurrencyPill } from "@/components/ui";
import { currencies, type CurrencyCode } from "@/lib/money";
import { border, color, fontScale, radius, space, text } from "@/theme";
import { useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";

export type SendAmountCardProps = {
  label: string;
  currency: CurrencyCode;
  /** Optional balance label on the right (shown on the "You send" card). */
  balanceLabel?: string;
  value: string;
  onChangeText: (value: string) => void;
  /** Opens the wallet picker when provided (send card only). */
  onPressCurrency?: () => void;
  /** Highlights the card border in red (Screen 23 over-balance / over-limit state). */
  isInvalid?: boolean;
  /** Renders the amount in muted secondary ink (e.g. "Kwame would get" while over balance). */
  isMuted?: boolean;
  editable?: boolean;
  accessibilityLabel: string;
  accessibilityHint?: string;
};

export const SendAmountCard = ({
  label,
  currency,
  balanceLabel,
  value,
  onChangeText,
  onPressCurrency,
  isInvalid = false,
  isMuted = false,
  editable = true,
  accessibilityLabel,
  accessibilityHint,
}: SendAmountCardProps) => {
  const [isFocused, setIsFocused] = useState(false);
  const { symbol, walletName } = currencies[currency];
  const stacked = useWindowDimensions().fontScale >= fontScale.stackedLayout;

  return (
    <View
      style={[
        styles.card,
        isFocused && styles.focused,
        isInvalid && styles.invalid,
      ]}
    >
      <View style={stacked ? styles.topStacked : styles.top}>
        <Text style={[styles.caption, styles.label]}>{label}</Text>
        {balanceLabel ? (
          <Text
            style={styles.caption}
            numberOfLines={stacked ? 2 : 1}
          >
            {balanceLabel}
          </Text>
        ) : null}
      </View>
      <View style={styles.inputRow}>
        <Text
          style={styles.symbol}
          importantForAccessibility="no"
          accessibilityElementsHidden
        >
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
          accessibilityLabel={accessibilityLabel}
          accessibilityHint={accessibilityHint}
          style={[styles.input, isMuted && styles.inputMuted]}
          maxFontSizeMultiplier={fontScale.stackedLayout}
        />
        <CurrencyPill
          code={currency}
          onPress={onPressCurrency}
          accessibilityLabel={
            onPressCurrency
              ? `Send from ${walletName}. Change wallet`
              : undefined
          }
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: color.surface.card,
    borderRadius: radius.default,
    borderWidth: border.focus,
    borderColor: color.surface.card,
    padding: space.lg,
    gap: space.sm,
  },
  focused: {
    borderColor: color.border.strong,
  },
  invalid: {
    borderColor: color.text.danger,
  },
  top: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: space.md,
  },
  topStacked: {
    gap: space.xxs,
  },
  caption: {
    ...text.caption,
    color: color.text.secondary,
    flexShrink: 1,
  },
  label: {
    flexShrink: 0,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
  },
  symbol: {
    ...text.amountMd,
    color: color.text.secondary,
  },
  input: {
    ...text.amountLg,
    flex: 1,
    minWidth: 0,
    padding: 0,
    color: color.text.primary,
    fontVariant: ["tabular-nums"],
  },
  inputMuted: {
    color: color.text.secondary,
  },
});
