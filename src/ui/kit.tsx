/** Small shared pieces for every screen. */
import { Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';

import { splitTemps } from '@/core/text';
import { C, CAP, F } from './theme';

/**
 * A pill that is on or off. `radio` is for one choice out of a few (a screen reader then
 * says "radio button, checked"). `a11yLabel` is what a screen reader says when the short
 * label ("×2", "Today") means nothing on its own. No `onPress` means it cannot be changed.
 */
export function Chip({ label, on, onPress, tone, a11yLabel, radio }: { label: string; on?: boolean; onPress?: () => void; tone?: 'ember'; a11yLabel?: string; radio?: boolean }) {
  const active = tone === 'ember' ? s.chipEmber : s.chipOn;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole={radio ? 'radio' : 'button'}
      accessibilityLabel={a11yLabel}
      accessibilityState={radio ? { checked: !!on, disabled: !onPress } : { selected: !!on, disabled: !onPress }}
      style={[s.chip, on && active]}
      hitSlop={2}>
      <Text style={[s.chipText, on && s.chipTextOn]} maxFontSizeMultiplier={CAP.chrome}>
        {label}
      </Text>
    </Pressable>
  );
}

export function Tag({ label, tone, a11yLabel }: { label: string; tone?: 'ok' | 'ember' | 'accent'; a11yLabel?: string }) {
  const color = tone === 'ok' ? C.ok : tone === 'ember' ? C.ember : tone === 'accent' ? C.accent : C.muted;
  return (
    <View style={[s.tag, { borderColor: color }]}>
      <Text style={[s.tagText, { color }]} maxFontSizeMultiplier={CAP.chrome} accessibilityLabel={a11yLabel}>
        {label}
      </Text>
    </View>
  );
}

/**
 * The main button. `busy` (work is going on) and `disabled` both stop a press and are told
 * to a screen reader. `a11yLabel` replaces a label that carries a symbol ("▶  Cook").
 */
export function Button({ label, onPress, ghost, style, busy, disabled, a11yLabel, a11yHint }: { label: string; onPress: () => void; ghost?: boolean; style?: StyleProp<ViewStyle>; busy?: boolean; disabled?: boolean; a11yLabel?: string; a11yHint?: string }) {
  const off = !!busy || !!disabled;
  return (
    <Pressable
      onPress={onPress}
      disabled={off}
      accessibilityRole="button"
      accessibilityLabel={a11yLabel}
      accessibilityHint={a11yHint}
      accessibilityState={{ busy: !!busy, disabled: off }}
      style={({ pressed }) => [s.btn, ghost && s.btnGhost, pressed && { opacity: 0.8 }, off && { opacity: 0.55 }, style]}>
      <Text style={[s.btnText, ghost && { color: C.ink }]} maxFontSizeMultiplier={CAP.chrome}>
        {label}
      </Text>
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
      <Text style={s.boxTitle} accessibilityRole="header" maxFontSizeMultiplier={CAP.chrome}>
        {title}
      </Text>
      {children}
    </View>
  );
}

const s = StyleSheet.create({
  chip: { borderWidth: 1, borderColor: C.chipEdge, backgroundColor: C.card2, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 6, minHeight: 44, minWidth: 44, maxWidth: '100%', alignItems: 'center', justifyContent: 'center' },
  chipOn: { backgroundColor: C.accent, borderColor: C.accent },
  chipEmber: { backgroundColor: C.ember, borderColor: C.ember },
  chipText: { fontFamily: F.bodyBold, fontSize: 15, color: C.ink },
  chipTextOn: { color: C.black },
  tag: { borderWidth: 1, borderRadius: 4, paddingHorizontal: 6, paddingVertical: 1 },
  tagText: { fontFamily: F.mono, fontSize: 11, letterSpacing: 0.4, textTransform: 'uppercase' },
  btn: { backgroundColor: C.accent, borderRadius: 12, minHeight: 52, paddingHorizontal: 20, paddingVertical: 8, alignItems: 'center', justifyContent: 'center' },
  btnGhost: { backgroundColor: 'transparent', borderWidth: 1, borderColor: C.rule },
  btnText: { fontFamily: F.display, fontSize: 17, textAlign: 'center', letterSpacing: 0.8, textTransform: 'uppercase', color: C.black },
  lead: { fontFamily: F.bodyBold, color: C.ink },
  temp: { fontFamily: F.mono, color: C.accent },
  box: { backgroundColor: C.card, borderRadius: 10, borderLeftWidth: 4, padding: 14, gap: 6 },
  boxTitle: { fontFamily: F.displayMed, fontSize: 16, letterSpacing: 0.8, textTransform: 'uppercase', color: C.ink },
  pageHead: { borderBottomWidth: 2, borderBottomColor: C.accent, paddingBottom: 12 },
  pageKicker: { fontFamily: F.mono, fontSize: 12, letterSpacing: 1.2, textTransform: 'uppercase', color: C.accent },
  pageTitle: { fontFamily: F.display, fontSize: 34, lineHeight: 40, color: C.ink, textTransform: 'uppercase', letterSpacing: 0.6, marginTop: 4 },
  pageSub: { fontFamily: F.body, fontSize: 16, lineHeight: 23, color: C.muted, marginTop: 6 },
  panel: { backgroundColor: C.card, borderRadius: 14, borderWidth: 1, borderColor: C.rule, padding: 14, gap: 10 },
  panelTitle: { fontFamily: F.display, fontSize: 20, letterSpacing: 0.6, textTransform: 'uppercase', color: C.ink },
  hint: { fontFamily: F.body, fontSize: 15, lineHeight: 22, color: C.muted },
  fieldLabel: { fontFamily: F.mono, fontSize: 11, letterSpacing: 0.8, textTransform: 'uppercase', color: C.muted },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  textLink: { fontFamily: F.bodyBold, fontSize: 16, color: C.accent },
  textLinkBox: { minHeight: 44, justifyContent: 'center' },
});

