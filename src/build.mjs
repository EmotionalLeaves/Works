// Builds the static site into dist/. No dependencies: run `node src/build.mjs`.
import fs from 'node:fs';
import { execSync } from 'node:child_process';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { bladePath, edgePath, bevelPath, sheenPath, handleShapes, tipY, EDGE_Y, spinePath, knifeShape } from './ruler-geometry.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// OFFLINE=1 builds a copy whose links point at index.html files, so it works opened straight from a folder.
const OFFLINE = process.env.OFFLINE === '1';
// OUT_DIR and SITE_JSON are for scripts/check-settings.mjs, which builds with changed settings to catch hard-coded facts.
const OUT = process.env.OUT_DIR ? path.resolve(process.env.OUT_DIR) : path.join(ROOT, OFFLINE ? 'dist-offline' : 'dist');
// The 404 page is served at any depth, so it needs absolute links. GitHub sets BASE_PATH in the deploy workflow.
const BASE = ((process.env.BASE_PATH || '/').replace(/\/?$/, '/'));
// Read the settings, and explain plainly if an edit (often made on a phone) broke them.
function fail(msg) {
  console.error(`\nProblem in data/site.json: ${msg}\nFix it on github.com (pencil icon), commit, and the site rebuilds.\n`);
  process.exit(1);
}
function failWork(msg) {
  console.error(`\nProblem in data/work.json: ${msg}\nFix it on github.com (pencil icon), commit, and the site rebuilds.\n`);
  process.exit(1);
}
// The owner is pointed at src/pages.mjs by name for a few edits — the liability cap, a
// sentence of the terms. A broken quote or bracket there throws before anything else runs,
// and what Node prints is a stack trace, which on a phone is a wall of nothing. Load it
// here instead so the file and the line can be said in a sentence.
let pages;
try {
  ({ pages } = await import('./pages.mjs'));
} catch (e) {
  // The error itself carries no location — Node prints that separately and throws it away.
  // Asking Node to parse the file on its own gets it back, with the offending line quoted.
  let where = '';
  try {
    const out = execSync(`${process.execPath} --check ${JSON.stringify(path.join(ROOT, 'src/pages.mjs'))} 2>&1 || true`, { encoding: 'utf8' });
    const m = out.match(/pages\.mjs:(\d+)\n([^\n]*)\n/);
    if (m) where = ` line ${m[1]}, which reads:\n\n    ${m[2].trim()}\n\n`;
  } catch { /* the message below is still useful without it */ }
  console.error(`\nProblem in src/pages.mjs:${where || ' '}${e.message}\nThat is almost always a missing or extra quote, backtick, bracket or brace in a line you changed. Compare it with the line above and below it.\nFix it on github.com (pencil icon), commit, and the site rebuilds.\n`);
  process.exit(1);
}

let site;
try {
  site = JSON.parse(fs.readFileSync(process.env.SITE_JSON ? path.resolve(process.env.SITE_JSON) : path.join(ROOT, 'data/site.json'), 'utf8'));
} catch (e) {
  fail(`the file isn't valid. Usually a missing or extra comma, quote or bracket. Details: ${e.message}`);
}
const need = {
  name: 'string', legalName: 'string', url: 'string', city: 'string', region: 'string', serviceArea: 'string',
  email: 'string', phone: 'string', bookingUrl: 'string', mailInUrl: 'string', turnaround: 'string',
  dropOff: 'string', dropOffPlace: 'string', retouchDays: 'number', lengthBands: 'object', otherServices: 'object',
  mailIn: 'object', pickup: 'object', bundle: 'object', notTaken: 'object',
};
for (const [k, t] of Object.entries(need)) {
  if (!(k in site)) fail(`"${k}" is missing.`);
  if (typeof site[k] !== t) fail(`"${k}" should be ${t === 'number' ? 'a number without quotes' : t === 'string' ? 'text in quotes' : 'a list or group'}.`);
}
// Typing is only half of it: an empty string passes every type check and still breaks the
// site. Clearing "email" built 25 pages with no address anywhere, no contact form and no
// way to send an order — while the contact page went on saying email was the surest way to
// reach me. These are the settings the site cannot stand up without. Anything genuinely
// optional (phone, the Square links, the notice) is left out of this list on purpose.
const mustHave = {
  name: 'the business name, shown on every page',
  legalName: 'the registered name, used in the footer and the terms',
  url: 'the address of the site — the canonical links, the sitemap and all the QR codes are built from it',
  city: 'the city, used in titles and the business record',
  region: 'the state, as two letters',
  serviceArea: 'where you work, in words',
  email: 'the only way customers can reach you — the forms and every order link are built from it',
  turnaround: 'how long a knife takes, quoted all over the site',
  dropOffPlace: 'where drop-off happens, as people read it',
};
for (const [k, why] of Object.entries(mustHave)) {
  if (!String(site[k]).trim()) fail(`"${k}" is empty. It's ${why}, so the site can't go out without it.`);
}
if (!/^[^@\s]+@[^@\s.]+\.[^@\s]+$/.test(site.email.trim())) fail(`"email" doesn't look like an address: "${site.email}".`);
if (!/^https?:\/\/[^\s/]+\./.test(site.url.trim())) fail(`"url" should start with https:// and name the site, like "https://soteraworksllc.com".`);

