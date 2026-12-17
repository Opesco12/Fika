import { color, fontFamily, space, text } from "@/theme";
import { StyleSheet, Text, View } from "react-native";
import { ProgressBar } from "./ProgressBar";
import { formatLockTime } from "./RateLockPill";

export type RateLockBarProps = {
  secondsLeft: number;
  /** 1 → 0, from `useRateLock`. */
  progress: number;
  /** True while a new quote is being fetched after expiry. */
  isRefreshing?: boolean;
};

export const RateLockBar = ({
  secondsLeft,
  progress,
  isRefreshing = false,
}: RateLockBarProps) => {
  const timeText = formatLockTime(secondsLeft);
  const label = isRefreshing ? "Getting a new rate…" : "Rate locked for";
  const accessibilityLabel = isRefreshing
    ? "Getting a new rate."
    : `Rate locked for ${secondsLeft} ${secondsLeft === 1 ? "second" : "seconds"}.`;

  return (
    <View
      accessible
      accessibilityRole="timer"
      accessibilityLabel={accessibilityLabel}
      style={styles.container}
    >
      <View style={styles.row}>
        <Text style={styles.label}>{label}</Text>
        {!isRefreshing ? <Text style={styles.time}>{timeText}</Text> : null}
      </View>
      <ProgressBar
        progress={isRefreshing ? 0 : progress}
        accessibilityLabel={accessibilityLabel}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: space.sm,
  },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "baseline",
    gap: space.sm,
  },
  label: {
    ...text.caption,
    color: color.text.secondary,
  },
  time: {
    ...text.caption,
    fontFamily: fontFamily.bodySemibold,
    color: color.text.primary,
    fontVariant: ["tabular-nums"],
  },
});
