import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, ActivityIndicator, Alert, Platform, StyleSheet, Text, TextInput, View } from 'react-native';

import { cleanAddress, LINK_SAYS, LINK_TIMEOUT_MS, MAX_PAGE_CHARS, pageProblem, readRecipePage, siteName, statusProblem, type Imported, type LinkProblem } from '@/core/importLink';
import { EMPTY_MY_RECIPE, newId, problems, tidy, vagueSteps, type MyRecipe } from '@/core/myRecipes';
import { useSaved } from '@/state/store';
import { Button, Chip, kit, PageHead, Panel, TextLink } from '@/ui/kit';
import { Page } from '@/ui/Page';
import { C, CAP, F } from '@/ui/theme';

type Draft = Omit<MyRecipe, 'id'>;
const MEAL_CHOICES: [string, string][] = [
  ['breakfast', 'Breakfast'],
  ['lunch', 'Lunch'],
  ['dinner', 'Dinner'],
  ['side', 'Side'],
  ['snack', 'Snack'],
  ['dessert', 'Dessert'],
];
const digits = (t: string, most = 3) => t.replace(/[^0-9]/g, '').slice(0, most);

/**
 * The start of a page's text, at most `max` characters. Where the answer can be read piece
 * by piece the reading stops at the limit, so a page without end is never held whole.
 */
async function readStart(page: Response, max: number): Promise<string> {
  const reader = typeof TextDecoder === 'undefined' ? undefined : page.body?.getReader?.();
  if (!reader) return (await page.text()).slice(0, max);
  const decoder = new TextDecoder();
  let out = '';
  try {
    while (out.length < max) {
      const { done, value } = await reader.read();
      if (done) break;
      out += decoder.decode(value, { stream: true });
    }
  } finally {
    reader.cancel().catch(() => {});
  }
  return out.slice(0, max);
}

function Field({ label, hint, value, onChange, lines, placeholder, number, mostDigits, link, onSubmit }: { label: string; hint?: string; value: string; onChange: (v: string) => void; lines?: number; placeholder?: string; number?: boolean; mostDigits?: number; link?: boolean; onSubmit?: () => void }) {
  return (
    <View style={[{ gap: 6 }, number ? { flexGrow: 1, flexBasis: 120 } : null]}>
      <Text style={kit.fieldLabel} maxFontSizeMultiplier={CAP.chrome} accessible={false}>
        {label}
      </Text>
      <TextInput
        value={value}
        onChangeText={(t) => onChange(number ? digits(t, mostDigits) : t)}
        multiline={!!lines}
        keyboardType={number ? 'number-pad' : link ? 'url' : 'default'}
        autoCapitalize={link ? 'none' : undefined}
        autoCorrect={link ? false : undefined}
        spellCheck={link ? false : undefined}
        textContentType={link ? 'URL' : undefined}
        returnKeyType={onSubmit ? 'go' : undefined}
        onSubmitEditing={onSubmit}
        placeholder={placeholder}
        placeholderTextColor={C.muted}
        accessibilityLabel={label}
        accessibilityHint={hint}
        scrollEnabled={!lines}
        // One line cannot wrap, so its text stops growing where it still fits; a box of several lines has no limit.
        maxFontSizeMultiplier={lines ? undefined : CAP.chrome}
        textAlignVertical="top"
        style={[kit.input, lines ? { minHeight: lines * 24 + 24, paddingTop: 12, paddingBottom: 12, lineHeight: 24 } : null]}
      />
      {hint ? <Text style={s.fieldHint}>{hint}</Text> : null}
    </View>
  );
}

const countLines = (text: string, groups = false) => text.split('\n').filter((l) => l && !(groups && l.endsWith(':'))).length;
const plural = (n: number, one: string) => `${n} ${n === 1 ? one : one + 's'}`;

/**
 * Add or change one of the person's own recipes. Pasted text can be sorted into the boxes,
 * and a web address can be read: the phone asks that website for the page, nothing else.
 */