site.lengthBands.forEach((b, i) => {
  if (typeof b.price !== 'number') fail(`blade price ${i + 1} ("${b.label}") should be a number without quotes or a $ sign, like 14.`);
  if (typeof b.to !== 'number') fail(`blade length ${i + 1} ("${b.label}") needs "to": a number of inches.`);
});
for (const [k, t] of [['fee', 'number'], ['freeFromKnives', 'number'], ['days', 'string'], ['from', 'string'], ['area', 'string']]) {
  if (typeof site.pickup[k] !== t) fail(`pickup "${k}" should be ${t === 'number' ? 'a number' : 'text in quotes'}.`);
}
for (const k of ['returnShipping', 'minimumKnives']) if (typeof site.mailIn[k] !== 'number') fail(`mailIn "${k}" should be a number.`);
site.otherServices.forEach((o) => { if (!/\d/.test(o.price)) fail(`the price for "${o.name}" needs a number, like "$12" or "+$8".`); });
site.notice = site.notice || '';
site.instagram = site.instagram || '';
site.googleReviewUrl = site.googleReviewUrl || '';
site.shipTo = site.shipTo || '';
// Links to the business elsewhere — a Google Business Profile, a BBB listing, a Facebook
// page. They go into the business record as sameAs, which is how a search engine knows
// the site and the listing are the same business rather than two of them.
site.profiles = Array.isArray(site.profiles) ? site.profiles.filter((u) => String(u).trim()) : [];
for (const u of site.profiles) if (!/^https?:\/\//.test(u)) fail(`every entry in "profiles" should be a full web address starting with https://. "${u}" isn't.`);
// Before/after photos for the Work page. The page only appears once this list has entries.
const workFile = process.env.WORK_JSON ? path.resolve(process.env.WORK_JSON) : path.join(ROOT, 'data/work.json');
let work;
try { work = JSON.parse(fs.readFileSync(workFile, 'utf8')); }
catch (e) { failWork(`the file isn't valid. Usually a missing or extra comma, quote or bracket. Details: ${e.message}`); }
if (!Array.isArray(work)) failWork('it should be a list in square brackets, even with one photo in it.');
// Uploading the photos and listing them are two separate steps on a phone, and the usual
// slip is a name that doesn't match. Caught here, it is a red build with the filename in
// it; caught by a visitor, it is a broken photo on a page about the quality of the work.
{
  const dir = path.join(ROOT, 'src/assets/work');
  const have = fs.existsSync(dir) ? fs.readdirSync(dir) : [];
  work.forEach((w, i) => {
    if (!w || typeof w !== 'object') failWork(`entry ${i + 1} should be a group in curly brackets with "image" and "caption".`);
    if (!String(w.image || '').trim()) failWork(`entry ${i + 1} has no "image" — the file name of the photo, like "chef-knife-1.jpg".`);
    if (!String(w.caption || '').trim()) failWork(`"${w.image}" has no "caption" — the line that goes under the photo.`);
    // The settings check builds with stand-in photos it writes straight into the output.
    if (process.env.WORK_JSON) return;
    if (!have.includes(w.image)) {
      failWork(`there is no file called "${w.image}" in src/assets/work/.${have.length ? ` What is there: ${have.join(', ')}.` : ' That folder is empty — upload the photos first.'}`);
    }
    // A photo straight off a phone is three to six megabytes. Four of them is a page that
    // costs someone on mobile data more than the sharpening does, on the one page that
    // exists to show the work off.
    const bytes = fs.statSync(path.join(dir, w.image)).size;
    const mb = (bytes / 1e6).toFixed(1);
    if (bytes > 4e6) failWork(`"${w.image}" is ${mb}MB. That is a photo straight off a phone, and four of them would make the Recent work page cost more to open than a sharpening. Shrink it before uploading: on a phone, share the photo to Files or Mail and pick a smaller size, or crop it — about 1600px across is plenty for the page.`);
    if (bytes > 1.2e6) console.error(`Note: src/assets/work/${w.image} is ${mb}MB. It will work, but about 1600px across and under a megabyte loads better on a phone.`);
  });
}

// ---------- helpers ----------
export const esc = (s = '') =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// The state is written out in full on every printable and in most page descriptions, but the
// setting is the two-letter postal code the address needs. One table, so the long name can
// never disagree with the short one, and so moving the shop stays a one-line change.
// An unknown code is shown as given rather than guessed at, so a bad setting reads as wrong
// instead of reading as some other state.
const STATES = {
  AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California', CO: 'Colorado',
  CT: 'Connecticut', DE: 'Delaware', DC: 'District of Columbia', FL: 'Florida', GA: 'Georgia',
  HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois', IN: 'Indiana', IA: 'Iowa', KS: 'Kansas',
  KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine', MD: 'Maryland', MA: 'Massachusetts',
  MI: 'Michigan', MN: 'Minnesota', MS: 'Mississippi', MO: 'Missouri', MT: 'Montana',
  NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire', NJ: 'New Jersey', NM: 'New Mexico',
  NY: 'New York', NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio', OK: 'Oklahoma',
  OR: 'Oregon', PA: 'Pennsylvania', RI: 'Rhode Island', SC: 'South Carolina',
  SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah', VT: 'Vermont',
  VA: 'Virginia', WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming',
};
// Settings go into the machine-readable blocks as JSON, and JSON.stringify leaves "<"
// alone. A setting holding "</script>" would therefore close the block early and spill the
// rest into the page as markup — the owner edits these settings by hand on github.com, so
// the realistic version of that is a typo that silently wrecks the head of every page.
// Escaping the three characters that can start a tag or an entity keeps the JSON identical
// to a parser and inert to an HTML one. U+2028 and U+2029 are legal in JSON strings and
// illegal in JavaScript ones, which trips some consumers, so they go too.
const ldJson = (obj) => JSON.stringify(obj)
  .replace(/[<>&\u2028\u2029]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));

const stateName = (region) => STATES[String(region || '').toUpperCase()] || String(region || '');

