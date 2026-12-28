import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View, type TextStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { avoidState } from '@/core/browse';
import { scale } from '@/core/quantities';
import { CONTAINS_LABEL, DIET_LABEL, plainText, portionLabel } from '@/core/text';
import { memberLine, visibleMembers } from '@/core/families';
import { isMine, vagueSteps } from '@/core/myRecipes';
import { photoFor } from '@/data/cookbook';
import { FAMILY_OF, useBook } from '@/state/book';
import { useSaved } from '@/state/store';
import { Box, Button, Chip, RichText, Tag } from '@/ui/kit';
import { say, useReadScale } from '@/ui/a11y';
import { C, CAP, F, MAX_W } from '@/ui/theme';

/** Batch sizes: what the chip shows, and what a screen reader says for it. */
const MULTS: [number, string, string][] = [
  [0.5, '×½', 'Half a batch'],
  [1, '×1', 'One batch'],
  [2, '×2', 'Double batch'],
  [4, '×4', 'Four batches'],
];
const PORTIONS = [0.5, 1, 1.5, 2];
const openLink = (url: string) => Linking.openURL(url).catch(() => {});

/** Reading text is drawn larger on an iPad: the sizes that change, times `k`. */
function reading(k: number): Record<'head' | 'ing' | 'qty' | 'stepText' | 'stepNo' | 'body' | 'bannerText' | 'group', TextStyle | null> {
  const at = (fontSize: number, lineHeight: number): TextStyle | null => (k === 1 ? null : { fontSize: Math.round(fontSize * k), lineHeight: Math.round(lineHeight * k) });
  return { head: at(17, 25), ing: at(17, 25), qty: at(16, 25), stepText: at(17, 26), stepNo: at(22, 26), body: at(16, 24), bannerText: at(16, 23), group: at(15, 20) };
}
type Reading = ReturnType<typeof reading>;

function IngLine({ line, mult, big }: { line: string; mult: number; big: Reading }) {
  const x = scale(line, mult);
  return (
    <Text style={[s.ing, big.ing]}>
      {x.q ? <Text style={[s.qty, big.qty]}>{x.q}</Text> : null}
      {x.rest}
    </Text>
  );
}

