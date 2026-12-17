import { border, color, motion, radius, size, space, text } from "@/theme";
import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";

export type SentHeroProps = {
  fromCity?: string;
  toCity: string;
};

const checkCircleSize = size.sentCheckCircle;
const heroHeight = size.sentHeroHeight;
const standardEasing = Easing.bezier(...motion.easing.standard);

export const SentHero = ({ fromCity = "Lagos", toCity }: SentHeroProps) => {
  const reduceMotion = useReducedMotion();
  const checkScale = useSharedValue<number>(reduceMotion ? 1 : 0.4);
  const checkOpacity = useSharedValue<number>(reduceMotion ? 1 : 0);
  const arcOpacity = useSharedValue<number>(reduceMotion ? 1 : 0);
  const ring1 = useSharedValue<number>(0);
  const ring2 = useSharedValue<number>(0);

  useEffect(() => {
    if (reduceMotion) {
      checkScale.set(1);
      checkOpacity.set(1);
      arcOpacity.set(1);
      ring1.set(0);
      ring2.set(0);
      return;
    }

    checkOpacity.set(
      withTiming(1, {
        duration: motion.duration.base,
        easing: standardEasing,
      }),
    );
    checkScale.set(
      withSequence(
        withTiming(1.08, {
          duration: Math.round(motion.duration.reveal * 0.7),
          easing: standardEasing,
        }),
        withTiming(1, {
          duration: Math.round(motion.duration.reveal * 0.3),
          easing: standardEasing,
        }),
      ),
    );
    arcOpacity.set(
      withDelay(
        motion.duration.fast,
        withTiming(1, {
          duration: motion.duration.reveal,
          easing: standardEasing,
        }),
      ),
    );
    ring1.set(
      withRepeat(
        withTiming(1, { duration: 2400, easing: Easing.out(Easing.cubic) }),
        -1,
        false,
      ),
    );
    ring2.set(
      withDelay(
        1200,
        withRepeat(
          withTiming(1, { duration: 2400, easing: Easing.out(Easing.cubic) }),
          -1,
          false,
        ),
      ),
    );
  }, [arcOpacity, checkOpacity, checkScale, reduceMotion, ring1, ring2]);

  const checkStyle = useAnimatedStyle(() => ({
    opacity: checkOpacity.get(),
    transform: [{ scale: checkScale.get() }],
  }));

  const arcStyle = useAnimatedStyle(() => ({
    opacity: arcOpacity.get(),
  }));

  const ring1Style = useAnimatedStyle(() => ({
    opacity: reduceMotion ? 0 : (1 - ring1.get()) * 0.5,
    transform: [{ scale: 1 + ring1.get() * 0.9 }],
  }));

  const ring2Style = useAnimatedStyle(() => ({
    opacity: reduceMotion ? 0 : (1 - ring2.get()) * 0.5,
    transform: [{ scale: 1 + ring2.get() * 0.9 }],
  }));

  return (
    <View
      style={styles.root}
      accessible={false}
    >
      <Animated.View
        style={[styles.arcLayer, arcStyle]}
        pointerEvents="none"
      >
        <Svg
          width="100%"
          height={heroHeight}
          viewBox="0 0 342 150"
          preserveAspectRatio="xMidYMid meet"
        >
          <Path
            d="M30 120 C 90 10, 252 10, 312 120"
            fill="none"
            stroke={color.accent.default}
            strokeWidth={border.focus}
            strokeLinecap="round"
            strokeDasharray="3 8"
            strokeOpacity={0.7}
          />
          <Circle
            cx={30}
            cy={120}
            r={5}
            fill={color.text.onDark}
          />
          <Circle
            cx={312}
            cy={120}
            r={5}
            fill={color.text.onDark}
          />
        </Svg>
      </Animated.View>

      <View style={styles.badgeWrap}>
        {!reduceMotion ? (
          <>
            <Animated.View style={[styles.pulseRing, ring1Style]} />
            <Animated.View style={[styles.pulseRing, ring2Style]} />
          </>
        ) : null}
        <Animated.View style={[styles.checkCircle, checkStyle]}>
          <Svg
            width={size.sentCheckIcon}
            height={size.sentCheckIcon}
            viewBox="0 0 24 24"
          >
            <Path
              d="M5 12.5l4.5 4.5L19 7.5"
              fill="none"
              stroke={color.text.onAccent}
              strokeWidth={2.6}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        </Animated.View>
      </View>

      <View style={styles.cityLabels}>
        <Text
          style={styles.cityLabel}
          numberOfLines={1}
        >
          {fromCity.toUpperCase()}
        </Text>
        <Text
          style={styles.cityLabel}
          numberOfLines={1}
        >
          {toCity.toUpperCase()}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    height: heroHeight + space.lg,
    justifyContent: "space-between",
  },
  arcLayer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: heroHeight,
  },
  badgeWrap: {
    alignSelf: "center",
    marginTop: space.lg,
    width: checkCircleSize,
    height: checkCircleSize,
    alignItems: "center",
    justifyContent: "center",
  },
  pulseRing: {
    position: "absolute",
    inset: 0,
    borderRadius: radius.full,
    borderWidth: border.focus,
    borderColor: color.accent.default,
  },
  checkCircle: {
    width: checkCircleSize,
    height: checkCircleSize,
    borderRadius: radius.full,
    backgroundColor: color.accent.default,
    alignItems: "center",
    justifyContent: "center",
  },
  cityLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: space.sm,
  },
  cityLabel: {
    ...text.mapLabel,
    color: color.text.onDarkSecondary,
  },
});
