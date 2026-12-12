import { Button } from "@/components/ui";
import {
  border,
  color,
  fontFamily,
  motion,
  radius,
  size,
  space,
  text,
} from "@/theme";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { BrandMark, Globe } from "../components";

const SLIDE_OFFSET_Y = -(space.lg + space.xxs);
const STAGGER_MS = motion.duration.fast;
const GLOBE_DELAY_MS = STAGGER_MS * 6;

const useSlideDownStyle = (order: number, reduceMotion: boolean) => {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(reduceMotion ? 0 : SLIDE_OFFSET_Y);

  useEffect(() => {
    const easing = Easing.bezier(...motion.easing.standard);

    if (reduceMotion) {
      translateY.set(0);
      opacity.set(0);
      opacity.set(withTiming(1, { duration: motion.duration.base, easing }));
      return;
    }

    const delayMs = order * STAGGER_MS;
    opacity.set(0);
    translateY.set(SLIDE_OFFSET_Y);

    opacity.set(
      withDelay(
        delayMs,
        withTiming(1, { duration: motion.duration.reveal, easing }),
      ),
    );
    translateY.set(
      withDelay(
        delayMs,
        withTiming(0, { duration: motion.duration.reveal, easing }),
      ),
    );
  }, [opacity, order, reduceMotion, translateY]);

  return useAnimatedStyle(() => ({
    opacity: opacity.get(),
    transform: [{ translateY: translateY.get() }],
  }));
};

export const WelcomeScreen = () => {
  const router = useRouter();
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const reduceMotion = useReducedMotion();

  const introStyle = useSlideDownStyle(0, reduceMotion);
  const descriptionStyle = useSlideDownStyle(1, reduceMotion);
  const primaryActionStyle = useSlideDownStyle(2, reduceMotion);
  const secondaryActionStyle = useSlideDownStyle(3, reduceMotion);

  const globeSize = Math.round(
    Math.min(windowWidth + space.huge, windowHeight * 0.5, size.globeCanvas),
  );

  const handleGetStarted = () => router.push("/(onboarding)/sign-up");
  const handleUnlock = () => router.push("/unlock");

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={["top", "bottom"]}
    >
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        bounces={false}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.globeArea}>
          <Globe
            sizePx={globeSize}
            delayMs={GLOBE_DELAY_MS}
          />
        </View>

        <View style={styles.content}>
          <Animated.View style={[styles.intro, introStyle]}>
            <BrandMark />
            <Text style={[text.displayLg, styles.title]}>
              Money that arrives.
            </Text>
          </Animated.View>

          <Animated.Text
            style={[text.bodyLg, styles.description, descriptionStyle]}
          >
            Send money across African borders with the rate shown upfront,
            tracked until it lands.
          </Animated.Text>

          <View style={styles.actions}>
            <Animated.View style={primaryActionStyle}>
              <Button
                label="Get started"
                onPress={handleGetStarted}
                variant="accent"
              />
            </Animated.View>

            <Animated.View style={secondaryActionStyle}>
              <Pressable
                onPress={handleUnlock}
                accessibilityRole="button"
                accessibilityLabel="I already have an account"
                style={({ pressed }) => [
                  styles.unlockButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.unlockLabel}>
                  I already have an account
                </Text>
              </Pressable>
            </Animated.View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: color.bg.dark },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "space-between",
    backgroundColor: color.bg.dark,
  },
  globeArea: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    paddingVertical: space.sm,
  },
  content: {
    paddingHorizontal: space.xxl,
    paddingBottom: space.xl,
    gap: space.xl,
  },
  intro: { gap: space.md },
  title: { color: color.text.onDark },
  description: { color: color.text.onDarkSecondary },
  actions: { gap: space.md, paddingTop: space.xs },
  unlockButton: {
    minHeight: size.buttonLg,
    borderRadius: radius.default,
    borderWidth: border.hairline,
    borderColor: color.border.onDark,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: space.xl,
  },
  unlockLabel: {
    ...text.bodyLg,
    fontFamily: fontFamily.bodyMedium,
    color: color.text.onDark,
  },
  pressed: { opacity: 0.84 },
});
