/**
 * Reading and scaling the amount at the start of an ingredient line
 * ("1½ cups flour", "14–16 oz ribeye"). Ported from the web cookbook (val, show, scale).
 */
const FR: Record<string, number> = {
  '½': 0.5, '⅓': 1 / 3, '⅔': 2 / 3, '¼': 0.25, '¾': 0.75,
  '⅛': 0.125, '⅜': 0.375, '⅝': 0.625, '⅞': 0.875,
};
const NUM = '(?:\\d+(?:\\.\\d+)?\\s?[½⅓⅔¼¾⅛⅜⅝⅞]|\\d+\\/\\d+|\\d+(?:\\.\\d+)?|[½⅓⅔¼¾⅛⅜⅝⅞])';
export const LEAD = new RegExp('^(' + NUM + ')(\\s*[–-]\\s*(' + NUM + '))?(?=[\\s"(a-zA-Z]|$)');

/** "1½" -> 1.5, "3/4" -> 0.75 */
export function val(text: string): number {
  let t = text.replace(/\s/g, '');
  const frac = t.match(/^(\d+)\/(\d+)$/);
  if (frac) return Number(frac[1]) / Number(frac[2]);
  let whole = 0;
  let part = 0;
  const last = t.slice(-1);
  if (FR[last] !== undefined) {
    part = FR[last];
    t = t.slice(0, -1);
  }
  if (t) whole = parseFloat(t);
  return whole + part;
}

/** 1.5 -> "1½". Rounds to the nearest kitchen fraction; never shows less than ⅛. */
export function show(v: number): string {
  if (v >= 10) return String(Math.round(v * 2) / 2).replace('.5', '½');
  const opts: [number, string][] = [
    [0, ''], [0.125, '⅛'], [0.25, '¼'], [1 / 3, '⅓'], [0.5, '½'], [2 / 3, '⅔'], [0.75, '¾'], [1, ''],
  ];
  let whole = Math.floor(v);
  const fr = v - whole;
  let best = opts[0];
  for (const o of opts) if (Math.abs(o[0] - fr) < Math.abs(best[0] - fr)) best = o;
  if (best[0] === 1) {
    whole += 1;
    best = opts[0];
  }
  if (whole === 0 && !best[1]) return '⅛';
  return (whole ? String(whole) : '') + best[1];
}

export interface ScaledLine {
  /** The amount, already multiplied ("" when the line has none). */
  q: string;
  /** Everything after the amount. */
  rest: string;
}

export function scale(line: string, mult: number): ScaledLine {
  const x = line.match(LEAD);
  if (!x) return { q: '', rest: line };
  const rest = line.slice(x[0].length);
  if (mult === 1) return { q: x[0], rest };
  let q = show(val(x[1]) * mult);
  if (x[3]) q += '–' + show(val(x[3]) * mult);
  return { q, rest };
}
