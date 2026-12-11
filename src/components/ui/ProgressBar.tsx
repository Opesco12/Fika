import { StyleSheet, View } from 'react-native';
import { color, radius, size } from '@/theme';

export type ProgressBarProps = {
  progress: number;
  accessibilityLabel?: string;
};

export const ProgressBar = ({ progress, accessibilityLabel = 'Progress' }: ProgressBarProps) => {
  const clampedProgress = Math.min(1, Math.max(0, progress));
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clampedProgress * 100) }}
      style={styles.track}
    >
      <View style={[styles.fill, { width: `${clampedProgress * 100}%` }]} />
    </View>
  );
};

const styles = StyleSheet.create({
  track: { height: size.progressBar, borderRadius: radius.full, backgroundColor: color.border.default, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.full, backgroundColor: color.accent.default },
});
