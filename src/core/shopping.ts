/**
 * The shopping list: one combined line per ingredient across every recipe on the list,
 * grouped by aisle, with cook days, prep heads-ups and freeze-now notes.
 * Ported from the web cookbook (aisle, parseLine, fmtAmt, buildItems, prepNote, fridgeDays).
 */
import { LEAD, show, val } from './quantities';
import type { Recipe } from './types';

export const AISLES = ['Produce', 'Meat', 'Dairy & eggs', 'Bread & tortillas', 'Frozen', 'Pantry & spices', 'Snacks & commissary'] as const;
export type Aisle = (typeof AISLES)[number];

export function aisle(line: string): Aisle {
  const l = line.toLowerCase();
  if (/frozen/.test(l)) return 'Frozen';
  if (/steak butter/.test(l)) return 'Dairy & eggs';
  if (/tortilla|panko|bread|crouton/.test(l)) return 'Bread & tortillas';
  if (/ramen|chips|fritos|cheetos|doritos|sandwich cookies|creamer|drink-mix|drink mix|summer sausage|beef stick|meat stick|squeeze cheese|cheese spread/.test(l)) return 'Snacks & commissary';
  if (/bell pepper|jalape|zucchini|\bonions?\b(?! powder)|garlic clove|cloves? garlic|head garlic|potato|carrot|\blimes?\b|lemon|cherry tomatoes|spinach|coleslaw mix|cabbage|cucumber|berr|banana|romaine|broccoli|florets|\bears\b|chives|green onion|avocado/.test(l)) return 'Produce';
  if (/powder|paprika|cumin|oregano|thyme|seasoning|kosher salt|black pepper|celery seed|bay lea|sugar|honey|flour|cornmeal|cornstarch|\boil\b|vinegar|ketchup|mustard|worcestershire|marinara|tomato paste|crushed tomatoes|\bbeans\b|refried|\brice\b|pasta|cavatappi|oats|chia|whey|broth|salsa|chili with beans|peanut butter|horseradish|cloves|juice|granola/.test(l)) return 'Pantry & spices';
  if (/\beggs?\b|egg whites/.test(l)) return 'Dairy & eggs';
  // Wider than the web cookbook (D-008): fish, shellfish, lamb, brisket, ribs and tri-tip are shopped at the meat counter too.
  if (/beef|chuck|steak|chicken|turkey|pork|\bham\b|bacon|sausage|ribeye|sirloin|shrimp|salmon|\bcod\b|mahi|tilapia|halibut|\btuna steaks?\b|scallops?|\blamb\b|brisket|(?<!celery )\bribs\b|tri-tip|picanha/.test(l)) return 'Meat';
  if (/milk|cream|butter|cheese|cheddar|parmesan|feta|gouda|yogurt|oikos|cotija|mayonnaise/.test(l)) return 'Dairy & eggs';
  return 'Pantry & spices';
}

/** Lines nobody shops for. */
export const SKIP = /^(hot water|about .*(water|ice)|[\d½¼⅓⅔¾\s–-]+cups? water|pinch of|salt and pepper|foil-lined|plain greek yogurt\s*$)/i;

