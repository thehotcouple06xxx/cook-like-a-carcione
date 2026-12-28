import { avoidState, isFiltered, matches, mealOK, type BrowseQuery } from '../browse';
import { checkCookbook } from '../content';
import { plainText, splitTemps } from '../text';
import type { Cookbook, Recipe } from '../types';

const book = require('../../../content/recipes.json') as Cookbook;
const R = book.recipes;
const q = (over: Partial<BrowseQuery> = {}): BrowseQuery => ({
  chapter: '', meal: '', filters: new Set(), text: '', favorites: new Set(), avoid: new Set(), ...over,
});
const count = (query: BrowseQuery) => R.filter((r) => matches(r, query)).length;

describe('the shipped cookbook', () => {
  it('passes the content check', () => {
    expect(checkCookbook(book)).toEqual([]);
  });
  it('is the family copy: no per-person portion rows', () => {
    expect(R.every((r) => !(r as Recipe & { por?: unknown[] }).por?.length)).toBe(true);
  });
});

describe('matches', () => {
  it('shows everything with no filters', () => {
    expect(isFiltered(q())).toBe(false);
    expect(count(q())).toBe(R.length);
  });
  it('filters by chapter, meal and chips', () => {
    expect(count(q({ chapter: 'Seafood' }))).toBe(R.filter((r) => r.ch === 'Seafood').length);
    expect(count(q({ meal: 'breakfast' }))).toBe(R.filter((r) => r.meal?.includes('breakfast')).length);
    expect(count(q({ filters: new Set(['veg']) }))).toBe(R.filter((r) => r.diet?.includes('vegetarian')).length);
    const both = count(q({ filters: new Set(['quick', 'smoker']) }));
    expect(both).toBeLessThanOrEqual(count(q({ filters: new Set(['quick']) })));
  });
  it('treats Snacks & Desserts as snack or dessert', () => {
    const r = { meal: ['dessert'] } as Recipe;
    expect(mealOK(r, 'treat')).toBe(true);
    expect(mealOK(r, 'dinner')).toBe(false);
  });
  it('only shows favourites when the star chip is on', () => {
    expect(count(q({ filters: new Set(['fav']), favorites: new Set(['R001', 'R002']) }))).toBe(2);
  });
  it('searches titles and ingredients without caring about capitals', () => {
    expect(count(q({ text: 'RIBEYE' }))).toBeGreaterThan(0);
    expect(count(q({ text: 'zzzz-not-a-food' }))).toBe(0);
  });
});

describe('avoidState', () => {
  it('always hides seafood dishes when seafood is avoided', () => {
    const fishy = R.filter((r) => r.ch === 'Seafood');
    expect(fishy.length).toBeGreaterThan(0);
    expect(fishy.every((r) => !avoidState(r, new Set(['seafood'])).ok)).toBe(true);
  });
  it('keeps a recipe that has a swap for the avoided thing', () => {
    const r = R.find((x) => x.contains?.includes('dairy') && x.swaps?.some((s) => s[0] === 'dairy'))!;
    const s = avoidState(r, new Set(['dairy']));
    expect(s.hit).toEqual(['dairy']);
    expect(s.ok).toBe(true);
  });
  it('hides a recipe with no swap', () => {
    const r = { ch: 'X', contains: ['dairy'], swaps: [] } as unknown as Recipe;
    expect(avoidState(r, new Set(['dairy'])).ok).toBe(false);
  });
});

describe('splitTemps', () => {
  it('marks temperatures', () => {
    expect(splitTemps('Heat to <t>225°F</t>. Rest.')).toEqual([
      { text: 'Heat to ', temp: false },
      { text: '225°F', temp: true },
      { text: '. Rest.', temp: false },
    ]);
  });
});

describe('plainText', () => {
  it('takes the temperature marks out and keeps every word', () => {
    expect(plainText('Heat to <t>225°F</t>, then <t>350°F</t>. Rest.')).toBe('Heat to 225°F, then 350°F. Rest.');
    expect(plainText('No marks here.')).toBe('No marks here.');
    expect(plainText('')).toBe('');
  });
});
