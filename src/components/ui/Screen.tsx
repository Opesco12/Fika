import { color, size, space, text, type ScreenStatusBarStyle } from "@/theme";
import { useState, type ReactNode } from "react";
import {
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
} from "react-native";
import {
  KeyboardAvoidingView,
  KeyboardAwareScrollView,
  KeyboardStickyView,
} from "react-native-keyboard-controller";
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
  const [footerHeight, setFooterHeight] = useState(0);
  const footerPaddingBottom = Math.max(insets.bottom, space.md);
  const handleFooterLayout = (event: LayoutChangeEvent) => {
    setFooterHeight(event.nativeEvent.layout.height);
  };

  const content = scroll ? (
    <KeyboardAwareScrollView
      contentContainerStyle={styles.scrollContent}
      // Clears the iOS tab bar and home indicator; the top is already handled by SafeAreaView.
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
      // Scrolls the focused field above the keyboard and, when there is one, above the footer riding on it.
      bottomOffset={(footer ? footerHeight : 0) + space.md}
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
    </KeyboardAwareScrollView>
  ) : (
    <View style={styles.staticContent}>{children}</View>
  );

  const footerView = footer ? (
    <View
      onLayout={handleFooterLayout}
      style={[
        styles.footer,
        { paddingBottom: footerPaddingBottom, backgroundColor },
      ]}
    >
      {footer}
    </View>
  ) : null;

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
      {scroll ? (
        <>
          {content}
          {footerView ? (
            // Rides on top of the keyboard; drops the home-indicator padding while open so it sits just above the keys.
            <KeyboardStickyView
              offset={{ closed: 0, opened: footerPaddingBottom - space.md }}
            >
              {footerView}
            </KeyboardStickyView>
          ) : null}
        </>
      ) : (
        <KeyboardAvoidingView
          behavior="padding"
          style={styles.avoider}
        >
          {content}
          {footerView}
        </KeyboardAvoidingView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: color.bg.app },
  avoider: { flex: 1 },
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
