/** "What can I make?": match recipes to the gear and food someone has. Ported from the web cookbook. */
import { avoidState, mealOK } from './browse';
import type { Recipe } from './types';

/** Things "I have the basics" covers. */
export const BASICS: ReadonlySet<string> = new Set(['salt', 'pepper', 'oil', 'butter', 'flour', 'sugar', 'garlic', 'spices', 'baking', 'water']);

/** [label, tools]; null means every tool. */
export const GEAR_PRESETS: [string, string[] | null][] = [
  ['Dorm room', ['microwave']],
  ['Basic kitchen', ['microwave', 'stovetop', 'oven']],
  ['Fully loaded', null],
];
export const DEFAULT_TOOLS = ['microwave', 'stovetop', 'oven'];
export const TIME_OPTIONS: [number, string][] = [
  [0, 'Any time'],
  [20, '20 min'],
  [30, '30 min'],
  [60, '1 hour'],
  [120, '2 hours'],
];

export function canCook(r: Recipe, tools: ReadonlySet<string>): boolean {
  const e = r.eq;
  if (!e) return true;
  if (e.parts.every((part) => part.some((set) => set.every((t) => tools.has(t))))) return true;
  return e.alt.some((k) => tools.has(k) || (k === 'nospecial' && (tools.has('stovetop') || tools.has('oven'))));
}

export interface KitchenState {
  pantry: ReadonlySet<string>;
  tools: ReadonlySet<string>;
  basics: boolean;
}
export interface Score {
  /** Ingredient groups that count (basics left out when the person has them). */
  need: string[][];
  miss: string[][];
  used: number;
}
export function score(r: Recipe, k: KitchenState): Score {
  const need = (r.need ?? []).filter((g) => !(k.basics && g.some((i) => BASICS.has(i))));
  const miss = need.filter((g) => !g.some((i) => k.pantry.has(i) || (k.basics && BASICS.has(i))));
  return { need, miss, used: need.length - miss.length };
}

export interface Match extends Score {
  recipe: Recipe;
}
export interface Finder {
  /** Nothing missing. */
  ready: Match[];
  /** One or two things to grab. */
  almost: Match[];
}
export function findRecipes(
  recipes: readonly Recipe[],
  k: KitchenState,
  opts: { meal: string; maxMinutes: number; avoid: ReadonlySet<string> },
): Finder {
  const pool: Match[] = recipes
    .filter((r) => avoidState(r, opts.avoid).ok && canCook(r, k.tools) && mealOK(r, opts.meal) && (!opts.maxMinutes || (r.time ?? 999) <= opts.maxMinutes))
    .map((r) => ({ recipe: r, ...score(r, k) }))
    .filter((x) => x.need.length > 0 && x.used > 0);
  const sort = (a: Match, b: Match) => a.miss.length - b.miss.length || b.used - a.used || (a.recipe.time ?? 999) - (b.recipe.time ?? 999);
  return {
    ready: pool.filter((x) => !x.miss.length).sort(sort),
    almost: pool.filter((x) => x.miss.length > 0 && x.miss.length <= 2).sort(sort),
  };
}
