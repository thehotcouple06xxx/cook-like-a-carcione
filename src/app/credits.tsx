import { useRouter } from 'expo-router';
import { FlatList, Linking, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RECIPES } from '@/data/cookbook';
import { kit, PageHead, TextLink } from '@/ui/kit';
import { C, MAX_W } from '@/ui/theme';

const WITH_PHOTO = RECIPES.filter((r) => r.photoCredit);

export default function Credits() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <FlatList
      style={{ flex: 1, backgroundColor: C.paper }}
      contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: insets.bottom + 32, paddingHorizontal: Math.max(16, insets.left, insets.right), width: '100%', maxWidth: MAX_W, alignSelf: 'center' }}
      data={WITH_PHOTO}
      keyExtractor={(r) => r.id}
      initialNumToRender={20}
      ListHeaderComponent={
        <View style={{ gap: 12, marginBottom: 8 }}>
          <TextLink label="‹ Back" a11yLabel="Back" onPress={() => router.back()} />
          <PageHead
            kicker={`${WITH_PHOTO.length} photos`}
            title="Photo credits"
            sub="Every photo is an example photo, not from our kitchen: a free-to-share picture of the same kind of dish, cropped to fit. Thank you to each photographer."
          />
        </View>
      }
      renderItem={({ item: r }) => (
        <View style={s.row}>
          <Text style={kit.bold}>{r.title}</Text>
          <Text style={kit.hint}>
            Photo:{' '}
            <Text style={s.link} accessibilityRole="link" onPress={() => Linking.openURL(r.photoCredit!.src).catch(() => {})}>
              {r.photoCredit!.by}
            </Text>
            ,{' '}
            <Text style={s.link} accessibilityRole="link" onPress={() => Linking.openURL(r.photoCredit!.lurl).catch(() => {})}>
              {r.photoCredit!.lic}
            </Text>
          </Text>
        </View>
      )}
    />
  );
}

const s = StyleSheet.create({
  row: { paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.rule },
  link: { textDecorationLine: 'underline' },
});
