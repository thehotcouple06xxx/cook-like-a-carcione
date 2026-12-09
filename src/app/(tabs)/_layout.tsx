import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router/js-tabs';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSaved } from '@/state/store';
import { C, F } from '@/ui/theme';

type IconName = React.ComponentProps<typeof Ionicons>['name'];
const icon = (on: IconName, off: IconName) =>
  function TabIcon({ focused }: { focused: boolean }) {
    return <Ionicons name={focused ? on : off} size={24} color={focused ? C.accent : C.muted} />;
  };

export default function TabsLayout() {
  const { list, dayItems } = useSaved();
  const insets = useSafeAreaInsets();
  const onList = Object.keys(list).length;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: C.accent,
        tabBarInactiveTintColor: C.muted,
        tabBarStyle: { backgroundColor: C.black, borderTopColor: C.rule, height: 60 + insets.bottom, paddingTop: 4 },
        tabBarLabelStyle: { fontFamily: F.bodyBold, fontSize: 11 },
        tabBarAllowFontScaling: false,
        tabBarBadgeStyle: { backgroundColor: C.ember, color: C.ink },
        sceneStyle: { backgroundColor: C.paper },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Recipes', tabBarIcon: icon('book', 'book-outline') }} />
      <Tabs.Screen name="list" options={{ title: 'Shopping', tabBarIcon: icon('cart', 'cart-outline'), tabBarBadge: onList || undefined }} />
      <Tabs.Screen name="kitchen" options={{ title: 'What can I make?', tabBarLabel: 'Make', tabBarIcon: icon('restaurant', 'restaurant-outline') }} />
      <Tabs.Screen name="macros" options={{ title: 'Macros', tabBarIcon: icon('stats-chart', 'stats-chart-outline'), tabBarBadge: dayItems.length || undefined }} />
      <Tabs.Screen name="more" options={{ title: 'More', tabBarIcon: icon('ellipsis-horizontal-circle', 'ellipsis-horizontal-circle-outline') }} />
    </Tabs>
  );
}
