import { color, size, space, text, type ScreenStatusBarStyle } from "@/theme";
import type { ReactNode } from "react";
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { IconButton } from "./IconButton";
import { ScreenStatusBar } from "./ScreenStatusBar";

export type ScreenProps = {
  children: ReactNode;
  title?: string;
  onBack?: () => void;
  right?: ReactNode;
  footer?: ReactNode;
  scroll?: boolean;
  backgroundColor?: string;
  statusBarStyle?: ScreenStatusBarStyle;
  /** Pull-to-refresh (scrolling screens only). */
  refreshing?: boolean;
  onRefresh?: () => void;
};

export const Screen = ({
  children,
  title,
  onBack,
  right,
  footer,
  scroll = true,
  backgroundColor = color.bg.app,
  statusBarStyle,
  refreshing = false,
  onRefresh,
}: ScreenProps) => {
  const insets = useSafeAreaInsets();
  const content = scroll ? (
    <ScrollView
      contentContainerStyle={styles.scrollContent}
      // Clears the iOS tab bar and home indicator; the top is already handled by SafeAreaView.
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={color.text.secondary}
          />
        ) : undefined
      }
    >
      {children}
    </ScrollView>
  ) : (
    <View style={styles.staticContent}>{children}</View>
  );

  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      style={[styles.safeArea, { backgroundColor }]}
    >
      <ScreenStatusBar
        backgroundColor={backgroundColor}
        style={statusBarStyle}
      />
      {(title || onBack || right) && (
        <View style={styles.header}>
          {onBack ? (
            <IconButton
              icon="back"
              accessibilityLabel="Go back"
              onPress={onBack}
            />
          ) : (
            <View style={styles.headerSide} />
          )}
          {title ? (
            <Text
              accessibilityRole="header"
              style={styles.title}
            >
              {title}
            </Text>
          ) : (
            <View style={styles.headerSide} />
          )}
          <View style={styles.headerSide}>{right}</View>
        </View>
      )}
      {content}
      {footer ? (
        <View
          style={[
            styles.footer,
            {
              paddingBottom: Math.max(insets.bottom, space.md),
              backgroundColor,
            },
          ]}
        >
          {footer}
        </View>
      ) : null}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: color.bg.app },
  header: {
    minHeight: size.touchMin,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: space.sm,
    paddingHorizontal: space.xl,
    paddingTop: space.sm,
  },
  headerSide: {
    width: size.touchMin,
    minHeight: size.touchMin,
    alignItems: "flex-end",
    justifyContent: "center",
  },
  title: {
    ...text.headerTitle,
    color: color.text.primary,
    flex: 1,
    textAlign: "center",
  },
  scrollContent: {
    flexGrow: 1,
    gap: space.lg,
    paddingHorizontal: space.xl,
    paddingTop: space.lg,
    paddingBottom: space.lg,
  },
  staticContent: {
    flex: 1,
    gap: space.lg,
    paddingHorizontal: space.xl,
    paddingTop: space.lg,
  },
  footer: {
    gap: space.md,
    paddingHorizontal: space.xl,
    paddingTop: space.md,
    backgroundColor: color.bg.app,
  },
});
