/** Daily targets and the "My day" log. Estimates only, never medical advice. Ported from the web cookbook. */
import { avoidState } from './browse';
import type { Recipe } from './types';

export interface Profile {
  sex: 'male' | 'female';
  age: string;
  ft: string;
  inch: string;
  lb: string;
  /** Activity multiplier. */
  act: string;
  /** Calories added to or taken from maintenance. */
  goal: string;
  /** Protein grams per pound. */
  pro: string;
  /** Fat as a percent of calories. */
  fat: string;
}
export const DEFAULT_PROFILE: Profile = { sex: 'male', age: '', ft: '', inch: '', lb: '', act: '1.55', goal: '0', pro: '0.8', fat: '25' };

export const ACTIVITY: [string, string][] = [
  ['1.2', 'Mostly sitting'],
  ['1.375', 'Light (1–3 workouts a week)'],
  ['1.55', 'Moderate (3–5 a week)'],
  ['1.725', 'Very active (6–7 a week)'],
  ['1.9', 'Athlete or physical job'],
];
export const GOALS: [string, string][] = [
  ['-500', 'Lose about 1 lb a week'],
  ['-250', 'Lose about ½ lb a week'],
  ['0', 'Maintain'],
  ['250', 'Lean gain'],
  ['500', 'Gain'],
];
export const PROTEIN: [string, string][] = [
  ['0.6', '0.6 g per lb'],
  ['0.7', '0.7 g per lb'],
  ['0.8', '0.8 g per lb'],
  ['1', '1.0 g per lb'],
  ['1.2', '1.2 g per lb'],
];
export const FAT: [string, string][] = [
  ['20', '20% of calories'],
  ['25', '25%'],
  ['30', '30%'],
  ['35', '35%'],
];

export interface Targets {
  kcal: number;
  p: number;
  c: number;
  f: number;
}
export interface Estimate extends Targets {
  bmr: number;
  tdee: number;
  /** True when the calorie target is low enough to warn about. */
  veryLow: boolean;
}

/** Mifflin-St Jeor. Null until age, height and weight are filled in. */
export function calcTargets(pf: Profile): Estimate | null {
  const lb = +pf.lb;
  const age = +pf.age;
  const inches = (+pf.ft || 0) * 12 + (+pf.inch || 0);
  if (!lb || !age || !inches) return null;
  const kg = lb * 0.4536;
  const cm = inches * 2.54;
  const bmr = 10 * kg + 6.25 * cm - 5 * age + (pf.sex === 'male' ? 5 : -161);
  const tdee = bmr * +pf.act;
  const kcal = Math.round((tdee + +pf.goal) / 10) * 10;
  const p = Math.round(lb * +pf.pro);
  const f = Math.round((kcal * +pf.fat) / 100 / 9);
  const c = Math.max(0, Math.round((kcal - p * 4 - f * 9) / 4));
  return { bmr: Math.round(bmr), tdee: Math.round(tdee), kcal, p, c, f, veryLow: pf.sex === 'female' ? kcal < 1200 : kcal < 1500 };
}

export interface DayItem {
  id: string;
  /** Servings eaten. */
  n: number;
}
export function dayTotals(items: readonly DayItem[], recipes: readonly Recipe[]): Targets {
  const byId = new Map(recipes.map((r) => [r.id, r]));
  const t = { kcal: 0, p: 0, c: 0, f: 0 };
  for (const it of items) {
    const s = byId.get(it.id)?.serving;
    if (!s) continue;
    t.kcal += s[1] * it.n;
    t.p += s[2] * it.n;
    t.c += s[3] * it.n;
    t.f += s[4] * it.n;
  }
  return t;
}

/** Up to 8 mains that fit the calories left, most protein per calorie first. */
export function fitsWhatsLeft(recipes: readonly Recipe[], kcalLeft: number, avoid: ReadonlySet<string>): Recipe[] {
  if (kcalLeft <= 0) return [];
  return recipes
    .filter((r) => r.serving && avoidState(r, avoid).ok && r.serving[1] <= kcalLeft * 1.05 && (r.meal ?? []).some((m) => m !== 'side'))
    .sort((a, b) => b.serving![2] / Math.max(1, b.serving![1]) - a.serving![2] / Math.max(1, a.serving![1]))
    .slice(0, 8);
}

/** 40 g or more protein a serving, most protein per calorie first. */
export function highProtein(recipes: readonly Recipe[], avoid: ReadonlySet<string>): Recipe[] {
  return recipes
    .filter((r) => r.serving && r.serving[2] >= 40 && avoidState(r, avoid).ok)
    .sort((a, b) => b.serving![2] / b.serving![1] - a.serving![2] / a.serving![1])
    .slice(0, 12);
}
