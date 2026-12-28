import { cleanAddress, dataBlocks, decodeEntities, isoMinutes, LINK_SAYS, MAX_PAGE_CHARS, plainText, readRecipePage, siteName, statusProblem, type Imported } from '../importLink';
import { problems, toRecipe } from '../myRecipes';

/** A page with the given JSON blocks, the way a recipe site carries them. All fixtures are made up. */
const page = (...blocks: unknown[]) =>
  `<!doctype html><html><head><title>A page</title>
${blocks.map((b) => `<script type="application/ld+json">${typeof b === 'string' ? b : JSON.stringify(b)}</script>`).join('\n')}
</head><body><h1>Hello</h1><script>var x = "<script type=text/plain>";</script></body></html>`;

const ADDRESS = 'https://www.example.com/recipes/skillet-lemon-chicken';

const SIMPLE = {
  '@context': 'https://schema.org',
  '@type': 'Recipe',
  name: 'Skillet Lemon Chicken Recipe',
  description: 'A long story about a holiday that nobody needs in their notes.',
  recipeYield: '4 servings',
  prepTime: 'PT10M',
  cookTime: 'PT25M',
  totalTime: 'PT35M',
  recipeCategory: 'Main Course',
  recipeIngredient: ['1 1/2 lb chicken thighs', '2 tbsp olive oil', '1 lemon, juiced', 'salt &amp; pepper'],
  recipeInstructions: [
    { '@type': 'HowToStep', name: 'Brown', text: 'Brown the chicken in the oil, 6 minutes a side.' },
    { '@type': 'HowToStep', text: 'Add the lemon juice and simmer 10 minutes.' },
  ],
};

function read(html: string, address = ADDRESS): Imported {
  const r = readRecipePage(html, address);
  if (!r.ok) throw new Error('no recipe read');
  return r.recipe;
}

describe('cleanAddress', () => {
  it('adds https:// when it is missing', () => {
    expect(cleanAddress('www.example.com/recipe')).toBe('https://www.example.com/recipe');
    expect(cleanAddress('  example.com  ')).toBe('https://example.com');
  });
  it('keeps a full address and turns plain http into https', () => {
    expect(cleanAddress('https://example.com/a?b=1#c')).toBe('https://example.com/a?b=1#c');
    expect(cleanAddress('HTTP://example.com/a')).toBe('https://example.com/a');
  });
  it('picks the link out of a shared message', () => {
    expect(cleanAddress('Try this one! https://example.com/soup. So good')).toBe('https://example.com/soup');
    expect(cleanAddress('<https://example.com/soup>')).toBe('https://example.com/soup');
  });
  it('keeps a port', () => {
    expect(cleanAddress('example.com:8080/page')).toBe('https://example.com:8080/page');
  });
  it('says no to things that are not web addresses', () => {
    for (const bad of ['', '   ', 'chicken soup', 'soup', 'mailto:someone@example.com', 'file:///etc/hosts', 'javascript:alert(1)', 'https://', 'exa mple.com', 'example..com', '-example.com'])
      expect(cleanAddress(bad)).toBeNull();
  });
});

describe('siteName', () => {
  it('is the site without www', () => {
    expect(siteName('https://www.Example.com/a/b?c')).toBe('example.com');
    expect(siteName('https://kitchen.example.org:8080')).toBe('kitchen.example.org');
  });
});

