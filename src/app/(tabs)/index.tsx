import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, FlatList, type NativeScrollEvent, type NativeSyntheticEvent, Pressable, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AVOID, avoidState, FILTERS, isFiltered, matches, MEALS, type BrowseQuery } from '@/core/browse';
import type { Recipe } from '@/core/types';
import { BOOK, RECIPES } from '@/data/cookbook';
import { keepTop, SCROLL_START, settle, trackScroll } from '@/core/hideOnScroll';
import { foldRail, visibleMembers, type RailItem } from '@/core/families';
import { MY_CHAPTER } from '@/core/myRecipes';
import { FAMILIES, FAMILY_OF, useBook } from '@/state/book';
import { useSaved } from '@/state/store';
import { FamilyCard } from '@/ui/FamilyCard';
import { Chip } from '@/ui/kit';
import { RecipeCard } from '@/ui/RecipeCard';
import { say, useSayWhenChanged, useScreenReader, useTextScale } from '@/ui/a11y';
import { C, CAP, F } from '@/ui/theme';

const AVOID_LABEL = new Map(AVOID.map((a) => [a[0], a[1]]));
const BY_CHAPTER = BOOK.chapters.map(([name, desc]) => ({ name, desc, recipes: RECIPES.filter((r) => r.ch === name) }));

