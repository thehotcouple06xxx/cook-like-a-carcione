import { Image } from 'expo-image';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FILTER_LABEL } from '@/core/browse';
import { glance } from '@/core/text';
import type { Recipe } from '@/core/types';
import { photoFor } from '@/data/cookbook';
import { Tag } from './kit';
import { C, F } from './theme';

interface Props {
  recipe: Recipe;
  favorite: boolean;
  swap?: boolean;
  width?: number;
  onOpen: (id: string) => void;
  onStar: (id: string) => void;
}

export const RecipeCard = memo(function RecipeCard({ recipe: r, favorite, swap, width, onOpen, onStar }: Props) {
  const total = glance(r, 'Total');
  // The first cell is "Serves 4" on most recipes and "Makes 12 rolls" on the rest.
  const first = r.g.find((x) => x[0] === 'Serves' || x[0] === 'Makes');
  const serves = first ? `${first[0]} ${first[1]}` : '';
  const photo = photoFor(r);
  return (
    <View style={[s.card, width ? { width } : null]}>
      <Pressable onPress={() => onOpen(r.id)} accessibilityRole="button" accessibilityLabel={`${[r.title, total, serves].filter(Boolean).join('. ')}.${r.status === 'Tested' ? ' Tested.' : ''}${swap ? ' Swap available.' : ''}`} style={({ pressed }) => pressed && { opacity: 0.85 }}>
        {photo ? (
          <Image source={photo} style={s.photo} contentFit="cover" transition={150} accessible={false} />
        ) : (
          <View style={[s.photo, s.noPhoto]} accessible={false}>
            <Text style={s.initial} maxFontSizeMultiplier={1}>{(Array.from(r.title)[0] ?? '').toUpperCase()}</Text>
          </View>
        )}
        <View style={s.body}>
          <Text style={s.kicker} numberOfLines={1}>
            {r.ch}
          </Text>
          <Text style={s.title} numberOfLines={2}>
            {r.title}
          </Text>
          <Text style={s.meta} numberOfLines={1}>
            {total}
            {total && serves ? ' · ' : ''}
            {serves}
          </Text>
          <View style={s.tags}>
            {r.status === 'Tested' ? <Tag label="Tested" tone="ok" /> : null}
            {swap ? <Tag label="Swap available" tone="ember" /> : null}
            {r.diet?.includes('vegetarian') ? <Tag label="Vegetarian" tone="ok" /> : null}
            {r.f.slice(0, 2).map((x) => (FILTER_LABEL[x] ? <Tag key={x} label={FILTER_LABEL[x]} /> : null))}
          </View>
        </View>
      </Pressable>
      <Pressable
        onPress={() => onStar(r.id)}
        accessibilityRole="button"
        accessibilityLabel={favorite ? `Remove ${r.title} from favorites` : `Add ${r.title} to favorites`}
        accessibilityState={{ selected: favorite }}
        hitSlop={6}
        style={s.star}>
        <Text maxFontSizeMultiplier={1.2} style={[s.starText, favorite && { color: C.accent }]}>{favorite ? '★' : '☆'}</Text>
      </Pressable>
    </View>
  );
});

const s = StyleSheet.create({
  card: { backgroundColor: C.card, borderRadius: 14, borderWidth: 1, borderColor: C.rule, overflow: 'hidden' },
  photo: { width: '100%', aspectRatio: 16 / 9, backgroundColor: C.card2 },
  noPhoto: { alignItems: 'center', justifyContent: 'center' },
  initial: { fontFamily: F.display, fontSize: 64, color: C.chipEdge },
  body: { padding: 12, gap: 4 },
  kicker: { fontFamily: F.mono, fontSize: 11, letterSpacing: 0.8, textTransform: 'uppercase', color: C.accent },
  title: { fontFamily: F.display, fontSize: 19, lineHeight: 24, color: C.ink, textTransform: 'uppercase', letterSpacing: 0.3 },
  meta: { fontFamily: F.mono, fontSize: 12, color: C.muted },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  star: { position: 'absolute', top: 8, right: 8, width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(10,10,10,0.72)', alignItems: 'center', justifyContent: 'center' },
  starText: { fontSize: 24, lineHeight: 28, color: C.ink },
});