export default function RecipeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const win = useWindowDimensions();
  const big = reading(useReadScale());
  const [barH, setBarH] = useState(0);
  const { favorites, toggleFavorite, avoid, list, toggleList, setBatches, addToDay } = useSaved();
  const [logged, setLogged] = useState('');
  /** 0 means "1 serving". Opens at the batch size already on the shopping list. */
  const [mult, setMult] = useState(() => (id && list[id]) || 1);
  const [portion, setPortion] = useState(1);
  const r = useBook().byId(id);

  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  if (!r) {
    return (
      <View style={[s.page, { paddingTop: insets.top + 40, paddingHorizontal: 20 }]}>
        <Text style={s.head}>That recipe could not be found.</Text>
        <Button label="All recipes" onPress={() => router.back()} style={{ marginTop: 20 }} />
      </View>
    );
  }

  const fav = favorites.has(r.id);
  const onList = !!list[r.id];
  const av = avoidState(r, avoid);
  const swaps = (r.swaps ?? []).slice().sort((a, b) => Number(av.swapKeys.includes(b[0])) - Number(av.swapKeys.includes(a[0])));
  const pickMult = (m: number) => {
    setMult(m);
    if (onList && m) setBatches(r.id, m);
  };
  const one = mult === 0;
  const single = r.single ?? { type: 'batch' as const, ing: [], changes: [] };
  const cook = () => router.push({ pathname: '/cook/[id]', params: { id: r.id } });
  // The photo never takes more than about half of the window (a phone on its side, an iPad lying flat).
  // On an iPad the text keeps clear of the round Back and Favorite buttons at the edges.
  const padX = win.width >= 700 ? 30 : 18;
  const heroH = Math.min((Math.min(win.width, MAX_W) * 9) / 16, win.height * 0.45);
  const back = () => router.back();
  const star = () => {
    say(fav ? 'Removed from favorites' : 'Added to favorites');
    toggleFavorite(r.id);
  };
  const shop = () => {
    say(onList ? 'Removed from the shopping list' : 'Added to the shopping list');
    toggleList(r.id, mult || 1);
  };
  const credit = r.photoCredit;
  const mine = isMine(r.id);
  const family = FAMILY_OF.get(r.id);
  const siblings = family ? visibleMembers(family, avoid).filter((x) => x.id !== r.id) : [];
  const switchTo = (to: string) => {
    router.setParams({ id: to });
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };
  const vague = mine ? vagueSteps(r.steps.map((x) => x[1]).join('\n')) : [];

  return (
    <View style={s.page} onAccessibilityEscape={back}>
      {/* First in the tree, so a screen reader meets Back and Favorite before the recipe. */}
      <View style={[s.topBar, { top: insets.top + 8, left: Math.max(12, insets.left), right: Math.max(12, insets.right) }]} pointerEvents="box-none">
        <Pressable onPress={back} accessibilityRole="button" accessibilityLabel="Back" style={s.round} hitSlop={6}>
          <Text style={s.roundText} maxFontSizeMultiplier={1}>‹</Text>
        </Pressable>
        <Pressable
          onPress={star}
          accessibilityRole="button"
          accessibilityLabel="Favorite"
          accessibilityHint={fav ? 'Removes this recipe from your favorites' : 'Adds this recipe to your favorites'}
          accessibilityState={{ selected: fav }}
          style={s.round}
          hitSlop={6}>
          <Text maxFontSizeMultiplier={1} style={[s.roundText, { fontSize: 24, lineHeight: 28 }, fav && { color: C.accent }]}>{fav ? '★' : '☆'}</Text>
        </Pressable>
      </View>

      <ScrollView ref={scrollRef} contentContainerStyle={{ paddingBottom: Math.max(barH, insets.bottom + 72) + 38 }}>
        <View style={s.wrap}>
          {mine || !photoFor(r) ? <View style={{ height: insets.top + 56 }} /> : <Image source={photoFor(r)} style={[s.hero, { height: heroH }]} contentFit="cover" accessible accessibilityRole="image" accessibilityLabel={`Example photo of ${r.title}, not from our kitchen`} />}
          <View style={{ paddingHorizontal: padX }}>
            {credit ? (
              <Text style={s.credit} maxFontSizeMultiplier={CAP.note}>
                Example photo, not from our kitchen. Photo:{' '}
                <Text style={s.link} accessibilityRole="link" onPress={() => openLink(credit.src)}>
                  {credit.by}
                </Text>
                ,{' '}
                <Text style={s.link} accessibilityRole="link" onPress={() => openLink(credit.lurl)}>
                  {credit.lic}
                </Text>
                . Cropped.
              </Text>
            ) : null}
            <Text style={s.crumbs} maxFontSizeMultiplier={CAP.chrome}>
              {mine ? 'My recipe · only on this device' : `${r.ch} · ${r.id}${r.status === 'Tested' ? ' · Tested' : ''}`}
            </Text>
            <Text style={s.h1} accessibilityRole="header" maxFontSizeMultiplier={CAP.heading}>
              {r.title}
            </Text>
            {r.head ? <Text style={[s.head, big.head]}>{r.head}</Text> : null}
            {mine ? (
              <Button ghost label="Edit this recipe" onPress={() => router.push({ pathname: '/my', params: { id: r.id } })} style={{ marginTop: 14 }} />
            ) : null}

            {family && siblings.length ? (
              <View style={s.family}>
                <Pressable
                  onPress={() => router.push({ pathname: '/family/[name]', params: { name: family.name } })}
                  accessibilityRole="button"
                  accessibilityLabel={`${family.name}, ${siblings.length + 1} ways to make it. See them all`}
                  style={s.familyLink}>
                  <Text style={[s.small, { marginTop: 0 }]} maxFontSizeMultiplier={CAP.chrome}>
                    {family.name} · {siblings.length + 1} ways  ›
                  </Text>
                </Pressable>
                <Text style={s.familyNote}>
                  <Text style={s.bold}>This version: </Text>
                  {memberLine(r)}
                </Text>
                <Text style={s.small} maxFontSizeMultiplier={CAP.chrome}>
                  Other ways to make it
                </Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingTop: 6 }}>
                  {siblings.map((x) => (
                    <Chip key={x.id} label={x.title} a11yLabel={`Other way: ${x.title}`} onPress={() => switchTo(x.id)} />
                  ))}
                </ScrollView>
              </View>
            ) : null}

            <View style={s.glance}>
              {r.g.map(([k, v]) => (
                <View key={k} style={[s.glanceCell, v.length > 24 && { width: '100%' }]} accessible accessibilityLabel={`${k}: ${v}`}>
                  <Text style={s.glanceK} maxFontSizeMultiplier={CAP.chrome}>
                    {k}
                  </Text>
                  <Text style={s.glanceV}>{v}</Text>
                </View>
              ))}
            </View>

            {r.diet?.length || r.contains?.length ? (
              <View style={s.tags}>
                {(r.diet ?? []).map((d) => (
                  <Tag key={d} label={DIET_LABEL[d] ?? d} tone="ok" />
                ))}
                {r.contains?.length ? <Text style={s.containsLabel}>Contains:</Text> : null}
                {(r.contains ?? []).map((c) => (
                  <Tag key={c} label={CONTAINS_LABEL[c] ?? c} tone={av.hitTags.includes(c) ? 'ember' : undefined} a11yLabel={av.hitTags.includes(c) ? `${CONTAINS_LABEL[c] ?? c}, which you don't eat` : undefined} />
                ))}
              </View>
            ) : null}

            <Text style={s.h2} accessibilityRole="header" maxFontSizeMultiplier={CAP.heading}>
              Ingredients
            </Text>
            <Text style={s.small} maxFontSizeMultiplier={CAP.chrome} accessible={false}>
              Batch size
            </Text>
            <View style={s.scaler} accessibilityRole="radiogroup" accessibilityLabel="Batch size">
              {r.single ? <Chip radio label="1 serving" a11yLabel="Batch size: one serving" on={one} onPress={() => setMult(0)} /> : null}
              {MULTS.map(([m, label, spoken]) => (
                <Chip key={m} radio label={label} a11yLabel={`Batch size: ${spoken}`} on={mult === m} onPress={() => pickMult(m)} />
              ))}
            </View>

            {one ? (
              single.type === 'scale' && single.ing.length ? (
                <>
                  <View style={s.banner}>
                    <Text style={[s.bannerText, big.bannerText]}>
                      <Text style={s.bold}>Cooking for one. </Text>
                      Amounts below make one serving{r.serving ? ` (${r.serving[0]})` : ''}. Follow the method with the changes in the green box.
                    </Text>
                  </View>
                  <Text style={[s.group, big.group]}>For one serving</Text>
                  {single.ing.map((l, i) => (
                    <IngLine key={i} line={l} mult={1} big={big} />
                  ))}
                </>
              ) : (
                <>
                  <View style={s.banner}>
                    <Text style={[s.bannerText, big.bannerText]}>
                      <Text style={s.bold}>Best made as a full batch. </Text>
                      {single.changes.join(' ')}
                    </Text>
                  </View>
                  {r.ing.map(([h, lines]) => (
                    <View key={h}>
                      <Text style={[s.group, big.group]}>{h}</Text>
                      {lines.map((l, i) => (
                        <IngLine key={i} line={l} mult={1} big={big} />
                      ))}
                    </View>
                  ))}
                </>
              )
            ) : (
              r.ing.map(([h, lines], gi) => (
                <View key={`${h}-${gi}`}>
                  {mine && h === 'Ingredients' ? null : <Text style={[s.group, big.group]}>{h}</Text>}
                  {lines.map((l, i) => (
                    <IngLine key={i} line={l} mult={mult} big={big} />
                  ))}
                </View>
              ))
            )}

            <Text style={s.h2} accessibilityRole="header" maxFontSizeMultiplier={CAP.heading}>
              Method
            </Text>
            {vague.length ? (
              <View style={s.banner}>
                <Text style={[s.bannerText, big.bannerText]}>
                  <Text style={s.bold}>Step {vague.join(' and ')} gives no time or temperature. </Text>
                  Add one when you next cook it, so it works every time.
                </Text>
              </View>
            ) : null}
            {r.steps.map(([a, b], i) => (
              <View key={i} style={s.step} accessible accessibilityLabel={`Step ${i + 1}. ${a} ${plainText(b)}`}>
                <Text style={[s.stepNo, big.stepNo]} maxFontSizeMultiplier={CAP.heading}>
                  {i + 1}
                </Text>
                <RichText lead={a} text={b} style={[s.stepText, big.stepText]} />
              </View>
            ))}

            {r.serving ? (
              <View style={s.calc}>
                <Text style={s.boxTitle} accessibilityRole="header" maxFontSizeMultiplier={CAP.chrome}>
                  Nutrition · estimates
                </Text>
                <Text style={[s.body, big.body]}>One serving is {r.serving[0]}.</Text>
                <Text style={s.small} maxFontSizeMultiplier={CAP.chrome} accessible={false}>
                  My portion
                </Text>
                <View style={s.scaler} accessibilityRole="radiogroup" accessibilityLabel="My portion">
                  {PORTIONS.map((p) => (
                    <Chip
                      key={p}
                      radio
                      label={portionLabel(p)}
                      a11yLabel={`My portion: ${p === 0.5 ? 'half a serving' : p === 1.5 ? 'one and a half servings' : p === 1 ? 'one serving' : `${p} servings`}`}
                      on={portion === p}
                      onPress={() => {
                        setPortion(p);
                        setLogged('');
                      }}
                    />
                  ))}
                </View>
                <View style={s.tiles}>
                  {(
                    [
                      ['kcal', r.serving[1], ''],
                      ['Protein', r.serving[2], ' g'],
                      ['Carbs', r.serving[3], ' g'],
                      ['Fat', r.serving[4], ' g'],
                    ] as [string, number, string][]
                  ).map(([label, v, unit]) => (
                    <View key={label} style={s.tile} accessible accessibilityLabel={`${label} about ${Math.round(v * portion)}${unit === ' g' ? ' grams' : ''}`}>
                      <Text style={s.tileV} maxFontSizeMultiplier={CAP.tight}>
                        {Math.round(v * portion)}
                        {unit}
                      </Text>
                      <Text style={s.tileK} maxFontSizeMultiplier={CAP.tight}>
                        {label}
                      </Text>
                    </View>
                  ))}
                </View>
                <Button
                  ghost
                  label={logged || '+ My day'}
                  a11yLabel={logged ? logged.replace('✓ ', '') + ' to my day. Add again' : 'Add this portion to my day'}
                  onPress={() => {
                    addToDay(r.id, portion);
                    setLogged(`✓ Added ${portionLabel(portion)} serving`);
                    say(`Added ${portionLabel(portion)} serving to my day`);
                  }}
                  style={{ marginTop: 12 }}
                />
                <Text style={s.fine}>Estimates, not medical advice. See your day on the Macros tab.</Text>
              </View>
            ) : null}

            <View style={s.boxes}>
              {r.single ? (
                <Box title="Cooking for one" tone="ok">
                  {single.changes.map((c, i) => (
                    <RichText key={i} text={`• ${c}`} style={[s.body, big.body]} />
                  ))}
                  {single.type === 'scale' && !one ? (
                    <Pressable
                      onPress={() => {
                        setMult(0);
                        say('Ingredients now show one serving');
                      }}
                      accessibilityRole="button"
                      style={s.linkBox}>
                      <Text style={s.linkBtn} maxFontSizeMultiplier={CAP.chrome}>
                        Show 1-serving ingredients
                      </Text>
                    </Pressable>
                  ) : null}
                </Box>
              ) : null}
              {swaps.length ? (
                <Box title="Swaps" tone="ember">
                  {swaps.map(([k, label, t], i) => (
                    <RichText key={`${k}-${i}`} lead={`${av.swapKeys.includes(k) ? '★ For you · ' : ''}${label}:`} text={t} style={[s.body, big.body]} />
                  ))}
                </Box>
              ) : null}
              {r.alt?.length ? (
                <Box title="Other ways to cook it" tone="accent">
                  {r.alt.map(([k, label, t], i) => (
                    <RichText key={`${k}-${i}`} lead={label} text={t} style={[s.body, big.body]} />
                  ))}
                </Box>
              ) : null}
              {r.heat.length ? (
                <Box title="Make it hotter" tone="ember">
                  {r.heat.map((h, i) => (
                    <Text key={i} style={[s.body, big.body]}>
                      • {h}
                    </Text>
                  ))}
                </Box>
              ) : null}
              {r.store ? (
                <Box title="Make ahead & storage">
                  <Text style={[s.body, big.body]}>{r.store}</Text>
                </Box>
              ) : null}
              {mine ? (
                <Box title="Your own recipe">
                  <Text style={[s.body, big.body]}>"I don't eat", "What can I make?" and Macros do not check recipes you add yourself.</Text>
                </Box>
              ) : null}
              {r.note ? (
                <>
                  <Box title="Honest note" tone="accent">
                    <Text style={[s.body, big.body]}>{r.note}</Text>
                  </Box>
                  {r.upgrade ? (
                    <Box title="Kitchen upgrade">
                      <Text style={[s.body, big.body]}>{r.upgrade}</Text>
                    </Box>
                  ) : null}
                  {r.history ? (
                    <Box title="A little history">
                      <Text style={[s.body, big.body]}>{r.history}</Text>
                    </Box>
                  ) : null}
                </>
              ) : null}
              {r.log ? (
                <Box title="From our kitchen">
                  <Text style={[s.body, big.body]}>{r.log}</Text>
                </Box>
              ) : null}
            </View>
          </View>
        </View>
      </ScrollView>

      <View style={[s.bottomBar, { paddingBottom: insets.bottom + 10 }]} onLayout={(e) => setBarH(e.nativeEvent.layout.height)}>
        <View style={[s.cookBtn, { maxWidth: MAX_W - padX * 2 }]}>
          <Button ghost label={onList ? '✓ On list' : '+ Shopping list'} a11yLabel={onList ? 'On your shopping list' : 'Add to shopping list'} a11yHint={onList ? 'Takes it off the list' : undefined} onPress={shop} style={{ flex: 1 }} />
          <Button label="▶  Cook" a11yLabel="Cook, one step at a time" onPress={cook} style={{ flex: 1 }} />
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: C.paper },
  wrap: { width: '100%', maxWidth: MAX_W, alignSelf: 'center' },
  hero: { width: '100%', backgroundColor: C.card2 },
  credit: { fontFamily: F.body, fontSize: 12, lineHeight: 17, color: C.muted, marginTop: 6 },
  link: { textDecorationLine: 'underline', color: C.muted },
  crumbs: { fontFamily: F.mono, fontSize: 12, letterSpacing: 0.8, textTransform: 'uppercase', color: C.accent, marginTop: 16 },
  h1: { fontFamily: F.display, fontSize: 30, lineHeight: 36, color: C.ink, textTransform: 'uppercase', letterSpacing: 0.4, marginTop: 4 },
  head: { fontFamily: F.body, fontSize: 17, lineHeight: 25, color: C.ink, marginTop: 10 },
  family: { backgroundColor: C.card, borderRadius: 12, borderWidth: 1, borderColor: C.rule, padding: 12, paddingTop: 0, marginTop: 16 },
  familyNote: { fontFamily: F.body, fontSize: 15, lineHeight: 21, color: C.ink, marginTop: 6 },
  glance: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 },
  glanceCell: { backgroundColor: C.card, borderRadius: 10, borderWidth: 1, borderColor: C.rule, paddingHorizontal: 12, paddingVertical: 8, flexGrow: 1, minWidth: '30%' },
  glanceK: { fontFamily: F.mono, fontSize: 11, letterSpacing: 0.8, textTransform: 'uppercase', color: C.muted },
  glanceV: { fontFamily: F.bodyBold, fontSize: 16, lineHeight: 22, color: C.ink, marginTop: 2 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, alignItems: 'center', marginTop: 14 },
  containsLabel: { fontFamily: F.body, fontSize: 14, color: C.muted },
  h2: { fontFamily: F.display, fontSize: 22, color: C.ink, textTransform: 'uppercase', letterSpacing: 0.8, marginTop: 28, borderBottomWidth: 1, borderBottomColor: C.rule, paddingBottom: 6 },
  small: { fontFamily: F.mono, fontSize: 11, letterSpacing: 0.8, textTransform: 'uppercase', color: C.muted, marginTop: 12 },
  scaler: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 },
  banner: { backgroundColor: C.okSoft, borderRadius: 10, borderLeftWidth: 4, borderLeftColor: C.ok, padding: 12, marginTop: 12 },
  bannerText: { fontFamily: F.body, fontSize: 16, lineHeight: 23, color: C.ink },
  bold: { fontFamily: F.bodyBold },
  group: { fontFamily: F.displayMed, fontSize: 15, letterSpacing: 0.8, textTransform: 'uppercase', color: C.accent, marginTop: 16, marginBottom: 2 },
  ing: { fontFamily: F.body, fontSize: 17, lineHeight: 25, color: C.ink, paddingVertical: 5, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.rule },
  qty: { fontFamily: F.mono, fontSize: 16, color: C.accent },
  step: { flexDirection: 'row', gap: 12, marginTop: 16 },
  stepNo: { fontFamily: F.display, fontSize: 22, lineHeight: 26, color: C.accent, minWidth: 26, textAlign: 'center' },
  stepText: { flex: 1, fontFamily: F.body, fontSize: 17, lineHeight: 26, color: C.ink },
  calc: { backgroundColor: C.card, borderRadius: 12, borderWidth: 1, borderColor: C.rule, padding: 14, marginTop: 28, gap: 2 },
  boxTitle: { fontFamily: F.displayMed, fontSize: 16, letterSpacing: 0.8, textTransform: 'uppercase', color: C.ink },
  tiles: { flexDirection: 'row', gap: 8, marginTop: 12 },
  tile: { flex: 1, backgroundColor: C.card2, borderRadius: 10, paddingVertical: 10, alignItems: 'center' },
  tileV: { fontFamily: F.display, fontSize: 20, color: C.ink },
  tileK: { fontFamily: F.mono, fontSize: 11, color: C.muted, textTransform: 'uppercase', marginTop: 2 },
  fine: { fontFamily: F.body, fontSize: 13, color: C.muted, marginTop: 10 },
  boxes: { gap: 12, marginTop: 20 },
  body: { fontFamily: F.body, fontSize: 16, lineHeight: 24, color: C.ink },
  linkBtn: { fontFamily: F.bodyBold, fontSize: 16, color: C.ok },
  topBar: { position: 'absolute', zIndex: 2, flexDirection: 'row', justifyContent: 'space-between' },
  familyLink: { minHeight: 44, justifyContent: 'center' },
  linkBox: { minHeight: 44, justifyContent: 'center' },
  round: { width: 46, height: 46, borderRadius: 23, backgroundColor: 'rgba(10,10,10,0.72)', alignItems: 'center', justifyContent: 'center' },
  roundText: { color: C.ink, fontSize: 32, lineHeight: 34, marginTop: -2 },
  bottomBar: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 10, paddingHorizontal: 18, backgroundColor: C.paper, borderTopWidth: 1, borderTopColor: C.rule, alignItems: 'center' },
  cookBtn: { width: '100%', flexDirection: 'row', gap: 10 },
});
