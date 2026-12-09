import { ScrollView, View, type ScrollViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { C, MAX_W } from './theme';

/** A scrolling page of panels, centred and capped in width on an iPad. */
export function Page({ children, top = true, ...rest }: ScrollViewProps & { top?: boolean }) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: C.paper }}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="interactive"
      automaticallyAdjustKeyboardInsets
      contentContainerStyle={{
        paddingTop: (top ? insets.top : 0) + 12,
        paddingBottom: insets.bottom + 32,
        paddingLeft: Math.max(16, insets.left),
        paddingRight: Math.max(16, insets.right),
      }}
      {...rest}>
      <View style={{ width: '100%', maxWidth: MAX_W, alignSelf: 'center', gap: 14 }}>{children}</View>
    </ScrollView>
  );
}
