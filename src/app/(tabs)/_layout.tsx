import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router/js-tabs';
import { Text, type ColorValue } from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSaved } from '@/state/store';
import { useTextScale } from '@/ui/a11y';
import { C, CAP, F } from '@/ui/theme';

type IconName = React.ComponentProps<typeof Ionicons>['name'];
const icon = (on: IconName, off: IconName) =>
  function TabIcon({ focused }: { focused: boolean }) {
    return <Ionicons name={focused ? on : off} size={24} color={focused ? C.accent : C.muted} />;
  };
/** A tab's name follows the text size setting a little way, then stops so five still fit. */
function TabLabel({ color, position, children }: { color: ColorValue; position: string; children: string }) {
  return (
    <Text style={{ fontFamily: F.bodyBold, fontSize: 11, color, textAlign: 'center', marginStart: position === 'beside-icon' ? 12 : 0 }} maxFontSizeMultiplier={CAP.tight} numberOfLines={1}>
      {children}
    </Text>
  );
}
type LabelProps = Omit<React.ComponentProps<typeof TabLabel>, 'children'>;
const label = (text: string) =>
  function NamedTabLabel(p: LabelProps) {
    return <TabLabel {...p}>{text}</TabLabel>;
  };
/** What a screen reader says for a tab: its full name, what its badge counts, and where it is in the row. */
const spoken = (text: string, n: number) => `${text}, tab, ${n} of 5`;

export default function TabsLayout() {
  const { list, dayItems } = useSaved();
  const insets = useSafeAreaInsets();
  const onList = Object.keys(list).length;
  // Room for the taller tab names that larger text brings.
  const grow = Math.round((Math.min(useTextScale(), CAP.tight) - 1) * 14);
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: C.accent,
        tabBarInactiveTintColor: C.muted,
        tabBarStyle: { backgroundColor: C.black, borderTopColor: C.rule, height: 60 + grow + insets.bottom, paddingTop: 4 },
        tabBarLabel: TabLabel,
        // The badge keeps its size; the names above follow the text size up to their cap.
        tabBarAllowFontScaling: false,
        tabBarBadgeStyle: { backgroundColor: C.ember, color: C.ink },
        sceneStyle: { backgroundColor: C.paper },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Recipes', tabBarAccessibilityLabel: spoken('Recipes', 1), tabBarIcon: icon('book', 'book-outline') }} />
      <Tabs.Screen name="list" options={{ title: 'Shopping', tabBarAccessibilityLabel: spoken(onList ? `Shopping, ${onList} ${onList === 1 ? 'recipe' : 'recipes'} on the list` : 'Shopping', 2), tabBarIcon: icon('cart', 'cart-outline'), tabBarBadge: onList || undefined }} />
      <Tabs.Screen name="kitchen" options={{ title: 'What can I make?', tabBarLabel: label('Make'), tabBarAccessibilityLabel: spoken('What can I make?', 3), tabBarIcon: icon('restaurant', 'restaurant-outline') }} />
      <Tabs.Screen name="macros" options={{ title: 'Macros', tabBarAccessibilityLabel: spoken(dayItems.length ? `Macros, ${dayItems.length} logged today` : 'Macros', 4), tabBarIcon: icon('stats-chart', 'stats-chart-outline'), tabBarBadge: dayItems.length || undefined }} />
      <Tabs.Screen name="more" options={{ title: 'More', tabBarAccessibilityLabel: spoken('More', 5), tabBarIcon: icon('ellipsis-horizontal-circle', 'ellipsis-horizontal-circle-outline') }} />
    </Tabs>
  );
}
