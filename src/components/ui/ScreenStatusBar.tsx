import { useIsFocused } from "expo-router";
import { StatusBar } from "expo-status-bar";
import {
  color,
  statusBarStyleForBackground,
  type ScreenStatusBarStyle,
} from "@/theme";

export type ScreenStatusBarProps = {
  backgroundColor?: string;
  style?: ScreenStatusBarStyle;
  animated?: boolean;
};

/**
 * Focus-aware status bar that always contrasts with its screen's background
 * (light content on dark screens, dark content on light screens), independent of system theme.
 */
export const ScreenStatusBar = ({
  backgroundColor = color.bg.app,
  style,
  animated = true,
}: ScreenStatusBarProps) => {
  const isFocused = useIsFocused();
  if (!isFocused) return null;

  const resolvedStyle = style ?? statusBarStyleForBackground(backgroundColor);
  return (
    <StatusBar
      style={resolvedStyle}
      animated={animated}
    />
  );
};
