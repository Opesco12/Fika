import { StyleSheet, Text, View } from 'react-native';
import { Avatar, IconButton } from '@/components/ui';
import { color, space, text } from '@/theme';

export type HomeHeaderProps = {
  /** "Good morning" or, first time, "Welcome to Fika". */
  greeting: string;
  firstName: string;
  initials: string;
  onNotifications?: () => void;
};

export const HomeHeader = ({ greeting, firstName, initials, onNotifications }: HomeHeaderProps) => (
  <View style={styles.header}>
    <View accessible accessibilityRole="header" accessibilityLabel={`${greeting}, ${firstName}`} style={styles.identity}>
      <Avatar initials={initials} tone="brand" />
      <View style={styles.copy}>
        <Text style={styles.greeting}>{greeting}</Text>
        <Text style={styles.name} numberOfLines={1}>
          {firstName}
        </Text>
      </View>
    </View>
    {onNotifications ? <IconButton icon="notification" accessibilityLabel="Notifications" onPress={onNotifications} /> : null}
  </View>
);

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md },
  identity: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.md },
  copy: { flex: 1, minWidth: 0, gap: space.xxs },
  greeting: { ...text.caption, color: color.text.secondary },
  name: { ...text.headerTitle, color: color.text.primary },
});
