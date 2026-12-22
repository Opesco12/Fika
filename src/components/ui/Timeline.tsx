import {
  border,
  color,
  fontFamily,
  fontScale,
  radius,
  size,
  space,
  text,
} from "@/theme";
import { useEffect } from "react";
import { StyleSheet, Text, View, useWindowDimensions } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";

export type TimelineStepState =
  | "done"
  | "current"
  | "pending"
  | "failed"
  | "refunded";

export type TimelineStep = {
  id: string;
  label: string;
  meta?: string;
  time?: string;
  state: TimelineStepState;
};

export type TimelineProps = {
  steps: TimelineStep[];
  accessibilityLabel?: string;
};

const CurrentDot = () => {
  const reduceMotion = useReducedMotion();
  const pulse = useSharedValue<number>(1);

  useEffect(() => {
    if (reduceMotion) {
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
  }, [pulse, reduceMotion]);

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.get() }],
    opacity: reduceMotion ? 1 : Math.max(0.45, 1.45 - pulse.get()),
  }));

  return (
    <View style={styles.markerSlot}>
      <Animated.View style={[styles.currentRing, ringStyle]} />
      <View style={styles.currentInnerDot} />
    </View>
  );
};

const StepMarker = ({ state }: { state: TimelineStepState }) => {
  if (state === "current") return <CurrentDot />;

  if (state === "done") {
    return (
      <View style={[styles.markerCircle, styles.markerDone]}>
        <Svg
          width={size.timelineIcon}
          height={size.timelineIcon}
          viewBox="0 0 24 24"
          accessible={false}
        >
          <Path
            d="M5 12l5 5 9-10"
            fill="none"
            stroke={color.text.onDark}
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      </View>
    );
  }

  if (state === "failed") {
    return (
      <View style={[styles.markerCircle, styles.markerFailed]}>
        <Svg
          width={size.timelineIcon}
          height={size.timelineIcon}
          viewBox="0 0 24 24"
          accessible={false}
        >
          <Path
            d="M7 7l10 10M17 7L7 17"
            fill="none"
            stroke={color.text.onDark}
            strokeWidth={3}
            strokeLinecap="round"
          />
        </Svg>
      </View>
    );
  }

  if (state === "refunded") {
    return (
      <View style={[styles.markerCircle, styles.markerRefunded]}>
        <Svg
          width={size.timelineIcon}
          height={size.timelineIcon}
          viewBox="0 0 24 24"
          accessible={false}
        >
          <Path
            d="M9 14l-4-4 4-4"
            fill="none"
            stroke={color.text.onDark}
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M5 10h10a4 4 0 0 1 0 8h-2"
            fill="none"
            stroke={color.text.onDark}
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      </View>
    );
  }

  return <View style={[styles.markerCircle, styles.markerPending]} />;
};

const connectorColor = (
  current: TimelineStepState,
  next: TimelineStepState,
): string => {
  if (current === "done" && next === "done") return color.text.primary;
  if (current === "done" && next === "current") return color.accent.default;
  return color.border.default;
};

export const Timeline = ({
  steps,
  accessibilityLabel = "Transfer progress",
}: TimelineProps) => {
  const stacked = useWindowDimensions().fontScale >= fontScale.stackedLayout;

  return (
    <View
      accessible={false}
      accessibilityLabel={accessibilityLabel}
      style={styles.list}
    >
      {steps.map((step, index) => {
        const nextStep = steps[index + 1];
        const isLast = index === steps.length - 1;
        const isPending = step.state === "pending";
        const isCurrent = step.state === "current";
        const isFailed = step.state === "failed";

        return (
          <View
            key={step.id}
            style={styles.row}
            accessible
            accessibilityLabel={[step.label, step.time, step.meta]
              .filter(Boolean)
              .join(". ")}
          >
            <View
              style={styles.rail}
              accessible={false}
            >
              <StepMarker state={step.state} />
              {!isLast && nextStep ? (
                <View
                  style={[
                    styles.connector,
                    { backgroundColor: connectorColor(step.state, nextStep.state) },
                  ]}
                />
              ) : null}
            </View>

            <View style={[styles.body, !isLast && styles.bodySpaced]}>
              <View style={stacked ? styles.headerStacked : styles.headerRow}>
                <Text
                  style={[styles.label, isPending && styles.labelPending]}
                >
                  {step.label}
                </Text>
                {step.time ? (
                  <Text
                    style={[styles.time, isCurrent && styles.timeCurrent]}
                  >
                    {step.time}
                  </Text>
                ) : null}
              </View>
              {step.meta ? (
                <Text style={[styles.meta, isFailed && styles.metaFailed]}>
                  {step.meta}
                </Text>
              ) : null}
            </View>
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  list: {
    width: "100%",
  },
  row: {
    flexDirection: "row",
    gap: space.md,
  },
  rail: {
    alignItems: "center",
    width: size.timelineDot,
  },
  markerSlot: {
    width: size.timelineDot,
    height: size.timelineDot,
    alignItems: "center",
    justifyContent: "center",
  },
  markerCircle: {
    width: size.timelineDot,
    height: size.timelineDot,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  markerDone: {
    backgroundColor: color.text.primary,
  },
  markerFailed: {
    backgroundColor: color.status.danger.fg,
  },
  markerRefunded: {
    backgroundColor: color.status.success.fg,
  },
  markerPending: {
    backgroundColor: color.surface.card,
    borderWidth: border.focus,
    borderColor: color.border.pending,
  },
  currentRing: {
    position: "absolute",
    width: size.timelineDot,
    height: size.timelineDot,
    borderRadius: radius.full,
    backgroundColor: color.status.pending.bg,
    borderWidth: border.focus,
    borderColor: color.accent.default,
  },
  currentInnerDot: {
    width: size.timelineInnerDot,
    height: size.timelineInnerDot,
    borderRadius: radius.full,
    backgroundColor: color.accent.default,
  },
  connector: {
    width: size.timelineConnector,
    flex: 1,
    minHeight: space.md,
  },
  body: {
    flex: 1,
    minWidth: 0,
    gap: space.xxs,
  },
  bodySpaced: {
    paddingBottom: space.lg,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: space.sm,
  },
  headerStacked: {
    gap: space.xxs,
  },
  label: {
    ...text.label,
    fontFamily: fontFamily.bodySemibold,
    color: color.text.primary,
    flexShrink: 1,
  },
  labelPending: {
    fontFamily: fontFamily.bodyMedium,
    color: color.text.secondary,
  },
  time: {
    ...text.label,
    color: color.text.secondary,
    fontVariant: ["tabular-nums"],
  },
  timeCurrent: {
    fontFamily: fontFamily.bodySemibold,
    color: color.status.pending.fg,
  },
  meta: {
    ...text.caption,
    color: color.text.secondary,
    fontVariant: ["tabular-nums"],
  },
  metaFailed: {
    color: color.text.danger,
  },
});
