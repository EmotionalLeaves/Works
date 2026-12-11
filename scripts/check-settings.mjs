// Proves every price, fee and promise on the site comes from data/site.json and none is typed into a page.
// Builds a throwaway copy with every number changed, then fails if any of the real values still shows up.
// Run: `node scripts/check-settings.mjs`
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const real = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/site.json'), 'utf8'));
const fake = structuredClone(real);
// Big jumps, so a changed value can never land on another real one ($8 + 7 would be the $15 pickup fee).
const bump = (n) => n + 100;
const bumpPrice = (p) => p.replace(/\d+/, (n) => String(bump(Number(n))));

fake.lengthBands.forEach((b) => { b.price = bump(b.price); });
fake.otherServices.forEach((o) => { o.price = bumpPrice(o.price); });
fake.pickup.fee = bump(real.pickup.fee);
fake.pickup.freeFromKnives = bump(real.pickup.freeFromKnives);
fake.mailIn.returnShipping = bump(real.mailIn.returnShipping);
fake.mailIn.minimumKnives = bump(real.mailIn.minimumKnives);
fake.bundle.knives = bump(real.bundle.knives);
fake.bundle.discount = bumpPrice(real.bundle.discount);
fake.retouchDays = bump(real.retouchDays);
fake.turnaround = 'Q to Z days';
fake.url = 'https://example.invalid';
fake.email = 'nobody@example.invalid';

