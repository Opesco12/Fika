import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { color, motion, radius, size, space } from '@/theme';

export type PinDotsProps = {
  value: string;
  length?: number;
  variant?: 'light' | 'dark';
  state?: 'default' | 'error';
};

export const PinDots = ({ value, length = 4, variant = 'light', state = 'default' }: PinDotsProps) => {
  const reduceMotion = useReducedMotion();
  const shake = useSharedValue(0);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shake.get() }] }));

  useEffect(() => {
    if (state !== 'error' || reduceMotion) {
      shake.set(0);
      return;
    }

    const step = motion.duration.fast / 4;
    shake.set(withSequence(
      withTiming(-space.sm, { duration: step }),
      withTiming(space.sm, { duration: step }),
      withTiming(-space.xs, { duration: step }),
      withTiming(space.xs, { duration: step }),
      withTiming(0, { duration: step }),
    ));
  }, [reduceMotion, shake, state]);

  const isDark = variant === 'dark';
  const isError = state === 'error';
  const dotColor = isError ? color.status.danger.fg : isDark ? color.accent.default : color.text.primary;
  const dotSize = isDark ? size.pinDotDark : size.pinDot;
  const label = `${isError ? 'Incorrect PIN. ' : ''}${Math.min(value.length, length)} of ${length} digits entered`;

  return (
    <Animated.View style={[styles.row, animatedStyle]} accessibilityRole="image" accessibilityLabel={label}>
      {Array.from({ length }, (_, index) => {
        const isFilled = index < value.length;
        return (
          <View
            key={index}
            style={[
              styles.dot,
              { width: dotSize, height: dotSize, borderRadius: radius.full, borderColor: dotColor },
              isFilled && { backgroundColor: dotColor },
            ]}
          />
        );
      })}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.lg },
  dot: { borderWidth: 2, backgroundColor: 'transparent' },
});