/** unit word -> [family, how many base units]. Volume counts teaspoons, weight counts ounces. */
const UNITS: Record<string, [string, number]> = {
  tsp: ['v', 1], teaspoon: ['v', 1], teaspoons: ['v', 1], tbsp: ['v', 3], tablespoon: ['v', 3], tablespoons: ['v', 3],
  cup: ['v', 48], cups: ['v', 48], pint: ['v', 96], pints: ['v', 96], quart: ['v', 192], quarts: ['v', 192],
  oz: ['w', 1], ounce: ['w', 1], ounces: ['w', 1], lb: ['w', 16], lbs: ['w', 16], pound: ['w', 16], pounds: ['w', 16],
  g: ['g', 1], can: ['can', 1], cans: ['can', 1], clove: ['clove', 1], cloves: ['clove', 1], slice: ['slice', 1], slices: ['slice', 1],
  package: ['pkg', 1], packages: ['pkg', 1], pkg: ['pkg', 1], packet: ['packet', 1], packets: ['packet', 1], envelope: ['packet', 1],
  bunch: ['bunch', 1], bunches: ['bunch', 1], head: ['head', 1], heads: ['head', 1], stalk: ['stalk', 1], stalks: ['stalk', 1],
  rib: ['stalk', 1], ribs: ['stalk', 1], sprig: ['sprig', 1], sprigs: ['sprig', 1], jar: ['jar', 1], jars: ['jar', 1],
  bag: ['bag', 1], bags: ['bag', 1], box: ['box', 1], boxes: ['box', 1], stick: ['stick', 1], sticks: ['stick', 1],
  pouch: ['pouch', 1], pouches: ['pouch', 1], bottle: ['bottle', 1], bottles: ['bottle', 1],
};
const ULAB: Record<string, [string, string]> = {
  clove: ['clove', 'cloves'], slice: ['slice', 'slices'], pkg: ['package', 'packages'], packet: ['packet', 'packets'],
  bunch: ['bunch', 'bunches'], head: ['head', 'heads'], stalk: ['stalk', 'stalks'], sprig: ['sprig', 'sprigs'], jar: ['jar', 'jars'],
  bag: ['bag', 'bags'], box: ['box', 'boxes'], stick: ['stick', 'sticks'], pouch: ['pouch', 'pouches'], bottle: ['bottle', 'bottles'],
  can: ['can', 'cans'],
};
const DROP = /\b(fresh|freshly|large|medium|small|extra-large|plain|low-sodium|reduced-sodium|unsalted|packed|good|about|of)\b/g;
const SIZE = /^\(?\s*([\d.½¼¾⅓⅔]+)\s*[- ]?(oz|ounce|lb)\b[^)]*\)?\s*/i;
const WORD = /^([A-Za-z]+)\.?\s+/;

export interface ParsedLine {
  /** Unit family: v (volume), w (weight), g, ct (a count), x (no amount), or a named unit such as "can|15 oz". */
  fam: string;
  /** Amount in the family's base unit, or null when the line has none. */
  amt: number | null;
  /** What makes two lines "the same ingredient". */
  key: string;
  name: string;
  opt: boolean;
  size: string;
}

