// Polish-loop screenshots: full-page shots at phone/tablet/desktop + any console errors.
// Usage: node scripts/shot.js [url-or-page] [tag]
// Default target: the built offline home page. Pass a page slug (e.g. book) or a full URL.
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const arg = process.argv[2] || '';
const tag = process.argv[3] || 'home';
const DIST = path.resolve('dist-offline');
const target = /^https?:\/\//.test(arg)
  ? arg
  : pathToFileURL(path.join(DIST, arg ? `${arg}/index.html` : 'index.html')).href;

const widths = [[390, 'phone'], [768, 'tablet'], [1440, 'desktop']];
const browser = await chromium.launch();
const errors = [];
for (const [w, name] of widths) {
  const page = await browser.newPage({ viewport: { width: w, height: 900 }, deviceScaleFactor: 2 });
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`[${name}] ${m.text()}`); });
  page.on('pageerror', (e) => errors.push(`[${name}] ${e.message}`));
  await page.goto(target, { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  await page.screenshot({ path: `/tmp/shots/${tag}-${name}.png`, fullPage: true });
  await page.close();
}
await browser.close();
console.log(`shots: /tmp/shots/${tag}-{phone,tablet,desktop}.png for ${target}`);
console.log(errors.length ? 'CONSOLE ERRORS:\n' + errors.join('\n') : 'console: clean');
