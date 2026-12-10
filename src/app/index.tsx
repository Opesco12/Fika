import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { color, space, text } from '@/theme';

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <View style={styles.content}>
        <Text style={styles.wordmark}>fika</Text>
        <Text style={styles.tagline}>Money that arrives.</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: color.bg.dark,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: space.xl,
  },
  wordmark: {
    fontSize: text.hero.fontSize,
    lineHeight: text.hero.lineHeight,
    letterSpacing: text.hero.letterSpacing,
    color: color.text.onDark,
  },
  tagline: {
    fontSize: text.bodyLg.fontSize,
    lineHeight: text.bodyLg.lineHeight,
    color: color.text.onDarkSecondary,
    marginTop: space.xs,
  },
});
