import {
  aisle, batchLabel, buildItems, cookingPlan, dayLabel, dayOptions, daysOut, fmtAmt, freezeNote, fridgeDays, isoDay, listAsText, parseLine, prepNote,
} from '../shopping';
import { portionLabel } from '../text';
import type { Cookbook, Recipe } from '../types';

const book = require('../../../content/recipes.json') as Cookbook;
const R = book.recipes;
const TODAY = '2026-12-07';
const fake = (id: string, lines: string[], extra: Partial<Recipe> = {}): Recipe =>
  ({ id, title: 'Recipe ' + id, ch: 'X', f: [], g: [], ing: [['Main', lines]], steps: [], heat: [], store: '', log: '', ...extra }) as unknown as Recipe;

describe('parseLine', () => {
  it('reads amount, unit and name', () => {
    expect(parseLine('2 Tbsp olive oil')).toMatchObject({ fam: 'v', amt: 6, key: 'olive oil' });
    expect(parseLine('1½ lb ground beef, 80/20')).toMatchObject({ fam: 'w', amt: 24, name: 'ground beef' });
    expect(parseLine('2 large eggs')).toMatchObject({ fam: 'ct', amt: 2, key: 'egg' });
    expect(parseLine('Kosher salt, to taste')).toMatchObject({ fam: 'x', amt: null });
  });
  it('keeps can sizes apart', () => {
    expect(parseLine('1 can (15 oz) black beans, drained').fam).toBe('can|15 oz');
    expect(parseLine('2 (15 oz) cans black beans').fam).toBe('can|15 oz');
  });
  it('uses the top of a range and spots optional lines', () => {
    expect(parseLine('2–3 cloves garlic, minced').amt).toBe(3);
    expect(parseLine('1 jalapeño, sliced (optional)').opt).toBe(true);
  });
});

describe('fmtAmt', () => {
  it('picks the sensible unit', () => {
    expect(fmtAmt('v', 2)).toBe('2 tsp');
    expect(fmtAmt('v', 6)).toBe('2 Tbsp');
    expect(fmtAmt('v', 72)).toBe('1½ cups');
    expect(fmtAmt('w', 8)).toBe('8 oz');
    expect(fmtAmt('w', 24)).toBe('1½ lb');
    expect(fmtAmt('can|15 oz', 2)).toBe('2 cans (15 oz)');
    expect(fmtAmt('ct', 3)).toBe('3');
  });
});

describe('buildItems', () => {
  it('adds the same ingredient across recipes and batches', () => {
    const recipes = [fake('A', ['1 lb ground beef', '1 tsp kosher salt']), fake('B', ['8 oz ground beef', '2 Tbsp olive oil'])];
    const g = buildItems({ A: 2, B: 1 }, recipes);
    const beef = g.Meat.find((i) => i.name === 'ground beef')!;
    expect(beef.text).toBe('2½ lb ground beef');
    expect(beef.srcs).toEqual([{ id: 'A', amt: 32 }, { id: 'B', amt: 8 }]);
    expect(g['Pantry & spices'].map((i) => i.name).sort()).toEqual(['kosher salt', 'olive oil']);
  });
  it('skips water and pinches, and ignores ids that are gone', () => {
    const g = buildItems({ A: 1, GONE: 1 }, [fake('A', ['Pinch of cayenne', 'Hot water', '1 onion'])]);
    expect(Object.values(g).flat().map((i) => i.name)).toEqual(['onion']);
  });
  it('builds a list for every real recipe without a blank name', () => {
    const all = Object.fromEntries(R.map((r) => [r.id, 1]));
    const items = Object.values(buildItems(all, R)).flat();
    expect(items.length).toBeGreaterThan(300);
    expect(items.every((i) => i.name.trim().length > 0 && !/NaN|undefined/.test(i.text))).toBe(true);
  });
});

