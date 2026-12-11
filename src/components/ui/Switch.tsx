import { Pressable, StyleSheet, Text, View } from 'react-native';
import { color, radius, shadow, size, space, text } from '@/theme';

export type SwitchProps = {
  value: boolean;
  onValueChange: (value: boolean) => void;
  label: string;
  disabled?: boolean;
};

export const Switch = ({ value, onValueChange, label, disabled = false }: SwitchProps) => (
  <Pressable
    onPress={() => onValueChange(!value)}
    disabled={disabled}
    accessibilityRole="switch"
    accessibilityLabel={label}
    accessibilityState={{ checked: value, disabled }}
    style={({ pressed }) => [styles.row, pressed && !disabled && styles.pressed, disabled && styles.disabled]}
  >
    <Text style={styles.label}>{label}</Text>
    <View style={[styles.track, value ? styles.trackOn : styles.trackOff]}>
      <View style={[styles.thumb, value ? styles.thumbOn : styles.thumbOff]} />
    </View>
  </Pressable>
);

const styles = StyleSheet.create({
  row: { minHeight: size.touchMin, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.lg },
  label: { ...text.body, color: color.text.primary, flex: 1 },
  track: { width: size.switchTrackWidth, height: size.switchTrackHeight, borderRadius: radius.full, justifyContent: 'center', padding: space.xxs },
  trackOn: { backgroundColor: color.switch.on },
  trackOff: { backgroundColor: color.switch.off },
  thumb: { width: size.switchThumb, height: size.switchThumb, borderRadius: radius.full, backgroundColor: color.switch.thumb, ...shadow.thumb },
  thumbOn: { alignSelf: 'flex-end' },
  thumbOff: { alignSelf: 'flex-start' },
  pressed: { opacity: 0.82 },
  disabled: { opacity: 0.5 },
});
