import { ScrollView, Pressable, StyleSheet, Text } from 'react-native';
import { border, color, radius, size, space, text } from '@/theme';

export type FilterOption = { label: string; value: string };
export type FilterChipsProps = {
  options: FilterOption[];
  value: string;
  onChange: (value: string) => void;
  accessibilityLabel?: string;
};

export const FilterChips = ({ options, value, onChange, accessibilityLabel = 'Filters' }: FilterChipsProps) => (
  <ScrollView horizontal showsHorizontalScrollIndicator={false} accessibilityLabel={accessibilityLabel} contentContainerStyle={styles.list}>
    {options.map((option) => {
      const selected = option.value === value;
      return (
        <Pressable
          key={option.value}
          onPress={() => onChange(option.value)}
          accessibilityRole="button"
          accessibilityLabel={option.label}
          accessibilityState={{ selected }}
          style={({ pressed }) => [styles.chip, selected && styles.selected, pressed && styles.pressed]}
        >
          <Text style={[text.label, styles.label, selected && styles.selectedLabel]}>{option.label}</Text>
        </Pressable>
      );
    })}
  </ScrollView>
);

const styles = StyleSheet.create({
  list: { gap: space.sm, paddingVertical: space.xxs },
  chip: { minHeight: size.touchMin, borderRadius: radius.default, paddingHorizontal: space.lg, justifyContent: 'center', backgroundColor: color.surface.card, borderWidth: border.hairline, borderColor: color.border.default },
  selected: { backgroundColor: color.button.primaryBg, borderColor: color.button.primaryBg },
  label: { color: color.text.primary },
  selectedLabel: { color: color.button.primaryFg },
  pressed: { opacity: 0.78 },
});
