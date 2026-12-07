// Checks content/recipes.json and that every recipe's photo file exists. npm run content
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const book = JSON.parse(fs.readFileSync(path.join(root, 'content/recipes.json'), 'utf8'));
let bad = 0;
for (const r of book.recipes) {
  if (r.photo && !fs.existsSync(path.join(root, 'content', r.photo))) {
    console.error(`${r.id}: photo file missing (${r.photo})`);
    bad++;
  }
  if (r.por && r.por.length) {
    console.error(`${r.id}: has per-person portion rows; this is not the family copy`);
    bad++;
  }
}
console.log(`${book.edition}: ${book.recipes.length} recipes, ${book.chapters.length} chapters, ${bad} problems`);
process.exit(bad ? 1 : 0);
