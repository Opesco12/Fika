import { color, radius, size, space } from "@/theme";
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetView,
  type BottomSheetBackdropProps,
} from "@gorhom/bottom-sheet";
import {
  useEffect,
  useMemo,
  useRef,
  type ComponentRef,
  type ReactNode,
} from "react";
import { Keyboard, StyleSheet, useWindowDimensions, View } from "react-native";
import { ReduceMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export type SheetProps = {
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
  snapPoints?: (string | number)[];
  dismissible?: boolean;
};

const renderDismissibleBackdrop = (props: BottomSheetBackdropProps) => (
  <BottomSheetBackdrop
    {...props}
    appearsOnIndex={0}
    disappearsOnIndex={-1}
    pressBehavior="close"
    opacity={1}
    style={[props.style, styles.backdrop]}
  />
);

const renderLockedBackdrop = (props: BottomSheetBackdropProps) => (
  <BottomSheetBackdrop
    {...props}
    appearsOnIndex={0}
    disappearsOnIndex={-1}
    pressBehavior="none"
    opacity={1}
    style={[props.style, styles.backdrop]}
  />
);

const SheetHandle = () => (
  <View style={styles.handleWrap}>
    <View style={styles.handle} />
  </View>
);

export const Sheet = ({
  visible,
  onClose,
  children,
  snapPoints,
  dismissible = true,
}: SheetProps) => {
  const { height: windowHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const sheetRef = useRef<ComponentRef<typeof BottomSheetModal>>(null);
  const isPresentedRef = useRef(false);
  const isDismissingProgrammaticallyRef = useRef(false);

  const hasExplicitSnapPoints = Boolean(snapPoints && snapPoints.length > 0);
  const enableDynamicSizing = !hasExplicitSnapPoints;
  const maxDynamicContentSize = Math.round(
    windowHeight * size.sheetMaxHeightRatio,
  );

  const contentStyle = useMemo(
    () => [
      enableDynamicSizing ? styles.content : styles.contentFixed,
      { paddingBottom: Math.max(insets.bottom, space.xl) },
    ],
    [enableDynamicSizing, insets.bottom],
  );

  useEffect(() => {
    if (visible && !isPresentedRef.current) {
      Keyboard.dismiss();
      isDismissingProgrammaticallyRef.current = false;
      isPresentedRef.current = true;
      sheetRef.current?.present();
    } else if (!visible && isPresentedRef.current) {
      Keyboard.dismiss();
      isDismissingProgrammaticallyRef.current = true;
      isPresentedRef.current = false;
      sheetRef.current?.dismiss();
    }
  }, [visible]);

  const handleDismiss = () => {
    const wasProgrammatic = isDismissingProgrammaticallyRef.current;
    isDismissingProgrammaticallyRef.current = false;
    isPresentedRef.current = false;
    if (!wasProgrammatic) {
      onClose();
    }
  };

  return (
    <BottomSheetModal
      ref={sheetRef}
      index={0}
      snapPoints={hasExplicitSnapPoints ? snapPoints : undefined}
      enableDynamicSizing={enableDynamicSizing}
      maxDynamicContentSize={maxDynamicContentSize}
      enablePanDownToClose={dismissible}
      enableBlurKeyboardOnGesture
      keyboardBehavior="interactive"
      keyboardBlurBehavior="restore"
      android_keyboardInputMode="adjustResize"
      onDismiss={handleDismiss}
      backdropComponent={
        dismissible ? renderDismissibleBackdrop : renderLockedBackdrop
      }
      handleComponent={SheetHandle}
      backgroundStyle={styles.background}
      accessible={false}
      overrideReduceMotion={ReduceMotion.System}
    >
      <BottomSheetView
        accessibilityViewIsModal
        style={contentStyle}
      >
        {children}
      </BottomSheetView>
    </BottomSheetModal>
  );
};

const styles = StyleSheet.create({
  backdrop: { backgroundColor: color.bg.overlay },
  background: {
    backgroundColor: color.surface.card,
    borderTopLeftRadius: radius.default,
    borderTopRightRadius: radius.default,
  },
  handleWrap: {
    alignItems: "center",
    paddingTop: space.md,
    paddingBottom: space.xs,
  },
  handle: {
    width: size.sheetHandleWidth,
    height: size.sheetHandleHeight,
    borderRadius: radius.full,
    backgroundColor: color.surface.sheetHandle,
  },
  content: {
    paddingHorizontal: space.xl,
    gap: space.lg,
  },
  contentFixed: {
    flex: 1,
    paddingHorizontal: space.xl,
    gap: space.lg,
  },
});