/** The amber-ruled title block at the top of a tab. */
export function PageHead({ kicker, title, sub }: { kicker?: string; title: string; sub?: string }) {
  return (
    <View style={s.pageHead}>
      {kicker ? (
        <Text style={s.pageKicker} maxFontSizeMultiplier={CAP.chrome}>
          {kicker}
        </Text>
      ) : null}
      <Text style={s.pageTitle} accessibilityRole="header" maxFontSizeMultiplier={CAP.heading}>
        {title}
      </Text>
      {sub ? (
        <Text style={s.pageSub} maxFontSizeMultiplier={CAP.note}>
          {sub}
        </Text>
      ) : null}
    </View>
  );
}

export function Panel({ title, hint, children }: { title: string; hint?: string; children?: React.ReactNode }) {
  return (
    <View style={s.panel}>
      <Text style={s.panelTitle} accessibilityRole="header" maxFontSizeMultiplier={CAP.chrome}>
        {title}
      </Text>
      {hint ? (
        <Text style={s.hint} maxFontSizeMultiplier={CAP.note}>
          {hint}
        </Text>
      ) : null}
      {children}
    </View>
  );
}

/** Pick one from a short list, shown as chips. */
export function Choice<T extends string | number>({ label, options, value, onChange }: { label?: string; options: readonly (readonly [T, string])[]; value: T; onChange: (v: T) => void }) {
  return (
    <View style={{ gap: 6 }} accessibilityRole="radiogroup" accessibilityLabel={label}>
      {label ? (
        <Text style={s.fieldLabel} maxFontSizeMultiplier={CAP.chrome} accessible={false}>
          {label}
        </Text>
      ) : null}
      <View style={s.wrapRow}>
        {options.map(([v, l]) => (
          <Chip key={String(v)} radio label={l} a11yLabel={label ? `${label}: ${l}` : undefined} on={v === value} onPress={() => onChange(v)} />
        ))}
      </View>
    </View>
  );
}

/** A link in words. `a11yLabel` is for a label that carries a symbol ("‹ Back") or needs its subject ("Remove"). */
export function TextLink({ label, onPress, tone, a11yLabel }: { label: string; onPress: () => void; tone?: 'ember'; a11yLabel?: string }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={a11yLabel} hitSlop={6} style={s.textLinkBox}>
      <Text style={[s.textLink, tone === 'ember' && { color: C.ember }]} maxFontSizeMultiplier={CAP.chrome}>
        {label}
      </Text>
    </Pressable>
  );
}

export const kit = StyleSheet.create({
  hint: { fontFamily: F.body, fontSize: 15, lineHeight: 22, color: C.muted },
  body: { fontFamily: F.body, fontSize: 16, lineHeight: 24, color: C.ink },
  bold: { fontFamily: F.bodyBold, color: C.ink },
  mono: { fontFamily: F.mono, fontSize: 12, color: C.muted },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  fieldLabel: { fontFamily: F.mono, fontSize: 11, letterSpacing: 0.8, textTransform: 'uppercase', color: C.muted },
  input: { backgroundColor: C.card2, borderWidth: 1, borderColor: C.rule, borderRadius: 10, minHeight: 48, paddingHorizontal: 12, fontFamily: F.body, fontSize: 17, color: C.ink },
});
