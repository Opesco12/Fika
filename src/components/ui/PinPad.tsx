import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { color, radius, size, space, text } from '@/theme';
import { Icon, type IconName } from './Icon';

export type PinPadProps = {
  value: string;
  onDigit: (digit: string) => void;
  onDelete: () => void;
  leftKey?: {
    accessibilityLabel: string;
    onPress: () => void;
    icon?: IconName;
  };
  variant?: 'light' | 'dark';
  density?: 'full' | 'compact';
  length?: number;
};

const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

const playSelection = (): void => {
  void Haptics.selectionAsync().catch(() => undefined);
};

export const PinPad = ({
  value,
  onDigit,
  onDelete,
  leftKey,
  variant = 'light',
  density = 'full',
  length = 4,
}: PinPadProps) => {
  const isDark = variant === 'dark';
  const keyHeight = density === 'compact' ? size.keypadKeyCompact : size.keypadKey;

  const handleDigitPress = (digit: string) => {
    if (value.length >= length) return;
    playSelection();
    onDigit(digit);
  };

  const handleDeletePress = () => {
    if (value.length === 0) return;
    playSelection();
    onDelete();
  };

  const handleLeftKeyPress = () => {
    if (!leftKey) return;
    playSelection();
    leftKey.onPress();
  };

  return (
    <View style={styles.pad}>
      {[0, 1, 2].map((row) => (
        <View key={row} style={styles.row}>
          {digits.slice(row * 3, row * 3 + 3).map((digit) => (
            <Pressable
              key={digit}
              accessibilityRole="button"
              accessibilityLabel={`Enter ${digit}`}
              accessibilityState={{ disabled: value.length >= length }}
              disabled={value.length >= length}
              onPress={() => handleDigitPress(digit)}
              style={({ pressed }) => [
                styles.key,
                { minHeight: keyHeight },
                isDark ? styles.darkDigitKey : styles.lightDigitKey,
                pressed && styles.pressed,
              ]}
            >
              <Text style={[text.keypad, isDark ? styles.darkDigit : styles.lightDigit]}>{digit}</Text>
            </Pressable>
          ))}
        </View>
      ))}

      <View style={styles.row}>
        {leftKey ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={leftKey.accessibilityLabel}
            onPress={handleLeftKeyPress}
            style={({ pressed }) => [styles.key, { minHeight: keyHeight }, pressed && styles.pressed]}
          >
            <Icon name={leftKey.icon ?? 'biometrics'} size={size.icon.lg} color={isDark ? color.accent.default : color.text.primary} />
          </Pressable>
        ) : (
          <View key="empty" style={[styles.key, { minHeight: keyHeight }]} accessible={false} />
        )}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Enter 0"
          accessibilityState={{ disabled: value.length >= length }}
          disabled={value.length >= length}
          onPress={() => handleDigitPress('0')}
          style={({ pressed }) => [
            styles.key,
            { minHeight: keyHeight },
            isDark ? styles.darkDigitKey : styles.lightDigitKey,
            pressed && styles.pressed,
          ]}
        >
          <Text style={[text.keypad, isDark ? styles.darkDigit : styles.lightDigit]}>0</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Delete last digit"
          accessibilityState={{ disabled: value.length === 0 }}
          disabled={value.length === 0}
          onPress={handleDeletePress}
          style={({ pressed }) => [styles.key, { minHeight: keyHeight }, pressed && styles.pressed]}
        >
          <Icon name="backspace" size={size.icon.lg} color={isDark ? color.text.onDark : color.text.primary} />
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  pad: { gap: space.sm },
  row: { flexDirection: 'row', gap: space.sm },
  key: { flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: radius.default },
  lightDigitKey: { backgroundColor: color.surface.card },
  darkDigitKey: { backgroundColor: color.surface.onDark },
  lightDigit: { color: color.text.primary },
  darkDigit: { color: color.text.onDark },
  pressed: { opacity: 0.72 },
});
