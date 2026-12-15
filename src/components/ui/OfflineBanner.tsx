import { color, radius, size, space, text } from "@/theme";
import { StyleSheet, Text, View } from "react-native";
import { Icon } from "./Icon";

export type OfflineBannerProps = {
  message?: string;
};

export const OfflineBanner = ({
  message = "You’re offline. Sending is paused until you reconnect.",
}: OfflineBannerProps) => (
  <View
    accessibilityRole="alert"
    accessibilityLiveRegion="polite"
    style={styles.banner}
  >
    <Icon
      name="wifiOff"
      size={size.icon.md}
      color={color.accent.default}
    />
    <Text style={styles.message}>{message}</Text>
  </View>
);

const styles = StyleSheet.create({
  banner: {
    minHeight: size.touchMin,
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: radius.default,
    backgroundColor: color.surface.inverse,
  },
  message: { ...text.caption, color: color.text.onDark, flex: 1 },
});
