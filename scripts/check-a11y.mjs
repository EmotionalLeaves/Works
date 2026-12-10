// Fails (exit 1) if any built page has an accessibility violation, spills sideways, or
// logs a script error — at a phone width and a laptop width.
//
// This used to be a script that only existed on my machine, which meant accessibility was
// only ever checked when somebody remembered to run it. It runs on every push now.
//
// axe-core is not a dependency of this project: pass its path in AXE, or let the workflow
// fetch it. Keeping it out of package.json means `npm ci` stays as small as it is.
//
// Usage: AXE=/path/to/axe.min.js node scripts/check-a11y.mjs [dir]   (default dist)
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { chromium } from 'playwright';

const DIR = path.resolve(process.argv[2] || 'dist');
const AXE_PATH = process.env.AXE || '/tmp/axe/node_modules/axe-core/axe.min.js';
if (!fs.existsSync(AXE_PATH)) {
  console.error(`Can't find axe-core at ${AXE_PATH}. Set AXE to axe.min.js, or in CI fetch it first:\n  curl -fsSL https://cdn.jsdelivr.net/npm/axe-core@4/axe.min.js -o /tmp/axe.min.js`);
  process.exit(1);
}
const AXE = fs.readFileSync(AXE_PATH, 'utf8');

const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.pdf': 'application/pdf', '.xml': 'application/xml', '.txt': 'text/plain' };
// A real server, not file://, because some of what axe checks behaves differently there.
const server = http.createServer((req, res) => {
  let p = path.join(DIR, decodeURIComponent(req.url.split('?')[0]));
  if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html');
  if (!fs.existsSync(p)) { res.writeHead(404).end('not found'); return; }
  res.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' });
  res.end(fs.readFileSync(p));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;

const pages = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full);
    // 404.html too: it is a page people land on, and it has never been checked.
    else if (e.name === 'index.html' || e.name === '404.html') pages.push(path.relative(DIR, full).replace(/index\.html$/, ''));
  }
})(DIR);
pages.sort();

const problems = [];
const browser = await chromium.launch();
for (const vp of [{ width: 360, height: 780 }, { width: 1366, height: 900 }]) {
  const pg = await browser.newPage({ viewport: vp });
  const errs = [];
  pg.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  pg.on('pageerror', (e) => errs.push(String(e)));
  for (const rel of pages) {
    await pg.goto(`${base}/${rel}`);
    await pg.waitForTimeout(120);
    await pg.addScriptTag({ content: AXE });
    const violations = await pg.evaluate(() => window.axe.run(document, { resultTypes: ['violations'] })
      .then((r) => r.violations.map((v) => `${v.id} (${v.impact}, ${v.nodes.length}×, first: ${v.nodes[0].target.join(' ')})`)));
    // The printables are paper-sized sheets scaled down for the screen, so a wider-than-window
    // layout is what they are supposed to do.
    const overflow = !rel.startsWith('print/') && await pg.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    // Two things axe leaves alone. Text under 12px, which nobody reads on a phone and
    // which is how the ruler's band labels went wrong once already; and pointer targets
    // under 24x24 (WCAG 2.2, 2.5.8), skipping links that sit inside running text, which
    // the rule exempts. Printables are paper at a screen scale, so they are skipped.
    const tiny = rel.startsWith('print/') ? [] : await pg.evaluate(() => {
      const out = [];
      for (const el of document.querySelectorAll('h1,h2,h3,p,li,a,button,strong,span,label,dt,dd,figcaption')) {
        const r = el.getBoundingClientRect();
        if (r.width < 1 || r.height < 1) continue;
        const size = parseFloat(getComputedStyle(el).fontSize);
        if (size && size < 12 && el.textContent.trim().length > 2) out.push(`${Math.round(size * 10) / 10}px text: "${el.textContent.trim().slice(0, 36)}"`);
      }
      for (const el of document.querySelectorAll('a[href], button, input, select, summary, [role=button]')) {
        const r = el.getBoundingClientRect();
        if (r.width < 1 || r.height < 1) continue;
        if (el.tagName === 'A' && el.closest('p,li,figcaption,dd')) continue;
        if (r.width < 24 || r.height < 24) out.push(`${Math.round(r.width)}x${Math.round(r.height)} target: "${(el.textContent || el.value || '').trim().slice(0, 30)}"`);
      }
      return out.slice(0, 6);
    });
    for (const v of violations) problems.push(`${vp.width}px ${rel || 'home'}: ${v}`);
    for (const t of tiny) problems.push(`${vp.width}px ${rel || 'home'}: ${t}`);
    if (overflow) problems.push(`${vp.width}px ${rel || 'home'}: the page scrolls sideways`);
  }
  for (const e of errs.slice(0, 5)) problems.push(`${vp.width}px: script error — ${e}`);
  await pg.close();
}
await browser.close();
server.close();

if (problems.length) {
  console.error(`${problems.length} problem(s):\n  - ${problems.join('\n  - ')}`);
  process.exit(1);
}
console.log(`OK: ${pages.length} pages pass axe at 360px and 1366px, with nothing scrolling sideways`);
