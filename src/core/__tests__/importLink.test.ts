import {
  cleanAddress, dataBlocks, decodeEntities, isoMinutes, LINK_SAYS, MAX_BLOCKS, MAX_BLOCK_CHARS, MAX_FIELD_CHARS, MAX_INGREDIENT_CHARS, MAX_LINES, MAX_PAGE_CHARS,
  MAX_STEP_CHARS, pageProblem, plainText, readRecipePage, siteName, statusProblem, type Imported,
} from '../importLink';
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

/** Runs `fn` and fails when it took longer than `ms`: a hostile page must never freeze the phone. */
function fast<T>(fn: () => T, ms = 500): T {
  const started = performance.now();
  const got = fn();
  const took = performance.now() - started;
  // Shown with `npx jest --verbose=false` when TIMINGS=1 is set.
  if (process.env.TIMINGS) console.log(`${expect.getState().currentTestName}: ${took.toFixed(1)} ms`);
  expect(took).toBeLessThan(ms);
  return got;
}

describe('review fixes: the address', () => {
  it('says no to bare numbers and localhost', () => {
    for (const bad of ['192.168.1.1', 'http://192.168.1.1/recipe', 'https://127.0.0.1:8080/', '10.0.0.1/admin', '127.1', '0x7f.0.0.1', '2130706433.1', 'localhost', 'localhost:8080', 'http://localhost/x', 'my.localhost', 'example.c'])
      expect(cleanAddress(bad)).toBeNull();
    // A name with numbers in it is still a website.
    expect(cleanAddress('123.example.com/a')).toBe('https://123.example.com/a');
    expect(cleanAddress('www.101cookbooks.co.uk')).toBe('https://www.101cookbooks.co.uk');
  });
  it('keeps an apostrophe that is part of the address and cuts one that wraps it', () => {
    expect(cleanAddress("https://example.com/moms-pie's-crust")).toBe("https://example.com/moms-pie's-crust");
    expect(cleanAddress("Look: https://example.com/mom's/pie.")).toBe("https://example.com/mom's/pie");
    expect(cleanAddress("'https://example.com/soup'")).toBe('https://example.com/soup');
    expect(cleanAddress("She said 'https://example.com/soup'.")).toBe('https://example.com/soup');
    expect(cleanAddress("'example.com/soup'")).toBe('https://example.com/soup');
    expect(cleanAddress('"https://example.com/soup"')).toBe('https://example.com/soup');
  });
});

