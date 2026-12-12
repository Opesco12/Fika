import { border, color, motion, palette, size } from "@/theme";
import {
  Canvas,
  Circle,
  Group,
  Picture,
  RadialGradient,
  Skia,
  createPicture,
  vec,
} from "@shopify/react-native-skia";
import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import {
  AFRICA_CENTER_LON_RAD,
  AFRICA_TILT_LAT_RAD,
  globeDotIsAfrica,
  globeDotXs,
  globeDotYs,
  globeDotZs,
} from "./globeGeometry";

export type GlobeProps = {
  sizePx: number;
  delayMs?: number;
};

const START_SCALE = 0.24;
const START_LON_OFFSET_RAD = -1.1;
const DOT_COUNT = globeDotXs.length;
const COS_TILT = Math.cos(AFRICA_TILT_LAT_RAD);
const SIN_TILT = Math.sin(AFRICA_TILT_LAT_RAD);
const AFRICA_COLOR = color.accent.default;
const OTHER_LAND_COLOR = palette.globeLand;

export const Globe = ({ sizePx, delayMs = 0 }: GlobeProps) => {
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(reduceMotion ? 1 : START_SCALE);
  const opacity = useSharedValue(0);
  const longitude = useSharedValue(
    reduceMotion
      ? AFRICA_CENTER_LON_RAD
      : AFRICA_CENTER_LON_RAD + START_LON_OFFSET_RAD,
  );

  const center = sizePx / 2;
  const sphereRadius = sizePx * 0.45;
  const haloRadius = sizePx * 0.5;
  const baseDotRadius = Math.max(size.globeDot, sizePx * 0.0044);

  useEffect(() => {
    const easing = Easing.bezier(...motion.easing.standard);

    if (reduceMotion) {
      scale.set(1);
      longitude.set(AFRICA_CENTER_LON_RAD);
      opacity.set(0);
      opacity.set(withTiming(1, { duration: motion.duration.base, easing }));
      return;
    }

    scale.set(START_SCALE);
    opacity.set(0);
    longitude.set(AFRICA_CENTER_LON_RAD + START_LON_OFFSET_RAD);

    opacity.set(
      withDelay(
        delayMs,
        withTiming(1, { duration: motion.duration.reveal, easing }),
      ),
    );
    scale.set(
      withDelay(
        delayMs,
        withTiming(1, { duration: motion.duration.globe, easing }),
      ),
    );
    longitude.set(
      withDelay(
        delayMs,
        withTiming(AFRICA_CENTER_LON_RAD, {
          duration: motion.duration.globe,
          easing,
        }),
      ),
    );
  }, [delayMs, longitude, opacity, reduceMotion, scale]);

  const animatedContainerStyle = useAnimatedStyle(() => ({
    opacity: opacity.get(),
    transform: [{ scale: scale.get() }],
  }));

  const dotsPicture = useDerivedValue(() => {
    const lon = longitude.get();
    const cosLon = Math.cos(lon);
    const sinLon = Math.sin(lon);

    return createPicture(
      (canvas) => {
        const africaPaint = Skia.Paint();
        africaPaint.setAntiAlias(true);
        africaPaint.setColor(Skia.Color(AFRICA_COLOR));

        const otherPaint = Skia.Paint();
        otherPaint.setAntiAlias(true);
        otherPaint.setColor(Skia.Color(OTHER_LAND_COLOR));

        for (let i = 0; i < DOT_COUNT; i += 1) {
          const x0 = globeDotXs[i] ?? 0;
          const y0 = globeDotYs[i] ?? 0;
          const z0 = globeDotZs[i] ?? 0;

          const x = x0 * cosLon - z0 * sinLon;
          const z1 = x0 * sinLon + z0 * cosLon;
          const z = -y0 * SIN_TILT + z1 * COS_TILT;

          if (z <= 0.02) continue;

          const y = y0 * COS_TILT + z1 * SIN_TILT;
          const screenX = center + x * sphereRadius;
          const screenY = center + y * sphereRadius;

          if (globeDotIsAfrica[i] === 1) {
            africaPaint.setAlphaf(0.36 + 0.64 * z);
            canvas.drawCircle(
              screenX,
              screenY,
              baseDotRadius * (0.76 + 0.36 * z),
              africaPaint,
            );
          } else {
            otherPaint.setAlphaf(0.16 + 0.56 * z);
            canvas.drawCircle(
              screenX,
              screenY,
              baseDotRadius * (0.66 + 0.3 * z),
              otherPaint,
            );
          }
        }
      },
      { width: sizePx, height: sizePx },
    );
  }, [baseDotRadius, center, sizePx, sphereRadius]);

  return (
    <View
      style={[styles.frame, { width: sizePx, height: sizePx }]}
      accessible={false}
    >
      <Animated.View style={[styles.canvas, animatedContainerStyle]}>
        <Canvas style={styles.canvas}>
          <Group opacity={0.2}>
            <Circle
              cx={center}
              cy={center}
              r={haloRadius}
            >
              <RadialGradient
                c={vec(center, center)}
                r={haloRadius}
                colors={[palette.globeHalo, color.bg.dark]}
                positions={[0.58, 1]}
              />
            </Circle>
          </Group>

          <Circle
            cx={center}
            cy={center}
            r={sphereRadius}
          >
            <RadialGradient
              c={vec(
                center - sphereRadius * 0.14,
                center - sphereRadius * 0.18,
              )}
              r={sphereRadius * 1.18}
              colors={[palette.globeOcean, color.bg.dark]}
              positions={[0, 1]}
            />
          </Circle>

          <Picture picture={dotsPicture} />

          <Circle
            cx={center}
            cy={center}
            r={sphereRadius}
            color={palette.globeLand}
            style="stroke"
            strokeWidth={border.hairline}
            opacity={0.42}
          />
        </Canvas>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  frame: { alignItems: "center", justifyContent: "center" },
  canvas: StyleSheet.absoluteFill,
});
