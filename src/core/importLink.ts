/**
 * Import from a website link: read the recipe a web page describes about itself
 * (schema.org "Recipe" inside <script type="application/ld+json">) and turn it into the
 * same plain boxes a person types into. This file only reads text; the screen does the
 * fetching. Everything runs on the phone.
 */
import { EMPTY_MY_RECIPE, readMinutes, tidyAmount, type MyRecipe } from './myRecipes';

/** How much of a page is looked at. Recipe data sits near the top or the bottom of far smaller pages. */
export const MAX_PAGE_CHARS = 3_000_000;
/** How long the screen waits for a website before giving up. */
export const LINK_TIMEOUT_MS = 15_000;

/* ---------- The address ---------- */

/**
 * What a person pasted, as an address the phone can ask for: "https://" is added when
 * missing, plain "http://" becomes "https://" (iPhones refuse plain http), and a link
 * inside a longer message is picked out. Null when it is not a web address.
 */
export function cleanAddress(input: string): string | null {
  const text = input.trim();
  if (!text) return null;
  const inside = text.match(/https?:\/\/[^\s<>"']+/i);
  let a = inside ? inside[0] : text;
  // Shared links are often pasted inside brackets or with the sentence's full stop.
  a = a.replace(/^[<(["']+/, '').replace(/[>)\]"'.,;!]+$/, '');
  if (/\s/.test(a)) return null;
  if (/^[a-z][a-z0-9+.-]*:/i.test(a) && !/^https?:\/\//i.test(a)) {
    // "example.com:8080/page" has a colon but no scheme; "mailto:x" and "file:/x" are not web pages.
    if (!/^[^/:]+:\d+(\/|$)/.test(a)) return null;
  }
  a = a.replace(/^https?:\/\//i, '');
  const host = a.split(/[/?#]/)[0];
  if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+(:\d+)?$/i.test(host)) return null;
  if (host.startsWith('-') || /\.\.|-\.|\.-/.test(host)) return null;
  return 'https://' + a;
}

/** "https://www.example.com/a/b" -> "example.com". */
export function siteName(address: string): string {
  return address
    .replace(/^https?:\/\//i, '')
    .split(/[/?#:]/)[0]
    .replace(/^www\./i, '')
    .toLowerCase();
}

/* ---------- Text inside the page's data ---------- */

const NAMED: Record<string, string> = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', hellip: '…',
  deg: '°', frac12: '½', frac14: '¼', frac34: '¾', frac13: '⅓', frac23: '⅔', frac18: '⅛', frac38: '⅜',
  frac58: '⅝', frac78: '⅞', times: '×', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', eacute: 'é',
  egrave: 'è', agrave: 'à', ntilde: 'ñ', ccedil: 'ç', uuml: 'ü', ouml: 'ö', auml: 'ä', iacute: 'í',
  oacute: 'ó', aacute: 'á', uacute: 'ú', ecirc: 'ê', icirc: 'î', ocirc: 'ô', reg: '', trade: '', copy: '©',
  bull: '•', middot: '·', thinsp: ' ', ensp: ' ', emsp: ' ', shy: '', zwnj: '', zwj: '',
};

function fromCode(code: number, all: string): string {
  if (!Number.isFinite(code) || code <= 0 || code > 0x10ffff) return all;
  // Control characters and invisible marks are dropped; a non-breaking space becomes a space.
  if (code === 0xa0 || code === 0x2009 || code === 0x202f) return ' ';
  if (code < 32 && code !== 10) return ' ';
  if (code === 0xad || (code >= 0x200b && code <= 0x200d) || code === 0xfeff) return '';
  try {
    return String.fromCodePoint(code);
  } catch {
    return all;
  }
}

export function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]{1,6}|#\d{1,7}|[a-z][a-z0-9]{1,9});/gi, (all, body: string) => {
    if (body[0] === '#') {
      const hex = body[1] === 'x' || body[1] === 'X';
      return fromCode(parseInt(body.slice(hex ? 2 : 1), hex ? 16 : 10), all);
    }
    return NAMED[body] ?? NAMED[body.toLowerCase()] ?? all;
  });
}

/**
 * Plain text from a piece of page data: tags out (a paragraph, list item or line break
 * becomes a new line), entities read (twice, because pages often encode them twice).
 */
export function plainText(raw: string): string {
  return decodeEntities(
    decodeEntities(raw)
      .replace(/<(script|style)\b[\s\S]*?<\/\1\s*>/gi, ' ')
      .replace(/<\s*(?:br|\/p|\/li|\/div|\/h[1-6]|\/tr)\b[^>]*>/gi, '\n')
      // Bold, links and the like sit inside a sentence: taking them out must not leave a gap.
      .replace(/<\/?(?:b|strong|i|em|u|a|span|sup|sub|small|mark)\b[^>]*>/gi, '')
      .replace(/<\/?[a-z][^>]*>/gi, ' ')
      .replace(/<!--[\s\S]*?-->/g, ' '),
  )
    .replace(/[\u00a0\u2009\u202f]/g, ' ')
    .replace(/[\u00ad\u200b-\u200d\ufeff]/g, '')
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join('\n');
}

const oneLine = (raw: string) => plainText(raw).replace(/\n/g, ' ');

/* ---------- Durations ---------- */

/** "PT1H30M" -> 90, "P1DT2H" -> 1560, "PT45M" -> 45; also "1 hr 10 min" or a bare number of minutes. 0 when unreadable. */
export function isoMinutes(value: unknown): number {
  if (typeof value === 'number') return Number.isFinite(value) && value > 0 ? Math.round(value) : 0;
  if (typeof value !== 'string') return 0;
  const text = value.trim();
  const iso = text.match(/^P(?:(\d+(?:[.,]\d+)?)W)?(?:(\d+(?:[.,]\d+)?)D)?(?:T(?:(\d+(?:[.,]\d+)?)H)?(?:(\d+(?:[.,]\d+)?)M)?(?:(\d+(?:[.,]\d+)?)S)?)?$/i);
  if (iso && /\d/.test(text)) {
    const n = (s: string | undefined) => (s ? parseFloat(s.replace(',', '.')) : 0);
    const min = n(iso[1]) * 10080 + n(iso[2]) * 1440 + n(iso[3]) * 60 + n(iso[4]) + n(iso[5]) / 60;
    // Under a minute still counts as one; nothing at all ("PT0M") is not a time.
    return min > 0 ? Math.max(1, Math.round(min)) : 0;
  }
  if (/^\d{1,4}$/.test(text)) return parseInt(text, 10);
  return readMinutes(text);
}

/* ---------- Finding the recipe in the page ---------- */

type Json = null | boolean | number | string | Json[] | { [key: string]: Json };
type Node = { [key: string]: Json };

const isNode = (v: Json | undefined): v is Node => typeof v === 'object' && v !== null && !Array.isArray(v);
const list = (v: Json | undefined): Json[] => (v === undefined || v === null ? [] : Array.isArray(v) ? v : [v]);

function hasType(node: Node, name: string): boolean {
  return list(node['@type']).some((t) => typeof t === 'string' && t.replace(/^https?:\/\/schema\.org\//i, '').toLowerCase() === name.toLowerCase());
}

/** The JSON blocks a page carries about itself. A block that is not valid JSON is skipped. */
export function dataBlocks(html: string): unknown[] {
  const page = html.length > MAX_PAGE_CHARS ? html.slice(0, MAX_PAGE_CHARS) : html;
  const out: unknown[] = [];
  const re = /<script\b[^>]*\btype\s*=\s*["']?\s*application\/ld\+json[^>]*>([\s\S]*?)<\/script\s*>/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(page))) {
    const body = m[1]
      .replace(/^\s*(?:<!--|\/\/\s*<!\[CDATA\[|<!\[CDATA\[)/, '')
      .replace(/(?:-->|\/\/\s*\]\]>|\]\]>)\s*$/, '')
      .trim();
    if (!body) continue;
    try {
      out.push(JSON.parse(body));
    } catch {
      try {
        // Line breaks and tabs typed straight into a text are the usual reason a block will not read.
        out.push(JSON.parse(body.replace(/[\u0000-\u001f]+/g, ' ')));
      } catch {
        // Not readable: skip this block, another may be fine.
      }
    }
  }
  return out;
}

/** Every Recipe in the data, in page order, wherever it is nested (@graph, lists, mainEntity). */
function findRecipes(value: Json, out: Node[], depth: number): void {
  if (depth > 12 || out.length >= 50) return;
  if (Array.isArray(value)) {
    for (const v of value) findRecipes(v, out, depth + 1);
    return;
  }
  if (!isNode(value)) return;
  if (hasType(value, 'Recipe')) {
    out.push(value);
    return;
  }
  for (const key of Object.keys(value)) {
    const v = value[key];
    if (typeof v === 'object' && v !== null) findRecipes(v, out, depth + 1);
  }
}

/* ---------- Reading one recipe ---------- */

function text(value: Json | undefined): string {
  if (typeof value === 'string') return value;
  if (typeof value === 'number') return String(value);
  if (Array.isArray(value)) return text(value.find((v) => text(v)) ?? '');
  if (isNode(value)) return text(value['@value'] ?? value.name ?? value.text ?? '');
  return '';
}

const BULLET = /^(?:[•·●▪■□▢☐☑✓✔*–—-]|\[[ xX]?\])\s+/;

function ingredientLines(node: Node): string[] {
  const out: string[] = [];
  for (const item of list(node.recipeIngredient ?? node.ingredients)) {
    for (const l of plainText(text(item)).split('\n')) {
      const clean = l.replace(BULLET, '').trim();
      if (clean) out.push(tidyAmount(clean));
    }
  }
  return out;
}

/** A step's number typed in front of it ("1. ", "Step 2:") is dropped; cook mode numbers the steps itself. */
const STEP_NO = /^(?:step\s*\d{1,2}\s*[.:)-]?\s*|\d{1,2}\s*[.)]\s+)/i;

/** `part.name` is the name of a part ("For the sauce"); it goes in front of that part's first step only. */
function stepLines(value: Json | undefined, out: string[], part: { name: string }, depth: number): void {
  if (depth > 6 || value === undefined || value === null) return;
  if (Array.isArray(value)) {
    for (const v of value) stepLines(v, out, part, depth + 1);
    return;
  }
  const add = (raw: string) => {
    for (const l of plainText(raw).split('\n')) {
      const clean = l.replace(STEP_NO, '').trim();
      if (!clean) continue;
      out.push(part.name ? `${part.name}: ${clean}` : clean);
      part.name = '';
    }
  };
  if (typeof value === 'string') return add(value);
  if (!isNode(value)) return;
  const inner = value.itemListElement ?? value.steps;
  if (inner !== undefined && inner !== null && (hasType(value, 'HowToSection') || hasType(value, 'ItemList') || !text(value.text))) {
    const before = out.length;
    const name = hasType(value, 'HowToSection') ? oneLine(text(value.name)).replace(/:$/, '') : '';
    stepLines(inner, out, name ? { name } : part, depth + 1);
    if (out.length > before) return;
  }
  const whole = text(value.text) || text(value.item) || text(value.description) || text(value.name);
  if (whole) add(whole);
}

const SERVING_WORD = /\b(serv|people|person|portion|plate|guest)/i;

/** "4", 4, "4 servings", "Serves 4 to 6", ["4", "4 servings"] -> "4". "24 cookies" is not a serving count. */
function readYield(value: Json | undefined): { serves: string; makes: string } {
  let makes = '';
  for (const item of list(value)) {
    const t = oneLine(text(item));
    if (!t) continue;
    const n = t.match(/\d{1,3}/);
    if (n && parseInt(n[0], 10) > 0 && (/^\d{1,3}$/.test(t) || SERVING_WORD.test(t))) return { serves: String(parseInt(n[0], 10)), makes: '' };
    if (!makes) makes = t;
  }
  return { serves: '', makes };
}

const MEALS: [RegExp, string][] = [
  [/breakfast|brunch/i, 'breakfast'],
  [/dessert|sweet|cake|cookie|pie\b/i, 'dessert'],
  [/side\b|sides\b/i, 'side'],
  [/snack|appetizer|appetiser|starter/i, 'snack'],
  [/lunch/i, 'lunch'],
  [/dinner|supper|main|entr[ée]e/i, 'dinner'],
];

function readMeal(node: Node): string {
  for (const item of list(node.recipeCategory)) {
    const t = text(item);
    for (const [re, meal] of MEALS) if (re.test(t)) return meal;
  }
  return '';
}

/** What was read from a page. `meal` is "" when the page did not say. */
export type Imported = Omit<MyRecipe, 'id'>;

export type LinkResult = { ok: true; recipe: Imported } | { ok: false; why: 'none' };

/**
 * Read a page's own recipe data. Of several recipes on a page the first with ingredients
 * is taken (or, when none lists ingredients, the first with steps). The address goes into
 * the notes as "From: ..." and the site's name into "Where it came from".
 */
export function readRecipePage(html: string, address: string): LinkResult {
  const found: Node[] = [];
  for (const block of dataBlocks(html)) findRecipes(block as Json, found, 0);
  let best: { node: Node; ing: string[]; steps: string[] } | null = null;
  for (const node of found) {
    const ing = ingredientLines(node);
    const steps: string[] = [];
    stepLines(node.recipeInstructions, steps, { name: '' }, 0);
    if (ing.length) {
      best = { node, ing, steps };
      break;
    }
    if (!best && steps.length) best = { node, ing, steps };
  }
  if (!best) return { ok: false, why: 'none' };

  const { node, ing, steps } = best;
  const total = isoMinutes(text(node.totalTime));
  const minutes = total || isoMinutes(text(node.prepTime)) + isoMinutes(text(node.cookTime));
  const { serves, makes } = readYield(node.recipeYield);
  const notes: string[] = [];
  if (makes) notes.push(`Makes: ${makes}`);
  if (address) notes.push(`From: ${address}`);
  return {
    ok: true,
    recipe: {
      ...EMPTY_MY_RECIPE,
      title: oneLine(text(node.name) || text(node.headline)).replace(/\s+recipe$/i, '').slice(0, 120),
      serves,
      minutes: minutes ? String(minutes) : '',
      meal: readMeal(node),
      ingredients: ing.join('\n'),
      steps: steps.join('\n'),
      notes: notes.join('\n'),
      source: address ? siteName(address) : '',
    },
  };
}

/* ---------- What the screen says ---------- */

export type LinkProblem = 'address' | 'offline' | 'slow' | 'missing' | 'refused' | 'none';

const USE_PASTE = 'You can still open the page, copy the recipe text and use the paste box below.';

export const LINK_SAYS: Record<LinkProblem, string> = {
  address: 'That does not look like a web address. It should look like www.example.com/recipe. Copy it from the top of the browser and paste it here.',
  offline: `The page could not be reached. Check that this device is online and that the address is right, then try again. ${USE_PASTE}`,
  slow: `The website took too long to answer. Try again in a moment. ${USE_PASTE}`,
  missing: 'That page was not found. Check the address and try again.',
  refused: `That website would not hand over the page. ${USE_PASTE}`,
  none: `This page did not share its recipe in a way the app can read. ${USE_PASTE}`,
};

/** What a website's answer number means for the cook. Null when the page arrived. */
export function statusProblem(status: number): LinkProblem | null {
  if (status >= 200 && status < 300) return null;
  if (status === 404 || status === 410) return 'missing';
  if (status === 408 || status === 504) return 'slow';
  return 'refused';
}
