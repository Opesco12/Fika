import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Avatar, Icon, IconButton, Sheet } from '@/components/ui';
import type { Contact } from '@/lib/api';
import { currencies } from '@/lib/money';
import { getInitials } from '@/lib/utils';
import { border, color, radius, size, space, text } from '@/theme';

export type ContactPickerSheetProps = {
  visible: boolean;
  contacts: readonly Contact[];
  selectedId: string;
  onSelect: (contact: Contact) => void;
  onClose: () => void;
};

export const ContactPickerSheet = ({ visible, contacts, selectedId, onSelect, onClose }: ContactPickerSheetProps) => (
  <Sheet visible={visible} onClose={onClose}>
    <View style={styles.header}>
      <Text accessibilityRole="header" style={styles.title}>
        Request from
      </Text>
      <IconButton icon="close" accessibilityLabel="Close contact picker" onPress={onClose} />
    </View>
    <View accessibilityRole="radiogroup" accessibilityLabel="Contacts" style={styles.list}>
      {contacts.map((contact) => {
        const isSelected = contact.id === selectedId;
        const country = currencies[contact.currency].country;
        const status = contact.onFika ? 'On Fika' : 'Gets a payment link';
        return (
          <Pressable
            key={contact.id}
            onPress={() => onSelect(contact)}
            accessibilityRole="radio"
            accessibilityState={{ selected: isSelected, checked: isSelected }}
            accessibilityLabel={`${contact.name}, ${country}, ${status}`}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
          >
            <Avatar initials={getInitials(contact.name)} />
            <View style={styles.copy}>
              <Text style={styles.name}>{contact.name}</Text>
              <Text style={styles.meta}>
                {country} · {status}
              </Text>
            </View>
            <View style={[styles.mark, isSelected && styles.markSelected]}>
              {isSelected ? <Icon name="success" size={size.icon.sm} color={color.text.onDark} variant="Bold" /> : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  </Sheet>
);

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md },
  title: { ...text.headerTitle, color: color.text.primary, flex: 1 },
  list: { flexShrink: 1 },
  row: {
    minHeight: size.rowMinHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingVertical: space.sm,
    borderBottomWidth: border.hairline,
    borderBottomColor: color.border.divider,
  },
  copy: { flex: 1, minWidth: 0, gap: space.xxs },
  name: { ...text.rowTitle, color: color.text.primary },
  meta: { ...text.caption, color: color.text.secondary },
  mark: {
    width: size.selectionMark,
    height: size.selectionMark,
    borderRadius: radius.full,
    borderWidth: border.focus,
    borderColor: color.border.pending,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markSelected: { backgroundColor: color.surface.inverse, borderColor: color.surface.inverse },
  pressed: { opacity: 0.72 },
});
