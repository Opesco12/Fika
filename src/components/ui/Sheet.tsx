import { useEffect, useRef, type ComponentRef, type ReactNode } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { BottomSheetBackdrop, BottomSheetModal, type BottomSheetBackdropProps } from '@gorhom/bottom-sheet';
import { ReduceMotion } from 'react-native-reanimated';
import { FullWindowOverlay } from 'react-native-screens';
import { color, radius, size, space } from '@/theme';

export type SheetProps = {
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
  snapPoints?: (string | number)[];
};

const renderBackdrop = (props: BottomSheetBackdropProps) => (
  <BottomSheetBackdrop
    {...props}
    appearsOnIndex={0}
    disappearsOnIndex={-1}
    pressBehavior="close"
    opacity={1}
    style={[props.style, styles.backdrop]}
  />
);

const SheetHandle = () => <View style={styles.handleWrap}><View style={styles.handle} /></View>;
const IOSSheetOverlay = ({ children }: { children?: ReactNode }) => <FullWindowOverlay>{children}</FullWindowOverlay>;

export const Sheet = ({ visible, onClose, children, snapPoints = [size.sheetSnapPoint] }: SheetProps) => {
  const sheetRef = useRef<ComponentRef<typeof BottomSheetModal>>(null);
  const hasBeenPresented = useRef(false);

  useEffect(() => {
    if (visible) {
      hasBeenPresented.current = true;
      sheetRef.current?.present();
    } else if (hasBeenPresented.current) {
      hasBeenPresented.current = false;
      sheetRef.current?.dismiss();
    }
  }, [visible]);

  return (
    <BottomSheetModal
      ref={sheetRef}
      index={0}
      snapPoints={snapPoints}
      enablePanDownToClose
      enableDynamicSizing
      onDismiss={onClose}
      backdropComponent={renderBackdrop}
      handleComponent={SheetHandle}
      backgroundStyle={styles.background}
      accessible
      accessibilityRole="dialog"
      containerComponent={Platform.OS === 'ios' ? IOSSheetOverlay : undefined}
      overrideReduceMotion={ReduceMotion.System}
    >
      <View style={styles.content}>{children}</View>
    </BottomSheetModal>
  );
};

const styles = StyleSheet.create({
  backdrop: { backgroundColor: color.bg.overlay },
  background: { backgroundColor: color.surface.card, borderTopLeftRadius: radius.default, borderTopRightRadius: radius.default },
  handleWrap: { alignItems: 'center', paddingTop: space.md, paddingBottom: space.xs },
  handle: { width: size.sheetHandleWidth, height: size.sheetHandleHeight, borderRadius: radius.full, backgroundColor: color.surface.sheetHandle },
  content: { flex: 1, paddingHorizontal: space.xl, paddingBottom: space.xl, gap: space.lg },
});
