/**
 * Recipe families: several ways to make the same dish ("Mac and Cheese, 4 ways").
 * A recipe joins a family through its own `family` field (from the Cooking project) or,
 * until the content carries that field, through a list of ids kept beside the app's data.
 */
import { avoidState } from './browse';
import type { Recipe } from './types';

export interface FamilySeed {
  name: string;
  ids: string[];
}
export interface Family {
  name: string;
  recipes: Recipe[];
}

/** Families with at least two recipes, in the order first seen. A recipe's own `family` wins over a seed. */
export function buildFamilies(recipes: readonly Recipe[], seeds: readonly FamilySeed[] = []): Family[] {
  const seeded = new Map<string, string>();
  for (const s of seeds) for (const id of s.ids) if (!seeded.has(id)) seeded.set(id, s.name);
  const by = new Map<string, Recipe[]>();
  for (const s of seeds) by.set(s.name, []);
  for (const r of recipes) {
    const name = r.family?.trim() || seeded.get(r.id);
    if (!name) continue;
    const list = by.get(name) ?? [];
    list.push(r);
    by.set(name, list);
  }
  return [...by.entries()].filter(([, list]) => list.length >= 2).map(([name, list]) => ({ name, recipes: list }));
}

/** recipe id -> its family. */
export function familyIndex(families: readonly Family[]): Map<string, Family> {
  const m = new Map<string, Family>();
  for (const f of families) for (const r of f.recipes) m.set(r.id, f);
  return m;
}

/** The members someone can eat, given their "I don't eat" choices. */
export function visibleMembers(f: Family, avoid: ReadonlySet<string>): Recipe[] {
  return avoid.size ? f.recipes.filter((r) => avoidState(r, avoid).ok) : f.recipes;
}

/** "20 min to 1 hr 15 min", or one time when they are all the same, or "" when unknown. */
export function timeRange(recipes: readonly Recipe[]): string {
  const t = recipes.map((r) => r.time ?? 0).filter((x) => x > 0);
  if (!t.length) return '';
  const lo = Math.min(...t);
  const hi = Math.max(...t);
  return lo === hi ? label(lo) : `${label(lo)} to ${label(hi)}`;
}
function label(min: number): string {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${h} hr${m ? ` ${m} min` : ''}`;
}

/** What sets one version apart, in a line: the recipe's own note, or its chapter and time. */
export function memberLine(r: Recipe): string {
  if (r.familyNote?.trim()) return r.familyNote.trim();
  return [r.ch, r.time ? label(r.time) : ''].filter(Boolean).join(' · ');
}

export type RailItem = { kind: 'recipe'; recipe: Recipe } | { kind: 'family'; family: Family; recipes: Recipe[] };

/**
 * One row of cards. When two or more recipes in the row belong to the same family they
 * fold into one family card, placed where the first of them was.
 */
export function foldRail(recipes: readonly Recipe[], index: ReadonlyMap<string, Family>): RailItem[] {
  const count = new Map<string, Recipe[]>();
  for (const r of recipes) {
    const f = index.get(r.id);
    if (f) count.set(f.name, [...(count.get(f.name) ?? []), r]);
  }
  const done = new Set<string>();
  const out: RailItem[] = [];
  for (const r of recipes) {
    const f = index.get(r.id);
    const mates = f ? count.get(f.name)! : [];
    if (f && mates.length >= 2) {
      if (!done.has(f.name)) {
        done.add(f.name);
        out.push({ kind: 'family', family: f, recipes: mates });
      }
    } else out.push({ kind: 'recipe', recipe: r });
  }
  return out;
}
