import { useEffect } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { Canvas, Circle, Group, Path, Skia } from '@shopify/react-native-skia';
import Animated, { Easing, FadeIn, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { color, motion, palette, size, space, text } from '@/theme';
import { globeDots } from './globeGeometry';

type GlobeProps = {
  animate: boolean;
  fadeOnMount: boolean;
};

const destinationPoints = [
  { x: 0.32, y: 0.47, label: 'ACCRA', left: '16%', width: '15%', align: 'right' as const },
  { x: 0.49, y: 0.43, label: 'LAGOS', left: '34%', width: '20%', align: 'left' as const },
  { x: 0.74, y: 0.53, label: 'NAIROBI', left: '68%', width: '27%', align: 'left' as const },
  { x: 0.60, y: 0.73, label: 'JOHANNESBURG', left: '57%', width: '42%', align: 'left' as const },
];

const routeDefinitions = [
  [[0.49, 0.43], [0.32, 0.47], [0.39, 0.40]],
  [[0.49, 0.43], [0.74, 0.53], [0.63, 0.40]],
  [[0.49, 0.43], [0.60, 0.73], [0.70, 0.54]],
] as const;

const createRoutePath = (width: number, height: number, route: typeof routeDefinitions[number]) => {
  const path = Skia.PathBuilder.Make();
  const [start, end, control] = route;
  path.moveTo(start[0] * width, start[1] * height);
  path.quadTo(control[0] * width, control[1] * height, end[0] * width, end[1] * height);
  return path.build();
};

export const Globe = ({ animate, fadeOnMount }: GlobeProps) => {
  const reduceMotion = useReducedMotion();
  const { width: windowWidth } = useWindowDimensions();
  const rotation = useSharedValue(animate && !reduceMotion ? -Math.PI / 30 : 0);
  const scale = useSharedValue(animate && !reduceMotion ? 0.84 : 1);
  const canvasSize = Math.min(windowWidth + space.huge * 2, size.globeCanvas);
  const center = canvasSize / 2;
  const globeRadius = center - size.globeDot;
  const routes = routeDefinitions.map((route) => createRoutePath(canvasSize, canvasSize, route));
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.get()}rad` }, { scale: scale.get() }],
  }));

  useEffect(() => {
    if (!animate || reduceMotion) return;

    const easing = Easing.bezier(...motion.easing.standard);
    rotation.set(withTiming(0, { duration: motion.duration.globe, easing }));
    scale.set(withTiming(1, { duration: motion.duration.globe, easing }));
  }, [animate, reduceMotion, rotation, scale]);

  return (
    <View style={styles.container} accessible={false}>
      <Animated.View style={[styles.canvas, animatedStyle]}>
        <Canvas style={styles.canvas}>
        <Group>
          <Circle cx={center} cy={center} r={globeRadius} color={palette.globeOcean} style="stroke" strokeWidth={size.globeDot / 2} opacity={0.85} />
          {globeDots.map((dot, index) => {
            const dotColor = dot.land === 'africa' ? color.accent.default : dot.land === 'other' ? palette.globeLand : palette.globeOcean;
            const opacity = Math.max(0.2, dot.z);
            return (
              <Circle
                key={index}
                cx={center + dot.x * globeRadius}
                cy={center + dot.y * globeRadius}
                r={dot.land === 'africa' ? size.globeDot * 1.15 : size.globeDot * 0.9}
                color={dotColor}
                opacity={opacity}
              />
            );
          })}
          {routes.map((path, index) => (
            <Path
              key={index}
              path={path}
              color={color.accent.onDark}
              style="stroke"
              strokeWidth={size.globeDot * 1.1}
              strokeCap="round"
              opacity={0.9}
            />
          ))}
          {destinationPoints.map((point) => (
            <Circle
              key={point.label}
              cx={point.x * canvasSize}
              cy={point.y * canvasSize}
              r={size.globeDot * 2.4}
              color={palette.white}
            />
          ))}
        </Group>
        </Canvas>
      </Animated.View>
      {destinationPoints.map((point) => (
        <Animated.Text
          key={point.label}
          accessible={false}
          entering={animate
            ? FadeIn.duration(motion.duration.reveal).delay(motion.duration.globe - motion.duration.reveal / 2)
            : fadeOnMount
              ? FadeIn.duration(motion.duration.base)
              : undefined}
          style={[
            styles.label,
            { left: point.left, width: point.width, top: `${point.y * 100}%`, textAlign: point.align },
          ]}
        >
          {point.label}
        </Animated.Text>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { width: '100%', aspectRatio: 1, alignItems: 'center', justifyContent: 'center' },
  canvas: StyleSheet.absoluteFill,
  label: { position: 'absolute', color: color.accent.label, ...text.mapLabel },
});