// What must not appear once the settings change: each real value in the forms the pages use.
const money = (n) => new RegExp(`\\$${n}(?![0-9])`);
const stale = [
  ...real.lengthBands.map((b) => money(b.price)),
  ...real.otherServices.map((o) => money(o.price.replace(/\D/g, ''))),
  money(real.pickup.fee),
  money(real.mailIn.returnShipping),
  new RegExp(`\\b${real.pickup.freeFromKnives}(\\+| or more)`),
  new RegExp(`\\b${real.mailIn.minimumKnives}[- ]knife|minimum ${real.mailIn.minimumKnives}\\b|at least ${real.mailIn.minimumKnives}\\b`),
  new RegExp(`\\b${real.bundle.knives}(\\+| or more) knives`),
  new RegExp(`(?<![-0-9])${real.bundle.discount}`),   // not a negative like -10% in an SVG filter
  new RegExp(`\\b${real.retouchDays} days`),
  new RegExp(real.turnaround),
  new RegExp(String(real.email).replace(/[.@+]/g, (c) => '\\' + c)),
  // a domain typed into a page instead of read from settings (bare text; hrefs are stripped below)
  new RegExp(String(real.url).replace(/^https?:\/\//, '').replace(/\/$/, '').replace(/\./g, '\\.')),
];

// The sitemap says when each page last changed, which it works out by keeping a hash of
// every page in data/page-dates.json. This file makes four throwaway builds with invented
// settings; if any of them wrote to that record, every page's date would jump to today on
// the next real build and the sitemap would be saying "all of it, just now" for ever.
const DATES = path.join(ROOT, 'data/page-dates.json');
const datesBefore = fs.existsSync(DATES) ? fs.readFileSync(DATES, 'utf8') : null;

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sotera-settings-'));
const json = path.join(tmp, 'site.json');
const out = path.join(tmp, 'out');
fs.writeFileSync(json, JSON.stringify(fake, null, 2));
execFileSync(process.execPath, [path.join(ROOT, 'src/build.mjs')], { env: { ...process.env, SITE_JSON: json, OUT_DIR: out }, stdio: 'ignore' });

const problems = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { walk(p); continue; }
    if (!/\.(html|js)$/.test(p)) continue;
    // Map links and the like can contain anything; check what people read.
    const text = fs.readFileSync(p, 'utf8').replace(/https?:\/\/[^\s"'<>]+/g, '');
    for (const re of stale) {
      const m = text.match(re);
      if (m) problems.push(`${path.relative(out, p)}: still says "${text.slice(Math.max(0, m.index - 40), m.index + m[0].length + 20).replace(/\s+/g, ' ')}"`);
    }
  }
})(out);

// A page must never promise something the settings can't deliver. With no Square links in
// data/site.json there is nothing to pay with online, so "pay online", "payment link",
// "book online" and "checkout" are promises the owner would have to break by hand — which
// is what the mail-in steps did until this check went in. Built from the real settings,
// not the altered ones, so the wording is judged as a visitor sees it today.
{
  const live = path.join(tmp, 'live');
  execFileSync(process.execPath, [path.join(ROOT, 'src/build.mjs')], { env: { ...process.env, OUT_DIR: live, NO_PDFS: '1' }, stdio: 'ignore' });
  // Only the Square wording: a page that says "nowhere public to leave a review yet" is
  // being honest about a missing setting, not promising one, and a script file carries
  // strings it only ever shows once the setting exists.
  const banned = [];
  if (!real.mailInUrl && !real.bookingUrl && !real.payUrl) banned.push(/pay online|payment link|book online|checkout/i);
  (function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const f = path.join(d, e.name);
      if (e.isDirectory()) { walk(f); continue; }
      if (!/\.html$/.test(f)) continue;
      const text = fs.readFileSync(f, 'utf8').replace(/https?:\/\/[^\s"'<>]+/g, '').replace(/<[^>]+>/g, ' ');
      for (const re of banned) {
        const m = text.match(re);
        if (m) problems.push(`${path.relative(live, f)}: promises "${m[0]}" with nothing in data/site.json to deliver it`);
      }
    }
  })(live);
}

// Third build: the lists an owner can empty. Taking the extras away left the prices page
// with an "Other work" heading over a table with nothing in it, a "Not taken right now"
// heading over nothing at all, and a band explaining the single-bevel surcharge that no
// longer existed — a page explaining a price it doesn't charge.
{
  const bare = { ...real, otherServices: [], notTaken: [] };
  const bareJson = path.join(tmp, 'bare.json');
  const bareOut = path.join(tmp, 'bare');
  fs.writeFileSync(bareJson, JSON.stringify(bare, null, 2));
  execFileSync(process.execPath, [path.join(ROOT, 'src/build.mjs')], { env: { ...process.env, SITE_JSON: bareJson, OUT_DIR: bareOut, NO_PDFS: '1' }, stdio: 'ignore' });
  const prices = fs.readFileSync(path.join(bareOut, 'sharpening/index.html'), 'utf8');
  for (const [heading, why] of [
    ['Other work', 'with nothing listed under it'],
    ['Not taken right now', 'with nothing listed under it'],
    ['Single-bevel, or not?', 'explaining a surcharge the settings no longer charge'],
  ]) {
    if (prices.includes(heading)) problems.push(`with the extras and the not-taken list emptied, the prices page still shows "${heading}" ${why}`);
  }
}

// Fourth build: move the shop and rename it. The city is a setting and the state was typed into sixteen
// places by hand — a page title, a meta description, every printable's header, the footer,
// the manifest and the machine-readable business card a search engine reads. Changing one
// setting left the site telling search engines the wrong city, which is the worst kind of
// wrong because nobody looking at the page can see it. The state now comes from the postal
// code in the address, so this build changes the location and fails if either old name
// survives anywhere a person or a crawler can read it.
{
  const moved = { ...real, name: 'Keen Edge', legalName: 'Keen Edge LLC', city: 'Dubuque', region: 'IA', dropOffPlace: '412 Bluff St, Dubuque', dropOffStreet: '412 Bluff St', serviceArea: 'Dubuque, Iowa', pickup: { ...real.pickup, area: 'Dubuque' } };
  const movedJson = path.join(tmp, 'moved.json');
  const movedOut = path.join(tmp, 'moved');
  fs.writeFileSync(movedJson, JSON.stringify(moved, null, 2));
  execFileSync(process.execPath, [path.join(ROOT, 'src/build.mjs')], { env: { ...process.env, SITE_JSON: movedJson, OUT_DIR: movedOut, NO_PDFS: '1' }, stdio: 'ignore' });
  // The business name was typed into a page heading, eight meta descriptions and four
  // paragraphs of the terms, so renaming the company left its own terms of service naming
  // a company that no longer exists.
  const oldNames = [real.city, 'Nebraska', real.name, real.legalName];
  (function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const f = path.join(d, e.name);
      if (e.isDirectory()) { walk(f); continue; }
      // scripts and styles too: the calendar reminder is written by a script, and named the
      // old business in a file a customer keeps for three months
      if (!/\.(html|webmanifest|xml|js|css)$/.test(f)) continue;
      const text = fs.readFileSync(f, 'utf8');
      for (const name of oldNames) {
        const i = text.indexOf(name);
        if (i >= 0) problems.push(`with the shop moved to ${moved.city}, ${path.relative(movedOut, f)} still says "${text.slice(Math.max(0, i - 45), i + name.length + 15).replace(/\s+/g, ' ')}"`);
      }
    }
  })(movedOut);
  // and the new name has to have actually arrived, in case a line was deleted rather than wired up
  const home = fs.readFileSync(path.join(movedOut, 'index.html'), 'utf8');
  for (const want of ['Dubuque, Iowa', 'Dubuque, IA', 'Keen Edge']) {
    if (!home.includes(want)) problems.push(`with the shop moved, the home page never says "${want}"`);
  }
}

