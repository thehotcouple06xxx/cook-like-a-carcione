import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, Switch, Text, TextInput, View } from 'react-native';

import { MEALS } from '@/core/browse';
import { BASICS, findRecipes, GEAR_PRESETS, TIME_OPTIONS, type Match } from '@/core/kitchen';
import { glance } from '@/core/text';
import { BOOK, RECIPES } from '@/data/cookbook';
import { useSaved } from '@/state/store';
import { Chip, Choice, kit, PageHead, Panel, TextLink } from '@/ui/kit';
import { Page } from '@/ui/Page';
import { RecipeRow } from '@/ui/RecipeRow';
import { say, useSayWhenChanged } from '@/ui/a11y';
import { C, CAP, F } from '@/ui/theme';

const PANTRY = BOOK.pantry ?? { groups: [], items: [] };
const TOOLS = BOOK.tools ?? [];
const LABEL = new Map(PANTRY.items.map((i) => [i[0], i[1]]));
const MEAL_OPTS = MEALS.map(([k, l]) => [k, l === 'All' ? 'Any meal' : l] as const);
const SHOW = 30;

export default function Kitchen() {
  const router = useRouter();
  const { pantry, tools, basics, avoid, togglePantry, clearPantry, toggleTool, setTools, setBasics } = useSaved();
  const [find, setFind] = useState('');
  const [meal, setMeal] = useState('');
  const [maxMinutes, setMaxMinutes] = useState(0);

  const result = useMemo(() => findRecipes(RECIPES, { pantry, tools, basics }, { meal, maxMinutes, avoid }), [pantry, tools, basics, meal, maxMinutes, avoid]);
  const q = find.trim().toLowerCase();
  const open = (id: string) => router.push({ pathname: '/recipe/[id]', params: { id } });
  // The matches are far below the chips: a screen reader hears how they changed.
  useSayWhenChanged(pantry.size ? `${result.ready.length} to cook now, ${result.almost.length} almost there` : '', 1200);
  const needs = (m: Match) => (m.miss.length ? m.miss.map((g) => `Need: ${g.map((id) => LABEL.get(id) ?? id).join(' or ')}`).join('. ') : 'You have everything');

  const row = (m: Match) => (
    <RecipeRow key={m.recipe.id} recipe={m.recipe} detail={`${glance(m.recipe, 'Total')} · uses ${m.used} of your items`} more={needs(m)} onPress={() => open(m.recipe.id)}>
      {m.miss.length ? (
        m.miss.map((g, i) => (
          <Text key={i} style={s.need}>
            Need: {g.map((id) => LABEL.get(id) ?? id).join(' or ')}
          </Text>
        ))
      ) : (
        <Text style={s.ok}>You have everything</Text>
      )}
    </RecipeRow>
  );

  return (
    <Page>
      <PageHead kicker="Cook from what you have" title="What can I make?" />

      <Panel title="1 · What do you cook with?" hint="Pick everything you have. A recipe still shows when it has a method for your gear.">
        <View style={kit.wrapRow}>
          {TOOLS.map(([k, l]) => (
            <Chip key={k} label={l} on={tools.has(k)} onPress={() => toggleTool(k)} />
          ))}
        </View>
        <View style={s.links}>
          {GEAR_PRESETS.map(([label, set]) => (
            <TextLink
              key={label}
              label={label}
              a11yLabel={`Set my gear to: ${label}`}
              onPress={() => {
                setTools(set ?? TOOLS.map((t) => t[0]));
                say(`Gear set to ${label}`);
              }}
            />
          ))}
        </View>
      </Panel>

      <Panel title="2 · What's in your kitchen?" hint="Tap what you have. It is saved on this device, so next time you only update it.">
        <TextInput
          value={find}
          onChangeText={setFind}
          placeholder='Find an ingredient (try "chicken")'
          placeholderTextColor={C.muted}
          style={kit.input}
          maxFontSizeMultiplier={CAP.chrome}
          autoCorrect={false}
          clearButtonMode="while-editing"
          accessibilityLabel="Find an ingredient"
        />
        <View style={s.switchRow}>
          <Text style={[kit.body, { flex: 1 }]} accessible={false}>
            I have the basics (salt, pepper, oil, butter, flour, sugar, garlic, dried spices)
          </Text>
          <Switch value={basics} onValueChange={setBasics} trackColor={{ true: C.accent, false: C.rule }} accessibilityLabel="I have the basics: salt, pepper, oil, butter, flour, sugar, garlic, dried spices" />
        </View>
        {PANTRY.groups.map((g) => {
          const items = PANTRY.items.filter((x) => x[2] === g && (!q || x[1].toLowerCase().includes(q)));
          if (!items.length) return null;
          const covered = (id: string) => basics && BASICS.has(id);
          if (g === 'Basics' && basics && !q) return null;
          const n = items.filter((x) => pantry.has(x[0])).length;
          return (
            <View key={g} style={{ gap: 8 }}>
              <Text style={s.group} accessibilityRole="header" maxFontSizeMultiplier={CAP.chrome}>
                {g}
                {n ? <Text style={s.picked}>  {n} picked</Text> : null}
              </Text>
              <View style={kit.wrapRow}>
                {items.map(([id, label]) => (
                  <Chip key={id} label={label} a11yLabel={covered(id) ? `${label}, one of the basics` : undefined} on={pantry.has(id) || covered(id)} onPress={covered(id) ? undefined : () => togglePantry(id)} />
                ))}
              </View>
            </View>
          );
        })}
        <View style={s.links}>
          <Text style={kit.mono}>{pantry.size} picked</Text>
          {pantry.size ? (
            <TextLink
              label="Clear my picks"
              tone="ember"
              onPress={() => {
                clearPantry();
                say('Your picks are cleared');
              }}
            />
          ) : null}
        </View>
      </Panel>

      <Panel title="3 · Here's what you can make">
        <Choice label="Meal" options={MEAL_OPTS} value={meal} onChange={setMeal} />
        <Choice label="Ready in" options={TIME_OPTIONS} value={maxMinutes} onChange={setMaxMinutes} />
        {pantry.size ? (
          <>
            <Text style={s.sub} accessibilityRole="header" maxFontSizeMultiplier={CAP.chrome}>
              Cook now · {result.ready.length}
            </Text>
            {result.ready.length ? result.ready.slice(0, SHOW).map(row) : <Text style={kit.hint}>Nothing yet with everything on hand. Check "Almost there" below, or add a few more items.</Text>}
            <Text style={s.sub} accessibilityRole="header" maxFontSizeMultiplier={CAP.chrome}>
              Almost there · 1–2 things to grab · {result.almost.length}
            </Text>
            {result.almost.length ? result.almost.slice(0, SHOW).map(row) : <Text style={kit.hint}>No close matches.</Text>}
            <Text style={kit.hint}>Matches look at each recipe's main ingredients; toppings and garnishes don't count. Your "I don't eat" choices still apply.</Text>
          </>
        ) : (
          <Text style={kit.hint}>Pick a few things you have in step 2 and recipes show up here, best matches first.</Text>
        )}
      </Panel>
    </Page>
  );
}

const s = StyleSheet.create({
  links: { flexDirection: 'row', flexWrap: 'wrap', gap: 18, alignItems: 'center' },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  group: { fontFamily: F.displayMed, fontSize: 15, letterSpacing: 0.8, textTransform: 'uppercase', color: C.accent, marginTop: 6 },
  picked: { fontFamily: F.mono, fontSize: 12, color: C.muted, textTransform: 'none' },
  sub: { fontFamily: F.displayMed, fontSize: 17, letterSpacing: 0.6, textTransform: 'uppercase', color: C.ink, marginTop: 8 },
  need: { fontFamily: F.body, fontSize: 14, lineHeight: 19, color: C.ember },
  ok: { fontFamily: F.bodyBold, fontSize: 14, color: C.ok },
});
