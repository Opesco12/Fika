import { StyleSheet, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { Tabs, type BottomTabNavigationOptions } from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, type IconName } from '@/components/ui';
import { border, color, fontFamily, size, space, text } from '@/theme';

/** Tab labels stay legible at large Dynamic Type sizes without overflowing the fixed-height bar. */
const tabLabelMaxScale = 1.3;

type TabConfig = { name: string; title: string; icon: IconName };

const tabs: TabConfig[] = [
  { name: 'home', title: 'Home', icon: 'home' },
  { name: 'send', title: 'Send', icon: 'send' },
  { name: 'activity', title: 'Activity', icon: 'activity' },
  { name: 'profile', title: 'Profile', icon: 'profile' },
];

const tabOptions = ({ title, icon }: TabConfig): BottomTabNavigationOptions => ({
  title,
  tabBarAccessibilityLabel: title,
  tabBarIcon: ({ focused }) => (
    <Icon
      name={icon}
      size={size.icon.lg}
      variant={focused ? 'Bold' : 'Linear'}
      color={focused ? color.text.primary : color.text.secondary}
    />
  ),
  tabBarLabel: ({ focused }) => (
    <Text
      maxFontSizeMultiplier={tabLabelMaxScale}
      numberOfLines={1}
      style={[styles.label, focused ? styles.labelActive : styles.labelInactive]}
    >
      {title}
    </Text>
  ),
});

const TabsLayout = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const bottomPadding = Math.max(insets.bottom, space.sm);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
        tabBarStyle: [styles.bar, { height: space.sm + size.buttonMd + bottomPadding, paddingBottom: bottomPadding }],
        tabBarItemStyle: styles.item,
      }}
    >
      {tabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={tabOptions(tab)}
          listeners={
            tab.name === 'send'
              ? {
                  // Send is a flow, not a tab: open it on top so Back returns to the tab the user was on.
                  tabPress: (event) => {
                    event.preventDefault();
                    router.push('/send/amount');
                  },
                }
              : undefined
          }
        />
      ))}
    </Tabs>
  );
};

const styles = StyleSheet.create({
  bar: {
    backgroundColor: color.surface.card,
    borderTopColor: color.border.default,
    borderTopWidth: border.hairline,
    paddingTop: space.sm,
    paddingHorizontal: space.md,
    elevation: 0,
    shadowOpacity: 0,
  },
  item: {
    minHeight: size.touchMin,
    gap: space.xs,
  },
  label: {
    ...text.tabLabel,
  },
  labelActive: {
    fontFamily: fontFamily.bodySemibold,
    color: color.text.primary,
  },
  labelInactive: {
    color: color.text.secondary,
  },
});

export default TabsLayout;
