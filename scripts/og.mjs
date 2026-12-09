// Builds assets/og-image.png: the link-preview card, on the brand's warm charcoal + brass.
// Run after a design change: `node scripts/og.mjs`. Needs Playwright's Chromium.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const A = path.join(ROOT, 'src/assets');
const b64 = (f) => fs.readFileSync(path.join(A, f)).toString('base64');
const logo = fs.readFileSync(path.join(A, 'logo.svg'), 'utf8');

const html = `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: Spectral; font-weight: 300; src: url(data:font/woff2;base64,${b64('fonts/spectral-300.woff2')}) format('woff2'); }
@font-face { font-family: Spectral; font-weight: 400; src: url(data:font/woff2;base64,${b64('fonts/spectral-400.woff2')}) format('woff2'); }
@font-face { font-family: Hanken; src: url(data:font/woff2;base64,${b64('fonts/hanken-grotesk.woff2')}) format('woff2-variations'); }
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; background: #16171b; display: flex; align-items: center; gap: 64px; padding: 0 92px;
  font-family: Hanken, sans-serif; color: #faf8f4; position: relative; overflow: hidden; }
.logo { width: 300px; flex: none; }
.logo svg { width: 100%; height: auto; display: block; }
.rule { width: 2px; align-self: stretch; margin: 150px 0; background: linear-gradient(#16171b, #e7b45c 35%, #e7b45c 65%, #16171b); flex: none; }
h1 { font-family: Spectral; font-weight: 300; font-size: 68px; line-height: 1.04; letter-spacing: -0.01em; max-width: 560px; }
.meta { margin-top: 26px; font-size: 25px; letter-spacing: 0.02em; color: #e7b45c; }
.edge { position: absolute; left: 0; bottom: 0; width: 100%; height: 6px; background: linear-gradient(90deg, #16171b, #e7b45c 55%, #faf8f4); }
</style>
<div class="logo">${logo}</div>
<div class="rule"></div>
<div>
  <h1>Knife sharpening in Lincoln, Nebraska</h1>
  <div class="meta">Drop-off &middot; weekend pickup &middot; mail-in</div>
</div>
<div class="edge"></div>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: path.join(A, 'og-image.png') });
await browser.close();
console.log('Wrote src/assets/og-image.png (1200x630)');