// Second build: every optional setting filled in (phone, Square links, Instagram, review link, notice),
// so the parts of pages that only appear once you add them get the same checks as the rest.
const full = { ...real, phone: '(402) 555-0142', bookingUrl: 'https://example.com/book', mailInUrl: 'https://example.com/pay', instagram: 'example', profiles: ['https://example.com/listing'], googleReviewUrl: 'https://example.com/review', notice: 'Away Dec 24 to 28.',
  availability: 'weekday evenings after 5, and most of Saturday', shipTo: 'Sotera Works LLC, 1 Example St, Lincoln, NE 68506',
  portrait: 'sample-portrait.jpg', portraitAlt: 'A sample portrait standing in for a photo of the owner' };
fs.writeFileSync(json, JSON.stringify(full, null, 2));
const fullOut = path.join(tmp, 'full');
// Photos too: the "Recent work" gallery and the /work/ page only exist once
// data/work.json has entries, so without this they would never be checked.
const workJson = path.join(tmp, 'work.json');
const sampleWork = [1, 2, 3, 4].map((n) => ({ image: `sample-${n}.jpg`, caption: `Sample knife ${n}, before and after`, alt: `A sample knife ${n} before and after sharpening` }));
fs.writeFileSync(workJson, JSON.stringify(sampleWork));
for (const offline of ['', '1']) {
  execFileSync(process.execPath, [path.join(ROOT, 'src/build.mjs')], { env: { ...process.env, SITE_JSON: json, WORK_JSON: workJson, OUT_DIR: fullOut, OFFLINE: offline }, stdio: 'ignore' });
  // the build copies real assets; these stand in for photos that aren't in the repo
  fs.mkdirSync(path.join(fullOut, 'assets/work'), { recursive: true });
  for (const w of sampleWork) fs.writeFileSync(path.join(fullOut, 'assets/work', w.image), '');
  // The About page's portrait column has no other way to be exercised: the real
  // data/site.json leaves `portrait` empty, so that whole layout never renders.
  fs.writeFileSync(path.join(fullOut, 'assets', full.portrait), '');
  try {
    execFileSync(process.execPath, [path.join(ROOT, 'scripts/check.mjs'), fullOut], { env: { ...process.env, NO_PDFS: '1' }, encoding: 'utf8' });
  } catch (e) {
    problems.push(`with every optional setting and the work gallery filled in${offline ? ' (offline copy)' : ''}:\n${e.stdout || ''}${e.stderr || ''}`);
  }
}
if (datesBefore !== null && fs.readFileSync(DATES, 'utf8') !== datesBefore) {
  problems.push('a build with invented settings wrote to data/page-dates.json — the sitemap would date every page to today from here on');
  fs.writeFileSync(DATES, datesBefore);
}
fs.rmSync(tmp, { recursive: true, force: true });

if (problems.length) {
  console.error(`${problems.length} problem(s):\n  - ${problems.join('\n  - ')}`);
  process.exit(1);
}
console.log('OK: every price, fee, promise and place name follows data/site.json, and the site checks out with every optional setting and the work gallery filled in');
