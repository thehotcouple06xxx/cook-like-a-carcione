import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { ACTIVITY, calcTargets, dayTotals, FAT, fitsWhatsLeft, GOALS, highProtein, PROTEIN, type Profile } from '@/core/macros';
import { portionLabel } from '@/core/text';
import type { Recipe } from '@/core/types';
import { RECIPES } from '@/data/cookbook';
import { useBook } from '@/state/book';
import { useSaved, type TargetText } from '@/state/store';
import { Button, Choice, kit, PageHead, Panel, TextLink } from '@/ui/kit';
import { Page } from '@/ui/Page';
import { RecipeRow } from '@/ui/RecipeRow';
import { say, useTextScale } from '@/ui/a11y';
import { C, CAP, F } from '@/ui/theme';

const SEX = [['male', 'Male'], ['female', 'Female']] as const;
const digits = (t: string) => t.replace(/[^0-9]/g, '').slice(0, 4);

function Num({ label, spoken, value, onChange, placeholder }: { label: string; spoken?: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  // A box wide enough for four digits at the person's text size; fewer fit on a row then.
  const scale = Math.min(useTextScale(), CAP.chrome);
  return (
    <View style={[s.num, { minWidth: 72 * scale }]}>
      <Text style={kit.fieldLabel} maxFontSizeMultiplier={CAP.chrome} accessible={false}>
        {label}
      </Text>
      <TextInput value={value} onChangeText={(t) => onChange(digits(t))} keyboardType="number-pad" placeholder={placeholder} placeholderTextColor={C.muted} style={kit.input} maxFontSizeMultiplier={CAP.chrome} accessibilityLabel={spoken ?? label} />
    </View>
  );
}
function Bar({ label, value, target, unit }: { label: string; value: number; target: number; unit: string }) {
  const pct = target > 0 ? Math.min(100, (value / target) * 100) : 0;
  const over = target > 0 && value > target * 1.05;
  const text = `${Math.round(value)}${unit}${target > 0 ? ` / ${target}${unit}` : ''}`;
  return (
    <View style={{ gap: 4 }} accessible accessibilityRole="progressbar" accessibilityLabel={`${label}: ${Math.round(value)}${unit === 'g' ? ' grams' : ''}${target > 0 ? ` of ${target}` : ', no target set'}${over ? ', over target' : ''}`}>
      <View style={s.barTop}>
        <Text style={kit.bold}>{label}</Text>
        <Text style={kit.mono} maxFontSizeMultiplier={CAP.chrome}>
          {text}
        </Text>
      </View>
      <View style={s.track}>
        <View style={[s.fill, { width: `${pct}%` }, over && { backgroundColor: C.ember }]} />
      </View>
    </View>
  );
}
const macroLine = (r: Recipe) => (r.serving ? `${r.serving[1]} kcal · ${r.serving[2]}g P · ${r.serving[3]}g C · ${r.serving[4]}g F` : '');

export default function Macros() {
  const router = useRouter();
  const { profile, target, dayItems, avoid, setProfile, setTarget, removeFromDay, clearDay } = useSaved();
  const { byId: recipeById } = useBook();
  const est = useMemo(() => calcTargets(profile), [profile]);
  const totals = useMemo(() => dayTotals(dayItems, RECIPES), [dayItems]);
  const T = { kcal: +target.kcal || 0, p: +target.p || 0, c: +target.c || 0, f: +target.f || 0 };
  const left = { kcal: T.kcal - totals.kcal, p: T.p - totals.p };
  const fits = useMemo(() => (T.kcal ? fitsWhatsLeft(RECIPES, left.kcal, avoid) : []), [T.kcal, left.kcal, avoid]);
  const picks = useMemo(() => highProtein(RECIPES, avoid), [avoid]);
  const open = (id: string) => router.push({ pathname: '/recipe/[id]', params: { id } });
  const set = (k: keyof Profile) => (v: string) => setProfile({ [k]: v } as Partial<Profile>);
  const setT = (k: keyof TargetText) => (v: string) => setTarget({ ...target, [k]: v });

  return (
    <Page>
      <PageHead kicker="Estimates, not medical advice" title="Macros" />

      <Panel title="1 · Your daily targets" hint="Fill in your details for an estimate (Mifflin-St Jeor equation), or type your own numbers in step 2.">
        <Choice label="Sex (for the formula)" options={SEX} value={profile.sex} onChange={(v) => setProfile({ sex: v })} />
        <View style={s.nums}>
          <Num label="Age" value={profile.age} onChange={set('age')} placeholder="30" />
          <Num label="Height ft" spoken="Height, feet" value={profile.ft} onChange={set('ft')} placeholder="5" />
          <Num label="Height in" spoken="Height, inches" value={profile.inch} onChange={set('inch')} placeholder="10" />
          <Num label="Weight lb" spoken="Weight, pounds" value={profile.lb} onChange={set('lb')} placeholder="180" />
        </View>
        <Choice label="Activity" options={ACTIVITY} value={profile.act} onChange={set('act')} />
        <Choice label="Goal" options={GOALS} value={profile.goal} onChange={set('goal')} />
        <Choice label="Protein" options={PROTEIN} value={profile.pro} onChange={set('pro')} />
        <Choice label="Fat share" options={FAT} value={profile.fat} onChange={set('fat')} />
        {est ? (
          <>
            <View style={s.tiles}>
              {(
                [
                  ['kcal', String(est.kcal)],
                  ['Protein', `${est.p} g`],
                  ['Carbs', `${est.c} g`],
                  ['Fat', `${est.f} g`],
                ] as const
              ).map(([k, v]) => (
                <View key={k} style={s.tile} accessible accessibilityLabel={`${k} ${v.replace(' g', ' grams')}`}>
                  <Text style={s.tileV} maxFontSizeMultiplier={CAP.tight}>
                    {v}
                  </Text>
                  <Text style={s.tileK} maxFontSizeMultiplier={CAP.tight}>
                    {k}
                  </Text>
                </View>
              ))}
            </View>
            <Text style={kit.hint}>You burn about {est.tdee} kcal a day.</Text>
            {est.veryLow ? <Text style={s.warn}>That's a very low target. Consider a gentler goal, and talk to a doctor or dietitian before eating this little.</Text> : null}
            <Button label="Use these as my targets" onPress={() => {
                setTarget({ kcal: String(est.kcal), p: String(est.p), c: String(est.c), f: String(est.f) });
                say('These are now your targets');
              }}
            />
          </>
        ) : (
          <Text style={kit.hint}>Enter age, height and weight to see an estimate.</Text>
        )}
      </Panel>

      <Panel title="2 · Targets in use" hint="Change any number. These set the bars below.">
        <View style={s.nums}>
          <Num label="Calories" value={target.kcal} onChange={setT('kcal')} />
          <Num label="Protein g" spoken="Protein, grams" value={target.p} onChange={setT('p')} />
          <Num label="Carbs g" spoken="Carbs, grams" value={target.c} onChange={setT('c')} />
          <Num label="Fat g" spoken="Fat, grams" value={target.f} onChange={setT('f')} />
        </View>
      </Panel>

      <Panel title="3 · My day" hint="Tap + My day on any recipe. It logs the portion you picked there, and starts fresh each day.">
        <Bar label="Calories" value={totals.kcal} target={T.kcal} unit="" />
        <Bar label="Protein" value={totals.p} target={T.p} unit="g" />
        <Bar label="Carbs" value={totals.c} target={T.c} unit="g" />
        <Bar label="Fat" value={totals.f} target={T.f} unit="g" />
        {dayItems.length ? (
          <>
            {dayItems.map((it, i) => {
              const r = recipeById(it.id);
              if (!r) return null;
              const sv = r.serving ?? ['', 0, 0, 0, 0];
              return (
                <View key={i} style={s.dayRow}>
                  <View style={{ flexGrow: 1, flexShrink: 1, flexBasis: 200 }} accessible>
                    <Text style={kit.bold}>{r.title}</Text>
                    <Text style={kit.mono} maxFontSizeMultiplier={CAP.chrome}>
                      {portionLabel(it.n)} serving · {Math.round(sv[1] * it.n)} kcal · {Math.round(sv[2] * it.n)}g P
                    </Text>
                  </View>
                  <TextLink
                    label="Remove"
                    a11yLabel={`Remove ${r.title} from my day`}
                    tone="ember"
                    onPress={() => {
                      removeFromDay(i);
                      say(`${r.title} removed from my day`);
                    }}
                  />
                </View>
              );
            })}
            <TextLink
              label="Clear today"
              tone="ember"
              onPress={() => {
                clearDay();
                say('Today is cleared');
              }}
            />
          </>
        ) : (
          <Text style={kit.hint}>Nothing logged yet today.</Text>
        )}
      </Panel>

      {T.kcal ? (
        <Panel
          title="4 · Fits what's left"
          hint={
            left.kcal > 0
              ? `About ${Math.round(left.kcal)} kcal${left.p > 0 ? ` and ${Math.round(left.p)} g protein` : ''} left today. The highest-protein recipes that fit, one serving each:`
              : "You've reached today's calories."
          }>
          {fits.map((r) => (
            <RecipeRow key={r.id} recipe={r} detail={macroLine(r)} onPress={() => open(r.id)} />
          ))}
        </Panel>
      ) : null}

      <Panel title="High-protein picks" hint="40 g or more protein a serving, most protein per calorie first.">
        {picks.map((r) => (
          <RecipeRow key={r.id} recipe={r} detail={macroLine(r)} onPress={() => open(r.id)} />
        ))}
      </Panel>

      <Text style={[kit.hint, { textAlign: 'center' }]}>
        All numbers are estimates from recipe ingredients, not lab-tested, and not medical or dietary advice. Your targets and log stay on this device.
      </Text>
    </Page>
  );
}

const s = StyleSheet.create({
  nums: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  num: { flexGrow: 1, flexBasis: '22%', minWidth: 72, gap: 4 },
  tiles: { flexDirection: 'row', gap: 8 },
  tile: { flex: 1, backgroundColor: C.card2, borderRadius: 10, paddingVertical: 10, alignItems: 'center' },
  tileV: { fontFamily: F.display, fontSize: 19, color: C.ink },
  tileK: { fontFamily: F.mono, fontSize: 11, color: C.muted, textTransform: 'uppercase', marginTop: 2 },
  warn: { fontFamily: F.body, fontSize: 15, lineHeight: 21, color: '#FFB59E' },
  barTop: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 12, justifyContent: 'space-between', alignItems: 'baseline' },
  track: { height: 10, backgroundColor: C.card2, borderRadius: 5, overflow: 'hidden' },
  fill: { height: 10, backgroundColor: C.accent, borderRadius: 5 },
  dayRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 10, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.rule, paddingTop: 8 },
});
