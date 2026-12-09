// Redraws the app icon and splash picture (D-009). Run: node scripts/draw-icon.js
// Needs Playwright with Chromium. Writes assets/images/icon.png, splash-icon.png, favicon.png.
const path = require('path');
const ROOT = path.join(__dirname, '..');
const fs = require('fs');
const { chromium } = require('playwright');
const fontB64 = fs.readFileSync(ROOT + '/node_modules/@expo-google-fonts/oswald/700Bold/Oswald_700Bold.ttf').toString('base64');
const font = `<style>@font-face{font-family:Os;src:url(data:font/ttf;base64,${fontB64})}</style>`;
const defs = `<defs><linearGradient id="fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6C453"/><stop offset=".55" stop-color="#E8A33D"/><stop offset="1" stop-color="#E5603A"/></linearGradient>
<linearGradient id="fl2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE9A8"/><stop offset="1" stop-color="#F6C453"/></linearGradient></defs>`;
const flame = (tx, ty, sc) => `<g transform="translate(${tx} ${ty}) scale(${sc})">
<path fill="url(#fl)" d="M0 -310 C 92 -160, 212 -70, 212 92 C 212 214, 120 305, 0 305 C -120 305, -212 214, -212 92 C -212 -8, -146 -70, -106 -150 C -86 -90, -44 -70, -34 -112 C -20 -172, -12 -242, 0 -310 Z"/>
<path fill="url(#fl2)" d="M4 -40 C 52 30, 104 76, 104 152 C 104 212, 58 255, 0 255 C -58 255, -104 212, -104 152 C -104 104, -70 76, -50 34 C -40 66, -18 72, -12 48 C -6 20, -2 -10, 4 -40 Z"/></g>`;
// The emblem: steam, pot with a C, flame under it. Drawn for a 1024 box, pot shifted up 50.
const emblem = `<g transform="translate(0 -50)">
<g fill="none" stroke="#EFE9E1" stroke-width="30" stroke-linecap="round"><path d="M392 430 C 352 380, 432 340, 392 280"/><path d="M512 420 C 472 365, 552 320, 512 250"/><path d="M632 430 C 592 380, 672 340, 632 280"/></g>
<path fill="#EFE9E1" d="M300 500 H724 V600 C724 690 660 750 570 750 H454 C364 750 300 690 300 600 Z"/>
<rect x="268" y="476" width="488" height="46" rx="23" fill="#E8A33D"/>
<rect x="226" y="540" width="90" height="36" rx="18" fill="#EFE9E1"/><rect x="708" y="540" width="90" height="36" rx="18" fill="#EFE9E1"/>
<text x="512" y="716" text-anchor="middle" font-family="Os" font-size="200" fill="#141414">C</text>
</g>${flame(512, 790, 0.2)}`;
const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">${font}${defs}<rect width="1024" height="1024" fill="#E8A33D"/>
<circle cx="512" cy="512" r="400" fill="#141414"/><circle cx="512" cy="512" r="352" fill="none" stroke="#E8A33D" stroke-width="10"/>${emblem}</svg>`;
// Splash: the badge alone on a clear ground (the app paints charcoal behind it).
const splash = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">${font}${defs}
<circle cx="512" cy="512" r="470" fill="#E8A33D"/><circle cx="512" cy="512" r="400" fill="#141414"/><circle cx="512" cy="512" r="352" fill="none" stroke="#E8A33D" stroke-width="10"/>${emblem}</svg>`;
fs.writeFileSync(ROOT + '/assets/source/icon.svg', icon);
fs.writeFileSync(ROOT + '/assets/source/splash.svg', splash);
(async () => {
  const b = await chromium.launch();
  let p;
  const shot = async (svg, out, w, transparent) => { p = await b.newPage({ viewport: { width: w, height: w } }); await p.setContent(`<style>html,body{margin:0;background:transparent}svg{display:block;width:${w}px;height:${w}px}</style>${svg}`); await p.waitForTimeout(500); await p.screenshot({ path: out, omitBackground: !!transparent }); };
  const A = ROOT + '/assets/images/';
  await shot(icon, A + 'icon.png', 1024);
  await shot(splash, A + 'splash-icon.png', 1024, true);
  await shot(icon, A + 'favicon.png', 48);
  await b.close();
})();