describe('text inside page data', () => {
  it('reads entities, named and numbered, once or twice encoded', () => {
    expect(decodeEntities('Mac &amp; cheese &#8211; 350&deg;F, &frac12; cup, don&#x27;t')).toBe("Mac & cheese – 350°F, ½ cup, don't");
    expect(plainText('salt &amp;amp; pepper')).toBe('salt & pepper');
    expect(decodeEntities('AT&T; &unknown; &#0;')).toBe('AT&T; &unknown; &#0;');
  });
  it('takes tags out and turns paragraphs and line breaks into lines', () => {
    expect(plainText('<p>Heat the <strong>oven</strong>.</p><p>Bake&nbsp;20 minutes.<br/>Rest.</p>')).toBe('Heat the oven.\nBake 20 minutes.\nRest.');
    expect(plainText('See <a href="https://example.com/x">the sauce</a>, then<div>stir</div>')).toBe('See the sauce, then stir');
    expect(plainText('&lt;p&gt;Stir.&lt;/p&gt;&lt;p&gt;Serve.&lt;/p&gt;')).toBe('Stir.\nServe.');
    expect(plainText('Cook <5 minutes, until 2 > 1')).toBe('Cook <5 minutes, until 2 > 1');
    expect(plainText('  many \t  spaces\u00a0here ')).toBe('many spaces here');
  });
});

describe('isoMinutes', () => {
  it('reads ISO-8601 durations', () => {
    expect(isoMinutes('PT1H30M')).toBe(90);
    expect(isoMinutes('PT45M')).toBe(45);
    expect(isoMinutes('PT2H')).toBe(120);
    expect(isoMinutes('P1DT2H')).toBe(1560);
    expect(isoMinutes('P0DT0H20M0S')).toBe(20);
    expect(isoMinutes('PT1.5H')).toBe(90);
    expect(isoMinutes('PT90S')).toBe(2);
    expect(isoMinutes('PT30S')).toBe(1);
    expect(isoMinutes('pt15m')).toBe(15);
  });
  it('reads plain words and bare minutes, and gives 0 for nothing', () => {
    expect(isoMinutes('1 hr 10 min')).toBe(70);
    expect(isoMinutes('40')).toBe(40);
    expect(isoMinutes(25)).toBe(25);
    for (const none of ['', 'PT0M', 'P', 'PT', 'soon', null, undefined, {}]) expect(isoMinutes(none)).toBe(0);
  });
});

