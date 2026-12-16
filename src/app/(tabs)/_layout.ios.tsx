import { useSendDraftStore } from "@/features/send";
import { color } from "@/theme";
import { useRouter } from "expo-router";
import { NativeTabs, type SFSymbolIcon } from "expo-router/native-tabs";

/**
 * iOS uses the system tab bar (Liquid Glass on iOS 26), which works in Expo Go.
 * Its icons are SF Symbols: the one place Iconsax isn't used, because the native bar can't draw SVGs.
 * Android and web use the JS tab bar in `_layout.tsx`.
 */
type SFSymbol = Extract<SFSymbolIcon["sf"], string>;
type TabConfig = {
  name: string;
  title: string;
  icon: SFSymbol;
  selectedIcon: SFSymbol;
};

const tabs: TabConfig[] = [
  { name: "home", title: "Home", icon: "house", selectedIcon: "house.fill" },
  {
    name: "send",
    title: "Send",
    icon: "arrow.up.circle",
    selectedIcon: "arrow.up.circle.fill",
  },
  {
    name: "activity",
    title: "Activity",
    icon: "list.bullet.rectangle.portrait",
    selectedIcon: "list.bullet.rectangle.portrait.fill",
  },
  {
    name: "profile",
    title: "Profile",
    icon: "person",
    selectedIcon: "person.fill",
  },
];

const TabsLayout = () => {
  const router = useRouter();

  return (
    <NativeTabs
      tintColor={color.text.primary}
      screenListeners={({ route }) => ({
        // Send is a flow, not a tab. The trigger is `disabled` so the bar never selects it,
        // but the press still arrives here (isPrevented) and opens the flow on top.
        tabPress: () => {
          if (route.name === "send") {
            useSendDraftStore.getState().startFlow();
            router.push("/send/amount");
          }
        },
      })}
    >
      {tabs.map((tab) => (
        <NativeTabs.Trigger
          key={tab.name}
          name={tab.name}
          disabled={tab.name === "send"}
          accessibilityLabel={tab.title}
        >
          <NativeTabs.Trigger.Icon
            sf={{ default: tab.icon, selected: tab.selectedIcon }}
          />
          <NativeTabs.Trigger.Label>{tab.title}</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
      ))}
    </NativeTabs>
  );
};

export default TabsLayout;