describe('review fixes: reading', () => {
  const base = { '@type': 'Recipe', name: 'R', recipeIngredient: ['1 egg'], recipeInstructions: 'Cook.' };

  it('reads a time with years and months before the T', () => {
    expect(isoMinutes('P0Y0M0DT1H5M0S')).toBe(65);
    expect(isoMinutes('P0Y0M0DT0H45M')).toBe(45);
    expect(isoMinutes('P0Y0M1DT0H0M0S')).toBe(1440);
    expect(isoMinutes('P1M')).toBe(43200);
    expect(isoMinutes('PT1M')).toBe(1);
    expect(isoMinutes('P0Y0M0DT0H0M0S')).toBe(0);
    expect(read(page({ ...base, totalTime: 'P0Y0M0DT1H5M0S' })).minutes).toBe('65');
  });
  it('gives 0 for a time too long to be a time', () => {
    expect(isoMinutes('PT' + '1'.repeat(60) + 'M')).toBe(0);
    expect(isoMinutes('1'.repeat(41))).toBe(0);
    expect(isoMinutes('   PT1H30M   ')).toBe(90);
  });
  it('does not say "Makes" twice, and adds nothing for a yield of 0 or nothing', () => {
    expect(read(page({ ...base, recipeYield: 'Makes 24 cookies' })).notes).toBe(`Makes: 24 cookies\nFrom: ${ADDRESS}`);
    expect(read(page({ ...base, recipeYield: 'makes: 2 loaves' })).notes).toBe(`Makes: 2 loaves\nFrom: ${ADDRESS}`);
    expect(read(page({ ...base, recipeYield: '24 cookies' })).notes).toBe(`Makes: 24 cookies\nFrom: ${ADDRESS}`);
    for (const nothing of ['0', 0, '', '   ', '00', '0 servings', 'Makes', ['0', '']]) {
      const r = read(page({ ...base, recipeYield: nothing }));
      expect(r.notes).toBe(`From: ${ADDRESS}`);
      expect(r.serves).toBe('');
    }
    expect(read(page({ ...base, recipeYield: ['0', '6 servings'] })).serves).toBe('6');
    expect(read(page({ ...base, recipeYield: 'x'.repeat(900) })).notes.length).toBeLessThan(300);
  });
  it('tests side and dinner words before sweet words', () => {
    const meal = (c: unknown) => read(page({ ...base, recipeCategory: c })).meal;
    expect(meal('Sweet Potato Sides')).toBe('side');
    expect(meal('Chicken pot pie')).toBe('dinner');
    expect(meal('Pot Pies')).toBe('dinner');
    expect(meal('Sweet and Sour Dinner')).toBe('dinner');
    expect(meal('Pie')).toBe('dessert');
    expect(meal('Sweets')).toBe('dessert');
    expect(meal('Cakes & Cookies')).toBe('dessert');
    expect(meal(['Weeknight', 'Main Course'])).toBe('dinner');
    expect(meal('Lunch')).toBe('lunch');
    expect(meal('Appetizers')).toBe('snack');
  });
  it('still strips tags the way it did', () => {
    expect(plainText('a<b>b</b>c <em>d</em>')).toBe('abc d');
    expect(plainText('one<br>two<br/>three< br >four</p>five<li>six</li>seven')).toBe('one\ntwo\nthree\nfour\nfive six\nseven');
    expect(plainText('x<script>alert(1)</script>y<STYLE type="a">p{}</style >z')).toBe('x y z');
    expect(plainText('x<!-- hidden <b> -->y')).toBe('x y');
    expect(plainText('2 < 3 and a < b > c, heat to <350')).toBe('2 < 3 and a < b > c, heat to <350');
    expect(plainText('&lt;b&gt;bold&lt;/b&gt; &amp;amp; more')).toBe('bold & more');
    expect(plainText('<div><h2>Title</h2><table><tr><td>a</td></tr></table></div>')).toBe('Title\na');
    expect(plainText('<body>x</body>')).toBe('x');
  });
  it('cuts off a tag, a comment or a script that never ends', () => {
    expect(plainText('2 cups flour <a href="x')).toBe('2 cups flour');
    expect(plainText('salt <!-- never')).toBe('salt');
    expect(plainText('a<script>b')).toBe('a b');
  });
  it('reads only the start of a very long text', () => {
    expect(plainText('ab '.repeat(10_000)).length).toBeLessThanOrEqual(MAX_FIELD_CHARS);
    expect(plainText('abcdef', 3)).toBe('abc');
    expect(read(page({ ...base, name: 'T'.repeat(9000) })).title.length).toBe(120);
  });
  it('still reads blocks wrapped the usual ways', () => {
    expect(dataBlocks('<script type="application/ld+json"><!--\n{"a":1}\n--></script>')).toEqual([{ a: 1 }]);
    expect(dataBlocks('<SCRIPT TYPE=application/ld+json>//<![CDATA[\n{"a":2}\n//]]></SCRIPT >')).toEqual([{ a: 2 }]);
    expect(dataBlocks("<script id='x' type = 'application/ld+json; charset=utf-8'><![CDATA[{\"a\":3}]]></script>")).toEqual([{ a: 3 }]);
    expect(dataBlocks('<script>var s = "<script type=x>";</script><script type="application/ld+json">{"a":4}</script>')).toEqual([{ a: 4 }]);
    expect(dataBlocks('<script type="text/javascript">{"a":5}</script>')).toEqual([]);
  });
  it('reads at most MAX_BLOCKS blocks and skips one that is too long', () => {
    const many = Array.from({ length: MAX_BLOCKS + 20 }, (_, i) => `<script type="application/ld+json">{"n":${i}}</script>`).join('');
    expect(dataBlocks(many)).toHaveLength(MAX_BLOCKS);
    const long = `<script type="application/ld+json">{"x":"${'y'.repeat(MAX_BLOCK_CHARS)}"}</script>`;
    expect(dataBlocks(long + page(SIMPLE))).toHaveLength(1);
    expect(read(long + page(SIMPLE)).title).toBe('Skillet Lemon Chicken');
  });
  it('keeps at most MAX_LINES ingredients and steps, and a ceiling on their size', () => {
    const lots = read(page({ ...base, recipeIngredient: Array.from({ length: 1000 }, (_, i) => `${i + 1} eggs`), recipeInstructions: Array.from({ length: 1000 }, (_, i) => ({ '@type': 'HowToStep', text: `Stir ${i + 1} times.` })) }));
    expect(lots.ingredients.split('\n')).toHaveLength(MAX_LINES);
    expect(lots.ingredients.split('\n')[MAX_LINES - 1]).toBe(`${MAX_LINES} eggs`);
    expect(lots.steps.split('\n')).toHaveLength(MAX_LINES);
    const oneText = read(page({ ...base, recipeInstructions: Array.from({ length: 1000 }, (_, i) => `<p>Stir ${i + 1} times.</p>`).join('') }));
    expect(oneText.steps.split('\n')).toHaveLength(MAX_LINES);
    const fat = read(page({ ...base, recipeIngredient: Array.from({ length: 40 }, () => 'egg '.repeat(1200)), recipeInstructions: Array.from({ length: 40 }, () => 'Stir. '.repeat(800)) }));
    expect(fat.ingredients.length).toBeLessThanOrEqual(MAX_INGREDIENT_CHARS);
    expect(fat.steps.length).toBeLessThanOrEqual(MAX_STEP_CHARS);
    expect(fat.ingredients.length).toBeGreaterThan(5000);
    const all = Object.values(fat).join('');
    expect(all.length).toBeLessThan(45_000);
  });
  it('reads all the steps given as one long text, past the limit for one piece', () => {
    const steps = Array.from({ length: 60 }, (_, i) => `Step ${i + 1}: ${'stir and wait, '.repeat(8)}done.`).join('\n');
    expect(steps.length).toBeGreaterThan(MAX_FIELD_CHARS);
    expect(read(page({ ...base, recipeInstructions: steps })).steps.split('\n')).toHaveLength(60);
  });
});