function helpers(root) {
  const link = (slug) => OFFLINE
    ? `${root}${slug ? slug + '/' : ''}index.html`
    : (slug ? `${root}${slug}/` : root || './');
  const tel = site.phone.replace(/[^0-9+]/g, '');
  const contact = {
    email: site.email ? `<a href="mailto:${esc(site.email)}">${esc(site.email)}</a>` : '',
    text: site.phone ? `<a href="sms:${tel}">${esc(site.phone)}</a>` : '',
  };
  // Where "Book a drop-off" goes: the Square booking page once it exists, the site's Book page until then.
  // Every Book button opens the order builder; Square links (once added) are offered from there.
  const bookHref = link('book');
  const mailInHref = `${link('book')}#mail-in`;
  // Opens the drop-off spot in the phone's map app (Google Maps on Android, the browser elsewhere).
  // Include the ZIP when there is one: "7110 Van Dorn St, Lincoln, NE" is a search, and a
  // search can land on the wrong Van Dorn. With the postal code it resolves to one place.
  const mapsQuery = [site.dropOffPlace, site.region || 'NE', site.dropOffPostalCode].filter(Boolean).join(' ');
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapsQuery)}`;
  const minPrice = Math.min(...site.lengthBands.map((b) => b.price));
  const maxPrice = Math.max(...site.lengthBands.map((b) => b.price));
  const host = String(site.url).replace(/^https?:\/\//, '').replace(/\/$/, '');
  const state = stateName(site.region);
  const place = `${site.city}, ${state}`;
  // A photo, or until there is one, a frame that holds its place and says what goes there.
  // The owner uploads the picture to src/assets/photos/ and names it in data/site.json; the
  // frame then becomes the photo with nothing else to change. The frame is drawn, not an
  // image, so it costs nothing to load and is skipped by a screen reader.
  const photo = (file, alt, label, cls = '') => file
    ? `<figure class="photo ${cls}"><img src="${root}assets/photos/${esc(file)}" alt="${esc(alt || label)}" loading="lazy"></figure>`
    : `<figure class="photo is-empty ${cls}" aria-hidden="true"><svg viewBox="0 0 120 40"><path d="M8 26h62c16 0 30-4 42-12-14 2-30 2-46 2H8z"/><path d="M8 16v10" /></svg><figcaption>${esc(label)}</figcaption></figure>`;
  return { taxName, photo, esc, guidedSystem, ld: ldJson, link, contact, bookHref, host, mailInHref, minPrice, maxPrice, root, work, mapsHref, state, place, ruler: (id) => ruler(id, root), printKnife, heroKnife, stageKnife, orderData, orderRows, estimator };
}

// ---------- data for the order builder on the Book page ----------
const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const num = (t) => Number(String(t).replace(/[^0-9.]/g, ''));
function orderData() {
  const items = site.lengthBands.map((b, i) => ({ id: `blade-${i}`, name: curlText(`Knife, ${b.label.toLowerCase()}`), note: curlText(b.examples), price: b.price }));
  const addons = [];
  for (const o of site.otherServices) {
    // Work found on inspection ("a chip I find when I check the knife") is agreed after the
    // look, not chosen up front: on the booking form it only asked people to guess.
    if (o.onBookingForm === false) continue;
    const entry = { id: slug(o.name), name: curlText(o.name), note: curlText(o.detail), price: num(o.price) };
    if (o.price.trim().startsWith('+')) addons.push({ ...entry, addon: true });
    else items.push(entry);
  }
  return JSON.stringify({
    items, addons,
    email: site.email,
    phone: site.phone,
    bookingUrl: site.bookingUrl,
    mailInUrl: site.mailInUrl,
    bundle: { knives: site.bundle.knives, percent: num(site.bundle.discount) },
    pickup: { fee: site.pickup.fee, freeFrom: site.pickup.freeFromKnives, area: curlText(site.pickup.area), city: site.city },
    mailIn: { shipping: site.mailIn.returnShipping, minimum: site.mailIn.minimumKnives },
    dropOffLabel: curlText(`Drop-off at ${site.dropOffPlace}`),
    endpoint: site.bookingEndpoint || '',
    tax: site.salesTax ? { rate: Number(site.salesTax.rate), name: curlText(taxName) } : null,
    hours: site.hours || {},
    shipTo: site.shipTo || '',
    payUrl: site.payUrl || '',
  });
}

// The same rows the order script used to create on arrival. Building them here means the
// page lands at its final height: injecting fourteen rows after the scripts ran pushed
// everything below them down, which measured 0.61 on Google's layout-shift scale (0.1 is
// the bar) and is why a thumb heading for "Mail in" could land on "Your details" instead.
// The steppers stay behind the html:not(.js) gate, so without scripting this is a price list.
function orderRows() {
  const d = JSON.parse(orderData());
  const money = (n) => {
    const r = Math.round(n * 100) / 100;
    const t = r.toFixed(r % 1 ? 2 : 0);
    const dot = t.indexOf('.');
    const whole = dot < 0 ? t : t.slice(0, dot);
    return '$' + whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (dot < 0 ? '' : t.slice(dot));
  };
  const row = (it) => `<div class="order-row${it.addon ? ' is-addon' : ''}" data-id="${esc(it.id)}">
          <div><span class="order-name">${esc(it.name)}</span><span class="order-note">${esc(it.note)}</span></div>
          <span class="order-price">${it.addon ? '+' : ''}${money(it.price)}</span>
          <div class="stepper"><button type="button" aria-label="One fewer: ${esc(it.name)}">\u2212</button><output aria-live="polite" aria-label="${esc(it.name)} count"></output><button type="button" aria-label="One more: ${esc(it.name)}">+</button></div>
        </div>`;
  const sub = d.addons.length ? `<p class="order-sub">Extras, per knife</p>` : '';
  return d.items.map(row).join('\n        ') + '\n        ' + sub + '\n        ' + d.addons.map(row).join('\n        ');
}

// A chef asking for a quote has to wait for a reply before they know whether this is
// worth a conversation. The estimator does the arithmetic the published prices already
// imply — band prices, the 5+ discount, free pickup from 10 — so the number on screen is
// the real rate, not a guess, and the quote I send can only confirm or beat it.
function estimatorData() {
  const bands = site.lengthBands.map((b, i) => ({ id: `b${i}`, label: curlText(`Knives, ${b.label.toLowerCase()}`), price: b.price }));
  const extras = [];
  for (const o of site.otherServices) {
    if (o.price.trim().startsWith('+')) continue;
    extras.push({ id: slug(o.name), label: curlText(o.name), price: num(o.price) });
  }
  return JSON.stringify({
    rows: bands.concat(extras),
    bundle: { knives: site.bundle.knives, percent: num(site.bundle.discount) },
    pickupFreeFrom: site.pickup.freeFromKnives,
    pickupFee: site.pickup.fee,
  });
}

function estimator() {
  const d = JSON.parse(estimatorData());
  const row = (r) => `<div class="est-row"><label for="est-${esc(r.id)}">${esc(r.label)}</label><input id="est-${esc(r.id)}" data-id="${esc(r.id)}" type="number" min="0" max="999" step="1" value="0" inputmode="numeric" autocomplete="off"></div>`;
  return `<div class="est" id="est" data-est="${esc(estimatorData())}">
      <h3>What a round costs</h3>
      <p class="small">Count the knives you'd hand over in one pickup.</p>
      <div class="est-rows">
        ${d.rows.map(row).join('\n        ')}
      </div>
      <p class="est-out" role="status">Add a few knives to see a figure.</p>
      <p class="small est-note">Published rates before sales tax, with the ${d.bundle.percent}% off from ${d.bundle.knives} knives and free pickup from ${d.pickupFreeFrom} already counted. Send the quote form and I'll confirm a price for your volume and schedule.</p>
    </div>
    <p class="est-noscript small">The published rates, per knife: ${site.lengthBands.map((b) => `$${b.price} ${esc(b.label.toLowerCase())}`).join(', ')},
    ${site.bundle.discount} off from ${site.bundle.knives} knives, pickup free from ${site.pickup.freeFromKnives}, before sales tax. Send me your counts and how
    often, and I'll work out a round and confirm a price for your volume.</p>`;
}

