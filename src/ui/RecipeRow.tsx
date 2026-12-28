import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Recipe } from '@/core/types';
import { photoFor } from '@/data/cookbook';
import { C, CAP, F } from './theme';

/**
 * A compact recipe line: small photo, title, one line of detail, optional extra lines.
 * `more` is what the extra lines say, for a screen reader, which reads the row as one item.
 */
export function RecipeRow({ recipe: r, detail, more, onPress, children }: { recipe: Recipe; detail: string; more?: string; onPress: () => void; children?: React.ReactNode }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`${r.title}. ${detail}${more ? `. ${more}` : ''}`} style={({ pressed }) => [s.row, pressed && { opacity: 0.8 }]}>
      {photoFor(r) ? <Image source={photoFor(r)} style={s.photo} contentFit="cover" accessible={false} /> : <View style={s.photo} accessible={false} />}
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={s.title}>{r.title}</Text>
        <Text style={s.detail} maxFontSizeMultiplier={CAP.chrome}>
          {detail}
        </Text>
        {children}
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12, alignItems: 'center', backgroundColor: C.card2, borderRadius: 12, padding: 8, minHeight: 72 },
  photo: { width: 84, height: 60, borderRadius: 8, backgroundColor: C.rule },
  title: { fontFamily: F.bodyBold, fontSize: 16, lineHeight: 21, color: C.ink },
  detail: { fontFamily: F.mono, fontSize: 12, lineHeight: 17, color: C.muted },
});
