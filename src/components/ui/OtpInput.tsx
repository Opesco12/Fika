import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, TextInput, View, type TextInputInstance } from 'react-native';
import { border, color, radius, size, space, text } from '@/theme';

export type OtpInputProps = {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  error?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  focusRequest?: number;
};

export const OtpInput = ({ value, onChange, length = 6, error = false, disabled = false, autoFocus = false, focusRequest = 0 }: OtpInputProps) => {
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<TextInputInstance>(null);
  const visibleValue = value.replace(/\D/g, '').slice(0, length);
  const currentIndex = Math.min(visibleValue.length, length - 1);

  useEffect(() => {
    if (focusRequest > 0) inputRef.current?.focus();
  }, [focusRequest]);

  const handleChangeText = (input: string) => {
    onChange(input.replace(/\D/g, '').slice(0, length));
  };

  return (
    <View style={styles.container}>
      <View style={styles.cells} pointerEvents="none" accessible={false}>
        {Array.from({ length }, (_, index) => {
          const isCurrent = isFocused && visibleValue.length < length && index === currentIndex;
          return (
            <View
              key={index}
              style={[
                styles.cell,
                error ? styles.errorCell : styles.defaultCell,
                isCurrent && !error && styles.currentCell,
              ]}
            >
              {visibleValue[index] ? <Text style={styles.digit}>{visibleValue[index]}</Text> : null}
            </View>
          );
        })}
      </View>
      <TextInput
        ref={inputRef}
        accessibilityLabel={`${length}-digit verification code`}
        accessibilityHint="Enter or paste the code sent to your phone."
        autoComplete="sms-otp"
        textContentType="oneTimeCode"
        keyboardType="number-pad"
        autoFocus={autoFocus}
        maxLength={length}
        value={visibleValue}
        onChangeText={handleChangeText}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        editable={!disabled}
        caretHidden
        selectionColor={color.accent.default}
        style={styles.input}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { position: 'relative' },
  cells: { flexDirection: 'row', gap: space.sm },
  cell: {
    flex: 1,
    minWidth: 0,
    minHeight: size.otpCell,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.default,
    backgroundColor: color.surface.card,
  },
  defaultCell: { borderWidth: border.hairline, borderColor: color.border.default },
  currentCell: { borderWidth: border.focus, borderColor: color.accent.default },
  errorCell: { borderWidth: border.focus, borderColor: color.status.danger.fg },
  digit: { ...text.amountMd, color: color.text.primary },
  input: { ...StyleSheet.absoluteFill, opacity: 0, color: color.text.primary },
});