describe('readRecipePage', () => {
  it('fills the same boxes a person types into', () => {
    const r = read(page(SIMPLE));
    expect(r.title).toBe('Skillet Lemon Chicken');
    expect(r.serves).toBe('4');
    expect(r.minutes).toBe('35');
    expect(r.meal).toBe('dinner');
    expect(r.ingredients).toBe('1½ lb chicken thighs\n2 tbsp olive oil\n1 lemon, juiced\nsalt & pepper');
    expect(r.steps).toBe('Brown the chicken in the oil, 6 minutes a side.\nAdd the lemon juice and simmer 10 minutes.');
    expect(problems(r)).toEqual([]);
  });

  it('keeps where it came from: the address in the notes, the site in the source', () => {
    const r = read(page(SIMPLE));
    expect(r.notes).toBe(`From: ${ADDRESS}`);
    expect(r.source).toBe('example.com');
    // The page's own story is not copied.
    expect(r.notes).not.toMatch(/holiday/);
  });

  it('gives a recipe the rest of the app can use', () => {
    const recipe = toRecipe({ ...read(page(SIMPLE)), id: 'M1' });
    expect(recipe.ing[0][1]).toHaveLength(4);
    expect(recipe.steps).toHaveLength(2);
    expect(recipe.time).toBe(35);
    expect(recipe.serves).toBe(4);
  });

  it('finds the recipe inside @graph, among other things', () => {
    const r = read(
      page({
        '@context': 'https://schema.org',
        '@graph': [
          { '@type': 'WebSite', name: 'Some Kitchen' },
          { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', name: 'Home' }] },
          { '@type': 'Article', headline: 'A post' },
          { ...SIMPLE, name: 'Graph Chili' },
        ],
      }),
    );
    expect(r.title).toBe('Graph Chili');
  });

  it('accepts a list of types, a top-level list, and a recipe nested under mainEntity', () => {
    expect(read(page({ ...SIMPLE, '@type': ['NewsArticle', 'Recipe'], name: 'Typed' })).title).toBe('Typed');
    expect(read(page([{ '@type': 'Organization', name: 'x' }, { ...SIMPLE, name: 'Listed' }])).title).toBe('Listed');
    expect(read(page({ '@type': 'WebPage', mainEntity: { ...SIMPLE, '@type': 'http://schema.org/Recipe', name: 'Nested' } })).title).toBe('Nested');
  });

  it('looks in every data block and skips one that is broken', () => {
    const r = read(page('{ "@type": "Recipe", "name": "Broken", ', { '@type': 'WebSite' }, { ...SIMPLE, name: 'Second Block' }));
    expect(r.title).toBe('Second Block');
  });

  it('reads a block wrapped in a comment or CDATA, with line breaks inside a text, and odd script attributes', () => {
    const json = `{"@type":"Recipe","name":"Wrapped","recipeIngredient":["1 cup rice"],"recipeInstructions":"Rinse the rice.\nBoil 15 minutes."}`;
    const html = `<script class="x" type='application/ld+json; charset=utf-8' id="y">\n//<![CDATA[\n${json}\n//]]>\n</script>`;
    const r = read(html);
    expect(r.title).toBe('Wrapped');
    expect(r.steps).toBe('Rinse the rice. Boil 15 minutes.');
    expect(read(`<SCRIPT TYPE=application/ld+json><!-- {"@type":"Recipe","name":"Old","recipeIngredient":"2 eggs"} --></SCRIPT>`).ingredients).toBe('2 eggs');
  });

  it('takes the first recipe that has ingredients', () => {
    const r = read(
      page(
        { '@type': 'Recipe', name: 'Only a teaser' },
        { '@type': 'Recipe', name: 'The real one', recipeIngredient: ['2 eggs'], recipeInstructions: 'Fry the eggs.' },
        { '@type': 'Recipe', name: 'A later one', recipeIngredient: ['1 cup oats'], recipeInstructions: 'Boil.' },
      ),
    );
    expect(r.title).toBe('The real one');
  });

  it('falls back to a recipe with steps only, and the person is told an ingredient is missing', () => {
    const r = read(page({ '@type': 'Recipe', name: 'Steps only', recipeInstructions: ['Toast the bread.'] }));
    expect(r.steps).toBe('Toast the bread.');
    expect(problems(r)).toEqual(['Add at least one ingredient.']);
  });

  it('reads steps written as one text, as a list of texts, with numbers or tags', () => {
    const base = { '@type': 'Recipe', name: 'S', recipeIngredient: ['1 egg'] };
    expect(read(page({ ...base, recipeInstructions: '1. Crack the egg.\n2) Whisk it.\nStep 3: Fry it.' })).steps).toBe('Crack the egg.\nWhisk it.\nFry it.');
    expect(read(page({ ...base, recipeInstructions: ['Crack the egg.', ' Whisk it. '] })).steps).toBe('Crack the egg.\nWhisk it.');
    expect(read(page({ ...base, recipeInstructions: '<ol><li>Crack the egg.</li><li>Whisk &amp; fry.</li></ol>' })).steps).toBe('Crack the egg.\nWhisk & fry.');
    expect(read(page({ ...base, recipeInstructions: { '@type': 'ItemList', itemListElement: [{ '@type': 'HowToStep', text: 'Crack.' }, { '@type': 'ListItem', item: { '@type': 'HowToStep', text: 'Fry.' } }] } })).steps).toBe(
      'Crack.\nFry.',
    );
  });

  it('keeps one line per step even when a step has line breaks in a paragraph', () => {
    const r = read(page({ '@type': 'Recipe', name: 'S', recipeIngredient: ['1 egg'], recipeInstructions: [{ '@type': 'HowToStep', text: 'Crack the egg\ninto a bowl.' }] }));
    expect(r.steps.split('\n')).toEqual(['Crack the egg', 'into a bowl.']);
  });

  it('reads sections and puts the part name before its first step only', () => {
    const r = read(
      page({
        '@type': 'Recipe',
        name: 'Two parts',
        recipeIngredient: ['1 lb pasta', '2 cups sauce'],
        recipeInstructions: [
          {
            '@type': 'HowToSection',
            name: 'For the sauce:',
            itemListElement: [
              { '@type': 'HowToStep', text: 'Warm the sauce.' },
              { '@type': 'HowToStep', text: 'Season it.' },
            ],
          },
          { '@type': 'HowToSection', name: 'Pasta', itemListElement: ['Boil the pasta 10 minutes.', 'Drain.'] },
          { '@type': 'HowToStep', name: 'Serve', text: 'Toss together.' },
        ],
      }),
    );
    expect(r.steps.split('\n')).toEqual(['For the sauce: Warm the sauce.', 'Season it.', 'Pasta: Boil the pasta 10 minutes.', 'Drain.', 'Toss together.']);
  });

  it('uses a step name when a step has no text', () => {
    const r = read(page({ '@type': 'Recipe', name: 'N', recipeIngredient: ['1 egg'], recipeInstructions: [{ '@type': 'HowToStep', name: 'Boil the egg 7 minutes.' }] }));
    expect(r.steps).toBe('Boil the egg 7 minutes.');
  });

  it('reads the serving count from text, a number or a list, and does not call cookies servings', () => {
    const base = { '@type': 'Recipe', name: 'Y', recipeIngredient: ['1 egg'], recipeInstructions: 'Cook.' };
    expect(read(page({ ...base, recipeYield: 6 })).serves).toBe('6');
    expect(read(page({ ...base, recipeYield: '8' })).serves).toBe('8');
    expect(read(page({ ...base, recipeYield: ['4', '4 servings'] })).serves).toBe('4');
    expect(read(page({ ...base, recipeYield: 'Serves 4 to 6' })).serves).toBe('4');
    expect(read(page({ ...base, recipeYield: ['1 loaf', '12 servings'] })).serves).toBe('12');
    const cookies = read(page({ ...base, recipeYield: '24 cookies' }));
    expect(cookies.serves).toBe('');
    expect(cookies.notes).toBe(`Makes: 24 cookies\nFrom: ${ADDRESS}`);
    expect(read(page(base)).serves).toBe('');
  });

  it('adds prep and cook time when there is no total, and leaves the time empty when there is none', () => {
    const base = { '@type': 'Recipe', name: 'T', recipeIngredient: ['1 egg'], recipeInstructions: 'Cook.' };
    expect(read(page({ ...base, prepTime: 'PT15M', cookTime: 'PT1H30M' })).minutes).toBe('105');
    expect(read(page({ ...base, totalTime: 'PT1H30M', prepTime: 'PT15M', cookTime: 'PT20M' })).minutes).toBe('90');
    expect(read(page({ ...base, cookTime: 'PT20M' })).minutes).toBe('20');
    expect(read(page({ ...base, totalTime: 'PT0M' })).minutes).toBe('');
    expect(read(page(base)).minutes).toBe('');
  });

  it('cleans ingredients: tags, entities, bullets, fractions, one text or the old "ingredients" name', () => {
    const base = { '@type': 'Recipe', name: 'I', recipeInstructions: 'Cook.' };
    expect(read(page({ ...base, recipeIngredient: ['<span>1/2</span> cup  milk', '- 2 to 3 tbsp butter', '&frac14; tsp salt', '', '   '] })).ingredients).toBe('½ cup milk\n2–3 tbsp butter\n¼ tsp salt');
    expect(read(page({ ...base, recipeIngredient: '1 cup flour\n2 eggs' })).ingredients).toBe('1 cup flour\n2 eggs');
    expect(read(page({ ...base, ingredients: ['3 apples'] })).ingredients).toBe('3 apples');
  });

  it('knows the meal when the page says, and leaves it empty when it does not', () => {
    const base = { '@type': 'Recipe', name: 'M', recipeIngredient: ['1 egg'], recipeInstructions: 'Cook.' };
    expect(read(page({ ...base, recipeCategory: ['Breakfast', 'Brunch'] })).meal).toBe('breakfast');
    expect(read(page({ ...base, recipeCategory: 'Desserts' })).meal).toBe('dessert');
    expect(read(page({ ...base, recipeCategory: 'Side Dish' })).meal).toBe('side');
    expect(read(page({ ...base, recipeCategory: 'Weeknight' })).meal).toBe('');
    expect(read(page(base)).meal).toBe('');
  });

  it('survives odd shapes without throwing', () => {
    const odd = { '@type': 'Recipe', name: { '@value': 'Odd &amp; Ends' }, recipeIngredient: [1, null, { name: '2 eggs' }, ['x']], recipeInstructions: [null, 5, { '@type': 'HowToStep' }, { text: 'Cook.' }], recipeYield: {}, totalTime: 12 };
    const r = read(page(odd));
    expect(r.title).toBe('Odd & Ends');
    expect(r.ingredients).toBe('1\n2 eggs\nx');
    expect(r.steps).toBe('Cook.');
    for (const junk of ['null', '7', '"text"', '[]', '{"@graph": null}', '{"@type": 5}']) expect(readRecipePage(page(junk), ADDRESS).ok).toBe(false);
  });

  it('says there is no recipe for a page without one', () => {
    expect(readRecipePage('', ADDRESS)).toEqual({ ok: false, why: 'none' });
    expect(readRecipePage('<html><body><h1>Chili</h1><p>2 cans beans</p></body></html>', ADDRESS)).toEqual({ ok: false, why: 'none' });
    expect(readRecipePage(page({ '@type': 'Article', headline: 'News' }), ADDRESS)).toEqual({ ok: false, why: 'none' });
    expect(readRecipePage(page({ '@type': 'Recipe', name: 'Empty' }), ADDRESS)).toEqual({ ok: false, why: 'none' });
    expect(readRecipePage('{"@type":"Recipe","recipeIngredient":["1 egg"]}', ADDRESS).ok).toBe(false);
  });

  it('looks only at the start of a very large page, quickly', () => {
    const filler = '<p>' + 'x'.repeat(1000) + '</p>';
    const big = filler.repeat(Math.ceil(MAX_PAGE_CHARS / filler.length) + 10);
    const started = Date.now();
    expect(read(page(SIMPLE) + big).title).toBe('Skillet Lemon Chicken');
    expect(readRecipePage(big + page(SIMPLE), ADDRESS).ok).toBe(false);
    expect(dataBlocks(big)).toEqual([]);
    expect(Date.now() - started).toBeLessThan(3000);
  });

  it('does not hang on a script that never closes', () => {
    const started = Date.now();
    const html = '<script type="application/ld+json">{"a":1'.repeat(2000);
    expect(readRecipePage(html, ADDRESS).ok).toBe(false);
    expect(Date.now() - started).toBeLessThan(3000);
  });
});

describe('what the screen says', () => {
  it('turns a website answer into a plain reason', () => {
    expect(statusProblem(200)).toBeNull();
    expect(statusProblem(204)).toBeNull();
    expect(statusProblem(404)).toBe('missing');
    expect(statusProblem(410)).toBe('missing');
    expect(statusProblem(403)).toBe('refused');
    expect(statusProblem(429)).toBe('refused');
    expect(statusProblem(500)).toBe('refused');
    expect(statusProblem(504)).toBe('slow');
    expect(statusProblem(0)).toBe('refused');
  });
  it('says plainly when a page has no readable recipe and points to the paste box', () => {
    expect(LINK_SAYS.none).toMatch(/did not share its recipe/);
    expect(LINK_SAYS.none).toMatch(/paste box/);
    for (const say of Object.values(LINK_SAYS)) expect(say).not.toMatch(/traeger|blackstone|CORS|HTTP|JSON|server|error/i);
  });
});