// Typographer's apostrophes and quotation marks. The site sets its headlines in a serif
// at 50pt; a straight ' in "don't" at that size is the one mark that says word processor
// rather than typeset, and the copy is full of them. Only the text between tags is
// touched, so attributes, URLs, the JSON-LD and the order data keep their plain quotes,
// and <script> and <style> are skipped whole.
const curl = (t) => t
  .replace(/([\p{L}\p{N}])'([\p{L}])/gu, '$1\u2019$2')
  .replace(/"([^"\n]{1,160})"/g, '\u201c$1\u201d')
  // Hints and captions go through esc() on the way in, so their quotation marks arrive
  // here as entities rather than as characters.
  .replace(/&quot;([^\n]{1,160}?)&quot;/g, '\u201c$1\u201d')
  .replace(/(&#39;|&apos;)/g, '\u2019');
// The same apostrophes, for text that reaches the page through a data attribute rather
// than through the markup. smarten() deliberately leaves attributes alone — they hold
// URLs and JSON — so the strings a script later writes into the page have to be typeset
// here instead, or the ruler ends up saying Chef's while the table beside it says Chef’s.
const curlText = (v) => (typeof v === 'string' ? curl(v) : v);

function smarten(html) {
  let out = '', i = 0, skipping = false;
  for (;;) {
    const lt = html.indexOf('<', i);
    const text = html.slice(i, lt < 0 ? undefined : lt);
    out += skipping ? text : curl(text);
    if (lt < 0) return out;
    const gt = html.indexOf('>', lt);
    if (gt < 0) return out + html.slice(lt);
    const tag = html.slice(lt, gt + 1);
    out += tag;
    const m = tag.match(/^<(\/?)(script|style)\b/i);
    if (m) skipping = !m[1];
    i = gt + 1;
  }
}

// ---------- the blade-length ruler (the price guide) ----------
// Two drawings of the same ruler: a wide one for computers and a tighter one for phones, where the
// wide one would shrink its lettering to about a third. CSS shows one; the script updates both.
const MAX_IN = 14;
// lastmod should say when the pages last changed, not when the build ran: a
// stylesheet release shouldn't tell search engines every page is new. Falls back
// to today where git history isn't available.
const contentDate = (() => {
  try {
    const out = execSync('git log -1 --format=%cs -- data/site.json data/work.json src/pages.mjs',
      { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(out)) return out;
  } catch { /* no git here; fall through */ }
  return new Date().toISOString().slice(0, 10);
})();

// When each page's markup last changed, so the sitemap can tell the truth per page rather
// than claiming the whole site is new every time anything is released.
const DATES_FILE = path.join(ROOT, 'data/page-dates.json');
const today = new Date().toISOString().slice(0, 10);
let pageDates = {};
try { pageDates = JSON.parse(fs.readFileSync(DATES_FILE, 'utf8')); } catch { /* first run */ }
const nextDates = {};

const THEME_COLOR = '#000000', BG_COLOR = '#ffffff';   // used by the <meta> tag and the web manifest alike

// X0 is where the ruler's zero sits, under the heel; the neck and the handle fill everything to its left.
// It is placed so the handle is about as long as a real one next to an 8 in blade
// (roughly 1 to 1.8); with the zero hard against the left edge the handle came out
// a fifth of its proper size and the knife read as a surfboard.
const GEOM = {
  wide: { W: 1000, X0: 255, PX: 52, price: 40, label: 16, num: 17, hx: 22 },
  narrow: { W: 620, X0: 154, PX: 32, price: 38, label: 23, num: 22, hx: 8 },
};
const X0 = GEOM.wide.X0, PX = GEOM.wide.PX;

function rulerSvg(g, cls, start, firstI) {
  const x = (inch) => g.X0 + inch * g.PX;
  const hs = handleShapes(g.hx, g.X0, start, g.PX);
  let ticks = '';
  // Quarter-inch ticks are 8px apart on the phone drawing, which reads as hatching
  // rather than a scale, so that one is marked in half inches.
  const step = cls === 'narrow' ? 2 : 1;
  for (let q = 0; q <= MAX_IN * 4; q += step) {
    const inch = q / 4;
    const len = q % 4 === 0 ? 30 : q % 2 === 0 ? 20 : 11;
    ticks += `<line x1="${x(inch)}" y1="228" x2="${x(inch)}" y2="${228 + len}"/>`;
    const every = cls === 'narrow' ? 2 : 1;
    if (q % 4 === 0 && inch > 0 && inch < MAX_IN && inch % every === 0) ticks += `<text x="${x(inch)}" y="284" class="r-num">${inch}</text>`;
  }
  let from = 0;
  const lastBand = site.lengthBands.length - 1;
  // The prices are zones along the bottom of the ruler itself, under the inches they cover,
  // not a row of boxes floating above the knife: one object to read, with the zone the
  // knife reaches filled in. Each zone starts and ends on its inch mark.
  const left = g.X0 - 6, right = g.X0 + MAX_IN * g.PX + 6;
  const bands = site.lengthBands.map((b, i) => {
    const x1 = i === 0 ? left : x(from), x2 = i === lastBand ? right : x(b.to), mid = (x1 + x2) / 2;
    from = b.to;
    const words = cls === 'narrow' ? `$${b.price}` : `$${b.price}  ${b.label}`;
    const room = x2 - x1 - 16, size = cls === 'narrow' ? 22 : 16;
    const fit = words.length * size * 0.52 > room ? ` textLength="${Math.round(room)}" lengthAdjust="spacingAndGlyphs"` : '';
    return `<g class="r-band${i === firstI ? ' is-on' : ''}" data-i="${i}">
        <rect x="${x1}" y="290" width="${x2 - x1}" height="${cls === 'narrow' ? 40 : 34}"/>
        <text x="${mid}" y="${cls === 'narrow' ? 318 : 313}" class="r-price"${fit} xml:space="preserve">${esc(words)}</text>
      </g>`;
  }).join('');
  return `<svg class="r-svg r-${cls}" viewBox="0 88 ${g.W} ${cls === 'narrow' ? 244 : 238}" data-x0="${g.X0}" data-px="${g.PX}" data-hx="${g.hx}" aria-hidden="true" focusable="false">
    <defs>
      <filter id="r-soft-${cls}" x="-10%" y="-60%" width="120%" height="220%"><feGaussianBlur stdDeviation="2"/></filter>
    </defs>
    <g class="r-knife">
      <path class="r-handle" d="${hs.handle}"/>
      ${hs.rivets.map((c) => `<circle class="r-rivet" cx="${c.cx}" cy="${c.cy}" r="${hs.r}"/>`).join('')}
      ${hs.rivets.map((c) => `<circle class="r-pin" cx="${c.cx}" cy="${c.cy}" r="${Math.round(hs.r * 3) / 10}"/>`).join('')}
      <path class="r-blade" d="${bladePath(start, g.X0, g.PX)}"/>
      <path class="r-bevel" d="${bevelPath(start, g.X0, g.PX)}"/>
      <path class="r-edgeglow" filter="url(#r-soft-${cls})" d="${edgePath(start, g.X0, g.PX)}"/>
      <path class="r-edge" d="${edgePath(start, g.X0, g.PX)}"/>
    </g>
    <line class="r-tip" x1="${x(start)}" y1="${tipY(start, g.PX)}" x2="${x(start)}" y2="228"/>
    <rect class="r-body" x="${g.X0 - 6}" y="222" width="${MAX_IN * g.PX + 12}" height="68"/>
    <g class="r-ticks">${ticks}</g>
    <text class="r-word" x="${g.X0 - 14}" y="284">heel</text>
    ${bands}
  </svg>`;
}

// The same knife as the ruler's, drawn once for paper: line art only, so it costs nothing
// to print and holds up in black and white on a copier. Reuses the ruler's geometry so the
// flyer and the site show the same knife rather than two different ones.
// The hero knife, drawn from the same geometry as the one on the price ruler. It used to be
// a separate hand-drawn path, which had drifted into a different knife: deeper, with a
// rounded nose, closer to a santoku than the chef's knife the ruler shows. Same shape now,
// in steel instead of line art. The translate drops it into the box the layout
// already reserves; the geometry's own edge line sits at y 215.
// The guided system, drawn in the same thin-line way as the other diagrams. The About page
// and the home page both claim the edge is set by hand on a guided system rather than a
// belt grinder, which is the whole reason the angle holds from heel to tip — and a claim
// that nobody outside the trade can picture. Nothing here is a particular make or model: a
// clamped blade, a rod on a pivot, a stone running on the rod at one fixed angle. That is
// what every guided system is.
// The tax line's name: the owner's own words if given, otherwise the city's, so a shop that
// moves doesn't keep calling its tax by the old city's name.
const taxName = (site.salesTax && site.salesTax.name) || `${site.city} sales tax`;

function guidedSystem() {
  // Seen from the tip, the way the edge drawings on the care page are: the blade is a wedge
  // held by its spine, and the stone comes down to the edge along a rod from a pivot. Drawn
  // side-on, as it was, the blade is a bar and the angle — the whole point — is the angle of
  // nothing in particular.
  return `<svg class="gs" viewBox="0 62 420 150" role="img" aria-labelledby="gs-t">
    <title id="gs-t">A knife seen from its tip, clamped by the spine with the edge pointing out, and a sharpening stone on a rod that pivots from a post and comes down onto the edge at a shallow fixed angle</title>
    <g class="gs-line">
      <path class="gs-base" d="M24,200 H396"/>
      <path class="gs-post" d="M96,200 V96"/>
      <path class="gs-rod" d="M96,96 L213.1,132.9"/>
      <circle class="gs-pivot" cx="96" cy="96" r="5"/>
      <path class="gs-clamp" d="M128,147 H182 V159 H128 Z M128,173 H182 V185 H170 V200 H140 V185 H128 Z"/>
      <path class="gs-blade" d="M150,159 H262 L318,166 L262,173 H150 Z"/>
      <path class="gs-angle" d="M318,166 H240"/>
      <path class="gs-arc" d="M248,166 A70,70 0 0 1 251.2,145"/>
      <path class="gs-stone" d="M213.1,132.9 L329.4,169.6 L333.6,156.3 L217.3,119.5 Z"/>
      <path class="gs-edge" d="M262,159 L318,166 L262,173"/>
      <text class="gs-t gs-mid" x="262" y="192">one fixed angle</text>
      <text class="gs-t gs-mid" x="155" y="139">clamp</text>
      <text class="gs-t gs-mid" x="285" y="124">stone</text>
      <text class="gs-t" x="106" y="92">pivot</text>
    </g>
  </svg>`;
}

function heroKnife(len = 8) {
  // The geometry draws its edge line at EDGE_Y; this box wants it at 135, with room above
  // for the spine and below for the rotation the stylesheet applies.
  //
  // The blade is the one thing on this page that has to look like steel rather than like a
  // drawing of a knife, so it is built the way a photograph of one reads: a dark spine, a
  // hard specular band where the light source reflects off the flat, the grind brightening
  // again towards the edge, and a lit edge on top of all of it. The band is clipped to the
  // blade and angled across it, because a horizontal gradient reads as a shaded shape and a
  // slanted one reads as a reflection.
  // Other pages can show a different knife (the kitchens page shows a long slicer) so that
  // page doesn't open on a copy of the home page; longer blades are drawn at a smaller scale
  // to keep the whole knife inside the same box.
  const PX = Math.min(50, 400 / len), X0 = 240, hx = 10, SHIFT = 135 - EDGE_Y;
  const hs = handleShapes(hx, X0, len, PX);
  const edge = edgePath(len, X0, PX);
  const blade = bladePath(len, X0, PX);
  // The spine: the straight run along the top of the blade, where a real one catches a thin
  // hard line of light.
  const spine = spinePath(len, X0, PX);
  return `<svg class="hero-knife" viewBox="0 0 650 170" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="hk-steel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#20242a"/>
          <stop offset="0.18" stop-color="#3c424b"/>
          <stop offset="0.34" stop-color="#6e767f"/>
          <stop offset="0.46" stop-color="#454c55"/>
          <stop offset="0.78" stop-color="#262a30"/>
          <stop offset="1" stop-color="#3a4048"/>
        </linearGradient>
        <linearGradient id="hk-spec" x1="0.1" y1="1" x2="0.72" y2="0">
          <stop offset="0" stop-color="#ffffff" stop-opacity="0"/>
          <stop offset="0.42" stop-color="#ffffff" stop-opacity="0"/>
          <stop offset="0.55" stop-color="#eef3f8" stop-opacity="0.5"/>
          <stop offset="0.62" stop-color="#ffffff" stop-opacity="0.16"/>
          <stop offset="0.78" stop-color="#ffffff" stop-opacity="0"/>
        </linearGradient>
        <linearGradient id="hk-grip" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#c6cbd1"/>
          <stop offset="0.1" stop-color="#a2a8af"/>
          <stop offset="0.55" stop-color="#7b828a"/>
          <stop offset="1" stop-color="#565d65"/>
        </linearGradient>
        <radialGradient id="hk-rivet-g" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stop-color="#cfd4d9"/>
          <stop offset="0.55" stop-color="#7d848c"/>
          <stop offset="1" stop-color="#3a3f45"/>
        </radialGradient>
        <clipPath id="hk-clip"><path d="${blade}"/></clipPath>
        <filter id="hk-soft" x="-10%" y="-60%" width="120%" height="220%"><feGaussianBlur stdDeviation="3"/></filter>
        <filter id="hk-soft2" x="-10%" y="-80%" width="120%" height="260%"><feGaussianBlur stdDeviation="6"/></filter>
      </defs>
      <g transform="translate(0,${SHIFT})">
        <path class="hk-handle" d="${hs.handle}"/>
        ${hs.rivets.map((c) => `<circle class="hk-rivet" cx="${c.cx}" cy="${c.cy}" r="${hs.r}"/>`).join('')}
        ${hs.rivets.map((c) => `<circle class="hk-pin" cx="${c.cx}" cy="${c.cy}" r="${Math.round(hs.r * 3) / 10}"/>`).join('')}
        <path class="hk-blade" d="${blade}"/>
        <g clip-path="url(#hk-clip)">
          <path class="hk-spec" d="${blade}"/>
          <path class="hk-sheen" filter="url(#hk-soft2)" d="${sheenPath(len, X0, PX)}"/>
        </g>
        <path class="hk-spine" d="${spine}"/>
        <path class="hk-bevel" d="${bevelPath(len, X0, PX)}"/>
        <path class="hk-edgeglow" filter="url(#hk-soft)" d="${edge}"/>
        <path class="hk-edge" d="${edge}"/>
        <path class="hk-glint-glow" pathLength="100" filter="url(#hk-soft)" d="${edge}"/>
        <path class="hk-glint" pathLength="100" d="${edge}"/>
      </g>
    </svg>`;
}

// The knife on the printed sheets. White on white paper leaves the shape to a hairline
// outline and it prints like a colouring book, so the blade carries a light tint with the
// sheen left white through it: enough to read as steel under a flat bevel line, light
// enough that a home printer lays it down evenly and doesn't drink ink.
function printKnife(cls = 'fl-knife') {
  const PX = 52, X0 = 255, len = 8, hx = 22;
  const hs = handleShapes(hx, X0, len, PX);
  const H = knifeShape(len, PX).H;
  const top = Math.round(EDGE_Y - H - 7), bot = EDGE_Y + 7;
  const x1 = hx - 7, x2 = Math.round(X0 + len * PX + 7);
  return `<svg class="${cls}" viewBox="${x1} ${top} ${x2 - x1} ${bot - top}" aria-hidden="true" focusable="false">
    <path d="${hs.handle}" fill="#b4b4b4" stroke="#111" stroke-width="1.25" stroke-linejoin="round"/>
    ${hs.rivets.map((c) => `<circle cx="${c.cx}" cy="${c.cy}" r="${hs.r}" fill="#dcdcdc" stroke="#111" stroke-width="1.25"/><circle cx="${c.cx}" cy="${c.cy}" r="${Math.round(hs.r * 3) / 10}" fill="#111"/>`).join('')}
    <path d="${bladePath(len, X0, PX)}" fill="#eeeeee" stroke="#111" stroke-width="1.25" stroke-linejoin="round"/>
    <path d="${sheenPath(len, X0, PX)}" fill="none" stroke="#ffffff" stroke-width="9" stroke-linecap="round"/>
    <path d="${bevelPath(len, X0, PX)}" fill="none" stroke="#9a9a9a" stroke-width="1"/>
    <path d="${edgePath(len, X0, PX)}" fill="none" stroke="#111" stroke-width="2" stroke-linecap="round"/>
  </svg>`;
}

// The four stages a knife goes through, drawn as one knife seen from the side with a
// different overlay on each. Same geometry as the hero and the flyer, so the blade is
// recognisably the same knife throughout the site; the overlays stay in the same flat,
// technical register as the edge diagrams rather than turning into cartoons.
function stageKnife(stage) {
  // X0 is the heel. The neck takes 18 units of the space behind it, so the handle needs
  // 136 to keep the logo's proportions; at 104 it came out stubby with its rivets crowded.
  const PX = 30, X0 = 150, len = 8, hx = 14;
  const hs = handleShapes(hx, X0, len, PX);
  const H = knifeShape(len, PX).H;
  const spine = EDGE_Y - H, right = X0 + len * PX;
  const knife = `<g class="sk-knife">
      <path class="sk-handle" d="${hs.handle}"/>
      ${hs.rivets.map((c) => `<circle class="sk-rivet" cx="${c.cx}" cy="${c.cy}" r="${hs.r}"/>`).join('')}
      ${hs.rivets.map((c) => `<circle class="sk-pin" cx="${c.cx}" cy="${c.cy}" r="${Math.round(hs.r * 3) / 10}"/>`).join('')}
      <path class="sk-blade" d="${bladePath(len, X0, PX)}"/>
      <path class="sk-bevel" d="${bevelPath(len, X0, PX)}"/>
      <path class="sk-edge" d="${edgePath(len, X0, PX)}"/>
    </g>`;
  const overlay = {
    // A paper tag on the handle, and a dashed ring over the part of the edge being read.
    checked: `<g class="sk-mark">
      <path class="sk-thread" d="M${hx + 10},${EDGE_Y - H / 2} C${hx - 6},${EDGE_Y + 14} ${hx + 4},${EDGE_Y + 26} ${hx + 22},${EDGE_Y + 30}"/>
      <rect class="sk-tag" x="${hx + 20}" y="${EDGE_Y + 16}" width="62" height="30" rx="3"/>
      <line class="sk-tagline" x1="${hx + 30}" y1="${EDGE_Y + 26}" x2="${hx + 72}" y2="${EDGE_Y + 26}"/>
      <line class="sk-tagline" x1="${hx + 30}" y1="${EDGE_Y + 36}" x2="${hx + 62}" y2="${EDGE_Y + 36}"/>
      <circle class="sk-ring" cx="${X0 + 170}" cy="${EDGE_Y - 4}" r="26"/>
    </g>`,
    // The guided system: a flat abrasive held against the edge at the grinding angle.
    sharpened: `<g class="sk-mark">
      <g transform="rotate(-6 ${X0 + 120} ${EDGE_Y + 20})">
        <rect class="sk-stone" x="${X0 + 20}" y="${EDGE_Y + 12}" width="210" height="22" rx="2"/>
        <line class="sk-stoneline" x1="${X0 + 26}" y1="${EDGE_Y + 18}" x2="${X0 + 224}" y2="${EDGE_Y + 18}"/>
      </g>
      <path class="sk-angle" d="M${X0 + 60},${EDGE_Y + 4} l-16,16"/>
      <path class="sk-angle" d="M${X0 + 92},${EDGE_Y + 4} l-16,16"/>
      <path class="sk-angle" d="M${X0 + 124},${EDGE_Y + 4} l-16,16"/>
    </g>`,
    // The cut test: a sheet the blade is passing through, the lower half already falling
    // away. Drawn before the knife so the blade crosses in front of the paper.
    tested: (() => {
      // A sheet held across the middle of the blade rather than off past the tip, so the
      // edge is plainly going through it: the top half still held, the lower half already
      // dropping away and tilting. Both halves share the cut line, which is what makes a
      // reader see one sheet in two pieces instead of two rectangles.
      const px = Math.round(X0 + (right - X0) * 0.46);
      const w = 76;
      const cut = EDGE_Y - 3;
      return `<g class="sk-mark">
      <path class="sk-paper" d="M${px},${spine - 32} h${w} v${cut - (spine - 32)} h-${w} z"/>
      <g transform="translate(-5 7) rotate(6 ${px} ${cut})">
        <path class="sk-paper sk-paper-fell" d="M${px},${cut} h${w} v42 h-${w} z"/>
      </g>
    </g>`;
    })(),
    // Wrapped for the trip home: a sheet folded over the blade from the heel, with the
    // tip still showing, and a crease along the fold.
    wrapped: `<g class="sk-mark">
      <path class="sk-wrap" d="M${X0 - 18},${spine - 16} H${X0 + 120} L${X0 + 150},${spine + 14} V${EDGE_Y + 26} H${X0 - 18} z"/>
      <path class="sk-wrapfold" d="M${X0 + 120},${spine - 16} V${spine + 14} H${X0 + 150} z"/>
      <path class="sk-wrapline" d="M${X0 - 10},${spine + 22} H${X0 + 142} M${X0 - 10},${EDGE_Y + 4} H${X0 + 142}"/>
    </g>`,
  }[stage];
  // The cut test only reads if the blade is in front of the paper; everything else
  // sits on top of the knife.
  const body = stage === 'tested' ? overlay + knife : knife + overlay;
  return `<svg class="sk" viewBox="0 ${spine - 50} ${right + 44} ${H + 122}" aria-hidden="true" focusable="false">${body}</svg>`;
}

function ruler(id, root) {
  const start = 8;
  const firstI = site.lengthBands.findIndex((b) => start <= b.to);
  const bandsJson = esc(JSON.stringify(site.lengthBands.map((b) => ({ to: b.to, price: b.price, label: curlText(b.label), examples: curlText(b.examples) }))));
  const first = site.lengthBands[firstI];
  // Where the blade tip sits at the shortest and longest setting, as a fraction of each
  // drawing's width. The stylesheet turns these into the slider's offsets, so moving the
  // ruler's zero or changing its scale keeps the handle under the tip with no re-measuring.
  const SLIDER_MIN = 2;
  const frac = (g, inches) => ((g.X0 + inches * g.PX) / g.W).toFixed(6);
  const vars = [
    `--r-wf2:${frac(GEOM.wide, SLIDER_MIN)}`, `--r-wf14:${frac(GEOM.wide, MAX_IN)}`,
    `--r-nf2:${frac(GEOM.narrow, SLIDER_MIN)}`, `--r-nf14:${frac(GEOM.narrow, MAX_IN)}`,
  ].join(';');
  return `
<figure class="ruler" id="${id}" data-bands="${bandsJson}" style="${vars}">
  ${rulerSvg(GEOM.wide, 'wide', start, firstI)}
  ${rulerSvg(GEOM.narrow, 'narrow', start, firstI)}
  <figcaption>
    <div class="r-control">
      <label for="${id}-len">Blade length, heel to tip</label>
      <input id="${id}-len" type="range" min="${SLIDER_MIN}" max="${MAX_IN}" step="0.5" value="${start}">
    </div>
    <div class="r-result">
      <output for="${id}-len" aria-live="polite"><strong>${start} in blade: $${first.price}</strong> <span>${esc(first.examples)}</span></output>
      <a class="r-add btn btn-ghost" href="${OFFLINE ? root + 'book/index.html' : root + 'book/'}#order">Add to booking</a>
      <span class="r-add-note small">Opens your booking with this knife in it.</span>
    </div>
  </figcaption>
</figure>`;
}

// ---------- page shell ----------
function layout(page, h) {
  const pageDescription = typeof page.description === 'function' ? page.description(site, h) : page.description;
  const { root, link } = h;
  const canonical = `${site.url}/${page.slug ? page.slug + '/' : ''}`;
  const pageTitle = typeof page.title === 'function' ? page.title(site, h) : page.title;
  const title = page.slug ? `${pageTitle} | ${site.name}` : pageTitle;
  const nav = [
    ['sharpening', 'Prices'],
    ['how-it-works', 'How it works'],
    ['business', 'Restaurants'],
    ['care', 'Knife care'],
    ['faq', 'Questions'],
  ]
    .map(([s, label]) => `<li><a href="${link(s)}"${page.slug === s ? ' aria-current="page"' : ''}>${label}</a></li>`)
    .join('');
  const year = new Date().getFullYear();
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<!-- The order builder and the blade ruler hide their controls until scripting is known
     to work. Deciding that in the head, before anything is painted, is the difference
     between a page that arrives finished and one that jumps as the scripts land.
     "Works" has to mean more than "scripting is on": the ruler's drawing code is shared
     with the build and is written in modern JavaScript, so a browser too old to parse it
     would fail the whole file and leave a slider and an Add button that do nothing. One
     parse test decides it, and an old browser gets the plain version it can use. -->
<script>try { new Function('()=>{}'); document.documentElement.className += ' js'; } catch (e) {}</script>
<title>${esc(title)}</title>
${OFFLINE && !page.slug ? `<meta name="claude:search" content="Website for a knife sharpening shop in ${h.place}. Visitors check prices with a blade-length slider over a drawn ruler, read how drop-off and mail-in work, and find knife care tips. Black and white design with a large serif headline, like a printed price list.">` : ''}
<meta name="description" content="${esc(pageDescription)}">
${page.slug === '404' ? '' : `<link rel="canonical" href="${canonical}">
`}<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(pageDescription)}">
${page.slug === '404' ? '' : `<meta property="og:url" content="${canonical}">
`}<meta property="og:image" content="${site.url}/assets/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(site.name)} — knife sharpening in ${esc(h.place)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(pageDescription)}">
<meta name="twitter:image" content="${site.url}/assets/og-image.png">
<meta name="theme-color" content="${THEME_COLOR}">
<link rel="icon" href="${root}assets/favicon.ico" sizes="any">
<link rel="icon" href="${root}assets/favicon.svg" type="image/svg+xml">
<link rel="icon" href="${root}assets/favicon-32.png" type="image/png">
<link rel="apple-touch-icon" href="${root}assets/apple-touch-icon.png">
${OFFLINE ? '' : [`spectral-400.woff2`, `hanken-grotesk.woff2`]
  .map((f) => `<link rel="preload" href="${root}assets/fonts/${f}" as="font" type="font/woff2" crossorigin>`).join('\n')}
<link rel="stylesheet" href="${root}assets/styles.css">
${page.noindex || page.slug === '404' ? '<meta name="robots" content="noindex">' : ''}
${page.redirect && page.redirect(site) ? `<meta http-equiv="refresh" content="0; url=${esc(page.redirect(site))}">` : ''}
<link rel="manifest" href="${root}manifest.webmanifest">
${page.head ? page.head(site, h) : ''}
</head>
<body class="page-${page.slug || 'home'}">
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap header-row">
    <a class="brand" href="${link('')}"><img src="${root}assets/logo.svg" width="200" height="121" alt="${esc(site.name)} home"></a>
    <details class="menu">
      <summary>Menu</summary>
      <nav aria-label="Menu"><ul>${nav}</ul></nav>
    </details>
    <nav class="nav-wide" aria-label="Main"><ul>${nav}</ul></nav>
    <a class="btn header-book" href="${page.slug === 'book' ? '#order' : h.bookHref}">Book sharpening</a>
  </div>
</header>
${site.notice ? `<div class="notice" role="status"><div class="wrap"><p>${esc(site.notice)}</p></div></div>` : ''}
<!-- tabindex="-1" so the skip link moves focus here, not just the scroll position. Without
     it, activating "Skip to content" scrolls the page and leaves focus at the top of the
     document, so the next Tab goes back into the header — which is the thing being skipped. -->
<p class="print-brand"><b>${esc(site.name)}</b> <span>${esc(h.host)} \u00b7 <a href="mailto:${esc(site.email)}">${esc(site.email)}</a></span></p>
<main id="main" tabindex="-1">
${page.body(site, h)}
</main>
<!-- Printing hides the header and footer, so a sheet someone prints and sticks on the
     fridge would otherwise carry no way of reaching anybody. Only ever shown on paper. -->
<footer class="site-footer">
  <div class="wrap footer-row">
    <p class="footer-name">${esc(site.name)} <span>Knife sharpening, ${esc(site.serviceArea)}</span></p>
    <ul class="footer-links">
      <li><a href="${h.bookHref}">Book sharpening</a></li>
      ${h.contact.text ? `<li>Text ${h.contact.text}</li>` : ''}
      ${site.email ? `<li><a href="mailto:${esc(site.email)}">${esc(site.email)}</a></li>` : ''}
      <li><a href="${link('contact')}">Contact</a></li>
      <li><a href="${link('about')}">About</a></li>
      ${work.length ? `<li><a href="${link('work')}">Recent work</a></li>` : ''}
      <li><a href="${link('pay')}">Pay an invoice</a></li>
      ${site.instagram ? `<li><a href="https://instagram.com/${esc(site.instagram)}">Instagram</a></li>` : ''}
      <li><a href="${link('terms')}">Terms</a></li>
      <li><a href="${link('privacy')}">Privacy</a></li>
      <li><a href="${link('accessibility')}">Accessibility</a></li>
    </ul>
  </div>
  <div class="wrap footer-legal"><p>&copy; ${year} ${esc(site.legalName)}</p></div>
</footer>
${page.ruler ? `<script src="${root}assets/ruler.js" defer></script>` : ''}
${page.order ? `<script src="${root}assets/order.js" defer></script>` : ''}
${page.quote ? `<script src="${root}assets/quote.js" defer></script>` : ''}
${page.script ? `<script>${page.script}</script>` : ''}
<script src="${root}assets/site.js" defer></script>
</body>
</html>
`;
}

// Printables: no header or footer, sized for paper.
function printLayout(page, h) {
  const pageTitle = typeof page.title === 'function' ? page.title(site, h) : page.title;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(pageTitle)} | ${esc(site.name)}</title>
<meta name="robots" content="noindex">
<link rel="icon" href="${h.root}assets/favicon.ico" sizes="any">
<link rel="stylesheet" href="${h.root}assets/print.css">
${page.pageCss ? `<style>${page.pageCss}</style>` : ''}
</head>
<body class="print print-${page.slug.split('/').pop()}">
<header class="print-hint"><h1>${esc(pageTitle)}</h1><p>${page.hint || ''}</p><p><a class="print-pdf" href="sotera-works-${page.slug.split('/').pop()}.pdf" download>Download the PDF</a></p><p class="print-note">Print it from your phone or send it to a print shop. Printing this page from a computer instead? Set margins to none.</p></header>
<main>
${page.body(site, h)}
</main>
</body>
</html>
`;
}

// ---------- build ----------
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'assets'), { recursive: true });
fs.cpSync(path.join(ROOT, 'src/assets'), path.join(OUT, 'assets'), { recursive: true });
// The stylesheet is half explanation of why a rule is the way it is, which belongs in
// src and not in every visitor's download. Only whole-line comment blocks go, so a
// "/*" inside a value can never be caught by this.
for (const css of ['styles.css', 'print.css']) {
  const f = path.join(OUT, 'assets', css);
  fs.writeFileSync(f, fs.readFileSync(f, 'utf8')
    .replace(/^[ \t]*\/\*[\s\S]*?\*\/[ \t]*\n/gm, '')
    .replace(/[ \t]+$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trimStart());
}
// Browsers refuse to load font files from a plain folder, so the offline copy carries the fonts inside its CSS.
if (OFFLINE) {
  for (const css of ['styles.css', 'print.css']) {
    const f = path.join(OUT, 'assets', css);
    const inlined = fs.readFileSync(f, 'utf8').replace(/url\((fonts\/[^)]+\.woff2)\)/g, (m, rel) =>
      `url(data:font/woff2;base64,${fs.readFileSync(path.join(OUT, 'assets', rel)).toString('base64')})`);
    fs.writeFileSync(f, inlined);
  }
  // The fonts now live inside the CSS, so the loose files are dead weight in a
  // copy people download. The OFL licence files stay: the fonts are still here,
  // just embedded.
  for (const f of fs.readdirSync(path.join(OUT, 'assets/fonts')))
    if (f.endsWith('.woff2')) fs.rmSync(path.join(OUT, 'assets/fonts', f));
}
// The browser script reuses the exact blade drawing the build uses.
const rulerJs = fs.readFileSync(path.join(ROOT, 'src/ruler-client.js'), 'utf8')
  .replace('/*BLADE_PATH*/', `const knifeShape = ${knifeShape.toString()};\n  const bladePath = ${bladePath.toString()};`)
  .replace('/*GEOMETRY*/', [
    `const EDGE_Y = ${EDGE_Y};`,
    `const edgePath = ${edgePath.toString()};`,
    `const bevelPath = ${bevelPath.toString()};`,
    `const handleShapes = ${handleShapes.toString()};`,
    `const sheenPath = ${sheenPath.toString()};`,
    `const tipY = ${tipY.toString()};`,
  ].join('\n'));
