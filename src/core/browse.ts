/** Which recipes show on the browse screen. Ported from the web cookbook (mealOK, avoidState, matches). */
import type { Recipe } from './types';

export const FILTERS: [string, string][] = [
  ['fav', '★ Favorites'],
  ['quick', 'Under 30 min'],
  ['smoker', 'Smoker'],
  ['home', 'Home-style'],
  ['health', 'High-protein'],
  ['veg', 'Vegetarian'],
  ['gf', 'Gluten-free'],
  ['df', 'Dairy-free'],
  ['kid', 'Kid-friendly'],
  ['prep', 'Meal-prep'],
  ['freezer', 'Freezer-friendly'],
  ['jail', 'Barracks / Dorm'],
];
export const FILTER_LABEL: Record<string, string> = Object.fromEntries(FILTERS);

export const MEALS: [string, string][] = [
  ['', 'All'],
  ['breakfast', 'Breakfast'],
  ['lunch', 'Lunch'],
  ['dinner', 'Dinner'],
  ['side', 'Sides'],
  ['treat', 'Snacks & Desserts'],
];

/** [key, label, what it matches in `contains`, the swap key that makes a recipe usable] */
export const AVOID: [string, string, string[], string][] = [
  ['dairy', 'Dairy', ['dairy'], 'dairy'],
  ['gluten', 'Gluten', ['gluten'], 'gluten'],
  ['egg', 'Eggs', ['egg'], 'egg'],
  ['peanut', 'Peanuts', ['peanut'], 'nuts'],
  ['treenut', 'Tree nuts', ['treenut'], 'nuts'],
  ['soy', 'Soy', ['soy'], 'soy'],
  ['sesame', 'Sesame', ['sesame'], 'sesame'],
  ['seafood', 'Seafood dishes', ['__seafood'], '__noswap'],
  ['fish', 'Fish & shellfish (any)', ['fish', 'shellfish'], 'fish'],
  ['pork', 'Pork', ['pork'], 'pork'],
  ['beef', 'Beef', ['beef'], 'beef'],
  ['meat', 'All meat (vegetarian)', ['pork', 'beef', 'poultry', 'fish', 'shellfish'], 'meat'],
  ['mushroom', 'Mushrooms', ['mushroom'], 'mushroom'],
  ['onion', 'Onions', ['onion'], 'onion'],
  ['beans', 'Beans', ['beans'], 'beans'],
  ['spicy', 'Spicy food', ['spicy'], 'spicy'],
  ['cilantro', 'Cilantro', ['cilantro'], 'cilantro'],
  ['apple', 'Apples', ['apple'], 'apple'],
  ['alcohol', 'Alcohol', ['alcohol'], 'alcohol'],
];
const AV = Object.fromEntries(AVOID.map((a) => [a[0], a]));

export function mealOK(r: Recipe, meal: string): boolean {
  if (!meal) return true;
  const m = r.meal ?? [];
  return meal === 'treat' ? m.includes('snack') || m.includes('dessert') : m.includes(meal);
}

export interface AvoidState {
  /** Avoided things this recipe contains. */
  hit: string[];
  /** True when nothing is hit, or every hit has a swap written for it. */
  ok: boolean;
  /** Swap keys that answer the person's avoided things (shown first on the recipe page). */
  swapKeys: string[];
  /** `contains` tags that are hits (highlighted on the recipe page). */
  hitTags: string[];
}

export function avoidState(r: Recipe, avoid: ReadonlySet<string>): AvoidState {
  const contains = (r.contains ?? []).concat(r.ch === 'Seafood' ? ['__seafood'] : []);
  const swaps = new Set((r.swaps ?? []).map((x) => x[0]));
  const hit: string[] = [];
  const swapKeys: string[] = [];
  const hitTags: string[] = [];
  let swap = true;
  for (const k of avoid) {
    const a = AV[k];
    if (!a) continue;
    if (a[2].some((t) => contains.includes(t))) {
      hit.push(k);
      swapKeys.push(a[3]);
      hitTags.push(...a[2]);
      if (!swaps.has(a[3])) swap = false;
    }
  }
  return { hit, ok: !hit.length || swap, swapKeys, hitTags };
}

export function haystack(r: Recipe): string {
  return [r.title, r.head, r.ch, (r.tags ?? []).join(' '), r.ing.map((g) => g[1].join(' ')).join(' ')]
    .join(' ')
    .toLowerCase();
}

export interface BrowseQuery {
  chapter: string;
  meal: string;
  filters: ReadonlySet<string>;
  text: string;
  favorites: ReadonlySet<string>;
  avoid: ReadonlySet<string>;
}

/** True when the person searched or picked a filter. "I don't eat" choices alone keep the chapter view. */
export function isFiltered(q: BrowseQuery): boolean {
  return !!(q.text.trim() || q.filters.size || q.chapter || q.meal);
}

export function matches(r: Recipe, q: BrowseQuery): boolean {
  if (q.chapter && r.ch !== q.chapter) return false;
  if (!mealOK(r, q.meal)) return false;
  if (!avoidState(r, q.avoid).ok) return false;
  const diet = r.diet ?? [];
  for (const f of q.filters) {
    if (f === 'fav') {
      if (!q.favorites.has(r.id)) return false;
    } else if (f === 'veg') {
      if (!diet.includes('vegetarian')) return false;
    } else if (f === 'gf') {
      if (!diet.includes('glutenfree')) return false;
    } else if (f === 'df') {
      if (!diet.includes('dairyfree')) return false;
    } else if (!r.f.includes(f)) return false;
  }
  const text = q.text.trim().toLowerCase();
  if (text && !haystack(r).includes(text)) return false;
  return true;
}
