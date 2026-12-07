import { canCook, findRecipes, score } from '../kitchen';
import { calcTargets, dayTotals, DEFAULT_PROFILE, fitsWhatsLeft, highProtein } from '../macros';
import type { Cookbook, Recipe } from '../types';

const book = require('../../../content/recipes.json') as Cookbook;
const R = book.recipes;
const none: ReadonlySet<string> = new Set();
const allTools = new Set((book.tools ?? []).map((t) => t[0]));

describe('canCook', () => {
  const r = { eq: { parts: [[['smoker']], [['stovetop']]], alt: ['oven'] } } as unknown as Recipe;
  it('needs every part, or a written other method', () => {
    expect(canCook(r, new Set(['smoker', 'stovetop']))).toBe(true);
    expect(canCook(r, new Set(['smoker']))).toBe(false);
    expect(canCook(r, new Set(['oven']))).toBe(true);
    expect(canCook({} as Recipe, none)).toBe(true);
  });
  it('lets a full kitchen cook every recipe, and a microwave only some', () => {
    expect(R.every((x) => canCook(x, allTools))).toBe(true);
    const micro = R.filter((x) => canCook(x, new Set(['microwave']))).length;
    expect(micro).toBeGreaterThan(0);
    expect(micro).toBeLessThan(R.length);
  });
});

describe('score and findRecipes', () => {
  const r = { need: [['chicken'], ['salt'], ['rice', 'pasta']] } as unknown as Recipe;
  it('leaves basics out when the person has them', () => {
    expect(score(r, { pantry: new Set(['chicken']), tools: none, basics: true })).toMatchObject({ used: 1, miss: [['rice', 'pasta']] });
    expect(score(r, { pantry: new Set(['chicken', 'pasta']), tools: none, basics: true }).miss).toEqual([]);
    expect(score(r, { pantry: new Set(['chicken', 'pasta']), tools: none, basics: false }).miss).toEqual([['salt']]);
  });
  it('finds nothing from an empty kitchen and everything from a full one', () => {
    const empty = findRecipes(R, { pantry: none, tools: allTools, basics: true }, { meal: '', maxMinutes: 0, avoid: none });
    expect(empty.ready).toHaveLength(0);
    const full = new Set((book.pantry?.items ?? []).map((i) => i[0]));
    const all = findRecipes(R, { pantry: full, tools: allTools, basics: true }, { meal: '', maxMinutes: 0, avoid: none });
    expect(all.almost).toHaveLength(0);
    expect(all.ready.length).toBeGreaterThan(300);
  });
  it('respects time, meal and avoided food', () => {
    const full = new Set((book.pantry?.items ?? []).map((i) => i[0]));
    const k = { pantry: full, tools: allTools, basics: true };
    const quick = findRecipes(R, k, { meal: 'breakfast', maxMinutes: 20, avoid: none }).ready;
    expect(quick.length).toBeGreaterThan(0);
    expect(quick.every((m) => (m.recipe.time ?? 999) <= 20 && m.recipe.meal?.includes('breakfast'))).toBe(true);
    const noFish = findRecipes(R, k, { meal: '', maxMinutes: 0, avoid: new Set(['seafood']) }).ready;
    expect(noFish.some((m) => m.recipe.ch === 'Seafood')).toBe(false);
  });
  it('every pantry id a recipe needs exists in the pantry list', () => {
    const ids = new Set((book.pantry?.items ?? []).map((i) => i[0]));
    const unknown = new Set(R.flatMap((x) => (x.need ?? []).flat()).filter((i) => !ids.has(i)));
    expect([...unknown]).toEqual([]);
  });
});

describe('macros', () => {
  it('needs age, height and weight', () => {
    expect(calcTargets(DEFAULT_PROFILE)).toBeNull();
  });
  it('estimates targets with Mifflin-St Jeor', () => {
    const t = calcTargets({ ...DEFAULT_PROFILE, age: '30', ft: '5', inch: '10', lb: '180' })!;
    // bmr = 10*81.648 + 6.25*177.8 - 150 + 5 = 1782.73; tdee = bmr*1.55 = 2763.2
    expect(t.bmr).toBe(1783);
    expect(t.tdee).toBe(2763);
    expect(t.kcal).toBe(2760);
    expect(t.p).toBe(144);
    expect(t.f).toBe(77);
    expect(t.c).toBe(Math.round((2760 - 144 * 4 - 77 * 9) / 4));
    expect(t.veryLow).toBe(false);
  });
  it('warns on a very low target', () => {
    expect(calcTargets({ ...DEFAULT_PROFILE, sex: 'female', age: '60', ft: '5', inch: '0', lb: '100', act: '1.2', goal: '-500' })!.veryLow).toBe(true);
  });
  it('adds up the day by servings', () => {
    const r = R.find((x) => x.serving)!;
    const t = dayTotals([{ id: r.id, n: 1.5 }, { id: 'GONE', n: 1 }], R);
    expect(t.kcal).toBeCloseTo(r.serving![1] * 1.5);
    expect(t.p).toBeCloseTo(r.serving![2] * 1.5);
  });
  it('suggests mains that fit, and none when nothing is left', () => {
    const fits = fitsWhatsLeft(R, 400, none);
    expect(fits.length).toBeGreaterThan(0);
    expect(fits.length).toBeLessThanOrEqual(8);
    expect(fits.every((r) => r.serving![1] <= 420)).toBe(true);
    expect(fitsWhatsLeft(R, 0, none)).toEqual([]);
  });
  it('lists high-protein picks', () => {
    const hp = highProtein(R, none);
    expect(hp.length).toBeGreaterThan(0);
    expect(hp.every((r) => r.serving![2] >= 40)).toBe(true);
  });
});
