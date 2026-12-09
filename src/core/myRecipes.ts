/**
 * A person's own recipes: sorting pasted text into a title, ingredients and steps ("tidy"),
 * and turning what they saved into the same shape as a cookbook recipe so scaling, cook mode
 * and the shopping list work unchanged. Everything here runs on the phone.
 */
import type { Pair, Recipe } from './types';

export const MY_CHAPTER = 'My recipes';

/** What is stored for one of the person's own recipes: plain text, easy to edit. */
export interface MyRecipe {
  /** "M" + a number; never collides with the cookbook's "R###". */
  id: string;
  title: string;
  /** "" when not known. */
  serves: string;
  /** Total minutes, "" when not known. */
  minutes: string;
  meal: string;
  /** One ingredient per line. A line ending in ":" starts a group ("For the sauce:"). */
  ingredients: string;
  /** One step per line. */
  steps: string;
  notes: string;
  /** Where it came from (a link or a name), "" when the person's own. */
  source: string;
}

export const EMPTY_MY_RECIPE: Omit<MyRecipe, 'id'> = {
  title: '', serves: '', minutes: '', meal: 'dinner', ingredients: '', steps: '', notes: '', source: '',
};

export function isMine(id: string | undefined): boolean {
  return !!id && /^M\d+$/.test(id);
}

/** The next free id. */
export function newId(existing: readonly { id: string }[]): string {
  let n = 1;
  for (const r of existing) n = Math.max(n, (parseInt(r.id.slice(1), 10) || 0) + 1);
  return 'M' + n;
}

const lines = (text: string) =>
  text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

/** A saved recipe is usable once it has a name, an ingredient and a step. */
export function problems(r: Omit<MyRecipe, 'id'>): string[] {
  const out: string[] = [];
  if (!r.title.trim()) out.push('Give it a name.');
  if (!lines(r.ingredients).some((l) => !l.endsWith(':'))) out.push('Add at least one ingredient.');
  if (!lines(r.steps).length) out.push('Add at least one step.');
  return out;
}

