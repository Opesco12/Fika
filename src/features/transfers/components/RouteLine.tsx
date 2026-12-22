import {
  border,
  color,
  fontScale,
  radius,
  size,
  space,
  text,
} from "@/theme";
import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Svg, { Line } from "react-native-svg";

export type RouteLineProps = {
  fromCity?: string;
  toCity: string;
  /** Value between 0 and 1 indicating progress along the route. */
  progress: number;
  isDelivered?: boolean;
};

export const RouteLine = ({
  fromCity = "Lagos",
  toCity,
  progress,
  isDelivered = false,
}: RouteLineProps) => {
  const reduceMotion = useReducedMotion();
  const clamped = Math.max(0, Math.min(1, progress));
  const percent = `${Math.round(clamped * 100)}%` as const;
  const pulse = useSharedValue<number>(1);

  useEffect(() => {
    if (reduceMotion || isDelivered) {
      pulse.set(1);
      return;
    }
    pulse.set(
      withRepeat(
        withSequence(
          withTiming(1.35, { duration: 900, easing: Easing.out(Easing.ease) }),
          withTiming(1, { duration: 900, easing: Easing.in(Easing.ease) }),
        ),
        -1,
        false,
      ),
    );
  }, [isDelivered, pulse, reduceMotion]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.get() }],
    opacity: reduceMotion || isDelivered ? 0 : Math.max(0.25, 1.35 - pulse.get()),
  }));

  const fillColor = isDelivered
    ? color.status.success.fg
    : color.accent.default;

  return (
    <View
      style={styles.root}
      accessible={false}
    >
      <Text
        style={styles.city}
        maxFontSizeMultiplier={fontScale.compactLabel}
        numberOfLines={1}
      >
        {fromCity.toUpperCase()}
      </Text>

      <View style={styles.trackWrap}>
        <Svg
          width="100%"
          height={size.routeLineActiveDot}
          style={styles.dashedTrack}
        >
          <Line
            x1="0"
            y1={size.routeLineActiveDot / 2}
            x2="100%"
            y2={size.routeLineActiveDot / 2}
            stroke={color.border.pending}
            strokeWidth={border.focus}
            strokeDasharray="4 5"
          />
        </Svg>

        <View
          style={[
            styles.progressBar,
            { width: percent, backgroundColor: fillColor },
          ]}
        />

        <View style={styles.originDot} />

        {!isDelivered ? (
          <View style={[styles.activeDotAnchor, { left: percent }]}>
            <Animated.View style={[styles.activeDotHalo, pulseStyle]} />
            <View style={styles.activeDot} />
          </View>
        ) : null}

        <View
          style={[
            styles.destinationDot,
            isDelivered && styles.destinationDotDelivered,
          ]}
        />
      </View>

      <Text
        style={styles.city}
        maxFontSizeMultiplier={fontScale.compactLabel}
        numberOfLines={1}
      >
        {toCity.toUpperCase()}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    alignSelf: "stretch",
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    marginTop: space.sm,
  },
  city: {
    ...text.chip,
    color: color.text.secondary,
  },
  trackWrap: {
    flex: 1,
    height: size.routeLineActiveDot,
    justifyContent: "center",
  },
  dashedTrack: {
    position: "absolute",
    left: 0,
    right: 0,
  },
  progressBar: {
    position: "absolute",
    left: 0,
    height: border.focus,
    borderRadius: radius.full,
  },
  originDot: {
    position: "absolute",
    left: 0,
    width: size.routeLineDot,
    height: size.routeLineDot,
    borderRadius: radius.full,
    backgroundColor: color.text.primary,
  },
  activeDotAnchor: {
    position: "absolute",
    marginLeft: -(size.routeLineActiveDot / 2),
    width: size.routeLineActiveDot,
    height: size.routeLineActiveDot,
    alignItems: "center",
    justifyContent: "center",
  },
  activeDotHalo: {
    position: "absolute",
    width: size.routeLineActiveDot,
    height: size.routeLineActiveDot,
    borderRadius: radius.full,
    backgroundColor: color.status.pending.bg,
  },
  activeDot: {
    width: size.routeLineActiveDot,
    height: size.routeLineActiveDot,
    borderRadius: radius.full,
    backgroundColor: color.accent.default,
  },
  destinationDot: {
    position: "absolute",
    right: 0,
    width: size.routeLineDot,
    height: size.routeLineDot,
    borderRadius: radius.full,
    borderWidth: border.focus,
    borderColor: color.border.pending,
    backgroundColor: color.surface.card,
  },
  destinationDotDelivered: {
    borderColor: color.status.success.fg,
    backgroundColor: color.status.success.fg,
  },
});
