// Fails (exit 1) if a drawing runs off the side of the window at any common width.
// The usual overflow test can't catch this: the hero sets overflow:hidden, so a
// knife with its tip cut off still reports a clean scrollWidth. Found exactly that
// bug between 1241 and 1330px, where a media query stopped about 90px too early.
// Run: `node scripts/check-graphics.mjs [dir]`  (defaults to dist-offline)
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const DIR = path.resolve(process.argv[2] || 'dist-offline');
const PAGES = ['index.html', 'sharpening/index.html', 'book/index.html'];
const PARTS = ['.hk-blade', '.hk-handle', '.r-blade', '.r-body', '.r-handle'];
const WIDTHS = [320, 360, 390, 480, 560, 640, 768, 900, 1024, 1180, 1241, 1280, 1330, 1366, 1440, 1680, 1920, 2560];

const browser = await chromium.launch();
const problems = [];
for (const w of WIDTHS) {
  const page = await browser.newPage({ viewport: { width: w, height: 860 } });
  for (const p of PAGES) {
    await page.goto(pathToFileURL(path.join(DIR, p)).href);
    await page.waitForTimeout(200);
    const off = await page.evaluate((parts) => {
      const out = [];
      for (const sel of parts) {
        for (const el of document.querySelectorAll(sel)) {
          const r = el.getBoundingClientRect();
          if (r.width === 0) continue;
          if (r.right > innerWidth + 0.5) out.push(`${sel} runs ${Math.round(r.right - innerWidth)}px past the right edge`);
          if (r.left < -0.5) out.push(`${sel} runs ${Math.round(-r.left)}px past the left edge`);
        }
      }
      return out;
    }, PARTS);
    for (const o of off) problems.push(`${p} at ${w}px: ${o}`);
  }
  await page.close();
}
await browser.close();

if (problems.length) {
  console.error(`${problems.length} clipped drawing(s):\n  - ${problems.join('\n  - ')}`);
  process.exit(1);
}
console.log(`OK: no drawing is clipped at any of ${WIDTHS.length} widths from ${WIDTHS[0]} to ${WIDTHS[WIDTHS.length - 1]}`);
