/* eslint-env node */
// Second pass of the photo finder. Run where the photo sites are reachable:
//   node scripts/find-photos-2.js            (add --final-only to skip step 2)
// 1. Downloads full size every photo already picked (scripts/photo-chosen.json, written
//    by whoever LOOKED at the previews) into photo-candidates/final/.
// 2. For the recipes in scripts/photo-queries-2.json (no good photo yet) asks Openverse
//    again with simpler words and saves up to 6 previews each in photo-candidates/round2/.
// Nothing here changes the app.
const fs = require('fs');
const path = require('path');
const OUT = path.join(__dirname, '..', 'photo-candidates');
const CHOSEN = require('./photo-chosen.json');
const QUERIES = require('./photo-queries-2.json');
const UA = 'cookbook-photo-finder/1.0';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(url, tries = 4) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA } });
      if (res.ok) return res;
      if (res.status === 429) await sleep(65000);
      else if (res.status >= 500) await sleep(5000);
      else return null;
    } catch {
      await sleep(5000);
    }
  }
  return null;
}

async function save(url, file) {
  const res = await get(url);
  if (!res) return false;
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 2000) return false;
  fs.writeFileSync(file, buf);
  return true;
}

async function finals() {
  const dir = path.join(OUT, 'final');
  fs.mkdirSync(dir, { recursive: true });
  const failed = [];
  for (const [id, c] of Object.entries(CHOSEN)) {
    const file = path.join(dir, `${id}.jpg`);
    if (fs.existsSync(file)) continue;
    if (!(await save(c.url, file))) failed.push(id);
    await sleep(600);
  }
  console.log('Full-size photos:', Object.keys(CHOSEN).length - failed.length, 'saved. Failed:', failed.join(' ') || 'none');
}

async function search() {
  const dir = path.join(OUT, 'round2');
  fs.mkdirSync(dir, { recursive: true });
  const listFile = path.join(dir, 'candidates.json');
  const all = fs.existsSync(listFile) ? JSON.parse(fs.readFileSync(listFile, 'utf8')) : {};
  for (const [id, alts] of Object.entries(QUERIES)) {
    if (all[id]) continue;
    const found = [];
    const seen = new Set();
    for (const q of alts) {
      if (found.length >= 6) break;
      const url =
        'https://api.openverse.org/v1/images/?q=' + encodeURIComponent(q) +
        '&license=by,by-sa,cc0,pdm&source=flickr,wikimedia&page_size=20&mature=false';
      const res = await get(url);
      await sleep(3500);
      if (!res) continue;
      const data = await res.json();
      for (const r of data.results || []) {
        if (found.length >= 6) break;
        if (!r.url || seen.has(r.id) || !r.width || r.width < 900 || r.width < r.height) continue;
        seen.add(r.id);
        const n = found.length + 1;
        const file = path.join(dir, `${id}-${n}.jpg`);
        const ok = (await save(`https://api.openverse.org/v1/images/${r.id}/thumb/`, file)) || (r.thumbnail && (await save(r.thumbnail, file)));
        if (!ok) continue;
        found.push({
          n, q, openverseId: r.id, title: r.title, by: r.creator || 'Unknown',
          lic: r.license, licVersion: r.license_version, lurl: r.license_url,
          src: r.foreign_landing_url, url: r.url, width: r.width, height: r.height, source: r.source,
        });
        await sleep(500);
      }
    }
    all[id] = found;
    fs.writeFileSync(listFile, JSON.stringify(all, null, 1));
    console.log(id, '->', found.length);
  }
  const none = Object.keys(QUERIES).filter((id) => !(all[id] || []).length);
  console.log('Done. Recipes with no candidate:', none.length, none.join(' '));
}

finals().then(() => (process.argv.includes('--final-only') ? null : search())).catch((e) => { console.error(e); process.exit(1); });
