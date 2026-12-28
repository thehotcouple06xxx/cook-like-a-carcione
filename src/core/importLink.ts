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

/*
 * A page is written by a stranger. These limits keep a broken or hostile page from
 * freezing the phone or filling its storage: every piece of work below is done at most
 * once per character of the page, and what is kept from one recipe has a ceiling.
 */
/** How many data blocks of one page are read. */
export const MAX_BLOCKS = 50;
/** A data block longer than this is skipped. */
export const MAX_BLOCK_CHARS = 500_000;
/** A <script ...> opening tag longer than this is not a data block. */
const MAX_TAG_CHARS = 1_000;
/** How much of one piece of text (a name, one ingredient, one step) is read. */
export const MAX_FIELD_CHARS = 5_000;
/** How much is read when a page gives all its steps as one text. */
export const MAX_STEPS_TEXT_CHARS = 20_000;
/** Most lines kept as ingredients, and as steps. */
export const MAX_LINES = 200;
/** Most characters kept as ingredients, and as steps. With the notes, one recipe stays under about 45,000 characters. */
export const MAX_INGREDIENT_CHARS = 15_000;
export const MAX_STEP_CHARS = 25_000;
/** How deep a text may sit inside lists and objects. */
const MAX_TEXT_DEPTH = 8;
/** A time longer than this is not a time. */
const MAX_DURATION_CHARS = 40;

/* ---------- The address ---------- */

/**
 * What a person pasted, as an address the phone can ask for: "https://" is added when
 * missing, plain "http://" becomes "https://" (iPhones refuse plain http), and a link
 * inside a longer message is picked out. Null when it is not a web address.
 */
