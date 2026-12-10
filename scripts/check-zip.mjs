// Opens the offline copy the way the owner does: unzip it somewhere, double-click
// index.html, click around. Until the domain is connected that zip is the site, and it is
// the one artefact nothing else in the suite ever looks at — the build is checked, the zip
// is only weighed. A file left out of it, or a path that only resolves over http, would
// show up here and nowhere else.
// Run: `node scripts/check-zip.mjs /path/to/Sotera.zip`
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const zip = path.resolve(process.argv[2] || path.join(os.homedir(), 'Sotera.zip'));
if (!fs.existsSync(zip)) {
  console.log(`  (skipped the offline copy check: no zip at ${zip})`);
  process.exit(0);
}
const out = fs.mkdtempSync(path.join(os.tmpdir(), 'sotera-zip-'));
execFileSync('unzip', ['-q', zip, '-d', out]);

const problems = [];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
const errors = [];
const failed = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('requestfailed', (r) => failed.push(r.url().split('/').pop()));

const open = async (rel) => {
  const f = path.join(out, rel);
  if (!fs.existsSync(f)) { problems.push(`${rel} isn't in the zip`); return false; }
  await page.goto(pathToFileURL(f).href);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(250);
  return true;
};

if (await open('index.html')) {
  const state = await page.evaluate(() => ({
    styled: getComputedStyle(document.body).backgroundColor,
    fonts: [...document.fonts].filter((f) => f.status === 'loaded').length,
    hero: !!document.querySelector('.hero-knife'),
    title: document.title,
  }));
  if (!/rgb/.test(state.styled) || state.styled === 'rgba(0, 0, 0, 0)') problems.push('the stylesheet did not apply — the page opened unstyled');
  if (state.fonts < 2) problems.push(`only ${state.fonts} font(s) loaded from the zip; the type would fall back to the system`);
  if (!state.hero) problems.push('the hero drawing is missing from the home page');
  if (!state.title) problems.push('the home page has no title');
}

// Click through from the home page the way somebody would, rather than opening each file
// by name: that is what catches a link written for a web server and not for a folder.
for (const [label, sel] of [["the Book page", "a[href*=\"book\"]:visible"], ["the prices page", "a[href*=\"sharpening\"]:visible"]]) {
  await open('index.html');
  const href = await page.getAttribute(sel, 'href');
  if (!href) { problems.push(`no link to ${label} on the home page`); continue; }
  await page.click(sel);
  await page.waitForTimeout(300);
  const ok = await page.evaluate(() => document.querySelectorAll('main *').length > 10);
  if (!ok) problems.push(`clicking through to ${label} opened an empty page (${href})`);
}

// The printables are the point of the offline copy, so one has to be there as a real PDF.
const flyer = path.join(out, 'print/flyer/sotera-works-flyer.pdf');
if (!fs.existsSync(flyer)) problems.push('the flyer PDF is missing from the zip');
else if (fs.readFileSync(flyer).subarray(0, 4).toString() !== '%PDF') problems.push('the flyer in the zip is not a PDF');

await browser.close();
fs.rmSync(out, { recursive: true, force: true });

if (errors.length) problems.push(`the browser reported: ${[...new Set(errors)].slice(0, 3).join(' | ')}`);
if (failed.length) problems.push(`these never loaded: ${[...new Set(failed)].slice(0, 5).join(', ')}`);

if (problems.length) {
  console.error(`\n${problems.length} problem(s) with the offline copy:`);
  for (const p of problems) console.error('  - ' + p);
  process.exit(1);
}
console.log('OK: the offline copy opens, styles, loads its fonts and clicks through');