export default function MyRecipeScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const { mine, saveMine, deleteMine } = useSaved();
  // Held from when the screen opened, so the screen does not change shape while a delete closes it.
  const [existing] = useState(() => mine.find((m) => m.id === id));
  const [start] = useState<Draft>(() => (existing ? { ...existing } : { ...EMPTY_MY_RECIPE }));
  const [d, setD] = useState<Draft>(start);
  const [pasted, setPasted] = useState('');
  const [sorted, setSorted] = useState('');
  const [tried, setTried] = useState(false);
  const [link, setLink] = useState('');
  const [getting, setGetting] = useState(false);
  const [linkSaid, setLinkSaid] = useState('');
  // The request in flight, so it can be dropped when the screen closes.
  const request = useRef<AbortController | null>(null);
  // True from the moment a request starts until it has ended, so a second tap cannot start another.
  const busy = useRef(false);
  const open = useRef(true);
  useEffect(() => {
    open.current = true;
    return () => {
      open.current = false;
      request.current?.abort();
    };
  }, []);
  const set = (k: keyof Draft) => (v: string) => setD((old) => ({ ...old, [k]: v }));

  const changed = (Object.keys(start) as (keyof Draft)[]).some((k) => d[k] !== start[k]);
  const ask = (title: string, body: string, yes: string, go: () => void) => {
    if (Platform.OS === 'web') return go();
    Alert.alert(title, body, [
      { text: 'Keep it', style: 'cancel' },
      { text: yes, style: 'destructive', onPress: go },
    ]);
  };
  const leave = () => (changed ? ask('Leave without saving?', 'What you typed here will be lost.', 'Leave', () => router.back()) : router.back());

  const sort = () => {
    if (!pasted.trim()) return;
    const typed = d.title || d.ingredients || d.steps || d.notes;
    if (typed) ask('Replace what is in the boxes?', 'Sorting the pasted recipe replaces the name, ingredients, steps and notes below.', 'Replace', doSort);
    else doSort();
  };
  const doSort = () => {
    const t = tidy(pasted);
    const { unsure, ...fields } = t;
    setD((old) => ({ ...fields, meal: old.meal }));
    const said =
      `Sorted: ${plural(countLines(fields.ingredients, true), 'ingredient')} and ${plural(countLines(fields.steps), 'step')}.` +
        (unsure ? ` ${unsure} ${unsure === 1 ? 'line' : 'lines'} I was not sure about went into Notes.` : '') +
        ' Check the boxes below and fix anything that landed in the wrong place. What you pasted is still in the box above.';
    setSorted(said);
    AccessibilityInfo.announceForAccessibility(said);
  };

  const linkFailed = (why: LinkProblem) => {
    setLinkSaid(LINK_SAYS[why]);
    AccessibilityInfo.announceForAccessibility(LINK_SAYS[why]);
  };
  const getLink = () => {
    if (getting || busy.current) return;
    const address = cleanAddress(link);
    if (!address) return linkFailed('address');
    const typed = d.title || d.ingredients || d.steps || d.notes;
    if (typed) ask('Replace what is in the boxes?', 'Getting the recipe from the website replaces the name, ingredients, steps and notes below.', 'Replace', () => void fetchLink(address));
    else void fetchLink(address);
  };
  /** The one place this screen goes online: it asks the website the cook named for that one page. */
  const fetchLink = async (address: string) => {
    // Two taps, or two answers to "Replace?", still make one request.
    if (busy.current) return;
    busy.current = true;
    const stop = new AbortController();
    request.current = stop;
    let slow = false;
    const timer = setTimeout(() => {
      slow = true;
      stop.abort();
    }, LINK_TIMEOUT_MS);
    setGetting(true);
    setLinkSaid('');
    setSorted('');
    AccessibilityInfo.announceForAccessibility('Getting the recipe from the website.');
    let why: LinkProblem | null = null;
    let got: Imported | null = null;
    try {
      const page = await fetch(address, { signal: stop.signal, credentials: 'omit', headers: { Accept: 'text/html,application/xhtml+xml' } });
      why = statusProblem(page.status) ?? pageProblem(page.headers?.get('content-type'), page.headers?.get('content-length'));
      if (!why) {
        const html = await readStart(page, MAX_PAGE_CHARS);
        try {
          const read = readRecipePage(html, address);
          if (read.ok) got = read.recipe;
          else why = read.why;
        } catch {
          // The page arrived but its data could not be read: that is "no recipe", not "no connection".
          why = 'none';
        }
      }
    } catch {
      why = slow ? 'slow' : 'offline';
    } finally {
      clearTimeout(timer);
      // Whatever is still arriving (a refused or oversized page, the rest of a long one) is dropped.
      stop.abort();
      if (request.current === stop) request.current = null;
      busy.current = false;
    }
    // The screen was closed while waiting: nothing left to show.
    if (!open.current) return;
    setGetting(false);
    if (!got) return linkFailed(why ?? 'none');
    const recipe = got;
    setD((old) => ({ ...recipe, meal: recipe.meal || old.meal }));
    const nIng = countLines(recipe.ingredients, true);
    const nSteps = countLines(recipe.steps);
    const said =
      `Read from ${siteName(address)}: ${plural(nIng, 'ingredient')} and ${plural(nSteps, 'step')}.` +
      (nIng && nSteps ? '' : ` The page did not list its ${nIng ? 'steps' : 'ingredients'}, so add them yourself.`) +
      ' Check the boxes below against the page and fix anything that is off. The address is kept in Notes, so the credit stays with the recipe.';
    setSorted(said);
    AccessibilityInfo.announceForAccessibility(said);
  };

  const missing = problems(d);
  const vague = vagueSteps(d.steps);
  const save = () => {
    setTried(true);
    if (missing.length) return AccessibilityInfo.announceForAccessibility(missing.join(' '));
    if (existing) {
      saveMine({ ...d, id: existing.id });
      return router.back();
    }
    // A new recipe opens straight away, so the person sees where it went.
    const newOne = newId(mine);
    saveMine({ ...d, id: newOne });
    router.replace({ pathname: '/recipe/[id]', params: { id: newOne } });
  };
  const remove = () => {
    if (!existing) return;
    ask('Delete this recipe?', 'It is removed from this device for good.', 'Delete', () => {
      deleteMine(existing.id);
      router.dismissTo('/');
    });
  };

  return (
    <Page onAccessibilityEscape={leave}>
      <PageHead kicker="Kept only on this device" title={existing ? 'Edit my recipe' : 'Add my own recipe'} />
      <TextLink label="‹ Back without saving" a11yLabel="Back without saving" onPress={leave} />

      {existing ? null : (
        <Panel title="Found it on a website?" hint="Paste the page's web address and the recipe on that page is read into the boxes below. Your device asks that website for the page and nothing is sent anywhere else. Some websites do not allow this.">
          <Field label="Web address" value={link} onChange={setLink} link onSubmit={getLink} placeholder="www.example.com/recipe" />
          <Button label={getting ? 'Getting the recipe…' : 'Get the recipe'} ghost busy={getting} onPress={getLink} />
          {getting ? (
            <View style={s.busy} accessible accessibilityRole="progressbar" accessibilityLabel="Getting the recipe from the website" accessibilityState={{ busy: true }} accessibilityLiveRegion="polite">
              <ActivityIndicator color={C.accent} />
              <Text style={[kit.body, { flex: 1 }]}>Getting the recipe from the website. This can take a few seconds.</Text>
            </View>
          ) : null}
          {linkSaid ? (
            <View style={[s.note, { borderLeftColor: C.ember }]} accessibilityLiveRegion="polite">
              <Text style={kit.body}>{linkSaid}</Text>
            </View>
          ) : null}
        </Panel>
      )}
      {existing ? null : (
        <Panel title="Have it written somewhere?" hint="Copy the whole recipe from a message, a note or a web page, paste it here, and it is sorted into the boxes below. Or skip this and type it in.">
          <Field label="Paste the recipe" value={pasted} onChange={setPasted} lines={5} placeholder="Paste here" />
          <Button label="Sort it for me" ghost onPress={sort} />
        </Panel>
      )}
      {sorted ? (
        <View style={s.note} accessibilityLiveRegion="polite">
          <Text style={kit.body}>{sorted}</Text>
        </View>
      ) : null}

      <Panel title="The recipe">
        <Field label="Name" value={d.title} onChange={set('title')} placeholder="Sunday gravy" />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          <Field label="Serves" value={d.serves} onChange={set('serves')} number placeholder="4" />
          <Field label="Total minutes" value={d.minutes} onChange={set('minutes')} number mostDigits={4} placeholder="45" />
        </View>
        <Text style={kit.fieldLabel} maxFontSizeMultiplier={CAP.chrome} accessible={false}>
          Meal
        </Text>
        <View style={kit.wrapRow} accessibilityRole="radiogroup" accessibilityLabel="Meal">
          {MEAL_CHOICES.map(([k, label]) => (
            <Chip key={k} radio label={label} a11yLabel={`Meal: ${label}`} on={d.meal === k} onPress={() => set('meal')(k)} />
          ))}
        </View>
        <Field
          label="Ingredients"
          value={d.ingredients}
          onChange={set('ingredients')}
          lines={7}
          placeholder={'1½ lb ground beef\n1 onion, diced\nFor the sauce:\n1 can crushed tomatoes'}
          hint='One per line, amount first so it can be doubled. End a line with ":" to start a group, like "For the sauce:".'
        />
        <Field
          label="Steps"
          value={d.steps}
          onChange={set('steps')}
          lines={7}
          placeholder={'Brown the beef over medium-high heat, 6 to 8 minutes.\nAdd the onion and cook 5 minutes, until soft.'}
          hint="One step per line. Cook mode shows them one at a time."
        />
        {vague.length ? (
          <View style={s.note}>
            <Text style={kit.body}>
              <Text style={kit.bold}>Step {vague.join(' and ')} says "until done" with no time or temperature. </Text>
              You can save it as it is, and add the time the next time you cook it.
            </Text>
          </View>
        ) : null}
        <Field label="Notes" value={d.notes} onChange={set('notes')} lines={3} placeholder="Anything worth remembering" />
        <Field label="Where it came from" value={d.source} onChange={set('source')} placeholder="Aunt Rose, a website, a friend" />
      </Panel>

      {tried && missing.length ? (
        <View style={[s.note, { borderLeftColor: C.ember }]} accessibilityLiveRegion="polite">
          <Text style={kit.body}>{missing.join(' ')}</Text>
        </View>
      ) : null}
      <Button label={existing ? 'Save changes' : 'Save my recipe'} onPress={save} />
      {existing ? <TextLink label="Delete this recipe" tone="ember" onPress={remove} /> : null}
    </Page>
  );
}

const s = StyleSheet.create({
  fieldHint: { fontFamily: F.body, fontSize: 14, lineHeight: 20, color: C.muted },
  busy: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  note: { backgroundColor: C.card, borderRadius: 10, borderLeftWidth: 4, borderLeftColor: C.accent, padding: 12 },
});