fs.writeFileSync(path.join(OUT, 'assets/ruler.js'), rulerJs);
fs.copyFileSync(path.join(ROOT, 'src/order-client.js'), path.join(OUT, 'assets/order.js'));
fs.copyFileSync(path.join(ROOT, 'src/quote-client.js'), path.join(OUT, 'assets/quote.js'));
const siteJs = fs.readFileSync(path.join(ROOT, 'src/site-client.js'), 'utf8')
  .replace('/*SITE_URL*/', `var SITE_URL = ${JSON.stringify(String(site.url).replace(/\/$/, ''))}, SITE_NAME = ${JSON.stringify(site.name)}, ENDPOINT = ${JSON.stringify(site.bookingEndpoint || '')};`);
fs.writeFileSync(path.join(OUT, 'assets/site.js'), siteJs);

// A returning customer's browser keeps the stylesheet and the scripts for a while. After a
// release that can pair a new page with an old stylesheet: new markup, old rules. Each
// reference carries a short hash of the file it points at, so a changed file is a new
// address and an unchanged one stays cached. Web build only: the offline copy is opened
// from a folder, where nothing is cached and a bare file name is the safest thing to ask for.
const assetStamp = {};
const stamp = (html) => OFFLINE ? html : html.replace(/assets\/((?:styles|print)\.css|(?:ruler|order|quote|site)\.js)(?=")/g, (m, name) => {
  if (!(name in assetStamp)) {
    const f = path.join(OUT, 'assets', name);
    assetStamp[name] = fs.existsSync(f) ? crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex').slice(0, 8) : '';
  }
  return assetStamp[name] ? `${m}?v=${assetStamp[name]}` : m;
});
const urls = [];
let built = 0;
for (const page of pages) {
  if (page.when && !page.when(site, work)) continue;
  const depth = page.slug ? page.slug.split('/').length : 0;
  const root = page.slug === '404' ? (OFFLINE ? './' : BASE) : depth ? '../'.repeat(depth) : './';
  const h = helpers(root);
  const html = page.print ? printLayout(page, h) : layout(page, h);
  built++;
  const file = page.slug === '404' ? path.join(OUT, '404.html')
    : page.slug ? path.join(OUT, page.slug, 'index.html') : path.join(OUT, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, stamp(smarten(html)));
  if (page.slug !== '404' && !page.noindex && !page.print && !page.redirect) {
    // A page's lastmod should move when that page changes, not when anything in the repo
    // does. Hash the page's own markup and keep the date from the last time the hash was
    // different; a stylesheet edit leaves every page byte-identical, so nothing moves.
    const key = page.slug || '/';
    const hash = crypto.createHash('sha1').update(html).digest('hex').slice(0, 12);
    const prev = pageDates[key];
    const date = prev && prev.hash === hash ? prev.date : today;
    nextDates[key] = { hash, date };
    urls.push({ loc: `${site.url}/${page.slug ? page.slug + '/' : ''}`, date });
  }
}
fs.writeFileSync(path.join(OUT, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u.loc}</loc><lastmod>${u.date}</lastmod></url>`).join('\n')}\n</urlset>\n`);
// Only the ordinary web build keeps the record. The offline copy and the throwaway builds
// the settings check makes produce different markup, and would scribble over it.
if (!OFFLINE && !process.env.SITE_JSON && !process.env.OUT_DIR) {
  fs.writeFileSync(DATES_FILE, JSON.stringify(nextDates, null, 2) + '\n');
}
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${site.url}/sitemap.xml\n`);
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
fs.writeFileSync(path.join(OUT, 'manifest.webmanifest'), JSON.stringify({
  name: site.name,
  short_name: site.name,
  // Matches <meta name="theme-color"> and the page itself; it used to say pure
  // black, which is not a colour that appears anywhere on this site.
  description: `Knife sharpening in ${stateName(site.region) ? `${site.city}, ${stateName(site.region)}` : site.city}.`,
  lang: 'en-US',
  start_url: './',
  display: 'browser',
  background_color: BG_COLOR,
  theme_color: THEME_COLOR,
  icons: [
    { src: 'assets/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: 'assets/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    // Android crops home-screen icons to its own shape. Without a maskable icon it
    // crops the ordinary one, which cuts the S and the knife off the monogram.
    { src: 'assets/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
}, null, 2));
console.log(`Built ${built} pages into ${path.basename(OUT)}/`);
