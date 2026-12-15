import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { color, size } from '@/theme';

export type RouteArcProps = {
  /** `balance`: faint arc bleeding off the balance card's corner. `empty`: a route not yet travelled. */
  variant: 'balance' | 'empty';
};

/** Decorative dotted route, echoing the globe routes. Hidden from assistive tech. */
export const RouteArc = ({ variant }: RouteArcProps) => {
  if (variant === 'balance') {
    const { width, height } = size.balanceArc;
    return (
      <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.balance}>
        <Svg width={width} height={height} viewBox="0 0 180 120">
          <Path d="M10 110 C 50 20, 130 10, 175 40" fill="none" stroke={color.accent.arcFaint} strokeWidth={2} strokeLinecap="round" strokeDasharray="2 7" />
          <Circle cx={175} cy={40} r={4} fill={color.accent.default} />
        </Svg>
      </View>
    );
  }

  const { width, height } = size.emptyArc;
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width={width} height={height} viewBox="0 0 140 56">
        <Path d="M12 46 C 40 4, 100 4, 128 46" fill="none" stroke={color.accent.default} strokeWidth={2} strokeLinecap="round" strokeDasharray="3 7" />
        <Circle cx={12} cy={46} r={5} fill={color.surface.inverse} />
        <Circle cx={128} cy={46} r={5} fill="none" stroke={color.border.pending} strokeWidth={2} />
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  balance: { position: 'absolute', right: -size.balanceArc.bleedRight, top: -size.balanceArc.bleedTop },
});
