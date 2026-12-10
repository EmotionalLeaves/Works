// Makes a ready-to-print PDF of every printable (print/*/index.html) in a built copy of the site,
// saved next to the page as sotera-works-<name>.pdf, so it can be downloaded on a phone and
// printed or sent to a print shop. Run after building: `node scripts/pdfs.mjs dist`.
// Needs Playwright's Chromium: `npm ci && npx playwright install chromium`.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const dir = path.resolve(process.argv[2] || 'dist');
const printDir = path.join(dir, 'print');
const names = fs.readdirSync(printDir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);

const browser = await chromium.launch();
const page = await browser.newPage();
for (const name of names) {
  const html = path.join(printDir, name, 'index.html');
  await page.goto(pathToFileURL(html).href, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: path.join(printDir, name, `sotera-works-${name}.pdf`), preferCSSPageSize: true, printBackground: true });
  // A thumbnail of the same sheet, so the printables index can show what each one is
  // instead of describing it. Zoomed down rather than screenshotted full size and
  // scaled by the browser: a Letter sheet at 96dpi is 816px wide and about 60KB, and
  // nine of those is most of a megabyte for pictures displayed 260px across.
  await page.evaluate(() => { document.documentElement.style.zoom = '0.34'; });
  // Most printables are one `.sheet`. The business card is two small faces instead, so
  // shoot the whole page for that one: front and back together say more than either.
  const shot = path.join(printDir, name, 'preview.png');
  const sheet = await page.$('.sheet');
  if (sheet) {
    await sheet.screenshot({ path: shot });
  } else {
    // The business card has no sheet, just two small faces. Clip to the pair, or the
    // preview is a stamp in the corner of an otherwise empty page.
    const box = await page.evaluate(() => {
      const els = [...document.querySelectorAll('main .card')];
      if (!els.length) return null;
      const r = els.map((e) => e.getBoundingClientRect());
      const x = Math.min(...r.map((b) => b.left)), y = Math.min(...r.map((b) => b.top));
      return { x: x - 4, y: y - 4, width: Math.max(...r.map((b) => b.right)) - x + 8, height: Math.max(...r.map((b) => b.bottom)) - y + 8 };
    });
    if (box) await page.screenshot({ path: shot, clip: box });
    else console.warn(`  nothing to preview in print/${name}`);
  }
  await page.evaluate(() => { document.documentElement.style.zoom = ''; });
}
await browser.close();
console.log(`Made ${names.length} PDFs and previews in ${path.relative(process.cwd(), printDir) || printDir}`);
