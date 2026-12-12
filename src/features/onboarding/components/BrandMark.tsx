import { color, palette, size, space, text } from "@/theme";
import { Canvas, Circle, Path, Skia } from "@shopify/react-native-skia";
import { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";

const LOGO_SIZE = size.icon.lg + space.sm;
const STROKE_WIDTH = size.globeDot * 2;

export const BrandMark = () => {
  const routePath = useMemo(() => {
    const builder = Skia.PathBuilder.Make();
    builder.moveTo(LOGO_SIZE * 0.22, LOGO_SIZE * 0.66);
    builder.cubicTo(
      LOGO_SIZE * 0.35,
      LOGO_SIZE * 0.24,
      LOGO_SIZE * 0.63,
      LOGO_SIZE * 0.23,
      LOGO_SIZE * 0.79,
      LOGO_SIZE * 0.38,
    );
    return builder.build();
  }, []);

  return (
    <View
      style={styles.brand}
      accessible={false}
    >
      <Canvas style={styles.mark}>
        <Circle
          cx={LOGO_SIZE / 2}
          cy={LOGO_SIZE / 2}
          r={LOGO_SIZE / 2 - size.globeDot}
          color={color.accent.default}
          style="stroke"
          strokeWidth={STROKE_WIDTH}
        />
        <Path
          path={routePath}
          color={palette.white}
          style="stroke"
          strokeWidth={STROKE_WIDTH}
          strokeCap="round"
        />
        <Circle
          cx={LOGO_SIZE * 0.79}
          cy={LOGO_SIZE * 0.38}
          r={size.globeDot * 1.35}
          color={palette.white}
        />
      </Canvas>
      <Text style={[text.wordmark, styles.wordmark]}>fika</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  brand: { flexDirection: "row", alignItems: "center", gap: space.sm },
  mark: { width: LOGO_SIZE, height: LOGO_SIZE },
  wordmark: { color: color.text.onDark },
});