export function parseLine(line: string): ParsedLine {
  const opt = /optional/i.test(line);
  const x = line.match(LEAD);
  let q: number | null = null;
  let rest = line;
  if (x) {
    q = val(x[1]);
    if (x[3]) q = Math.max(q, val(x[3]));
    rest = line.slice(x[0].length);
  }
  rest = rest.trim();
  let size = '';
  let m = rest.match(SIZE);
  if (m && x) {
    size = m[1] + ' ' + m[2].toLowerCase();
    rest = rest.slice(m[0].length);
  }
  let fam = 'ct';
  let mul = 1;
  const w = rest.match(WORD);
  if (q !== null && w && UNITS[w[1].toLowerCase()]) {
    [fam, mul] = UNITS[w[1].toLowerCase()];
    rest = rest.slice(w[0].length);
    m = rest.match(SIZE);
    if (m) {
      size = m[1] + ' ' + m[2].toLowerCase();
      rest = rest.slice(m[0].length);
    }
  }
  rest = rest
    .replace(/^of\s+/i, '')
    .replace(/\b(boneless|skinless|bone-in|skin-on|peeled|deveined|ripe|firm|thick-cut|thin-sliced|softened|cold|warm),\s*/gi, '$1 ');
  let name = rest.split(/,|\s\(|;|\s—\s|\sfor\s(?:serving|the|garnish)/)[0].trim();
  if (!name) name = rest.trim();
  let key = name.toLowerCase().replace(/\(.*?\)/g, '').replace(DROP, '').replace(/[^a-z0-9 -]/g, ' ').replace(/\s+/g, ' ').trim();
  key = key.replace(/oes$/, 'o').replace(/([^s])s$/, '$1');
  if (fam === 'can' && size) fam = 'can|' + size;
  if (q === null) fam = 'x';
  return { fam, amt: q === null ? null : q * mul, key, name, opt, size };
}

export function fmtAmt(fam: string, a: number | null): string {
  if (a === null) return '';
  if (fam === 'v') {
    if (a >= 12) return show(a / 48) + ' cup' + (a / 48 > 1.01 ? 's' : '');
    if (a >= 3) return show(Math.round((a / 3) * 2) / 2) + ' Tbsp';
    return show(a) + ' tsp';
  }
  if (fam === 'w') return a >= 16 ? show(a / 16) + ' lb' : show(a) + ' oz';
  if (fam === 'g') return Math.round(a) + ' g';
  if (fam === 'ct') return show(a);
  const [u, sz] = fam.split('|');
  const L = ULAB[u] ?? [u, u + 's'];
  return show(a) + ' ' + (a > 1.01 ? L[1] : L[0]) + (sz ? ` (${sz})` : '');
}

export interface ItemSource {
  id: string;
  amt: number | null;
}
export interface ShopItem {
  /** Stable id for the "got it" tick. */
  key: string;
  aisle: Aisle;
  fam: string;
  name: string;
  total: number;
  /** "2 lb chicken thighs" */
  text: string;
  /** True only when every recipe calls it optional. */
  opt: boolean;
  /** One entry per recipe that uses it. */
  srcs: ItemSource[];
}

/** `list` maps recipe id -> batches. */
export function buildItems(list: Readonly<Record<string, number>>, recipes: readonly Recipe[]): Record<Aisle, ShopItem[]> {
  const byId = new Map(recipes.map((r) => [r.id, r]));
  const M = new Map<string, ShopItem>();
  for (const [id, mm] of Object.entries(list)) {
    const r = byId.get(id);
    if (!r) continue;
    for (const [, lines] of r.ing) {
      for (const line of lines) {
        if (SKIP.test(line.trim())) continue;
        const p = parseLine(line);
        const a = aisle(line);
        const k = a + '|' + p.key + '|' + p.fam;
        let it = M.get(k);
        if (!it) {
          it = { key: 'c|' + k, aisle: a, fam: p.fam, name: p.name, total: 0, text: '', opt: true, srcs: [] };
          M.set(k, it);
        }
        const amt = p.amt === null ? null : p.amt * mm;
        if (amt !== null) it.total += amt;
        it.opt = it.opt && p.opt;
        const src = it.srcs.find((s) => s.id === id);
        if (src) {
          if (amt !== null) src.amt = (src.amt ?? 0) + amt;
        } else it.srcs.push({ id, amt });
      }
    }
  }
  const groups = Object.fromEntries(AISLES.map((a) => [a, [] as ShopItem[]])) as Record<Aisle, ShopItem[]>;
  for (const it of M.values()) {
    it.text = (it.fam === 'x' ? '' : fmtAmt(it.fam, it.total) + ' ') + it.name;
    groups[it.aisle].push(it);
  }
  for (const a of AISLES) groups[a].sort((x, y) => x.name.localeCompare(y.name));
  return groups;
}

/** How many days raw meat keeps in the fridge (foodsafety.gov), or null when it is cured, cooked or not meat. */
export function fridgeDays(name: string): 2 | 5 | null {
  const t = name.toLowerCase();
  if (/bacon|ham\b|hot dog|deli|smoked sausage|kielbasa|andouille|pepperoni|salami|jerky|cooked|rotisserie|pouch|canned|stock|broth|bouillon|gravy|seasoning|frozen|smoked|shelf-stable|leftover/.test(t)) return null;
  if (/ground|chicken|turkey|poultry|duck|salmon|shrimp|scallop|fish|\bcod\b|mahi|tilapia|halibut|tuna|sausage|brats?\b|chorizo/.test(t)) return 2;
  if (/steak|ribeye|chop|roast|loin|tenderloin|brisket|ribs?\b|chuck|beef|pork|lamb|picanha|tri-tip/.test(t)) return 5;
  return null;
}

/** Steps that need a head start. */
export function prepNote(r: Recipe): string[] {
  const s = JSON.stringify([r.g, r.steps]).toLowerCase();
  const n: string[] = [];
  if (/marinat/.test(s)) n.push('marinate');
  if (/dry[- ]brin|\bbrine\b|\bbrined\b/.test(s)) n.push('brine');
  if (/overnight/.test(s)) n.push('overnight step');
  if (/\bthaw/.test(s)) n.push('thaw');
  if (/\brise\b|\bproof/.test(s)) n.push('dough rise');
  if (/\bsoak/.test(s)) n.push('soak');
  return n;
}

/* ---- cook days: plain "YYYY-MM-DD" strings in the person's own time zone ---- */

const DAY_MS = 864e5;
const WEEKDAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function isoDay(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
function parseDay(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}
/** Whole days from `today` to `day`; null when the day is unset or already past. */
export function daysOut(day: string | undefined, today: string): number | null {
  if (!day) return null;
  const n = Math.round((parseDay(day).getTime() - parseDay(today).getTime()) / DAY_MS);
  return n < 0 ? null : n;
}
export function dayLabel(day: string | undefined, today: string): string {
  const n = daysOut(day, today);
  if (n === null || !day) return '';
  if (n === 0) return 'Today';
  if (n === 1) return 'Tomorrow';
  const d = parseDay(day);
  return `${WEEKDAY[d.getDay()]}, ${MONTH[d.getMonth()]} ${d.getDate()}`;
}
/** Today and the next seven days: [iso, label]. */
export function dayOptions(today: string): [string, string][] {
  const t = parseDay(today);
  return Array.from({ length: 8 }, (_, i) => {
    const iso = isoDay(new Date(t.getFullYear(), t.getMonth(), t.getDate() + i));
    return [iso, dayLabel(iso, today)] as [string, string];
  });
}

export interface FreezeNote {
  limit: 2 | 5;
  /** Recipe ids cooked later than the meat keeps. */
  ids: string[];
}
/** Raw meat bought now but cooked after its fridge life: freeze it, thaw the day before. */
export function freezeNote(item: ShopItem, cookDay: Readonly<Record<string, string>>, today: string): FreezeNote | null {
  if (item.aisle !== 'Meat') return null;
  const limit = fridgeDays(item.name);
  if (!limit) return null;
  const ids = item.srcs.map((s) => s.id).filter((id) => {
    const n = daysOut(cookDay[id], today);
    return n !== null && n > limit;
  });
  return ids.length ? { limit, ids } : null;
}

export interface PlanRow {
  id: string;
  day: string;
  label: string;
  /** Meat to move from freezer to fridge the day before. */
  thaw: string[];
  prep: string[];
  daysOut: number;
}
export function cookingPlan(
  list: Readonly<Record<string, number>>,
  cookDay: Readonly<Record<string, string>>,
  recipes: readonly Recipe[],
  today: string,
): PlanRow[] {
  const byId = new Map(recipes.map((r) => [r.id, r]));
  const meat = buildItems(list, recipes).Meat;
  const rows: PlanRow[] = [];
  for (const id of Object.keys(list)) {
    const r = byId.get(id);
    const n = daysOut(cookDay[id], today);
    if (!r || n === null) continue;
    const thaw = meat
      .filter((it) => {
        const lim = fridgeDays(it.name);
        return lim && n > lim && it.srcs.some((s) => s.id === id);
      })
      .map((it) => it.name);
    rows.push({ id, day: cookDay[id], label: dayLabel(cookDay[id], today), thaw, prep: prepNote(r), daysOut: n });
  }
  return rows.sort((a, b) => a.daysOut - b.daysOut);
}

export function batchLabel(m: number): string {
  return '×' + (m === 0.5 ? '½' : String(m));
}

/** The whole list as plain text, for Notes or a message. */
export function listAsText(
  list: Readonly<Record<string, number>>,
  cookDay: Readonly<Record<string, string>>,
  recipes: readonly Recipe[],
  today: string,
): string {
  const byId = new Map(recipes.map((r) => [r.id, r]));
  const g = buildItems(list, recipes);
  const head = Object.keys(list)
    .map((id) => {
      const r = byId.get(id);
      if (!r) return '';
      const d = dayLabel(cookDay[id], today);
      return `• ${r.title} (${batchLabel(list[id])})${d ? ' — ' + d : ''}`;
    })
    .filter(Boolean)
    .join('\n');
  const body = AISLES.filter((a) => g[a].length)
    .map((a) => a.toUpperCase() + '\n' + g[a].map((it) => `[ ] ${it.text}${it.opt ? ' (optional)' : ''}`).join('\n'))
    .join('\n\n');
  return `Shopping list · Cook Like a Carcione\n${head}\n\n${body}`;
}
