// Checks content/recipes.json, the added batches in content/additions/ and that every
// recipe's photo file exists. npm run content
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const book = JSON.parse(fs.readFileSync(path.join(root, 'content/recipes.json'), 'utf8'));
let bad = 0;
// D-015: plain words only. Photo credits are left out (a photographer's name is not ours to change).
const BRAND = /traeger|blackstone|velveeta|heinz|redhot|fritos?\b|doritos|cheetos|jiffy/i;
const say = (m) => { console.error(m); bad++; };
for (const r of book.recipes) {
  if (r.photo && !fs.existsSync(path.join(root, 'content', r.photo))) say(`${r.id}: photo file missing (${r.photo})`);
  if (r.por && r.por.length) say(`${r.id}: has per-person portion rows; this is not the family copy`);
  if (BRAND.test(JSON.stringify({ ...r, photoCredit: null }))) say(`${r.id}: brand word (D-015)`);
}
for (const c of book.chapters) if (BRAND.test(c.join(' '))) say(`chapter ${c[0]}: brand word (D-015)`);
console.log(`${book.edition}: ${book.recipes.length} recipes, ${book.chapters.length} chapters, ${bad} problems`);

// Added batches (D-013): same shape as the cookbook, Draft, a photo only with its credit, known chapters and keys.
const dir = path.join(root, 'content/additions');
const chapters = new Set(book.chapters.map((c) => c[0]));
const pantry = new Set(book.pantry.items.map((i) => i[0]));
const tools = new Set(book.tools.map((t) => t[0]));
const ids = new Set(book.recipes.map((r) => r.id));
const titles = new Set(book.recipes.map((r) => r.title.toLowerCase()));
const need = ['id', 'ch', 'title', 'status', 'f', 'meal', 'serving', 'time', 'serves', 'tags', 'head', 'g', 'ing', 'steps', 'heat', 'store', 'log', 'single', 'swaps', 'contains', 'diet', 'alt', 'need', 'eq'];
let added = 0;
for (const file of fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort() : []) {
  for (const r of JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'))) {
    added++;
    const at = `${file} ${r.id}`;
    for (const k of need) if (r[k] === undefined || r[k] === null) say(`${at}: missing ${k}`);
    if (!/^R\d{3}$/.test(r.id) || ids.has(r.id)) say(`${at}: id missing or used twice`);
    ids.add(r.id);
    if (titles.has(String(r.title).toLowerCase())) say(`${at}: title used twice (${r.title})`);
    titles.add(String(r.title).toLowerCase());
    if (!chapters.has(r.ch)) say(`${at}: unknown chapter ${r.ch}`);
    if (r.status !== 'Draft') say(`${at}: an added recipe is Draft until the owner has cooked it`);
    if (r.photo) {
      if (!fs.existsSync(path.join(root, 'content', r.photo))) say(`${at}: photo file missing (${r.photo})`);
      const c = r.photoCredit;
      if (!c || !c.by || !c.lic || !c.lurl || !c.src) say(`${at}: photo without a full credit`);
    } else if (r.photoCredit) say(`${at}: credit without a photo`);
    if (r.por) say(`${at}: has per-person rows`);
    for (const g of r.need || []) for (const k of g) if (!pantry.has(k)) say(`${at}: unknown pantry key ${k}`);
    for (const part of (r.eq && r.eq.parts) || []) for (const set of part) for (const k of set) if (!tools.has(k)) say(`${at}: unknown tool ${k}`);
    if (!Array.isArray(r.serving) || r.serving.length !== 5) say(`${at}: serving`);
    if (BRAND.test(JSON.stringify({ ...r, photoCredit: null }))) say(`${at}: brand word`);
  }
}
console.log(`added batches: ${added} recipes, ${bad} problems in all`);
process.exit(bad ? 1 : 0);
