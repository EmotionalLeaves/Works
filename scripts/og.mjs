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
@font-face { font-family: Spectral; font-weight: 300; src: url(data:font/woff2;base64,${b64('fonts/spectral-300.woff2')}) format('woff2'); }
@font-face { font-family: Spectral; font-weight: 400; src: url(data:font/woff2;base64,${b64('fonts/spectral-400.woff2')}) format('woff2'); }
@font-face { font-family: Hanken; src: url(data:font/woff2;base64,${b64('fonts/hanken-grotesk.woff2')}) format('woff2-variations'); }
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; background: #16171b; padding: 74px 92px;
  font-family: Hanken, sans-serif; color: #faf8f4; position: relative; overflow: hidden; }
${knifeCss}
.logo { width: 132px; }
.logo svg { width: 100%; height: auto; display: block; }
h1 { font-family: Spectral; font-weight: 300; font-size: 76px; line-height: 1.02; letter-spacing: -0.012em; max-width: 720px; margin-top: 54px; }
.meta { margin-top: 24px; font-size: 25px; letter-spacing: 0.02em; color: #e3a469; }
.knife { position: absolute; right: 10px; bottom: 40px; width: 700px; transform: rotate(-11deg); }
.knife svg { width: 100%; height: auto; display: block; overflow: visible; }
.edge { position: absolute; left: 0; bottom: 0; width: 100%; height: 6px; background: linear-gradient(90deg, #16171b, #e3a469 55%, #faf8f4); }
</style>
<div class="logo">${logo}</div>
<h1>Knife sharpening in Lincoln, Nebraska</h1>
<div class="meta">Drop it off, have it picked up, or mail it in</div>
<div class="knife">${knife}</div>
<div class="edge"></div>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: path.join(A, 'og-image.png') });
await browser.close();
console.log('Wrote src/assets/og-image.png (1200x630)');