export function cleanAddress(input: string): string | null {
  const text = input.trim();
  if (!text) return null;
  // An apostrophe can be part of an address ("/moms-pie's-crust"), so it does not end the link.
  const inside = text.match(/https?:\/\/[^\s<>"]+/i);
  let a = inside ? inside[0] : text;
  // Shared links are often pasted inside brackets or with the sentence's full stop. An
  // apostrophe at the end is cut only when the link was put inside a pair of them.
  const quoted = inside ? text[(inside.index ?? 0) - 1] === "'" : /^[<(["]*'/.test(a);
  a = a.replace(/^[<(["']+/, '').replace(quoted ? /[>)\]"'.,;!]+$/ : /[>)\]".,;!]+$/, '');
  if (/\s/.test(a)) return null;
  if (/^[a-z][a-z0-9+.-]*:/i.test(a) && !/^https?:\/\//i.test(a)) {
    // "example.com:8080/page" has a colon but no scheme; "mailto:x" and "file:/x" are not web pages.
    if (!/^[^/:]+:\d+(\/|$)/.test(a)) return null;
  }
  a = a.replace(/^https?:\/\//i, '');
  const host = a.split(/[/?#]/)[0];
  if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+(:\d+)?$/i.test(host)) return null;
  if (host.startsWith('-') || /\.\.|-\.|\.-/.test(host)) return null;
  // A website has a name. Bare numbers ("192.168.1.1", "0x7f.1") and "localhost" are devices, not websites.
  const labels = host.replace(/:\d+$/, '').toLowerCase().split('.');
  const last = labels[labels.length - 1];
  if (!/^[a-z][a-z0-9-]+$/.test(last) || last === 'localhost') return null;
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

const BREAK_OPEN = new Set(['br']);
const BREAK_CLOSE = new Set(['br', 'p', 'li', 'div', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'tr']);
const INLINE = new Set(['b', 'strong', 'i', 'em', 'u', 'a', 'span', 'sup', 'sub', 'small', 'mark']);
const HIDDEN = new Set(['script', 'style']);

/**
 * Tags out of a text, reading it once from left to right (no pattern here can be made to
 * re-read the text, whatever a page puts in it). A paragraph, list item or line break
 * becomes a new line; bold, links and the like leave no gap; a script or style goes with
 * what is inside it. A tag or comment that never ends is cut off with the rest of the text.
 */
function stripTags(s: string): string {
  const out: string[] = [];
  const tag = /<(\s*)(\/?)([a-z][a-z0-9]*)/iy;
  const shut: Record<string, RegExp> = { script: /<\/script\s*>/gi, style: /<\/style\s*>/gi };
  const neverShut: Record<string, boolean> = {};
  let i = 0;
  while (i < s.length) {
    const lt = s.indexOf('<', i);
    if (lt < 0) break;
    out.push(s.slice(i, lt));
    if (s.startsWith('<!--', lt)) {
      const end = s.indexOf('-->', lt + 4);
      if (end < 0) return out.join('');
      out.push(' ');
      i = end + 3;
      continue;
    }
    tag.lastIndex = lt;
    const m = tag.exec(s);
    const name = m ? m[3].toLowerCase() : '';
    const closing = !!m && m[2] === '/';
    const isBreak = closing ? BREAK_CLOSE.has(name) : BREAK_OPEN.has(name);
    // "2 < 3" and "a < b" are not tags; only a line break may have a space after the "<".
    if (!m || (m[1] && !isBreak)) {
      out.push('<');
      i = lt + 1;
      continue;
    }
    const gt = s.indexOf('>', lt);
    if (gt < 0) return out.join('');
    i = gt + 1;
    if (!closing && HIDDEN.has(name) && !neverShut[name]) {
      const re = shut[name];
      re.lastIndex = i;
      const end = re.exec(s);
      if (end) i = end.index + end[0].length;
      else neverShut[name] = true;
      out.push(' ');
    } else out.push(isBreak ? '\n' : INLINE.has(name) ? '' : ' ');
  }
  if (i < s.length) out.push(s.slice(i));
  return out.join('');
}

/**
 * Plain text from a piece of page data: tags out (a paragraph, list item or line break
 * becomes a new line), entities read (twice, because pages often encode them twice).
 * Only the first `max` characters are read.
 */
export function plainText(raw: string, max: number = MAX_FIELD_CHARS): string {
  const cut = raw.length > max ? raw.slice(0, max) : raw;
  return decodeEntities(stripTags(decodeEntities(cut)))
    .replace(/[\u00a0\u2009\u202f]/g, ' ')
    .replace(/[\u00ad\u200b-\u200d\ufeff]/g, '')
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join('\n');
}

const oneLine = (raw: string) => plainText(raw).replace(/\n/g, ' ');

/* ---------- Durations ---------- */

/** "PT1H30M" -> 90, "P1DT2H" -> 1560, "PT45M" -> 45, "P0Y0M0DT1H5M0S" -> 65; also "1 hr 10 min" or a bare number of minutes. 0 when unreadable. */
export function isoMinutes(value: unknown): number {
  if (typeof value === 'number') return Number.isFinite(value) && value > 0 ? Math.round(value) : 0;
  if (typeof value !== 'string') return 0;
  if (value.length > MAX_DURATION_CHARS * 4) return 0;
  const text = value.trim();
  if (text.length > MAX_DURATION_CHARS) return 0;
  // Years and months may stand before the T ("P0Y0M0DT1H5M0S"); a month counts as 30 days.
  const iso = text.match(/^P(?:(\d+(?:[.,]\d+)?)Y)?(?:(\d+(?:[.,]\d+)?)M)?(?:(\d+(?:[.,]\d+)?)W)?(?:(\d+(?:[.,]\d+)?)D)?(?:T(?:(\d+(?:[.,]\d+)?)H)?(?:(\d+(?:[.,]\d+)?)M)?(?:(\d+(?:[.,]\d+)?)S)?)?$/i);
  if (iso && /\d/.test(text)) {
    const n = (s: string | undefined) => (s ? parseFloat(s.replace(',', '.')) : 0);
    const min = n(iso[1]) * 525600 + n(iso[2]) * 43200 + n(iso[3]) * 10080 + n(iso[4]) * 1440 + n(iso[5]) * 60 + n(iso[6]) + n(iso[7]) / 60;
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

const LD_JSON = /\btype\s*=\s*["']?\s*application\/ld\+json/i;

/** A block's text without the comment or CDATA wrapping some pages put around it. */
function unwrap(raw: string): string {
  let body = raw.trim().replace(/^(?:<!--|\/\/\s{0,20}<!\[CDATA\[|<!\[CDATA\[)/, '');
  if (body.endsWith('-->')) body = body.slice(0, -3);
  else if (body.endsWith(']]>')) {
    body = body.slice(0, -3).trimEnd();
    if (body.endsWith('//')) body = body.slice(0, -2);
  }
  return body.trim();
}

/**
 * The JSON blocks a page carries about itself. A block that is not valid JSON is skipped.
 * The page is walked once from top to bottom: the next ">" and the next "</script>" are
 * each looked for only past the last one found, so thousands of unfinished tags cost no
 * more than one. At most MAX_BLOCKS blocks are read.
 */
export function dataBlocks(html: string): unknown[] {
  const page = html.length > MAX_PAGE_CHARS ? html.slice(0, MAX_PAGE_CHARS) : html;
  const out: unknown[] = [];
  const open = /<script\b/gi;
  const shut = /<\/script\s*>/gi;
  let from = 0;
  let gt = -1;
  let shutAt = -1;
  let shutEnd = -1;
  let blocks = 0;
  while (blocks < MAX_BLOCKS) {
    open.lastIndex = from;
    const m = open.exec(page);
    if (!m) break;
    const at = m.index;
    if (gt < at) {
      gt = page.indexOf('>', at);
      // No tag ends after this point, so no block starts either.
      if (gt < 0) break;
    }
    if (gt - at > MAX_TAG_CHARS) {
      // Too long to be a data block's tag, and so is every "<script" before the last stretch of it.
      from = Math.max(at + m[0].length, gt - MAX_TAG_CHARS);
      continue;
    }
    if (!LD_JSON.test(page.slice(at, gt + 1))) {
      // Nothing up to this ">" names the data type, so no "<script" inside the tag does either.
      from = gt + 1;
      continue;
    }
    const start = gt + 1;
    if (shutAt < start) {
      shut.lastIndex = start;
      const end = shut.exec(page);
      // Nothing closes after this point: this block and any later one never ends.
      if (!end) break;
      shutAt = end.index;
      shutEnd = end.index + end[0].length;
    }
    blocks += 1;
    from = shutEnd;
    if (shutAt - start > MAX_BLOCK_CHARS) continue;
    const body = unwrap(page.slice(start, shutAt));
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

/**
 * The text of a value: itself, the first item of a list that has one, or an object's
 * "@value", name or text. Each value is looked at once, and only MAX_TEXT_DEPTH deep.
 */
function text(value: Json | undefined, depth = 0): string {
  if (typeof value === 'string') return value;
  if (typeof value === 'number') return String(value);
  if (depth >= MAX_TEXT_DEPTH || value === undefined || value === null) return '';
  if (Array.isArray(value)) {
    for (const v of value) {
      const t = text(v, depth + 1);
      if (t) return t;
    }
    return '';
  }
  if (isNode(value)) return text(value['@value'] ?? value.name ?? value.text, depth + 1);
  return '';
}

/** True while another line fits under the line and character limits; `kept` counts the characters so far. */
function fits(out: string[], kept: { chars: number }, line: string, maxChars: number): boolean {
  if (out.length >= MAX_LINES || kept.chars + line.length + 1 > maxChars) return false;
  kept.chars += line.length + 1;
  return true;
}

const BULLET = /^(?:[•·●▪■□▢☐☑✓✔*–—-]|\[[ xX]?\])\s+/;

function ingredientLines(node: Node): string[] {
  const out: string[] = [];
  const kept = { chars: 0 };
  for (const item of list(node.recipeIngredient ?? node.ingredients)) {
    for (const l of plainText(text(item)).split('\n')) {
      const clean = l.replace(BULLET, '').trim();
      if (!clean) continue;
      const line = tidyAmount(clean);
      if (!fits(out, kept, line, MAX_INGREDIENT_CHARS)) return out;
      out.push(line);
    }
  }
  return out;
}

/** A step's number typed in front of it ("1. ", "Step 2:") is dropped; cook mode numbers the steps itself. */
const STEP_NO = /^(?:step\s*\d{1,2}\s*[.:)-]?\s*|\d{1,2}\s*[.)]\s+)/i;

type StepState = { kept: { chars: number }; full: boolean };

/** `part.name` is the name of a part ("For the sauce"); it goes in front of that part's first step only. */
function stepLines(value: Json | undefined, out: string[], part: { name: string }, depth: number, state: StepState): void {
  if (state.full || depth > 6 || value === undefined || value === null) return;
  if (Array.isArray(value)) {
    for (const v of value) {
      if (state.full) return;
      stepLines(v, out, part, depth + 1, state);
    }
    return;
  }
  const add = (raw: string, max: number) => {
    for (const l of plainText(raw, max).split('\n')) {
      const clean = l.replace(STEP_NO, '').trim();
      if (!clean) continue;
      const line = part.name ? `${part.name}: ${clean}` : clean;
      if (!fits(out, state.kept, line, MAX_STEP_CHARS)) {
        state.full = true;
        return;
      }
      out.push(line);
      part.name = '';
    }
  };
  // All the steps as one text is one long piece; a single step is a short one.
  if (typeof value === 'string') return add(value, depth === 0 ? MAX_STEPS_TEXT_CHARS : MAX_FIELD_CHARS);
  if (!isNode(value)) return;
  const own = text(value.text);
  const inner = value.itemListElement ?? value.steps;
  if (inner !== undefined && inner !== null && (hasType(value, 'HowToSection') || hasType(value, 'ItemList') || !own)) {
    const before = out.length;
    const name = hasType(value, 'HowToSection') ? oneLine(text(value.name)).replace(/:$/, '').slice(0, 80) : '';
    stepLines(inner, out, name ? { name } : part, depth + 1, state);
    if (out.length > before || state.full) return;
  }
  const whole = own || text(value.item) || text(value.description) || text(value.name);
  if (whole) add(whole, MAX_FIELD_CHARS);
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
    // "0" and "0 servings" say nothing. The note already starts with "Makes:", so the page's own "Makes" is dropped.
    if (/^0+$/.test(t) || (n && parseInt(n[0], 10) === 0 && SERVING_WORD.test(t))) continue;
    if (!makes) makes = t.replace(/^makes\b\s*:?\s*/i, '').slice(0, 200).trim();
  }
  return { serves: '', makes };
}

/** Sweet words come last: "Sweet Potato Sides" is a side and a "pot pie" is dinner. */
const MEALS: [RegExp, string][] = [
  [/breakfast|brunch/i, 'breakfast'],
  [/side\b|sides\b/i, 'side'],
  [/snack|appetizer|appetiser|starter/i, 'snack'],
  [/lunch/i, 'lunch'],
  [/dinner|supper|main|entr[ée]e|pot[\s-]?pies?\b/i, 'dinner'],
  [/dessert|sweet|cake|cookie|pie\b/i, 'dessert'],
];

function readMeal(node: Node): string {
  for (const item of list(node.recipeCategory)) {
    const t = text(item).slice(0, 200);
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
    stepLines(node.recipeInstructions, steps, { name: '' }, 0, { kept: { chars: 0 }, full: false });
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

/**
 * What a website's answer says about itself before any of it is read: a picture, a PDF or
 * a download is not a recipe page, and a page that says it is larger than the app reads
 * is not fetched. Null when the page may be read (also when the website says nothing).
 */
export function pageProblem(contentType: string | null | undefined, contentLength: string | null | undefined): LinkProblem | null {
  const type = (contentType ?? '').slice(0, 200).trim().toLowerCase();
  if (type && !/^(?:text\/|application\/(?:xhtml\+xml|xml)\b)/.test(type)) return 'none';
  const length = (contentLength ?? '').slice(0, 30).trim();
  if (/^\d+$/.test(length) && (length.length > 9 || parseInt(length, 10) > MAX_PAGE_CHARS)) return 'none';
  return null;
}
