/** Small shared pieces for every screen. */
import { Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';

import { splitTemps } from '@/core/text';
import { C, F } from './theme';

export function Chip({ label, on, onPress, tone }: { label: string; on?: boolean; onPress?: () => void; tone?: 'ember' }) {
  const active = tone === 'ember' ? s.chipEmber : s.chipOn;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: !!on }}
      style={[s.chip, on && active]}
      hitSlop={4}>
      <Text style={[s.chipText, on && s.chipTextOn]}>{label}</Text>
    </Pressable>
  );
}

export function Tag({ label, tone }: { label: string; tone?: 'ok' | 'ember' | 'accent' }) {
  const color = tone === 'ok' ? C.ok : tone === 'ember' ? C.ember : tone === 'accent' ? C.accent : C.muted;
  return (
    <View style={[s.tag, { borderColor: color }]}>
      <Text style={[s.tagText, { color }]}>{label}</Text>
    </View>
  );
}

export function Button({ label, onPress, ghost, style }: { label: string; onPress: () => void; ghost?: boolean; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [s.btn, ghost && s.btnGhost, pressed && { opacity: 0.8 }, style]}>
      <Text style={[s.btnText, ghost && { color: C.ink }]}>{label}</Text>
    </Pressable>
  );
}

/** Body text with temperatures picked out in amber mono. */
export function RichText({ text, style, lead }: { text: string; style?: StyleProp<TextStyle>; lead?: string }) {
  return (
    <Text style={style}>
      {lead ? <Text style={s.lead}>{lead} </Text> : null}
      {splitTemps(text).map((p, i) =>
        p.temp ? (
          <Text key={i} style={s.temp}>
            {p.text}
          </Text>
        ) : (
          p.text
        ),
      )}
    </Text>
  );
}

export function Box({ title, tone, children }: { title: string; tone?: 'ok' | 'ember' | 'accent'; children: React.ReactNode }) {
  const color = tone === 'ok' ? C.ok : tone === 'ember' ? C.ember : tone === 'accent' ? C.accent : C.rule;
  return (
    <View style={[s.box, { borderLeftColor: color }]}>
      <Text style={s.boxTitle}>{title}</Text>
      {children}
    </View>
  );
}

const s = StyleSheet.create({
  chip: { borderWidth: 1, borderColor: C.rule, backgroundColor: C.card, borderRadius: 999, paddingHorizontal: 14, minHeight: 40, justifyContent: 'center' },
  chipOn: { backgroundColor: C.accent, borderColor: C.accent },
  chipEmber: { backgroundColor: C.ember, borderColor: C.ember },
  chipText: { fontFamily: F.bodyBold, fontSize: 15, color: C.ink },
  chipTextOn: { color: C.black },
  tag: { borderWidth: 1, borderRadius: 4, paddingHorizontal: 6, paddingVertical: 1 },
  tagText: { fontFamily: F.mono, fontSize: 11, letterSpacing: 0.4, textTransform: 'uppercase' },
  btn: { backgroundColor: C.accent, borderRadius: 12, minHeight: 52, paddingHorizontal: 20, alignItems: 'center', justifyContent: 'center' },
  btnGhost: { backgroundColor: 'transparent', borderWidth: 1, borderColor: C.rule },
  btnText: { fontFamily: F.display, fontSize: 18, letterSpacing: 0.8, textTransform: 'uppercase', color: C.black },
  lead: { fontFamily: F.bodyBold, color: C.ink },
  temp: { fontFamily: F.mono, color: C.accent },
  box: { backgroundColor: C.card, borderRadius: 10, borderLeftWidth: 4, padding: 14, gap: 6 },
  boxTitle: { fontFamily: F.displayMed, fontSize: 16, letterSpacing: 0.8, textTransform: 'uppercase', color: C.ink },
});
