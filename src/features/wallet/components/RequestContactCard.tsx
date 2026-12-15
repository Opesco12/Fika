import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Avatar } from '@/components/ui';
import type { Contact } from '@/lib/api';
import { currencies } from '@/lib/money';
import { getInitials } from '@/lib/utils';
import { border, color, fontFamily, radius, space, text } from '@/theme';

export type RequestContactCardProps = { contact: Contact; onChange: () => void };

export const RequestContactCard = ({ contact, onChange }: RequestContactCardProps) => {
  const country = currencies[contact.currency].country;
  return (
    <Pressable
      onPress={onChange}
      accessibilityRole="button"
      accessibilityLabel={`Request from ${contact.name}, ${country}`}
      accessibilityHint="Choose someone else"
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Avatar initials={getInitials(contact.name)} />
      </View>
      <View style={styles.copy}>
        <Text style={styles.caption}>Request from</Text>
        <Text style={styles.name}>
          {contact.name} · {country}
        </Text>
      </View>
      <Text style={styles.change}>Change</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingVertical: space.md,
    paddingHorizontal: space.md,
    borderRadius: radius.default,
    borderWidth: border.hairline,
    borderColor: color.border.default,
    backgroundColor: color.surface.card,
  },
  copy: { flex: 1, minWidth: 0, gap: space.xxs },
  caption: { ...text.caption, color: color.text.secondary },
  name: { ...text.rowTitle, color: color.text.primary },
  change: { ...text.label, fontFamily: fontFamily.bodySemibold, color: color.text.link },
  pressed: { opacity: 0.72 },
});
