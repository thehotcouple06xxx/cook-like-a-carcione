import { buildItems } from '../shopping';
import { scale } from '../quantities';
import { isMine, minutesLabel, newId, problems, readMinutes, tidy, tidyAmount, toRecipe, vagueSteps, EMPTY_MY_RECIPE, type MyRecipe } from '../myRecipes';

const WITH_HEADS = `Grandma's Sunday Gravy Recipe

Serves: 6
Prep time: 15 min
Cook time: 1 hr 30 min

INGREDIENTS
- 2 tbsp olive oil
- 1 1/2 lb Italian sausage
* 1/2 cup red wine
For the pasta
▢ 1 lb rigatoni
salt to taste

Directions:
1. Brown the sausage in the oil, about 8 minutes.
2) Pour in the wine and scrape the pot.
Step 3: Simmer 90 minutes. Boil the rigatoni and toss.

Notes
Freezes well.
https://example.com/gravy`;

const NO_HEADS = `Quick Garlic Shrimp
1 lb shrimp, peeled
3 cloves garlic, minced
2 Tbsp butter
Melt the butter in a skillet over medium heat.
Add garlic and shrimp and cook until done.
Makes 4`;

describe('tidy', () => {
  it('sorts a recipe with headings', () => {
    const t = tidy(WITH_HEADS);
    expect(t.title).toBe("Grandma's Sunday Gravy");
    expect(t.serves).toBe('6');
    expect(t.minutes).toBe('105');
    expect(t.ingredients.split('\n')).toEqual([
      '2 tbsp olive oil',
      '1½ lb Italian sausage',
      '½ cup red wine',
      'For the pasta:',
      '1 lb rigatoni',
      'salt to taste',
    ]);
    expect(t.steps.split('\n')).toEqual([
      'Brown the sausage in the oil, about 8 minutes.',
      'Pour in the wine and scrape the pot.',
      'Simmer 90 minutes. Boil the rigatoni and toss.',
    ]);
    expect(t.notes).toBe('Freezes well.');
    expect(t.source).toBe('https://example.com/gravy');
  });

  it('sorts a recipe with no headings by the shape of each line', () => {
    const t = tidy(NO_HEADS);
    expect(t.title).toBe('Quick Garlic Shrimp');
    expect(t.serves).toBe('4');
    expect(t.ingredients.split('\n')).toEqual(['1 lb shrimp, peeled', '3 cloves garlic, minced', '2 Tbsp butter']);
    expect(t.steps.split('\n')).toHaveLength(2);
  });

  it('keeps every line somewhere', () => {
    const t = tidy('Soup\n2 cups stock\nmy aunt made this every winter\n1. Heat the stock.');
    expect(t.notes).toBe('my aunt made this every winter');
    expect(t.unsure).toBe(1);
  });

  it('prefers a total time over prep plus cook', () => {
    expect(tidy('X\nPrep: 10 min\nCook: 20 min\nTotal time: 45 minutes').minutes).toBe('45');
  });

  it('never loses a line', () => {
    const samples = [
      WITH_HEADS,
      NO_HEADS,
      'Burgers\n1 lb ground beef\n4 buns\nForm 4 patties.\nCook 4 minutes per side.\nCook 5 min.\nPrep the buns: 1 minute on the grill.\nTotal 10 minutes on the heat.\nServes 4 with fries.\nMakes 4 burgers.',
      "ok here's moms chili\n2 lbs ground beef\n1 onion\nchili powder\nsalt and pepper\nbrown the beef with the onion\ndump everything else in and simmer for an hour\nserves like 6",
      '# Garlic Bread\n## Ingredients\n- **1/2 cup** butter\n- 1 loaf bread\n## Instructions\n1. Spread and bake.\n**Notes**\nGood cold.',
      'Dip\n1-2 jalapeños\n1 - 2 cups cheese\n1 (15 oz) can beans\na pinch of salt\nOne onion\n2 to 3 tbsp oil\nMix everything together.',
      'Stew\nMethod\nBrown the beef.\nCook 2 hours on low.\nMakes 6 cups of stew.',
    ];
    for (const text of samples) {
      const t = tidy(text);
      const kept = [t.title, t.ingredients, t.steps, t.notes, t.source].join('\n').toLowerCase().replace(/[^a-z]/g, '');
      for (const line of text.split('\n')) {
        const words = line.replace(/\*\*|#/g, '').toLowerCase().match(/[a-z]{4,}/g) ?? [];
        const heading = /^(#+ )?\**(ingredients|directions|instructions|notes|method)\**:?$/i.test(line.trim());
        const meta = /^(serves|servings|prep time|cook time|total time|makes)\b:? ?\d+( min| hr \d+ min)?$/i.test(line.trim());
        if (heading || meta) continue;
        for (const w of words) if (w !== 'recipe' && w !== 'step' && !kept.includes(w)) throw new Error(`lost "${w}" from "${line}"`);
      }
    }
  });

  it('keeps steps that mention times and servings', () => {
    const t = tidy('Burgers\n1 lb ground beef\n4 buns\nForm 4 patties.\nCook 4 minutes per side.\nCook 5 min.\nTotal 10 minutes on the heat.\nServes 4 with fries.');
    expect(t.steps.split('\n')).toEqual(['Form 4 patties.', 'Cook 4 minutes per side.', 'Cook 5 min.', 'Total 10 minutes on the heat.', 'Serves 4 with fries.']);
    expect(t.minutes).toBe('');
  });

  it('does not take an amount range for a step number', () => {
    const t = tidy('Dip\n1-2 jalapeños\n1 - 2 cups cheese\n1 (15 oz) can beans\na pinch of salt\nOne onion\n2 to 3 tbsp oil\nMix everything together.');
    expect(t.ingredients.split('\n')).toEqual(['1-2 jalapeños', '1 - 2 cups cheese', '1 (15 oz) can beans', 'a pinch of salt', 'One onion', '2–3 tbsp oil']);
    expect(t.steps).toBe('Mix everything together.');
  });

  it('keeps numbered ingredients as ingredients', () => {
    const t = tidy('Toast\nIngredients\n1. 2 slices bread\n2. 1 tbsp butter\nSteps\n1. Toast the bread.\n2. Butter it.');
    expect(t.ingredients.split('\n')).toEqual(['2 slices bread', '1 tbsp butter']);
    expect(t.steps.split('\n')).toEqual(['Toast the bread.', 'Butter it.']);
  });

  it('reads markdown', () => {
    const t = tidy('# Garlic Bread\n## Ingredients\n- **1/2 cup** butter\n- 1 loaf bread\n## Instructions\n1. Spread and bake.\n**Notes**\nGood cold.');
    expect(t.title).toBe('Garlic Bread');
    expect(t.ingredients.split('\n')).toEqual(['½ cup butter', '1 loaf bread']);
    expect(t.steps).toBe('Spread and bake.');
    expect(t.notes).toBe('Good cold.');
  });

  it('sorts a text message with no punctuation', () => {
    const t = tidy("ok here's moms chili\n2 lbs ground beef\n1 onion\nchili powder\nsalt and pepper\nbrown the beef with the onion\ndump everything else in and simmer for an hour\nserves like 6");
    expect(t.ingredients.split('\n')).toEqual(['2 lbs ground beef', '1 onion', 'chili powder', 'salt and pepper']);
    expect(t.steps.split('\n')).toHaveLength(2);
  });

  it('does not make a step the title, or leave blank steps', () => {
    const t = tidy('2 cups flour\n1 egg\nMix well and bake.\nCool on a rack.');
    expect(t.title).toBe('');
    expect(t.steps.split('\n')).toHaveLength(2);
    expect(tidy('Chicken\nIngredients\n1 chicken\nMethod\nStep 1\nPat the chicken dry.\nStep 2\nRoast it.').steps).toBe('Pat the chicken dry.\nRoast it.');
    expect(tidy('Eggs\nIngredients: 2 eggs, 1 tbsp butter\nDirections: Fry the eggs in the butter.').ingredients).toBe('2 eggs\n1 tbsp butter');
    expect(tidy('X\nPrep Time: 10 mins Cook Time: 20 mins').minutes).toBe('30');
  });

  it('copes with nothing', () => {
    expect(tidy('')).toEqual({ ...EMPTY_MY_RECIPE, unsure: 0 });
  });
});

describe('helpers', () => {
  it('reads times', () => {
    expect(readMinutes('1 hr 10 min')).toBe(70);
    expect(readMinutes('45 minutes')).toBe(45);
    expect(readMinutes('1.5 hours')).toBe(90);
    expect(readMinutes('a while')).toBe(0);
    expect(minutesLabel(45)).toBe('45 min');
    expect(minutesLabel(105)).toBe('1 hr 45 min');
    expect(minutesLabel(120)).toBe('2 hr');
  });
  it('turns typed fractions into ones that scale', () => {
    expect(tidyAmount('1 1/2 cups flour')).toBe('1½ cups flour');
    expect(tidyAmount('3/4 tsp salt')).toBe('¾ tsp salt');
    expect(tidyAmount('1/5 of a thing')).toBe('1/5 of a thing');
    expect(scale(tidyAmount('1 1/2 cups flour'), 2).q).toBe('3');
    expect(tidyAmount('2 to 3 tbsp oil')).toBe('2–3 tbsp oil');
    const typed = toRecipe({ id: 'M1', ...EMPTY_MY_RECIPE, title: 'T', ingredients: '1 1/2 cups flour', steps: 'Mix.' });
    expect(scale(typed.ing[0][1][0], 2).q).toBe('3');
  });
  it('gives ids that never look like cookbook ids', () => {
    expect(newId([])).toBe('M1');
    expect(newId([{ id: 'M1' }, { id: 'M7' }])).toBe('M8');
    expect(isMine('M3')).toBe(true);
    expect(isMine('R003')).toBe(false);
    expect(isMine('Meatloaf')).toBe(false);
    expect(isMine(undefined)).toBe(false);
  });
  it('says what is missing before a save', () => {
    expect(problems(EMPTY_MY_RECIPE)).toHaveLength(3);
    expect(problems({ ...EMPTY_MY_RECIPE, title: 'A', ingredients: 'For the sauce:', steps: 'Mix.' })).toEqual(['Add at least one ingredient.']);
    expect(problems({ ...EMPTY_MY_RECIPE, title: 'A', ingredients: '1 egg', steps: 'Fry.' })).toEqual([]);
  });
  it('points out steps with nothing to go by', () => {
    expect(vagueSteps('Brown the beef.\nCook until done.\nBake 20 minutes until done.\nCook until done and golden.')).toEqual([2]);
  });
});

describe('toRecipe', () => {
  const mine: MyRecipe = { id: 'M1', ...tidy(WITH_HEADS) };
  const r = toRecipe(mine);
  it('makes a cookbook-shaped recipe', () => {
    expect(r.ch).toBe('My recipes');
    expect(r.ing.map((g) => g[0])).toEqual(['Ingredients', 'For the pasta']);
    expect(r.steps).toHaveLength(3);
    expect(r.g).toEqual([['Serves', '6'], ['Total', '1 hr 45 min'], ['From', 'https://example.com/gravy']]);
    expect(r.time).toBe(105);
    expect(r.f).toEqual([]);
    expect(toRecipe({ ...mine, minutes: '20' }).f).toEqual(['quick']);
  });
  it('works with the shopping list', () => {
    const groups = buildItems({ M1: 2 }, [r]);
    const all = Object.values(groups).flat().map((i) => i.text).join(' | ');
    expect(all).toMatch(/3 lb Italian sausage/);
  });
});
