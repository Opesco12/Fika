import { StyleSheet, Text, View } from 'react-native';
import { Card, Screen } from '@/components/ui';
import { getFirstName } from '@/lib/profile/profileStore';
import { color, space, text } from '@/theme';

export type PlaceholderScreenProps = {
  title: string;
  purpose: string;
  phase: number;
  onBack?: () => void;
  userName?: string | null;
};

export const PlaceholderScreen = ({ title, purpose, phase, onBack, userName }: PlaceholderScreenProps) => (
  <Screen title={title} onBack={onBack}>
    <View style={styles.intro}>
      <Text style={styles.wordmark}>fika</Text>
      {userName ? <Text style={styles.greeting}>Welcome, {getFirstName(userName)}</Text> : null}
      <Text style={styles.tagline}>Money that arrives.</Text>
    </View>
    <Card>
      <Text accessibilityRole="header" style={styles.cardTitle}>Phase 1 foundation</Text>
      <Text style={styles.body}>{purpose}</Text>
      <Text style={styles.note}>This route is ready for Phase {phase} feature work.</Text>
    </Card>
  </Screen>
);

const styles = StyleSheet.create({
  intro: { gap: space.xs, paddingVertical: space.xxl },
  wordmark: { ...text.wordmark, color: color.text.primary },
  greeting: { ...text.rowTitle, color: color.text.primary },
  tagline: { ...text.bodyLg, color: color.text.secondary },
  cardTitle: { ...text.headerTitle, color: color.text.primary },
  body: { ...text.body, color: color.text.secondary },
  note: { ...text.caption, color: color.text.link },
});