export default function Browse() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const reader = useScreenReader();
  const textScale = useTextScale();
  const { favorites, toggleFavorite, avoid } = useSaved();
  const { all, own } = useBook();
  const [text, setText] = useState('');
  const [meal, setMeal] = useState('');
  const [chapter, setChapter] = useState('');
  const [filters, setFilters] = useState<ReadonlySet<string>>(new Set());

  const query: BrowseQuery = useMemo(
    () => ({ text, meal, chapter, filters, favorites, avoid }),
    [text, meal, chapter, filters, favorites, avoid],
  );
  const filtered = isFiltered(query);
  const hits = useMemo(() => (filtered ? all.filter((r) => matches(r, query)) : []), [filtered, query, all]);

  // A screen reader hears how many recipes are left after a filter or a search changes.
  useSayWhenChanged(filtered ? `${hits.length} of ${all.length} recipes${chapter ? ` in ${chapter}` : ''}` : '');

  const open = useCallback((id: string) => router.push({ pathname: '/recipe/[id]', params: { id } }), [router]);
  // The favourites are read through a ref, so `star` stays the same function and a tap on
  // one star redraws that card only, not every card on the screen.
  const favoritesNow = useRef(favorites);
  useEffect(() => {
    favoritesNow.current = favorites;
  }, [favorites]);
  const star = useCallback(
    (id: string) => {
      say(favoritesNow.current.has(id) ? 'Removed from favorites' : 'Added to favorites');
      toggleFavorite(id);
    },
    [toggleFavorite],
  );
  const toggleFilter = (k: string) =>
    setFilters((old) => {
      const next = new Set(old);
      if (next.has(k)) next.delete(k);
      else next.add(k);
      return next;
    });
  const byChapter = useMemo(() => {
    const book = avoid.size ? BY_CHAPTER.map((c) => ({ ...c, recipes: c.recipes.filter((r) => avoidState(r, avoid).ok) })).filter((c) => c.recipes.length) : BY_CHAPTER;
    return own.length ? [{ name: MY_CHAPTER, desc: 'Recipes you added. They are kept only on this device.', recipes: own }, ...book] : book;
  }, [avoid, own]);
  const addMine = () => router.push('/my');
  const openFamily = useCallback((name: string) => router.push({ pathname: '/family/[name]', params: { name } }), [router]);
  const families = useMemo(() => FAMILIES.map((f) => ({ name: f.name, recipes: visibleMembers(f, avoid) })).filter((f) => f.recipes.length >= 2), [avoid]);
  const clear = () => {
    setText('');
    setMeal('');
    setChapter('');
    setFilters(new Set());
  };

  // The top (title, search, filters) moves away with the finger on the way down a list and
  // comes back on the way up, so more recipes show (owner, 2026-12-09 and 2026-12-10). The
  // rule is in core/hideOnScroll.
  const [headerH, setHeaderH] = useState(0);
  const [searching, setSearching] = useState(false);
  const maxOff = Math.max(0, headerH - insets.top);
  // The top stays put while the search box has the keyboard, and for a screen reader.
  const pinned = searching || keepTop(reader, headerH, height);
  const track = useRef(SCROLL_START);
  const [slide] = useState(() => new Animated.Value(0));
  const onScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const next = trackScroll(track.current, e.nativeEvent.contentOffset.y, maxOff, pinned);
      if (next.off !== track.current.off) slide.setValue(next.off);
      track.current = next;
    },
    [maxOff, pinned, slide],
  );
  const rest = useCallback(
    (to: number) => {
      track.current = { ...track.current, off: to };
      Animated.timing(slide, { toValue: to, duration: 160, useNativeDriver: true }).start();
    },
    [slide],
  );
  // When the list stops, the top rests all the way in or all the way out.
  const onStop = useCallback(() => {
    const to = settle(track.current, maxOff);
    if (to !== track.current.off) rest(to);
  }, [maxOff, rest]);
  const onDragEnd = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const v = e.nativeEvent.velocity?.y ?? 0;
      if (Math.abs(v) < 0.05) onStop();
    },
    [onStop],
  );
  // A different list (results or chapters) starts at its top, so the top shows again.
  useEffect(() => {
    track.current = SCROLL_START;
    rest(0);
  }, [filtered, rest]);
  useEffect(() => {
    if (pinned) rest(0);
  }, [pinned, rest]);

  const side = Math.max(16, insets.left, insets.right);
  const cols = width >= 1000 ? 3 : width >= 640 ? 2 : 1;
  const gap = 14;
  const cardW = (width - side * 2 - gap * (cols - 1)) / cols;
  // Cards in a row get wider with larger text, so a name needs fewer lines.
  const railW = Math.min(280 * Math.min(textScale, 1.4), width * 0.72);
  // A wide window (an iPad, a phone on its side) has room for the search box and the
  // "I don't eat" row side by side. A low one (a phone on its side) also drops the big
  // title and keeps the chips in one row, so the list keeps most of the screen.
  const wide = width >= 700;
  const low = height < 520;
  const mealChips = MEALS.map(([k, label]) => <Chip key={k} radio label={label} a11yLabel={`Meal: ${label}`} on={meal === k} onPress={() => setMeal(k)} />);
  const filterChips = FILTERS.map(([k, label]) => <Chip key={k} label={label} a11yLabel={`Filter: ${label.replace('★ ', '')}`} on={filters.has(k)} tone="ember" onPress={() => toggleFilter(k)} />);
  const avoidNames = [...avoid].map((k) => AVOID_LABEL.get(k) ?? k).join(', ');

  const avoidRow = (
    <Pressable
      onPress={() => router.push('/avoid')}
      accessibilityRole="button"
      accessibilityLabel={avoid.size ? `I don't eat: ${avoidNames}. Change` : "I don't eat: nothing set. Hide what you can't have"}
      style={[s.avoidRow, wide ? { flex: 2, marginTop: 14 } : null]}>
      <Text style={s.avoidText} numberOfLines={textScale > 1.15 ? undefined : 2} maxFontSizeMultiplier={CAP.chrome}>
        {avoid.size ? `I don't eat: ${avoidNames}` : "I don't eat… (hide what you can't have)"}
      </Text>
      <Text style={s.clear} maxFontSizeMultiplier={CAP.chrome}>
        {avoid.size ? 'Change' : 'Set'}
      </Text>
    </Pressable>
  );
  const header = (
    <Animated.View
      onLayout={(e) => setHeaderH(e.nativeEvent.layout.height)}
      style={[s.header, { paddingTop: insets.top + 12, transform: [{ translateY: Animated.multiply(slide, -1) }] }]}>
      <View style={[s.top, { marginHorizontal: side }]}>
        <View style={s.kickerRow}>
          <Text style={[s.kicker, { flex: 1 }]} maxFontSizeMultiplier={CAP.chrome} accessibilityRole={low ? 'header' : undefined}>
            {BOOK.edition.split('·')[0].trim()} · {RECIPES.length} recipes
          </Text>
          <Pressable onPress={addMine} accessibilityRole="button" accessibilityLabel="Add my own recipe" hitSlop={14}>
            <Text style={s.clear} maxFontSizeMultiplier={CAP.chrome}>
              + My recipe
            </Text>
          </Pressable>
        </View>
        {low ? null : (
          <Text style={s.h1} accessibilityRole="header" maxFontSizeMultiplier={CAP.heading}>
            Cook Like a Carcione
          </Text>
        )}
      </View>
      <View style={[wide ? s.searchRowWide : null, { marginHorizontal: side }]}>
        <View style={[s.searchWrap, wide ? { flex: 3 } : null]}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Search recipes or ingredients"
            placeholderTextColor={C.muted}
            style={s.search}
            maxFontSizeMultiplier={CAP.chrome}
            returnKeyType="search"
            autoCorrect={false}
            clearButtonMode="while-editing"
            accessibilityLabel="Search recipes or ingredients"
            onFocus={() => setSearching(true)}
            onBlur={() => setSearching(false)}
          />
        </View>
        {wide ? avoidRow : null}
      </View>
      {low ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[s.row, { paddingHorizontal: side }]}>
          {mealChips}
          <View style={s.chipRule} />
          {filterChips}
        </ScrollView>
      ) : (
        <>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[s.row, { paddingHorizontal: side }]} accessibilityRole="radiogroup" accessibilityLabel="Meal">
            {mealChips}
          </ScrollView>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[s.row, { paddingHorizontal: side }]}>
            {filterChips}
          </ScrollView>
        </>
      )}
      {wide ? null : <View style={{ marginHorizontal: side }}>{avoidRow}</View>}
      {filtered ? (
        <View style={[s.resultRow, { marginHorizontal: side }]}>
          <Text style={s.result} maxFontSizeMultiplier={CAP.chrome}>
            {hits.length} of {all.length} recipes{chapter ? ` · ${chapter}` : ''}
          </Text>
          <Pressable onPress={clear} accessibilityRole="button" hitSlop={14}>
            <Text style={s.clear} maxFontSizeMultiplier={CAP.chrome}>
              Clear filters
            </Text>
          </Pressable>
        </View>
      ) : null}
    </Animated.View>
  );

  type Chapter = (typeof BY_CHAPTER)[number];
  const renderHit = ({ item }: { item: Recipe }) => (
    <View style={[s.hit, { marginTop: gap }, cols === 1 ? { paddingHorizontal: side } : null]}>
      <RecipeCard recipe={item} width={cardW} favorite={favorites.has(item.id)} swap={avoid.size > 0 && avoidState(item, avoid).hit.length > 0} onOpen={open} onStar={star} />
    </View>
  );
  const renderChapter = ({ item, index }: { item: Chapter; index: number }) => (
    <View style={s.chapter}>
      <View style={[s.chapterHead, { marginHorizontal: side }]}>
        <Pressable onPress={() => setChapter(item.name)} accessibilityRole="header" accessibilityLabel={`${item.name}, ${item.recipes.length} ${item.recipes.length === 1 ? 'recipe' : 'recipes'}`} style={{ flex: 1 }}>
          <Text style={s.chNo} maxFontSizeMultiplier={CAP.chrome}>
            {item.name === MY_CHAPTER ? 'Yours' : `CH ${index + (own.length ? 0 : 1)}`} · {item.recipes.length} {item.recipes.length === 1 ? 'recipe' : 'recipes'}
          </Text>
          <Text style={s.h2} maxFontSizeMultiplier={CAP.heading}>
            {item.name}
          </Text>
        </Pressable>
        <Pressable onPress={() => setChapter(item.name)} accessibilityRole="button" accessibilityLabel={`See all of ${item.name}`} hitSlop={10} style={s.seeAllBox}>
          <Text style={s.seeAll} maxFontSizeMultiplier={CAP.chrome}>
            See all ›
          </Text>
        </Pressable>
      </View>
      <Text style={[s.chDesc, { marginHorizontal: side }]}>{item.desc}</Text>
      <FlatList<RailItem>
        horizontal
        data={foldRail(item.recipes, FAMILY_OF)}
        keyExtractor={(x) => (x.kind === 'family' ? `f-${x.family.name}` : x.recipe.id)}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: side, gap: 12 }}
        initialNumToRender={3}
        windowSize={3}
        renderItem={({ item: x }) =>
          x.kind === 'family' ? (
            <FamilyCard name={x.family.name} recipes={x.recipes} width={railW} onOpen={openFamily} />
          ) : (
            <View style={s.railCard}>
              <RecipeCard recipe={x.recipe} width={railW} favorite={favorites.has(x.recipe.id)} swap={avoid.size > 0 && avoidState(x.recipe, avoid).hit.length > 0} onOpen={open} onStar={star} />
            </View>
          )
        }
      />
    </View>
  );

  // The search box sits above the list, outside it, so typing never loses the keyboard
  // when the list underneath changes from chapters to results.
  return (
    <View style={s.page}>
      {/* First in the tree, so a screen reader meets the search and filters before the list they change. */}
      {header}
      <View pointerEvents="none" style={[s.statusBar, { height: insets.top }]} />
      {filtered ? (
        <FlatList
          key={`hits-${cols}`}
          data={hits}
          keyExtractor={(r) => r.id}
          numColumns={cols}
          columnWrapperStyle={cols > 1 ? { gap, paddingHorizontal: side } : undefined}
          ListEmptyComponent={<Text style={[s.empty, { marginHorizontal: side }]}>No recipes match. Try fewer filters or a different word.</Text>}
          contentContainerStyle={{ paddingTop: headerH, paddingBottom: 32 }}
          scrollIndicatorInsets={{ top: headerH - insets.top }}
          onScroll={onScroll}
          onMomentumScrollEnd={onStop}
          onScrollEndDrag={onDragEnd}
          scrollEventThrottle={16}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          initialNumToRender={6}
          renderItem={renderHit}
        />
      ) : (
        <FlatList
          key="chapters"
          data={byChapter}
          keyExtractor={(c) => c.name}
          contentContainerStyle={{ paddingTop: headerH, paddingBottom: 32 }}
          scrollIndicatorInsets={{ top: headerH - insets.top }}
          onScroll={onScroll}
          onMomentumScrollEnd={onStop}
          onScrollEndDrag={onDragEnd}
          scrollEventThrottle={16}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          initialNumToRender={3}
          windowSize={5}
          renderItem={renderChapter}
          ListHeaderComponent={
            families.length ? (
              <View style={s.chapter}>
                <View style={[s.chapterHead, { marginHorizontal: side }]}>
                  <View style={{ flex: 1 }}>
                    <Text style={s.chNo} maxFontSizeMultiplier={CAP.chrome}>
                      {families.length} dishes
                    </Text>
                    <Text style={s.h2} accessibilityRole="header" maxFontSizeMultiplier={CAP.heading}>
                      Several ways to make it
                    </Text>
                  </View>
                </View>
                <Text style={[s.chDesc, { marginHorizontal: side }]}>One dish, different versions. Tap a stack to pick yours.</Text>
                <FlatList
                  horizontal
                  data={families}
                  keyExtractor={(f) => f.name}
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ paddingHorizontal: side, gap: 12 }}
                  initialNumToRender={3}
                  renderItem={({ item: f }) => <FamilyCard name={f.name} recipes={f.recipes} width={railW} onOpen={openFamily} />}
                />
              </View>
            ) : undefined
          }
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: C.paper },
  header: { position: 'absolute', zIndex: 2, top: 0, left: 0, right: 0, backgroundColor: C.paper, paddingBottom: 10, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.rule },
  statusBar: { position: 'absolute', zIndex: 3, top: 0, left: 0, right: 0, backgroundColor: C.paper },
  top: { borderBottomWidth: 2, borderBottomColor: C.accent, paddingBottom: 12 },
  kickerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  kicker: { fontFamily: F.mono, fontSize: 12, letterSpacing: 1.2, textTransform: 'uppercase', color: C.accent },
  h1: { fontFamily: F.display, fontSize: 34, lineHeight: 40, color: C.ink, textTransform: 'uppercase', letterSpacing: 0.6, marginTop: 4 },
  searchWrap: { marginTop: 14 },
  searchRowWide: { flexDirection: 'row', alignItems: 'stretch', gap: 12 },
  chipRule: { width: 1, alignSelf: 'stretch', marginHorizontal: 4, backgroundColor: C.rule },
  // A row, so the card inside is as tall as its neighbours.
  hit: { flexDirection: 'row' },
  // Lines the card up with the stacks beside it, which have 10 points of edges on top.
  railCard: { flexDirection: 'row', paddingTop: 10 },
  seeAllBox: { minHeight: 44, justifyContent: 'flex-end' },
  search: { backgroundColor: C.card, borderWidth: 1, borderColor: C.rule, borderRadius: 12, minHeight: 50, paddingHorizontal: 14, fontFamily: F.body, fontSize: 17, color: C.ink },
  row: { gap: 8, paddingTop: 12 },
  avoidRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12, backgroundColor: C.card, borderWidth: 1, borderColor: C.rule, borderRadius: 12, paddingHorizontal: 14, minHeight: 48, paddingVertical: 8 },
  avoidText: { flex: 1, fontFamily: F.body, fontSize: 15, lineHeight: 20, color: C.muted },
  resultRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 14, marginBottom: 2 },
  result: { fontFamily: F.mono, fontSize: 13, color: C.muted, flex: 1 },
  clear: { fontFamily: F.bodyBold, fontSize: 15, color: C.accent },
  empty: { fontFamily: F.body, fontSize: 17, color: C.muted, marginTop: 24, textAlign: 'center' },
  chapter: { marginTop: 22 },
  chapterHead: { flexDirection: 'row', alignItems: 'flex-end' },
  chNo: { fontFamily: F.mono, fontSize: 11, letterSpacing: 1, color: C.muted, textTransform: 'uppercase' },
  h2: { fontFamily: F.display, fontSize: 24, lineHeight: 30, color: C.ink, textTransform: 'uppercase', letterSpacing: 0.4 },
  seeAll: { fontFamily: F.bodyBold, fontSize: 15, color: C.accent, paddingBottom: 4 },
  chDesc: { fontFamily: F.body, fontSize: 15, lineHeight: 21, color: C.muted, marginTop: 2, marginBottom: 4 },
});
