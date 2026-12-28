import { Image } from 'expo-image';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { timeRange } from '@/core/families';
import type { Recipe } from '@/core/types';
import { photoFor } from '@/data/cookbook';
import { useTextScale } from './a11y';
import { C, CAP, F } from './theme';

/** One card standing for several versions of a dish. The edges behind it show it is a stack. */
export const FamilyCard = memo(function FamilyCard({ name, recipes, width, onOpen }: { name: string; recipes: readonly Recipe[]; width?: number; onOpen: (name: string) => void }) {
  const n = recipes.length;
  const times = timeRange(recipes);
  const names = recipes.slice(0, 3).map((r) => r.title);
  const large = useTextScale() > 1.15;
  return (
    <View style={[width ? { width } : null, s.wrap]}>
      <View style={[s.edge, s.edge2]} />
      <View style={s.edge} />
      <Pressable
        onPress={() => onOpen(name)}
        accessibilityRole="button"
        accessibilityLabel={`${name}, ${n} ways to make it. ${times}`}
        accessibilityHint="Shows every version"
        style={({ pressed }) => [s.card, pressed && { opacity: 0.85 }]}>
        <View>
          <Image source={photoFor(recipes.find((x) => photoFor(x)) ?? recipes[0])} style={s.photo} contentFit="cover" transition={150} accessible={false} />
          <View style={s.badge}>
            <Text style={s.badgeText} maxFontSizeMultiplier={CAP.tight}>
              {n} WAYS
            </Text>
          </View>
        </View>
        <View style={s.body}>
          <Text style={s.kicker} numberOfLines={large ? undefined : 1} maxFontSizeMultiplier={CAP.chrome}>
            Several ways to make it
          </Text>
          <Text style={s.title} numberOfLines={large ? undefined : 3} maxFontSizeMultiplier={CAP.chrome}>
            {name}
          </Text>
          {times ? (
            <Text style={s.meta} numberOfLines={large ? undefined : 2} maxFontSizeMultiplier={CAP.chrome}>
              {times}
            </Text>
          ) : null}
          <Text style={s.names} numberOfLines={large ? 3 : 2} maxFontSizeMultiplier={CAP.chrome}>
            {names.join(' · ')}
            {n > 3 ? ` · +${n - 3}` : ''}
          </Text>
        </View>
      </Pressable>
    </View>
  );
});

const s = StyleSheet.create({
  wrap: { paddingTop: 10 },
  edge: { position: 'absolute', top: 5, left: 10, right: 10, height: 12, borderTopLeftRadius: 12, borderTopRightRadius: 12, backgroundColor: C.card2, borderWidth: 1, borderColor: C.rule },
  edge2: { top: 0, left: 22, right: 22, backgroundColor: C.card },
  card: { flexGrow: 1, backgroundColor: C.card, borderRadius: 14, borderWidth: 1, borderColor: C.chipEdge, overflow: 'hidden' },
  photo: { width: '100%', aspectRatio: 16 / 9, backgroundColor: C.card2 },
  badge: { position: 'absolute', top: 8, right: 8, backgroundColor: 'rgba(10,10,10,0.82)', borderWidth: 1, borderColor: C.accent, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  badgeText: { fontFamily: F.display, fontSize: 14, letterSpacing: 0.6, color: C.accent },
  body: { padding: 12, gap: 4 },
  kicker: { fontFamily: F.mono, fontSize: 11, letterSpacing: 0.8, textTransform: 'uppercase', color: C.accent },
  title: { fontFamily: F.display, fontSize: 19, lineHeight: 24, color: C.ink, textTransform: 'uppercase', letterSpacing: 0.3 },
  meta: { fontFamily: F.mono, fontSize: 12, color: C.muted },
  names: { fontFamily: F.body, fontSize: 14, lineHeight: 19, color: C.muted },
});
