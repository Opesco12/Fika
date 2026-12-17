import {
  defaultAutoLockSeconds,
  getAutoLockSeconds,
  holdPendingRoute,
  hydrateSession,
  lockSession,
  useSessionStore,
} from "@/lib/auth";
import { usePreferencesStore } from "@/lib/preferences";
import { useProfileStore } from "@/lib/profile/profileStore";
import { resetLegacyDataIfNeeded } from "@/lib/storage";
import { color, space, statusBarStyleForBackground } from "@/theme";
import { Inter_400Regular } from "@expo-google-fonts/inter/400Regular";
import { Inter_500Medium } from "@expo-google-fonts/inter/500Medium";
import { Inter_600SemiBold } from "@expo-google-fonts/inter/600SemiBold";
import { SpaceGrotesk_500Medium } from "@expo-google-fonts/space-grotesk/500Medium";
import { SpaceGrotesk_600SemiBold } from "@expo-google-fonts/space-grotesk/600SemiBold";
import { SpaceGrotesk_700Bold } from "@expo-google-fonts/space-grotesk/700Bold";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import {
  Stack,
  useGlobalSearchParams,
  usePathname,
  useRouter,
} from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { ActivityIndicator, AppState, StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";

void SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

const routeWithSearchParams = (
  pathname: string,
  params: Record<string, string | string[] | undefined>,
): string => {
  const query = Object.entries(params)
    .flatMap(([key, value]) => {
      const values = Array.isArray(value) ? value : [value];
      return values
        .filter((item): item is string => typeof item === "string")
        .map(
          (item) => `${encodeURIComponent(key)}=${encodeURIComponent(item)}`,
        );
    })
    .join("&");
  return query ? `${pathname}?${query}` : pathname;
};

const RootLayout = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useGlobalSearchParams();
  const status = useSessionStore((state) => state.status);
  const onboardingStep = useSessionStore((state) => state.onboardingStep);
  const [authReady, setAuthReady] = useState(false);
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    SpaceGrotesk_500Medium,
    SpaceGrotesk_600SemiBold,
    SpaceGrotesk_700Bold,
  });
  const fontsReady = fontsLoaded || Boolean(fontError);

  useEffect(() => {
    let isMounted = true;
    void resetLegacyDataIfNeeded()
      .then(() => {
        useProfileStore.getState().hydrate();
        usePreferencesStore.getState().hydrate();
        return hydrateSession();
      })
      .catch(async () => {
        useProfileStore.getState().hydrate();
        usePreferencesStore.getState().hydrate();
        await hydrateSession().catch(() => undefined);
      })
      .finally(() => {
        if (isMounted) setAuthReady(true);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (fontsReady && authReady) void SplashScreen.hideAsync();
  }, [authReady, fontsReady]);

  const currentRoute = routeWithSearchParams(pathname, searchParams);

  useEffect(() => {
    if (status !== "locked" || pathname === "/unlock" || pathname === "/")
      return;
    holdPendingRoute(currentRoute);
    router.replace("/unlock");
  }, [currentRoute, pathname, router, status]);

  useEffect(() => {
    let backgroundedAt: number | undefined;
    const subscription = AppState.addEventListener("change", (nextState) => {
      if (nextState === "active") {
        const elapsedSeconds =
          backgroundedAt === undefined
            ? 0
            : (Date.now() - backgroundedAt) / 1000;
        const autoLockSeconds = getAutoLockSeconds() ?? defaultAutoLockSeconds;
        if (
          backgroundedAt !== undefined &&
          autoLockSeconds > 0 &&
          elapsedSeconds >= autoLockSeconds &&
          useSessionStore.getState().status === "unlocked"
        ) {
          if (pathname !== "/" && pathname !== "/unlock")
            holdPendingRoute(currentRoute);
          lockSession();
        }
        backgroundedAt = undefined;
        return;
      }

      if (backgroundedAt === undefined) backgroundedAt = Date.now();
    });

    return () => subscription.remove();
  }, [currentRoute, pathname]);

  if (!fontsReady || !authReady || status === "loading") {
    return (
      <View style={styles.loading}>
        <StatusBar
          style={statusBarStyleForBackground(color.bg.dark)}
          animated
        />
        <ActivityIndicator color={color.accent.default} />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <KeyboardProvider>
          <StatusBar
            style={statusBarStyleForBackground(color.bg.app)}
            animated
          />
          <QueryClientProvider client={queryClient}>
            <BottomSheetModalProvider>
              <Stack
                screenOptions={{
                  headerShown: false,
                  contentStyle: { backgroundColor: color.bg.app },
                }}
              >
                <Stack.Screen name="index" />
                <Stack.Protected
                  guard={
                    status === "signedOut" ||
                    (status === "unlocked" && onboardingStep !== "complete")
                  }
                  redirectTo={status === "locked" ? "/unlock" : "/(tabs)/home"}
                >
                  <Stack.Screen name="(onboarding)" />
                </Stack.Protected>
                <Stack.Protected
                  guard={status === "locked"}
                  redirectTo={status === "signedOut" ? "/" : "/(tabs)/home"}
                >
                  <Stack.Screen name="unlock" />
                </Stack.Protected>
                <Stack.Protected
                  guard={status === "unlocked" && onboardingStep === "complete"}
                  redirectTo={
                    status === "locked"
                      ? "/unlock"
                      : status === "signedOut"
                        ? "/"
                        : "/(onboarding)/biometrics"
                  }
                >
                  <Stack.Screen name="(tabs)" />
                  <Stack.Screen name="notifications" />
                  <Stack.Screen name="dev/ui" />
                  <Stack.Screen name="send/add-recipient" />
                  <Stack.Screen name="send/confirm" />
                  <Stack.Screen name="send/recipients" />
                  <Stack.Screen name="send/sent" />
                  <Stack.Screen name="send/amount" />
                  <Stack.Screen name="send/review" />
                  <Stack.Screen name="transfers/[id]" />
                  <Stack.Screen name="transfers/[id]/receipt" />
                  <Stack.Screen name="wallet/add" />
                  <Stack.Screen name="wallet/convert" />
                  <Stack.Screen name="wallet/request" />
                  <Stack.Screen name="verify" />
                  <Stack.Screen name="verify/id" />
                  <Stack.Screen name="verify/selfie" />
                  <Stack.Screen name="verify/status" />
                </Stack.Protected>
              </Stack>
            </BottomSheetModalProvider>
          </QueryClientProvider>
        </KeyboardProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
};

export default RootLayout;

const styles = StyleSheet.create({
  root: { flex: 1 },
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: color.bg.dark,
    padding: space.xl,
  },
});
