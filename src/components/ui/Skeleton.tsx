import { View, type DimensionValue, type ViewStyle } from 'react-native';
import { color, radius, size } from '@/theme';

export type SkeletonProps = {
  width?: DimensionValue;
  height?: DimensionValue;
  style?: ViewStyle;
  accessibilityLabel?: string;
};

export const Skeleton = ({ width = '100%', height = size.skeletonLine, style, accessibilityLabel = 'Loading' }: SkeletonProps) => (
  <View accessible accessibilityRole="progressbar" accessibilityLabel={accessibilityLabel} style={[{ width, height, borderRadius: radius.default, backgroundColor: color.border.default }, style]} />
);
