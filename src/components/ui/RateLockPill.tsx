import { color, fontFamily, motion, radius, size, space, text } from "@/theme";
import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle } from "react-native-svg";

export type RateLockPillProps = {
  /** Display rate, e.g. "1 KES = ₦11.62". */
  rateLabel: string;
  secondsLeft: number;
  /** 1 → 0, from `useRateLock`. */
  progress: number;
  /** True while a new quote is being fetched after expiry. */
  isRefreshing?: boolean;
};

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const ringCenter = size.rateLockRing / 2;
const ringRadius = ringCenter - size.rateLockRingStroke - 1;
const circumference = 2 * Math.PI * ringRadius;
const tickMs = 1000;

export const formatLockTime = (secondsLeft: number): string => {
  const safe = Math.max(0, Math.floor(secondsLeft));
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, "0")}`;
};

export const RateLockPill = ({
  rateLabel,
  secondsLeft,
  progress,
  isRefreshing = false,
}: RateLockPillProps) => {
  const reduceMotion = useReducedMotion();
  const drawn = useSharedValue(progress);

  useEffect(() => {
    if (reduceMotion) {
      drawn.set(progress);
      return;
    }
    // `progress` steps once a second; glide toward where it will be at the next tick so the ring drains smoothly.
    const isRefill = progress > drawn.get();
    const target = isRefill
      ? progress
      : Math.max(0, (secondsLeft - 1) / motion.rateLockSeconds);
    drawn.set(
      withTiming(target, {
        duration: isRefill ? motion.duration.base : tickMs,
        easing: isRefill
          ? Easing.bezier(...motion.easing.standard)
          : Easing.linear,
      }),
    );
  }, [drawn, progress, reduceMotion, secondsLeft]);

  const ringProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - drawn.get()),
  }));

  const status = isRefreshing
    ? "Getting a new rate"
    : `Locked · ${formatLockTime(secondsLeft)}`;
  const accessibilityLabel = isRefreshing
    ? `${rateLabel}. Getting a new rate.`
    : `${rateLabel}. Rate locked for ${secondsLeft} ${secondsLeft === 1 ? "second" : "seconds"}.`;

  return (
    <View
      accessible
      accessibilityRole="timer"
      accessibilityLabel={accessibilityLabel}
      style={styles.pill}
    >
      <Svg
        width={size.rateLockRing}
        height={size.rateLockRing}
        accessible={false}
      >
        <Circle
          cx={ringCenter}
          cy={ringCenter}
          r={ringRadius}
          fill="none"
          stroke={color.border.trackOnDark}
          strokeWidth={size.rateLockRingStroke}
        />
        <AnimatedCircle
          cx={ringCenter}
          cy={ringCenter}
          r={ringRadius}
          fill="none"
          stroke={color.accent.default}
          strokeWidth={size.rateLockRingStroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          animatedProps={ringProps}
          transform={`rotate(-90 ${ringCenter} ${ringCenter})`}
        />
      </Svg>
      <View style={styles.copy}>
        <Text style={styles.rate}>{rateLabel}</Text>
        <Text style={styles.status}>{status}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  pill: {
    alignSelf: "center",
    maxWidth: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    paddingVertical: space.sm,
    paddingLeft: space.sm,
    paddingRight: space.md,
    borderRadius: radius.default,
    backgroundColor: color.surface.inverse,
  },
  copy: {
    flexShrink: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "baseline",
    columnGap: space.sm,
  },
  rate: {
    ...text.label,
    fontFamily: fontFamily.bodySemibold,
    color: color.text.onDark,
    fontVariant: ["tabular-nums"],
  },
  status: {
    ...text.caption,
    color: color.text.onDarkSecondary,
    fontVariant: ["tabular-nums"],
  },
});
