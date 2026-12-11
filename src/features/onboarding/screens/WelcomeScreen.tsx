import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Canvas, Circle, Path, Skia } from '@shopify/react-native-skia';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { StatusBar } from 'expo-status-bar';
import { Button } from '@/components/ui';
import { preferences } from '@/lib/storage';
import { color, fontFamily, motion, palette, radius, size, space, text } from '@/theme';
import { Globe } from '../components/Globe';

const logoSize = size.icon.lg + space.sm;

const BrandMark = () => {
  const route = Skia.PathBuilder.Make();
  route.moveTo(logoSize * 0.22, logoSize * 0.66);
  route.cubicTo(logoSize * 0.35, logoSize * 0.24, logoSize * 0.63, logoSize * 0.23, logoSize * 0.79, logoSize * 0.38);

  return (
    <View style={styles.brand} accessible={false}>
      <Canvas style={{ width: logoSize, height: logoSize }}>
        <Circle
          cx={logoSize / 2}
          cy={logoSize / 2}
          r={logoSize / 2 - size.globeDot}
          color={color.accent.default}
          style="stroke"
          strokeWidth={size.globeDot * 2}
        />
        <Path path={route.build()} color={palette.white} style="stroke" strokeWidth={size.globeDot * 2} strokeCap="round" />
        <Circle cx={logoSize * 0.79} cy={logoSize * 0.38} r={size.globeDot * 1.2} color={palette.white} />
      </Canvas>
      <Text style={text.wordmark}>fika</Text>
    </View>
  );
};

export const WelcomeScreen = () => {
  const router = useRouter();
  const { width: windowWidth } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const hasSeenAnimation = preferences.get('hasSeenWelcomeAnimation') ?? false;
  const animateFirstRun = !hasSeenAnimation && !reduceMotion;
  const fadeFirstRun = !hasSeenAnimation && reduceMotion;

  useEffect(() => {
    if (!hasSeenAnimation) preferences.set('hasSeenWelcomeAnimation', true);
  }, [hasSeenAnimation]);

  const handleGetStarted = () => router.push('/(onboarding)/sign-up');
  const handleUnlock = () => router.push('/unlock');
  const contentEntry = fadeFirstRun ? FadeIn.duration(motion.duration.base) : undefined;
  const introEntry = animateFirstRun
    ? FadeInDown.duration(motion.duration.reveal).delay(motion.duration.reveal + motion.duration.fast * 2)
    : contentEntry;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="light" />
      <View style={styles.screen}>
        <View style={styles.globeArea}>
          <View style={[styles.globeFrame, { width: Math.min(windowWidth + space.huge * 2, size.globeCanvas) }]}>
            <Globe animate={animateFirstRun} fadeOnMount={fadeFirstRun} />
          </View>
        </View>

        <View style={styles.content}>
          <Animated.View entering={introEntry} style={styles.intro}>
            <BrandMark />
            <Text style={[text.displayLg, styles.title]}>Money that arrives.</Text>
          </Animated.View>

          <Animated.Text
            entering={animateFirstRun ? FadeInDown.duration(motion.duration.reveal).delay(motion.duration.reveal + motion.duration.fast * 3) : contentEntry}
            style={[text.bodyLg, styles.description]}
          >
            Send money across African borders with the rate shown upfront, tracked until it lands.
          </Animated.Text>

          <Animated.View
            entering={animateFirstRun ? FadeInDown.duration(motion.duration.reveal).delay(motion.duration.reveal + motion.duration.fast * 4) : contentEntry}
            style={styles.actions}
          >
            <Button label="Get started" onPress={handleGetStarted} variant="accent" />
            <Pressable
              onPress={handleUnlock}
              accessibilityRole="button"
              accessibilityLabel="I already have an account"
              style={({ pressed }) => [styles.unlockButton, pressed && styles.pressed]}
            >
              <Text style={styles.unlockLabel}>I already have an account</Text>
            </Pressable>
          </Animated.View>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: color.bg.dark },
  screen: { flex: 1, backgroundColor: color.bg.dark },
  globeArea: { flex: 1.15, alignItems: 'center', justifyContent: 'center', overflow: 'visible' },
  globeFrame: { alignItems: 'center', justifyContent: 'center' },
  content: { paddingHorizontal: space.xxl, paddingBottom: space.lg, gap: space.xxl },
  intro: { gap: space.lg },
  brand: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  title: { color: color.text.onDark },
  description: { color: color.text.onDarkSecondary },
  actions: { gap: space.md },
  unlockButton: {
    minHeight: size.buttonLg,
    borderRadius: radius.default,
    borderWidth: 1,
    borderColor: color.border.onDark,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.xl,
  },
  unlockLabel: { ...text.bodyLg, fontFamily: fontFamily.bodyMedium, color: color.text.onDark },
  pressed: { opacity: 0.84 },
});
