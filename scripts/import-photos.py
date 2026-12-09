"""Puts picked example photos into the app. Run from the repository root:
    python3 scripts/import-photos.py <folder with Rxxx.jpg full-size files>
For every recipe in scripts/photo-chosen.json whose file is in the folder: crops to 16:9,
resizes to 960x540 (the cookbook's photo size), writes content/photos/Rxxx.jpg, sets
`photo` and `photoCredit` on the recipe in content/additions/, and adds a row to
docs/Photo_Credits.md. Photos are only cropped and resized. Then run `npm run content`."""
import json, os, sys, glob
from PIL import Image, ImageOps

src = sys.argv[1]
chosen = json.load(open('scripts/photo-chosen.json', encoding='utf8'))
NAMES = {'by': 'CC BY', 'by-sa': 'CC BY-SA', 'cc0': 'CC0', 'pdm': 'Public domain'}
done, rows = [], {}
for path in sorted(glob.glob('content/additions/*.json')):
    raw = open(path, encoding='utf8').read()
    book = json.loads(raw)
    for r in book:
        c = chosen.get(r['id'])
        f = os.path.join(src, r['id'] + '.jpg')
        if not c or not os.path.exists(f):
            continue
        im = ImageOps.exif_transpose(Image.open(f)).convert('RGB')
        w, h = im.size
        if w * 9 >= h * 16:
            nw = h * 16 // 9
            box = ((w - nw) // 2, 0, (w - nw) // 2 + nw, h)
        else:
            nh = w * 9 // 16
            box = (0, (h - nh) // 2, w, (h - nh) // 2 + nh)
        im.crop(box).resize((960, 540), Image.LANCZOS).save(f'content/photos/{r["id"]}.jpg', quality=82, optimize=True)
        lic = f"{NAMES[c['lic']]} {c['licVersion']}"
        r['photo'] = f'photos/{r["id"]}.jpg'
        r['photoCredit'] = {'by': c['by'], 'lic': lic, 'lurl': c['lurl'].rstrip('/') + '/', 'src': c['src']}
        rows[r['id']] = f"| {r['id']} | {r['title']} | {c['by'].replace('|', '/')} | [{lic}]({r['photoCredit']['lurl']}) | [link]({c['src']}) |"
        done.append(r['id'])
    open(path, 'w', encoding='utf8').write(json.dumps(book, ensure_ascii=False, indent=1) + ('\n' if raw.endswith('\n') else ''))

p = 'docs/Photo_Credits.md'
lines = open(p, encoding='utf8').read().split('\n')
have = {l.split(' | ')[0][2:] for l in lines if l.startswith('| R')}
last = max(i for i, l in enumerate(lines) if l.startswith('| R'))
new = [rows[i] for i in sorted(rows) if i not in have]
lines[last + 1:last + 1] = new
open(p, 'w', encoding='utf8').write('\n'.join(lines))
print(len(done), 'photos in,', len(new), 'credit rows added')