/** Steps that tell the cook nothing to go by ("cook until done"): no time, temperature or sign to look for. */
const VAGUE = /\b(until|till|til)\s+(it(?:'s| is)\s+)?(done|cooked|ready|finished)\b|\bcook (it )?through\b/i;
const HAS_CUE = /\d|\b(golden|brown|tender|crisp|bubbl|thick|soft|melt|pink|opaque|fragrant|translucent|boil|simmer|set|firm|fork)/i;
export function vagueSteps(steps: string): number[] {
  const out: number[] = [];
  lines(steps).forEach((l, i) => {
    if (VAGUE.test(l) && !HAS_CUE.test(l.replace(VAGUE, ''))) out.push(i + 1);
  });
  return out;
}

export function toRecipe(m: MyRecipe): Recipe {
  const groups: [string, string[]][] = [];
  for (const l of lines(m.ingredients)) {
    if (l.endsWith(':')) groups.push([l.slice(0, -1), []]);
    else {
      if (!groups.length) groups.push(['Ingredients', []]);
      // Typed "1 1/2 cups" becomes "1½ cups" here too, so it doubles correctly.
      groups[groups.length - 1][1].push(tidyAmount(l));
    }
  }
  const ing = groups.filter((g) => g[1].length);
  const minutes = parseInt(m.minutes, 10) || 0;
  const serves = parseInt(m.serves, 10) || 0;
  const g: Pair[] = [];
  if (serves) g.push(['Serves', String(serves)]);
  if (minutes) g.push(['Total', minutesLabel(minutes)]);
  if (m.source.trim()) g.push(['From', m.source.trim()]);
  return {
    id: m.id,
    ch: MY_CHAPTER,
    title: m.title.trim() || 'My recipe',
    status: 'Draft',
    f: minutes && minutes <= 30 ? ['quick'] : [],
    meal: m.meal ? [m.meal] : [],
    head: m.notes.trim(),
    g,
    ing: ing.length ? ing : [['Ingredients', []]],
    steps: lines(m.steps).map((l): Pair => ['', l]),
    serving: null,
    heat: [],
    store: '',
    log: '',
    time: minutes || undefined,
    serves: serves || undefined,
  };
}

export function minutesLabel(min: number): string {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${h} hr${m ? ` ${m} min` : ''}`;
}

/* ---------- Tidy: sort pasted text ---------- */

const GLYPH: Record<string, string> = {
  '1/2': '½', '1/3': '⅓', '2/3': '⅔', '1/4': '¼', '3/4': '¾', '1/8': '⅛', '3/8': '⅜', '5/8': '⅝', '7/8': '⅞',
};
/** "1 1/2 cups" -> "1½ cups" and "2 to 3 tbsp" -> "2–3 tbsp", so the amount can be scaled. */
export function tidyAmount(line: string): string {
  return line
    .replace(/^(\d+)[\s-]+(\d\/\d)(?=\s|$)/, (all, whole: string, fr: string) => (GLYPH[fr] ? whole + GLYPH[fr] : all))
    .replace(/^(\d\/\d)(?=\s|$)/, (all, fr: string) => GLYPH[fr] ?? all)
    .replace(/^(\d+)\s+([½⅓⅔¼¾⅛⅜⅝⅞])/, '$1$2')
    .replace(/^(\d+[½⅓⅔¼¾⅛⅜⅝⅞]?|[½⅓⅔¼¾⅛⅜⅝⅞])\s+to\s+(\d+[½⅓⅔¼¾⅛⅜⅝⅞]?|[½⅓⅔¼¾⅛⅜⅝⅞])(?=\s)/i, '$1–$2');
}

const BULLET = /^(?:[•·●▪■□▢☐☑✓✔*+–—-]|\[[ xX]?\])\s+/;
/** "1." or "1)" in front of a line, or the word Step and a number. */
const LIST_NO = /^\d{1,2}\s*[.)]\s+/;
const STEP_WORD = /^step\s*\d{1,2}\s*[.:)-]?\s*/i;
const AMOUNT = /^(?:\d|[½⅓⅔¼¾⅛⅜⅝⅞]|(?:a|an|one|two|three|four|half)\s+(?:pinch|dash|cup|can|clove|handful|stick|bunch|splash|small|medium|large|tsp|tbsp|teaspoon|tablespoon|lb|pound|onion|egg|lemon|lime)\b)/i;
const UNIT = /(?:\b|\d)(cups?|tsp|tbsp|teaspoons?|tablespoons?|oz|ounces?|lbs?|pounds?|g|grams?|kg|ml|l|liters?|cloves?|cans?|pinch|dash|sticks?|slices?|bunch|package|pkg|quarts?|pints?)\b/i;
const HEAD_ING = /^(?:the\s+)?(?:ingredients?|what you(?:'ll| will)? need|you(?:'ll| will) need|shopping list)(?:\s+[^:.!?]{0,25}|\s*\([^)]*\))?\s*:?$/i;
const HEAD_STEPS = /^(?:method(?: of preparation)?|directions?|instructions?|steps?|preparation|how to make(?: it)?|procedure)\s*:?$/i;
const HEAD_NOTES = /^(?:notes?|tips?|recipe notes?|cook'?s notes?)\s*:?$/i;
const INLINE_ING = /^(?:the\s+)?ingredients?\s*:\s*(\S.*)$/i;
const INLINE_STEPS = /^(?:method|directions?|instructions?)\s*:\s*(\S.*)$/i;
const DURATION = '(?:\\d+(?:\\.\\d+)?\\s*(?:hours?|hrs?|h|minutes?|mins?|m)\\b\\s*(?:and\\s+)?)+';
/** A whole line that is only a serving count. */
const SERVES = /^(?:serves|servings?|yields?|makes|feeds)\s*:?\s*(?:about\s+)?(\d{1,3})(?:\s*(?:-|–|to)\s*\d{1,3})?\s*(?:people|servings|portions)?\.?$/i;
/** One or more "Prep time: 10 min" pieces and nothing else on the line. */
const TIME_PIECE = new RegExp('(total|prep|cook|active|ready in)(\\s*time)?\\s*(:)?\\s*(' + DURATION + ')', 'gi');
const VERB = /^(?:pre-?heat|heat|add|mix|stir|brown|bake|cook|simmer|boil|pour|whisk|combine|dump|toss|season|serve|place|put|cut|chop|slice|dice|melt|fry|saute|sauté|grill|roast|smoke|let|rest|remove|drain|spread|scramble|bring|cover|reduce|sear|fold|beat|blend|top|sprinkle|transfer|turn|flip|pat|rub|marinate|set|make|in a|on a|when|once|then|meanwhile)\b/i;

/** "1 hr 10 min" -> 70; "45 minutes" -> 45; 0 when it cannot be read. */
export function readMinutes(text: string): number {
  let total = 0;
  const h = text.match(/(\d+(?:\.\d+)?)\s*(?:h|hr|hrs|hours?)\b/i);
  const m = text.match(/(\d+)\s*(?:m|min|mins|minutes?)\b/i);
  if (h) total += Math.round(parseFloat(h[1]) * 60);
  if (m) total += parseInt(m[1], 10);
  return total;
}

/** Reads "Prep time: 10 min | Cook time: 20 min". Null when the line is anything more than times. */
function timeLine(l: string): { total: number; prep: number; cook: number } | null {
  const t = { total: 0, prep: 0, cook: 0 };
  let found = false;
  const rest = l.replace(TIME_PIECE, (all, kind: string, word: string | undefined, colon: string | undefined, dur: string) => {
    const k = kind.toLowerCase();
    // "Cook 5 min" is a step; "Cook time 5 min" and "Cook: 5 min" are not.
    if ((k === 'cook' || k === 'prep' || k === 'active') && !word && !colon) return all;
    found = true;
    const min = readMinutes(dur);
    if (k === 'total' || k === 'ready in') t.total = min;
    else if (k === 'cook') t.cook += min;
    else t.prep += min;
    return '';
  });
  return found && !/[a-z0-9]/i.test(rest) ? t : null;
}

const wordCount = (l: string) => l.split(/\s+/).length;

function looksLikeIngredient(l: string): boolean {
  if (l.length > 90 || !AMOUNT.test(l)) return false;
  if (/[.!?]\s+[A-Z]/.test(l)) return false;
  return !/[.!?]$/.test(l) || UNIT.test(l);
}

/** Markdown marks, keycap digits and odd spacing out of the way first. */
function plain(raw: string): string {
  return raw
    .replace(/^#{1,6}\s*/, '')
    .replace(/\*\*|__/g, '')
    .replace(/^[*_](.+)[*_]$/, '$1')
    .replace(/^(\d)\uFE0F?\u20E3\s*/, '$1. ')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface Tidied extends Omit<MyRecipe, 'id'> {
  /** Lines the sorter was not sure about; they went into the notes. */
  unsure: number;
}

/**
 * Sort pasted text. Headings like "Ingredients" and "Directions" are trusted when present;
 * without them each line is judged by its own shape. Nothing is thrown away: a line that
 * fits nowhere goes into the notes for the person to move.
 */
export function tidy(text: string): Tidied {
  const out: Tidied = { ...EMPTY_MY_RECIPE, unsure: 0 };
  const ing: string[] = [];
  const steps: string[] = [];
  const notes: string[] = [];
  let section: '' | 'ing' | 'steps' | 'notes' = '';
  let prep = 0;
  let cook = 0;
  let total = 0;
  const all = lines(text).map(plain).filter(Boolean);
  const addIng = (l: string) => {
    // Inside the ingredients, "For the sauce" or a line ending in ":" starts a group.
    if (!AMOUNT.test(l) && (/^for\b.{0,40}$/i.test(l) || (l.endsWith(':') && l.length <= 42))) ing.push(l.replace(/:$/, '') + ':');
    else ing.push(tidyAmount(l));
  };
  const addStep = (l: string) => {
    let t = l.replace(STEP_WORD, '').replace(LIST_NO, '');
    // "1 Heat the oven" when the steps count 1, 2, 3 with no full stop after the number.
    const bare = t.match(/^(\d{1,2})\s+(?=[A-Z][a-z])/);
    if (bare && Number(bare[1]) === steps.length + 1 && !UNIT.test(t.slice(0, 14))) t = t.slice(bare[0].length);
    if (t) steps.push(t);
  };

  for (const raw of all) {
    if (HEAD_ING.test(raw)) {
      section = 'ing';
      continue;
    }
    if (HEAD_STEPS.test(raw)) {
      section = 'steps';
      continue;
    }
    if (HEAD_NOTES.test(raw)) {
      section = 'notes';
      continue;
    }
    const inIng = raw.match(INLINE_ING);
    if (inIng) {
      section = 'ing';
      inIng[1].split(/[,;]\s*(?=\d|[½⅓⅔¼¾⅛⅜⅝⅞])/).forEach((x) => addIng(x.trim()));
      continue;
    }
    const inSteps = raw.match(INLINE_STEPS);
    if (inSteps) {
      section = 'steps';
      addStep(inSteps[1]);
      continue;
    }
    if (section !== 'steps') {
      const sv = raw.match(SERVES);
      if (sv) {
        out.serves = sv[1];
        continue;
      }
      const tm = timeLine(raw);
      if (tm) {
        total = tm.total || total;
        prep += tm.prep;
        cook += tm.cook;
        continue;
      }
    }
    if (/^https?:\/\/\S+$/i.test(raw)) {
      if (out.source) notes.push(raw);
      else out.source = raw;
      continue;
    }

    const stepMark = STEP_WORD.test(raw) || LIST_NO.test(raw);
    const clean = raw.replace(BULLET, '');
    const nothingYet = !ing.length && !steps.length && !notes.length;
    if (!out.title && !section && nothingYet && !stepMark && !looksLikeIngredient(clean) && raw.length <= 80) {
      out.title = clean.replace(/^recipe\s*:\s*/i, '').replace(/\s*recipe$/i, '');
      continue;
    }

    if (section === 'notes') notes.push(clean);
    else if (section === 'ing') addIng(clean.replace(LIST_NO, ''));
    else if (section === 'steps') addStep(clean);
    else if (stepMark) addStep(clean);
    else if (looksLikeIngredient(clean)) addIng(clean);
    else if (!steps.length && !AMOUNT.test(clean) && (/^for\b.{0,40}$/i.test(clean) || (clean.endsWith(':') && clean.length <= 42))) addIng(clean);
    else if (VERB.test(clean) || (ing.length > 0 && /[.!?]$/.test(clean))) addStep(clean);
    else if (ing.length && !steps.length && wordCount(clean) <= 4 && !/[.!?]$/.test(clean)) addIng(clean);
    else {
      notes.push(clean);
      out.unsure += 1;
    }
  }

  const minutes = total || prep + cook;
  out.minutes = minutes ? String(minutes) : '';
  out.ingredients = ing.join('\n');
  out.steps = steps.join('\n');
  out.notes = notes.join('\n');
  return out;
}
