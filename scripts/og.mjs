// Builds assets/og-image.png: the link-preview card, on the brand's warm charcoal + brass.
// The knife and its styles are lifted from the built home page and the stylesheet, so the
// card can't drift from the site. Run after a design change: `node scripts/og.mjs`.
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const A = path.join(ROOT, 'src/assets');
const b64 = (f) => fs.readFileSync(path.join(A, f)).toString('base64');
const logo = fs.readFileSync(path.join(A, 'logo.svg'), 'utf8');

// The card said where the shop is and nothing about what it costs or how long it takes,
// which are the two facts that decide whether a shared link is worth a tap. Both come from
// the settings, as does the place: this file used to have "Lincoln, Nebraska" typed into it.
const site = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/site.json'), 'utf8'));
const build = fs.readFileSync(path.join(ROOT, 'src/build.mjs'), 'utf8');
const states = build.match(/const STATES = \{[\s\S]*?\n\};/);
if (!states) { console.error('No state table found in src/build.mjs.'); process.exit(1); }
const STATES = Function(states[0].replace('const STATES =', 'return') + '')();
const place = `${site.city}, ${STATES[String(site.region).toUpperCase()] || site.region}`;
const minPrice = Math.min(...site.lengthBands.map((b) => b.price));

// the exact hero knife the home page draws
const home = fs.readFileSync(path.join(ROOT, 'dist/index.html'), 'utf8');
const m = home.match(/<svg class="hero-knife"[\s\S]*?<\/svg>/);
if (!m) { console.error('No hero knife found in dist/index.html — build the site first.'); process.exit(1); }
// static card: the animated glint would be caught mid-sweep, so the lit edge carries it
const knife = m[0].replace(/<path class="hk-glint[^"]*"[\s\S]*?\/>/g, '');

// the knife's own rules, straight from the stylesheet
const css = fs.readFileSync(path.join(A, 'styles.css'), 'utf8');
const knifeCss = (css.match(/^\.hk-[^\n]*$/gm) || []).join('\n').replace(/var\(--edge-bright\)/g, '#e3a469');

const html = `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: Spectral; font-weight: 400; src: url(data:font/woff2;base64,${b64('fonts/spectral-400.woff2')}) format('woff2'); }
@font-face { font-family: Spectral; font-weight: 400; src: url(data:font/woff2;base64,${b64('fonts/spectral-400.woff2')}) format('woff2'); }
@font-face { font-family: Hanken; src: url(data:font/woff2;base64,${b64('fonts/hanken-grotesk.woff2')}) format('woff2-variations'); }
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; background: #16171b; padding: 74px 92px;
  font-family: Hanken, sans-serif; color: #faf8f4; position: relative; overflow: hidden; }
${knifeCss}
.logo { width: 132px; }
.logo svg { width: 100%; height: auto; display: block; }
h1 { font-family: Spectral; font-weight: 400; font-size: 76px; line-height: 1.02; letter-spacing: -0.012em; max-width: 720px; margin-top: 54px; }
.facts { margin-top: 30px; font-family: Spectral; font-weight: 400; font-size: 34px; letter-spacing: -0.005em; }
.meta { margin-top: 14px; font-size: 25px; letter-spacing: 0.02em; color: #e3a469; }
.knife { position: absolute; right: 40px; bottom: 64px; width: 560px; transform: rotate(-11deg); }
.knife svg { width: 100%; height: auto; display: block; overflow: visible; }
.edge { position: absolute; left: 0; bottom: 0; width: 100%; height: 6px; background: linear-gradient(90deg, #16171b, #e3a469 55%, #faf8f4); }
</style>
<div class="logo">${logo}</div>
<h1>Knife sharpening in ${place}</h1>
<div class="facts">From $${minPrice} a knife, back in ${site.turnaround}</div>
<div class="meta">Drop it off, have it picked up, or mail it in</div>
<div class="knife">${knife}</div>
<div class="edge"></div>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
// The knife is positioned by hand, and the blade's shape is not: it comes from the same
// geometry the site draws with, so reshaping the blade can push the tip off the card. A
// knife cropped flat at the point is the one crop that reads as a mistake, and a link
// preview is seen more often than any page. Measure it rather than trusting the numbers
// above to still be right.
const box = await page.evaluate(() => {
  const el = document.querySelector('.knife svg');
  const r = el.getBoundingClientRect();
  return { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
});
const over = [
  box.right > 1200 - 6 ? `${Math.ceil(box.right - 1200 + 6)}px past the right edge` : '',
  box.left < 6 ? `${Math.ceil(6 - box.left)}px past the left edge` : '',
  box.top < 6 ? `${Math.ceil(6 - box.top)}px past the top` : '',
  box.bottom > 630 - 6 ? `${Math.ceil(box.bottom - 630 + 6)}px past the bottom` : '',
].filter(Boolean);
// The other way a reshaped knife spoils the card: it grows back over the words. The handle
// is a pale shape now, so a line of text running under it is simply covered. Compare the
// drawn parts of the knife with the drawn width of each line, not the boxes around them.
const covered = await page.evaluate(() => {
  const parts = [...document.querySelectorAll('.knife .hk-handle, .knife .hk-blade')].map((e) => e.getBoundingClientRect());
  const hit = [];
  for (const el of document.querySelectorAll('h1, .facts, .meta')) {
    const range = document.createRange(); range.selectNodeContents(el);
    for (const t of range.getClientRects()) {
      if (parts.some((k) => t.left < k.right + 12 && t.right > k.left - 12 && t.top < k.bottom && t.bottom > k.top)) { hit.push(el.textContent.trim().slice(0, 40)); break; }
    }
  }
  return hit;
});
if (covered.length) {
  console.error(`The knife covers the words on the link-preview card: "${covered.join('", "')}". Adjust .knife in this file.`);
  await browser.close();
  process.exit(1);
}
if (over.length) {
  console.error(`The knife runs ${over.join(' and ')} of the 1200x630 card. Adjust .knife in this file.`);
  await browser.close();
  process.exit(1);
}
await page.screenshot({ path: path.join(A, 'og-image.png') });
await browser.close();
console.log('Wrote src/assets/og-image.png (1200x630)');