describe('aisle and fridge life', () => {
  it('sorts lines into aisles', () => {
    expect(aisle('1 lb chicken thighs')).toBe('Meat');
    expect(aisle('2 bell peppers')).toBe('Produce');
    expect(aisle('1 cup shredded cheddar')).toBe('Dairy & eggs');
    expect(aisle('1 tsp garlic powder')).toBe('Pantry & spices');
    expect(aisle('1 bag frozen corn')).toBe('Frozen');
  });
  it('knows what keeps', () => {
    expect(fridgeDays('ground beef')).toBe(2);
    expect(fridgeDays('ribeye steak')).toBe(5);
    expect(fridgeDays('bacon')).toBeNull();
    expect(fridgeDays('rotisserie chicken')).toBeNull();
  });
});

describe('cook days', () => {
  it('labels days', () => {
    expect(dayLabel(TODAY, TODAY)).toBe('Today');
    expect(dayLabel('2026-12-08', TODAY)).toBe('Tomorrow');
    expect(dayLabel('2026-12-10', TODAY)).toBe('Thu, Dec 10');
    expect(dayLabel('2026-12-01', TODAY)).toBe('');
    expect(daysOut(undefined, TODAY)).toBeNull();
  });
  it('offers today and the next seven days, across a month end', () => {
    const o = dayOptions('2026-12-28');
    expect(o).toHaveLength(8);
    expect(o[7][0]).toBe('2027-01-04');
  });
  it('says to freeze meat cooked after it keeps', () => {
    const recipes = [fake('A', ['1 lb ground beef'])];
    const item = buildItems({ A: 1 }, recipes).Meat[0];
    expect(freezeNote(item, { A: '2026-12-08' }, TODAY)).toBeNull();
    expect(freezeNote(item, { A: '2026-12-11' }, TODAY)).toEqual({ limit: 2, ids: ['A'] });
  });
  it('plans in day order with thaw and prep notes', () => {
    const recipes = [
      fake('A', ['1 lb ground beef']),
      fake('B', ['2 ribeye steaks'], { steps: [['Marinate.', 'Marinate overnight.']] }),
      fake('C', ['1 onion']),
    ];
    const plan = cookingPlan({ A: 1, B: 1, C: 1 }, { A: '2026-12-11', B: '2026-12-08' }, recipes, TODAY);
    expect(plan.map((p) => p.id)).toEqual(['B', 'A']);
    expect(plan[0].prep).toEqual(['marinate', 'overnight step']);
    expect(plan[0].thaw).toEqual([]);
    expect(plan[1].thaw).toEqual(['ground beef']);
  });
  it('finds prep steps in real recipes', () => {
    expect(R.some((r) => prepNote(r).length > 0)).toBe(true);
  });
});

describe('listAsText', () => {
  it('writes a plain list', () => {
    const t = listAsText({ A: 2 }, { A: '2026-12-08' }, [fake('A', ['1 lb ground beef'])], TODAY);
    expect(t).toContain('• Recipe A (×2) — Tomorrow');
    expect(t).toContain('MEAT\n[ ] 2 lb ground beef');
  });
});

describe('meat counter rules (wider than the web cookbook, D-008)', () => {
  it('puts fish, brisket and ribs in Meat', () => {
    expect(aisle('1 lb large shrimp, peeled and deveined')).toBe('Meat');
    expect(aisle('4 salmon fillets, 6 oz each')).toBe('Meat');
    expect(aisle('1 whole packer brisket, 12–14 lb')).toBe('Meat');
    expect(aisle('2 racks baby back ribs')).toBe('Meat');
  });
  it('gives ribeye 5 days and never tells you to freeze stock', () => {
    expect(fridgeDays('ribeye')).toBe(5);
    expect(fridgeDays('shrimp')).toBe(2);
    expect(fridgeDays('low-sodium chicken stock')).toBeNull();
    expect(fridgeDays('beef broth')).toBeNull();
    expect(fridgeDays('sliced smoked turkey breast')).toBeNull();
    expect(aisle('2 celery ribs, diced')).not.toBe('Meat');
  });
});

describe('small helpers', () => {
  it('labels batches and reads local dates', () => {
    expect(batchLabel(0.5)).toBe('×½');
    expect(batchLabel(3)).toBe('×3');
    expect(isoDay(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });
  it('labels portions', () => {
    expect(portionLabel(0.5)).toBe('½');
    expect(portionLabel(1.5)).toBe('1½');
    expect(portionLabel(2)).toBe('2');
  });
});