describe('review fixes: what a website says about its answer', () => {
  it('reads a page that is text, or that does not say what it is', () => {
    for (const type of [null, undefined, '', 'text/html', 'TEXT/HTML; charset=UTF-8', ' text/html', 'text/plain', 'application/xhtml+xml', 'application/xml'])
      expect(pageProblem(type, null)).toBeNull();
  });
  it('refuses a picture, a PDF, a download or data', () => {
    for (const type of ['image/jpeg', 'application/pdf', 'application/octet-stream', 'video/mp4', 'application/json', 'application/zip', 'x'.repeat(100_000)])
      expect(pageProblem(type, null)).toBe('none');
  });
  it('refuses a page that says it is larger than the app reads', () => {
    expect(pageProblem('text/html', '3000000')).toBeNull();
    expect(pageProblem('text/html', ' 52000 ')).toBeNull();
    expect(pageProblem('text/html', '3000001')).toBe('none');
    expect(pageProblem(null, '99999999999999999999')).toBe('none');
    expect(pageProblem('text/html', 'chunked')).toBeNull();
    expect(pageProblem('text/html', '')).toBeNull();
  });
});

describe('review fixes: a hostile page finishes fast', () => {
  const none = { ok: false, why: 'none' };

  it('300 KB of "<script " with no ">"', () => {
    const html = '<script '.repeat(37_500);
    expect(fast(() => readRecipePage(html, ADDRESS))).toEqual(none);
  });
  it('3 MB of "<script " with no ">"', () => {
    const html = '<script '.repeat(375_000);
    expect(fast(() => readRecipePage(html, ADDRESS))).toEqual(none);
  });
  it('3 MB of "<script " with one ">" at the very end', () => {
    const html = '<script '.repeat(374_000) + '>';
    expect(fast(() => readRecipePage(html, ADDRESS))).toEqual(none);
  });
  it('3 MB of "<script " with a ">" every 1,000 characters', () => {
    const html = ('<script '.repeat(124) + '>').repeat(3000);
    expect(fast(() => readRecipePage(html, ADDRESS))).toEqual(none);
  });
  it('"<script type=" followed by megabytes of spaces', () => {
    const open = '<script type=' + ' '.repeat(2_900_000);
    expect(fast(() => readRecipePage(open, ADDRESS))).toEqual(none);
    expect(fast(() => readRecipePage(open + '"application/ld+json">{"@type":"Recipe"}</script>', ADDRESS))).toEqual(none);
    expect(fast(() => readRecipePage(('<script type=' + ' '.repeat(3000)).repeat(900), ADDRESS))).toEqual(none);
  });
  it('30,000 unclosed ld+json openers', () => {
    const html = '<script type="application/ld+json">'.repeat(30_000);
    expect(fast(() => readRecipePage(html, ADDRESS))).toEqual(none);
    // The same with one closing tag at the very end: one block, not valid, skipped.
    expect(fast(() => readRecipePage(html + '</script>', ADDRESS))).toEqual(none);
  });
  it('30,000 closed blocks that are not valid, and 3 MB of "</script" and spaces', () => {
    const html = '<script type="application/ld+json">{"a":</script>'.repeat(30_000);
    expect(fast(() => dataBlocks(html))).toEqual([]);
    const shut = '<script type="application/ld+json">' + ('</script' + ' '.repeat(50)).repeat(50_000);
    expect(fast(() => readRecipePage(shut, ADDRESS))).toEqual(none);
  });
  it.each(['<script ', '<style', '<a ', '<script>', '<style>x', '<!--', '<', '&', '&amp', '</script', '< br'])('one ingredient of 40,000 %s', (piece) => {
    // As a real page writes it: "</" inside a data block is written "<\/".
    const html = page(JSON.stringify({ '@type': 'Recipe', name: 'H', recipeIngredient: [piece.repeat(40_000), '1 egg'], recipeInstructions: [piece.repeat(10_000), 'Cook.'] }).replace(/<\//g, '<\\/'));
    expect(html.length).toBeLessThan(MAX_BLOCK_CHARS);
    const r = fast(() => read(html));
    expect(r.ingredients.length).toBeLessThanOrEqual(MAX_FIELD_CHARS + 10);
    expect(r.ingredients.split('\n').pop()).toBe('1 egg');
    expect(r.steps.split('\n').pop()).toBe('Cook.');
  });
  it('400 ingredients of 400 "<a " each, and the same raw in the page', () => {
    const html = page({ '@type': 'Recipe', name: 'H', recipeIngredient: Array.from({ length: 400 }, () => '<a '.repeat(400)).concat('1 egg'), recipeInstructions: 'Cook.' });
    expect(html.length).toBeLessThan(MAX_BLOCK_CHARS);
    expect(fast(() => read(html)).ingredients).toBe('1 egg');
    expect(fast(() => read('<a '.repeat(600_000) + html)).ingredients).toBe('1 egg');
  });
  it('a name nested 40 lists deep', () => {
    let name: unknown = 'Deep';
    for (let i = 0; i < 40; i += 1) name = [name];
    const html = page({ '@type': 'Recipe', name, headline: 'Shown', recipeIngredient: [name, '1 egg'], recipeInstructions: [{ text: name }, 'Cook.'], recipeYield: name, totalTime: name, recipeCategory: name });
    const r = fast(() => read(html));
    expect(r.title).toBe('Shown');
    expect(r.ingredients).toBe('1 egg');
    expect(r.steps).toBe('Cook.');
    // Lists that hold nothing, two at each of 12 levels: each is looked at once.
    let empty: unknown = '';
    for (let i = 0; i < 12; i += 1) empty = [empty, empty];
    expect(fast(() => read(page({ '@type': 'Recipe', name: empty, headline: 'Shown', recipeIngredient: ['1 egg'], recipeInstructions: [{ text: empty, name: 'Cook.' }] }))).steps).toBe('Cook.');
  });
  it('a name nested 40 objects deep', () => {
    let name: unknown = 'Deep';
    for (let i = 0; i < 40; i += 1) name = { name };
    const r = fast(() => read(page({ '@type': 'Recipe', name, headline: 'Shown', recipeIngredient: ['1 egg'], recipeInstructions: 'Cook.' })));
    expect(r.title).toBe('Shown');
  });
  it('a total time of 100,000 digits', () => {
    const html = page({ '@type': 'Recipe', name: 'T', recipeIngredient: ['1 egg'], recipeInstructions: 'Cook.', totalTime: '9'.repeat(100_000), prepTime: 'PT' + '9'.repeat(100_000) + 'M', cookTime: '1 hr ' + '9'.repeat(100_000) + ' min' });
    expect(fast(() => read(html)).minutes).toBe('');
    expect(fast(() => isoMinutes(' '.repeat(100_000) + 'PT5M'))).toBe(0);
  });
  it('a page nested too deep for JSON, and thousands of recipes', () => {
    expect(fast(() => readRecipePage(page('['.repeat(200_000)), ADDRESS))).toEqual(none);
    const many = page(Array.from({ length: 5000 }, () => ({ '@type': 'Recipe', name: 'N', recipeInstructions: 'Cook.' })));
    expect(fast(() => read(many)).steps).toBe('Cook.');
  });
  it('one step of 400 KB of entities and tags', () => {
    const html = page({ '@type': 'Recipe', name: 'S', recipeIngredient: ['1 egg'], recipeInstructions: [{ '@type': 'HowToSection', name: '&amp;'.repeat(10_000), itemListElement: ['<b>&lt;i&gt;'.repeat(30_000) + 'Cook.'] }] });
    expect(html.length).toBeLessThan(MAX_BLOCK_CHARS);
    const r = fast(() => read(html));
    expect(r.steps.length).toBeLessThanOrEqual(MAX_FIELD_CHARS + 100);
  });
});
