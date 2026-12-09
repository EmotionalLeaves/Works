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
}
await browser.close();
console.log(`Made ${names.length} PDFs in ${path.relative(process.cwd(), printDir) || printDir}`);
