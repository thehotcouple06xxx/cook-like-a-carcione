/* eslint-env node */
// Finds free-to-use example photos for recipes that have none. Run where the photo
// sites are reachable (the cloud workspace is not): node scripts/find-photos.js
//   step 1 (default): for each recipe in scripts/photo-queries.json ask Openverse for
//     photos under CC BY, CC BY-SA, CC0 or Public Domain Mark and save up to 4 small
//     previews plus their credits in photo-candidates/.
//   step 2 (--final): read photo-candidates/chosen.json ({"R356": 2, ...}, the number
//     of the preview a person picked after LOOKING at it) and download those photos
//     full size into photo-candidates/final/.
// Nothing here changes the app. A person looks at every photo before it goes in.
const fs = require('fs');
const path = require('path');
const OUT = path.join(__dirname, '..', 'photo-candidates');
const QUERIES = require('./photo-queries.json');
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
    } catch (e) {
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

async function search() {
  fs.mkdirSync(OUT, { recursive: true });
  const listFile = path.join(OUT, 'candidates.json');
  const all = fs.existsSync(listFile) ? JSON.parse(fs.readFileSync(listFile, 'utf8')) : {};
  for (const [id, q] of Object.entries(QUERIES)) {
    if (all[id] && all[id].length) continue;
    const url =
      'https://api.openverse.org/v1/images/?q=' + encodeURIComponent(q) +
      '&license=by,by-sa,cc0,pdm&category=photograph&aspect_ratio=wide&page_size=8&mature=false';
    const res = await get(url);
    const found = [];
    if (res) {
      const data = await res.json();
      for (const r of data.results || []) {
        if (found.length >= 4) break;
        if (!r.url || (r.width && r.width < 900)) continue;
        const n = found.length + 1;
        const file = path.join(OUT, `${id}-${n}.jpg`);
        const ok = (await save(`https://api.openverse.org/v1/images/${r.id}/thumb/`, file)) || (r.thumbnail && (await save(r.thumbnail, file)));
        if (!ok) continue;
        found.push({
          n, openverseId: r.id, title: r.title, by: r.creator || 'Unknown',
          lic: r.license, licVersion: r.license_version, lurl: r.license_url,
          src: r.foreign_landing_url, url: r.url, width: r.width, height: r.height, source: r.source,
        });
        await sleep(700);
      }
    }
    all[id] = found;
    fs.writeFileSync(listFile, JSON.stringify(all, null, 1));
    console.log(id, q, '->', found.length);
    await sleep(3500);
  }
  const none = Object.keys(QUERIES).filter((id) => !(all[id] || []).length);
  console.log('Done. Recipes with no candidate:', none.length, none.join(' '));
}

async function final() {
  const all = JSON.parse(fs.readFileSync(path.join(OUT, 'candidates.json'), 'utf8'));
  const chosen = JSON.parse(fs.readFileSync(path.join(OUT, 'chosen.json'), 'utf8'));
  const dir = path.join(OUT, 'final');
  fs.mkdirSync(dir, { recursive: true });
  const failed = [];
  for (const [id, n] of Object.entries(chosen)) {
    const c = (all[id] || []).find((x) => x.n === n);
    const file = path.join(dir, `${id}.jpg`);
    if (fs.existsSync(file)) continue;
    if (!c || !(await save(c.url, file))) failed.push(id);
    console.log(id, failed.includes(id) ? 'FAILED' : 'ok');
    await sleep(800);
  }
  console.log('Done. Failed:', failed.length, failed.join(' '));
}

(process.argv.includes('--final') ? final() : search()).catch((e) => { console.error(e); process.exit(1); });
