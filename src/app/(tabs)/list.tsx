import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Alert, Platform, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';

import { AISLES, batchLabel, buildItems, cookingPlan, dayLabel, dayOptions, fmtAmt, freezeNote, listAsText, type ShopItem } from '@/core/shopping';
import { useBook } from '@/state/book';
import { useSaved } from '@/state/store';
import { Button, Chip, kit, PageHead, Panel, TextLink } from '@/ui/kit';
import { Page } from '@/ui/Page';
import { C, F } from '@/ui/theme';

const BATCHES = [0.5, 1, 2, 3, 4];
const short = (t: string) => (t.length > 28 ? t.slice(0, 26).trim() + '…' : t);

export default function ShoppingList() {
  const router = useRouter();
  const { list, cookDay, have, today, toggleList, setBatches, setCookDay, toggleHave, uncheckAll, clearList } = useSaved();
  const { all: RECIPES, byId: recipeById } = useBook();
  const ids = Object.keys(list).filter((id) => recipeById(id));
  const groups = useMemo(() => buildItems(list, RECIPES), [list, RECIPES]);
  const plan = useMemo(() => cookingPlan(list, cookDay, RECIPES, today), [list, cookDay, today, RECIPES]);
  const days = useMemo(() => dayOptions(today), [today]);
  const total = AISLES.reduce((n, a) => n + groups[a].length, 0);
  const got = AISLES.reduce((n, a) => n + groups[a].filter((i) => have.has(i.key)).length, 0);

  if (!ids.length) {
    return (
      <Page>
        <PageHead kicker="One list for the week" title="Shopping list" />
        <Panel title="Your list is empty" hint="Open any recipe and tap + Shopping list. The same ingredients from different recipes are added together here.">
          <Button label="Browse recipes" onPress={() => router.navigate('/')} />
        </Panel>
      </Page>
    );
  }

  const forLine = (it: ShopItem) =>
    it.srcs
      .map((src) => {
        const r = recipeById(src.id);
        const amt = it.fam === 'x' || src.amt === null ? '' : fmtAmt(it.fam, src.amt);
        const d = dayLabel(cookDay[src.id], today);
        const extra = [amt, d].filter(Boolean).join(' · ');
        return short(r?.title ?? '') + (extra ? ` (${extra})` : '');
      })
      .join(' · ');
  const send = () => Share.share({ message: listAsText(list, cookDay, RECIPES, today) }).catch(() => {});
  const clear = () => {
    if (Platform.OS === 'web') return clearList();
    Alert.alert('Clear the whole list?', 'This removes every recipe and tick from your shopping list.', [
      { text: 'Keep it', style: 'cancel' },
      { text: 'Clear list', style: 'destructive', onPress: clearList },
    ]);
  };

  return (
    <Page>
      <PageHead kicker={`${got} of ${total} in the cart`} title="Shopping list" />

      <Panel title="What you're cooking" hint="Pick the day for each recipe. Each item below says which recipe it is for and when.">
        {ids.map((id) => {
          const r = recipeById(id)!;
          return (
            <View key={id} style={s.picked}>
              <View style={s.pickedTop}>
                <Pressable style={{ flex: 1 }} onPress={() => router.push({ pathname: '/recipe/[id]', params: { id } })} accessibilityRole="link">
                  <Text style={s.pickedTitle}>{r.title}</Text>
                </Pressable>
                <TextLink label="Remove" tone="ember" onPress={() => toggleList(id)} />
              </View>
              <Text style={kit.fieldLabel}>Cook on</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.scroller}>
                <Chip label="Not set" on={!dayLabel(cookDay[id], today)} onPress={() => setCookDay(id, '')} />
                {days.map(([iso, label]) => (
                  <Chip key={iso} label={label} on={cookDay[id] === iso} onPress={() => setCookDay(id, iso)} />
                ))}
              </ScrollView>
              <Text style={kit.fieldLabel}>Batches</Text>
              <View style={kit.wrapRow}>
                {BATCHES.map((m) => (
                  <Chip key={m} label={batchLabel(m)} on={list[id] === m} onPress={() => setBatches(id, m)} />
                ))}
              </View>
            </View>
          );
        })}
      </Panel>

      {plan.length ? (
        <Panel title="Your cooking plan">
          {plan.map((p) => (
            <View key={p.id} style={s.planRow}>
              <Text style={s.planDay} maxFontSizeMultiplier={1.3}>{p.label}</Text>
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={kit.bold}>{recipeById(p.id)?.title}</Text>
                {p.thaw.length ? <Text style={s.thaw}>❄ The day before: move the {p.thaw.join(', ')} from the freezer to the fridge to thaw.</Text> : null}
                {p.prep.length ? (
                  <Text style={kit.hint}>
                    Heads-up: this one has a {p.prep.join(' / ')}. Check the recipe{/^M\d+$/.test(p.id) ? '' : "'s Make ahead line"}{p.daysOut > 0 ? ' and start it the day before if needed' : ''}.
                  </Text>
                ) : null}
              </View>
            </View>
          ))}
        </Panel>
      ) : null}

      <View style={s.actions}>
        <Button label="Send list" onPress={send} style={{ flex: 1 }} />
        <Button label="Untick all" ghost onPress={uncheckAll} style={{ flex: 1 }} />
      </View>

      {AISLES.filter((a) => groups[a].length).map((a) => (
        <Panel key={a} title={a}>
          {groups[a].map((it) => {
            const done = have.has(it.key);
            const fz = freezeNote(it, cookDay, today);
            return (
              <Pressable
                key={it.key}
                onPress={() => toggleHave(it.key)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: done }}
                accessibilityLabel={`${it.text}${it.opt ? ', optional' : ''}`}
                style={s.item}>
                <Ionicons name={done ? 'checkbox' : 'square-outline'} size={28} color={done ? C.ok : C.muted} />
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={[s.itemText, done && s.done]}>
                    {it.text}
                    {it.opt ? <Text style={s.opt}> optional</Text> : null}
                  </Text>
                  <Text style={s.forLine}>for {forLine(it)}</Text>
                  {fz && !done ? (
                    <Text style={s.thaw}>
                      ❄ Cooking it {fz.ids.map((id) => dayLabel(cookDay[id], today)).join(', ')}: raw{' '}
                      {fz.limit === 2 ? 'ground meat, poultry and fish keep 1–2 days' : 'steaks, chops and roasts keep 3–5 days'} in the fridge. Freeze it when you get home and thaw it in
                      the fridge the day before.
                    </Text>
                  ) : null}
                </View>
              </Pressable>
            );
          })}
        </Panel>
      ))}

      <View style={{ alignItems: 'center' }}>
        <TextLink label="Clear the whole list" tone="ember" onPress={clear} />
      </View>
    </Page>
  );
}

const s = StyleSheet.create({
  picked: { backgroundColor: C.card2, borderRadius: 12, padding: 12, gap: 8 },
  pickedTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  pickedTitle: { fontFamily: F.bodyBold, fontSize: 17, lineHeight: 23, color: C.ink },
  scroller: { gap: 8, paddingRight: 8 },
  planRow: { flexDirection: 'row', gap: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.rule, paddingTop: 10 },
  planDay: { fontFamily: F.mono, fontSize: 13, color: C.accent, width: 86, paddingTop: 3 },
  thaw: { fontFamily: F.body, fontSize: 14, lineHeight: 20, color: '#9CC7E8' },
  actions: { flexDirection: 'row', gap: 10 },
  item: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', minHeight: 48, paddingVertical: 6, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.rule },
  itemText: { fontFamily: F.body, fontSize: 18, lineHeight: 25, color: C.ink },
  done: { color: C.muted, textDecorationLine: 'line-through' },
  opt: { fontFamily: F.mono, fontSize: 12, color: C.muted },
  forLine: { fontFamily: F.body, fontSize: 13, lineHeight: 18, color: C.muted },
});
