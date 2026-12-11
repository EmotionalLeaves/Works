// Fails (exit 1) if the interactive parts stop working: the blade ruler, the order
// builder's arithmetic and rules, the email it produces, and the quote form.
// These are the parts a stylesheet or settings edit can silently break, and the
// only ones a visitor can get wrong answers from.
// Run after building and making PDFs: `node scripts/check-flow.mjs [dir]` (default dist-offline)
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import * as playwright from 'playwright';

// Which browser engine to drive. Chromium by default, because that is the one CI installs;
// ENGINE=webkit or ENGINE=firefox runs the same checks against the others, which is how a
// rendering or scripting difference between them gets caught.
const ENGINE = process.env.ENGINE || 'chromium';
const engine = playwright[ENGINE];
if (!engine) { console.error(`Unknown ENGINE "${ENGINE}" — use chromium, webkit or firefox.`); process.exit(1); }

const DIR = path.resolve(process.argv[2] || 'dist-offline');
const url = (p) => pathToFileURL(path.join(DIR, p)).href;
const fails = [];
const check = (name, ok, got = '') => { if (!ok) fails.push(`${name}${got ? `: ${String(got).replace(/\s+/g, ' ').slice(0, 160)}` : ''}`); };

const browser = await engine.launch();
// Reading the clipboard needs a permission only Chromium names this way; the quote
// email checks below skip themselves when it isn't granted.
const ctx = await browser.newContext({
  viewport: { width: 390, height: 844 },
  ...(ENGINE === 'chromium' ? { permissions: ['clipboard-read', 'clipboard-write'] } : {}),
});
const pg = await ctx.newPage();
const errs = [];
pg.on('pageerror', (e) => errs.push(String(e)));
const fileUrlNoise = /Access-Control-Allow-Origin|Origin null is not allowed|Failed to load resource/i;
pg.on('console', (m) => {
  if (m.type() !== 'error') return;
  // WebKit treats every file:// read as cross-origin and logs it. Not a fault of the page.
  if (ENGINE === 'webkit' && fileUrlNoise.test(m.text())) return;
  errs.push('console: ' + m.text());
});

// Every price the builder knows about, read off the page, so the storage check below can
// look for any of them rather than a number typed in here.
let orderPrices = [];
// The drawing glides to a new length over a third of a second; the readout changes at once.
// Wait for the glide so anything measured on the drawing is measured where it comes to rest.
const setLen = async (v) => { await pg.$eval('#ruler-prices-len', (e, val) => { e.value = val; e.dispatchEvent(new Event('input', { bubbles: true })); }, v); await pg.waitForTimeout(420); };
const summary = () => pg.innerText('.order-summary');

// --- the ruler reads out the right band ---
await pg.goto(url('sharpening/index.html'));
await setLen(3);
check('ruler at 3 in', (await pg.innerText('#ruler-prices output')).includes('$10'), await pg.innerText('#ruler-prices output'));
await setLen(12);
check('ruler at 12 in', (await pg.innerText('#ruler-prices output')).includes('$18'), await pg.innerText('#ruler-prices output'));

// --- the slider handle sits under the blade tip, on a phone and on a laptop ---
// The offsets come from the ruler's geometry through CSS variables; if either side of
// that drifts the handle stops pointing at the tip it is supposed to move, which is the
// one thing that makes the figure misleading rather than merely ugly.
for (const [w, which] of [[390, 'narrow'], [1280, 'wide']]) {
  await pg.setViewportSize({ width: w, height: 900 });
  for (const len of [2, 8, 14]) {
    await setLen(len);
    const off = await pg.evaluate(({ which, len }) => {
      const svg = document.querySelector(`#ruler-prices .r-svg.r-${which}`);
      const t = svg.querySelector('.r-tip').getBoundingClientRect();
      const s = document.querySelector('#ruler-prices-len').getBoundingClientRect();
      const f = (len - 2) / 12;
      return (s.left + 8 + (s.width - 16) * f) - (t.left + t.right) / 2;
    }, { which, len });
    check(`slider handle under the tip at ${len} in, ${which}`, Math.abs(off) < 3, `${off.toFixed(1)}px off`);
  }
  // The label is indented to the same place, so the two read as one control instead of
  // a caption at the far left with a slider floating off to the right.
  const edges = await pg.evaluate(() => {
    const l = document.querySelector('#ruler-prices .r-control label').getBoundingClientRect();
    const i = document.querySelector('#ruler-prices-len').getBoundingClientRect();
    return { gap: l.left - i.left, over: l.right - (innerWidth - 4) };
  });
  check(`slider label starts with the track, ${which}`, Math.abs(edges.gap) < 2, `${edges.gap.toFixed(1)}px apart`);
  check(`slider label stays on screen, ${which}`, edges.over < 0, `${edges.over.toFixed(1)}px past the edge`);
}
await pg.setViewportSize({ width: 390, height: 844 });

// --- tapping the ruler itself sets the length ---
// Read the ruler's own geometry rather than hardcoding where 4 inches falls, so moving the
// zero or changing the scale cannot make this quietly measure the wrong thing.
await pg.goto(url('sharpening/index.html'));
{
  const svg = await pg.$('#ruler-prices .r-narrow');
  await svg.scrollIntoViewIfNeeded();
  const box = await svg.boundingBox();
  const g = await svg.evaluate((e) => ({ x0: +e.dataset.x0, px: +e.dataset.px, w: e.viewBox.baseVal.width }));
  await pg.mouse.click(box.x + box.width * ((g.x0 + 4 * g.px) / g.w), box.y + box.height * 0.6);
  await pg.waitForTimeout(200);
  const out = await pg.innerText('#ruler-prices output');
  check('tapping the ruler at 4 in sets 4 in', out.includes('4 in') && out.includes('$10'), out);
}

// --- the ruler hands a knife to the order builder ---
// Set the length here rather than inheriting whatever the previous section left behind.
await setLen(12);
await pg.waitForTimeout(150);
await pg.click('.r-add');
await pg.waitForTimeout(400);
check('ruler adds to the order', (await summary()).includes('× Knife') && (await summary()).includes('$18'), await summary());
await pg.click('[data-act="clear"]');

// Moving the slider changes a price, and a screen reader only hears the number unless
// the slider says otherwise.
{
  await pg.goto(url('sharpening/index.html'));
  await setLen(11);
  const vt = await pg.getAttribute('#ruler-prices-len', 'aria-valuetext');
  check('slider announces the price it lands on', /\$18/.test(vt || '') && /11/.test(vt || ''), vt);
  await pg.goto(url('book/index.html'));
}

// A kitchen's whole rotation runs into four figures, where an ungrouped total reads
// like a part number.
{
  for (let i = 0; i < 99; i++) await pg.click('[aria-label="One more: Knife, 5½ to 9 in"]');
  const bar = await pg.innerText('.order-bar');
  check('four-figure totals carry a comma', /\$1,\d{3}/.test(bar), bar.replace(/\n/g, ' '));
  await pg.click('[data-act="clear"]');
}

// The three hand-over cards share one row or they look broken; between 900 and 1000px
// the sidebar used to squeeze them two-and-one.
for (const w of [390, 700, 900, 960, 1000, 1060, 1280, 1440]) {
  await pg.setViewportSize({ width: w, height: 900 });
  const rows = await pg.evaluate(() => new Set([...document.querySelectorAll('.order-method label')]
    .map((e) => Math.round(e.getBoundingClientRect().top))).size);
  check(`hand-over cards sit on one row at ${w}px`, rows === 1 || w < 640, `${rows} rows`);
}
await pg.setViewportSize({ width: 390, height: 844 });

// --- arithmetic: bundle discount, pickup fee, free pickup ---
for (let i = 0; i < 5; i++) await pg.click('[aria-label="One more: Knife, 5½ to 9 in"]');
// Somebody listening to the page hears each stepper announce its own count. The total
// belongs to no stepper, so it is announced separately — without this it is the one thing
// that changes on every tap and is never spoken.
{
  const said = async () => (await pg.textContent('[data-spoken]')).trim();
  check('the running total is announced', /knives?, \$\d/.test(await said()), await said());
  check('the announcement names the hand-over', /dropping off|weekend pickup|mail-in/.test(await said()), await said());
}

// Prices are before tax; the total adds the sales tax from data/site.json on the discounted
// sum, rounded to the cent, so the expected figures are worked out here rather than typed.
const TAX = (JSON.parse(fs.readFileSync(path.resolve(process.env.SITE_JSON || 'data/site.json'), 'utf8')).salesTax || { rate: 0 }).rate;
const withTax = (n) => '$' + (n + Math.round(n * TAX) / 100).toFixed(2).replace(/\.00$/, '');
check('bundle discount applies', (await summary()).includes('−$7') && (await summary()).includes(withTax(63)), await summary());
await pg.click('input[value=pickup]');
check('pickup fee added', (await summary()).includes('$15') && (await summary()).includes(withTax(78)), await summary());
for (let i = 0; i < 5; i++) await pg.click('[aria-label="One more: Knife, 5½ to 9 in"]');
check('pickup free at the threshold', (await summary()).includes('Free'), await summary());

// Each way of handing knives over prices the order in front of you, so somebody can see
// what pickup would cost before choosing it. At zero knives it falls back to the general
// wording, which is also what a visitor without scripting reads.
{
  const feeText = async (k) => (await pg.textContent(`[data-fee="${k}"]`)).trim();
  check('pickup card shows it is free at the threshold', /Free for this order/.test(await feeText('pickup')), await feeText('pickup'));
  check('mail-in card names the return shipping', /\$\d+ return/.test(await feeText('mail-in')), await feeText('mail-in'));
}

// The days offered follow the way the knives are handed over: weekend pickup windows only
// fall on a Saturday or Sunday, and a drop-off can't be booked without choosing a time.
{
  const days = () => pg.$$eval('.when-days .chip', (els) => els.map((e) => e.textContent.trim().split(/\s+/)[0]));
  const pickupDays = await days();
  check('pickup offers weekend days only', pickupDays.length > 0 && pickupDays.every((d) => /^(Sat|Sun)/.test(d)), pickupDays.join(' '));
  await pg.click('input[value=drop-off]');
  const dropDays = await days();
  check('drop-off offers weekdays too', dropDays.some((d) => /^(Mon|Tue|Wed|Thu|Fri)/.test(d)), dropDays.join(' '));
  await pg.fill('#od-name', 'Pat');
  await pg.fill('#od-reach', 'pat@example.com');
  await pg.click('[data-act="book"]');
  await pg.waitForTimeout(150);
  check('a drop-off cannot be booked without a time', /Pick a drop-off time first/.test(await pg.textContent('#order')), (await pg.textContent('#order')).slice(-200));
  await pg.click('.when-days .chip');
  await pg.click('.when-times .chip');
  await pg.waitForTimeout(150);
  check('the chosen time shows in the booking', /Drop-off: \w{3}, \w{3} \d+ at /.test(await summary()), await summary());
  await pg.click('input[value=pickup]');
}

// --- rules: what can't be sent ---
await pg.click('[data-act="clear"]');
await pg.click('input[value=mail-in]');
await pg.click('[aria-label="One more: Knife, up to 5 in"]');
check('mail-in minimum is stated', (await summary()).includes('at least 3'), await summary());
check('under the mail-in minimum cannot send', await pg.getAttribute('[data-act="book"]', 'aria-disabled') === 'true');
await pg.click('[data-act="clear"]');
await pg.click('[aria-label^="One more: Polished finish"]');
check('an add-on alone cannot send', await pg.getAttribute('[data-act="book"]', 'aria-disabled') === 'true');
await pg.click('[data-act="clear"]');
await pg.click('input[value=mail-in]');
for (let i = 0; i < 3; i++) await pg.click('[aria-label="One more: Knife, up to 5 in"]');
check('at the minimum it can send', await pg.getAttribute('[data-act="book"]', 'aria-disabled') === null);

// --- the email the owner receives ---
await pg.fill('#od-name', 'Pat');
await pg.fill('#od-reach', 'pat@example.com');
await pg.fill('#od-address', '1 Main St');
await pg.waitForTimeout(200);
const href = await pg.getAttribute('[data-act="book"]', 'href');
const q = new URL(href.replace(/^mailto:/, 'mailto://')).searchParams;
const body = q.get('body') || '';
check('email names the customer', body.includes('Name: Pat'), body);
check('email carries the return address', body.includes('Return address: 1 Main St'), body);
check('email has no empty fields', !/^(Name|Phone or email|Return address|Pickup address[^:]*|Times that suit me|Weekend times that suit me|Notes):\s*$/m.test(body), body);
check('email subject scans in an inbox', (q.get('subject') || '').startsWith('Booking: 3 knives, mail-in'), q.get('subject'));

// --- the empty order box says the same thing before and after the script runs ---
// The sentence exists twice, once in the markup and once in the script that replaces it.
// They drifted apart the first time one of them was reworded.
// Read the markup's version from the file, not the page: by the time the page has loaded,
// the script has already replaced it, so the browser only ever shows one of the two.
const bookHtml = fs.readFileSync(path.join(DIR, 'book/index.html'), 'utf8');
const emptyMarkup = (bookHtml.match(/class="order-empty"[^>]*>([^<]*)</) || [, ''])[1];
await pg.goto(url('book/index.html'));
// The builder remembers an order between visits, so clear it or there is no empty state to read.
await pg.evaluate(() => { try { localStorage.clear(); } catch (e) { /* storage blocked: already empty */ } });
await pg.reload();
await pg.click('[aria-label="One more: Knife, 5½ to 9 in"]');
await pg.waitForTimeout(150);
await pg.click('[aria-label="One fewer: Knife, 5½ to 9 in"]');
await pg.waitForTimeout(200);
const emptyScript = (await pg.textContent('.order-empty')) || '';
check('empty order box reads the same before and after scripting', emptyMarkup.trim() === emptyScript.trim(), `${emptyMarkup.trim()} / ${emptyScript.trim()}`);

// --- a saved order can never quote an old price ---
// The builder remembers an order between visits. If it remembered the prices too, somebody
// who built an order in March and came back in June would be shown March's total. It keeps
// counts only and re-prices from the page every time, which is the property worth guarding:
// no money in storage, so no stale money.
await pg.goto(url('book/index.html'));
orderPrices = await pg.evaluate(() => {
  const d = JSON.parse(document.getElementById('order').dataset.order);
  return [...(d.items || []), ...(d.addons || [])].map((i) => i.price);
});
await pg.evaluate(() => { try { localStorage.clear(); } catch (e) { /* blocked */ } });
await pg.reload();
await pg.click('[aria-label="One more: Knife, 5½ to 9 in"]');
await pg.fill('#od-name', 'Pat');
await pg.waitForTimeout(300);
const stored = await pg.evaluate(() => { try { return JSON.stringify(localStorage); } catch (e) { return '{}'; } });
const prices = [...new Set(orderPrices)];
const leaked = prices.filter((p) => new RegExp(`[^\\d]${p}[^\\d]`).test(stored));
check('no prices are kept in the saved order', leaked.length === 0, `${leaked.join(', ')} found in ${stored.slice(0, 160)}`);
check('the saved order keeps a contact field out of storage too', !/Pat/.test(stored), stored.slice(0, 160));

// --- the page the review cards point at gives people something to do ---
// Every review card and its QR land here. With no public review page to send them to, the
// fallback has to be worth arriving at, or the card is sending people to a dead end.
await pg.goto(url('review/index.html'));
const revMail = await pg.getAttribute('.rev-do a[href^="mailto:"]', 'href');
check('review page offers a prepared email', !!revMail && /subject=/.test(revMail) && /body=/.test(revMail), revMail);
check('review page offers the care page', (await pg.$$('.rev-do a[href*="care"]')).length === 1);
check('review page offers the reminder', await pg.isVisible('.remind button[data-remind]'));
check('reminder sentence hides once the button works', !(await pg.isVisible('.remind-fallback')));

// --- the skip link actually skips ---
// A skip link that only sets the hash scrolls the page and leaves focus at the top of the
// document, so the next Tab goes straight back into the header — the thing being skipped.
// Nothing automated catches that: the link is present, labelled and visible on focus, and
// still useless. Check where focus lands, not whether the link exists.
for (const page of ['index.html', 'book/index.html', 'sharpening/index.html']) {
  await pg.goto(url(page));
  await pg.keyboard.press('Tab');
  const label = await pg.evaluate(() => (document.activeElement.textContent || '').trim());
  check(`the first thing a keyboard reaches is the skip link: ${page}`, /skip/i.test(label), label);
  await pg.keyboard.press('Enter');
  await pg.waitForTimeout(150);
  await pg.keyboard.press('Tab');
  const landed = await pg.evaluate(() => ({
    inMain: !!document.activeElement.closest('main'),
    inHeader: !!document.activeElement.closest('.site-header'),
  }));
  check(`skipping lands in the content, not back in the header: ${page}`, landed.inMain && !landed.inHeader, JSON.stringify(landed));
}

// --- the calendar reminder is a real calendar file ---
// This once wrote "Book at file:///book/" into the description, because it read the site
// address off the page's own location, which is file:// when the copy is opened from a
// folder. A broken link inside a calendar entry is the kind of thing nobody notices for
// months, so check the file itself: absolute https address, and the date three months out.
await pg.goto(url('care/index.html'));
{
  const [download] = await Promise.all([
    pg.waitForEvent('download'),
    pg.click('.remind button[data-remind]'),
  ]);
  const ics = fs.readFileSync(await download.path(), 'utf8');
  check('the reminder downloads as a calendar file', /\.ics$/.test(download.suggestedFilename()), download.suggestedFilename());
  check('the reminder links to the real site, not a local file', /DESCRIPTION:[^\r\n]*https:\/\//.test(ics) && !/file:\/\//.test(ics), (ics.match(/DESCRIPTION:[^\r\n]*/) || [''])[0]);
  check('the calendar file uses the line endings the format requires', ics.includes('\r\n') && /END:VCALENDAR/.test(ics));
  const day = (ics.match(/DTSTART;VALUE=DATE:(\d{8})/) || [])[1];
  // Work the date out the way the page does: local time, not UTC, and a weekend finish
  // rolls to the Monday because the shop works around weekday kitchen shifts.
  const want = (() => {
    const d = new Date();
    d.setDate(d.getDate() + 90);
    if (d.getDay() === 6) d.setDate(d.getDate() + 2);
    else if (d.getDay() === 0) d.setDate(d.getDate() + 1);
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
  })();
  check('the reminder is set three months out', day === want, `${day} wanted ${want}`);
}

// --- every printable actually has its PDF ---
await pg.goto(url('print/index.html'));
const links = await pg.$$eval('.print-index a[download]', (els) => els.map((e) => e.getAttribute('href')));
// Count the printable folders the build actually made rather than writing the number here:
// a hardcoded count only ever fails on the day somebody adds a sheet, which is not a fault.
const printDirs = fs.readdirSync(path.join(DIR, 'print'), { withFileTypes: true }).filter((e) => e.isDirectory()).length;
check('every printable is listed', links.length === printDirs, `${links.length} links for ${printDirs} printables`);
for (const l of links) {
  const f = path.resolve(path.join(DIR, 'print'), l);
  const bytes = fs.existsSync(f) ? fs.readFileSync(f) : null;
  const ok = bytes && bytes.subarray(0, 4).toString() === '%PDF';
  check(`PDF ${path.basename(l)}`, ok, ok ? '' : 'missing or not a PDF');
  // A Type 3 font means a typeface got rasterised glyph by glyph instead of embedded,
  // which print shops' RIPs handle badly. Chromium does that to variable fonts, so
  // print.css must keep using the static instances.
  if (ok) check(`PDF ${path.basename(l)} embeds real fonts`, !bytes.includes('/Type3'), 'contains a Type 3 font');
  // Embedded is not the same as referenced. A PDF that names a typeface it does not carry
  // prints in whatever the shop's machine substitutes, which is how a careful sheet comes
  // back set in something else. Every font named must have its file alongside it.
  if (ok) {
    const txt = bytes.toString('latin1');
    const named = new Set((txt.match(/\/BaseFont\s*\/[A-Za-z0-9+_-]+/g) || []).map((x) => x.replace(/\s+/g, '')));
    const files = (txt.match(/\/FontFile2?3?\b/g) || []).length;
    check(`PDF ${path.basename(l)} carries every font it names`, files >= named.size, `${named.size} named, ${files} embedded`);
  }
}

// --- the quote form ---
await pg.goto(url('business/index.html'));
check('copy button hidden until needed', !(await pg.isVisible('.quote-copy')));
await pg.fill('#q-business', 'X');
await pg.fill('#q-contact', 'Y');
await pg.$eval('form[data-mailto]', (f) => f.requestSubmit());
await pg.waitForTimeout(250);
check('quote form confirms', (await pg.innerText('.quote-status')).includes('email app'), await pg.innerText('.quote-status'));

// The email itself. The mailto navigation can't be observed, so read what the Copy
// button puts on the clipboard: it is built from the same lines as the email body.
const quoteText = await pg.evaluate(async () => {
  const f = document.querySelector('form[data-mailto]');
  f.querySelector('.quote-copy').click();
  await new Promise((r) => setTimeout(r, 150));
  return navigator.clipboard.readText().catch(() => '');
});
if (quoteText) {
  check('quote email opens as a sentence', quoteText.startsWith("Hello, I\u2019d like a quote"), quoteText.slice(0, 40));
  check('quote email carries the business name', /Business name: X\b/.test(quoteText), quoteText);
  // The intro line ends in a colon of its own, so only the field lines are checked.
  const quoteFields = quoteText.split('\n\n').slice(1).join('\n').split('\n').filter(Boolean);
  check('quote email drops the empty fields', quoteFields.every((l) => /: \S/.test(l)), quoteFields.join(' | '));
}
// The subject line is the form's data-subject plus the first input's value, so the
// first input has to be the one worth reading in an inbox.
const firstField = await pg.$eval('form[data-mailto] input', (el) => el.id);
check('quote subject names the business', firstField === 'q-business', firstField);

// Wherever the hero stacks, the page has to open on the knife rather than a screen of
// type. Stacked means the knife and the headline share a column.
{
  await pg.goto(url('index.html'));
  for (const w of [360, 390, 600, 768, 880, 899, 1100, 1440]) {
    await pg.setViewportSize({ width: w, height: 900 });
    const r = await pg.evaluate(() => {
      const k = document.querySelector('.hero-knife').getBoundingClientRect();
      const h = document.querySelector('.hero h1').getBoundingClientRect();
      return { stacked: k.left < h.right && h.left < k.right, knifeFirst: k.top < h.top };
    });
    check(`hero opens on the knife at ${w}px`, !r.stacked || r.knifeFirst, r.stacked ? 'stacked, headline first' : 'side by side');
  }
  await pg.setViewportSize({ width: 390, height: 844 });
}

check('no script errors', errs.length === 0, errs.join(' | '));

// --- it all still works where storage is blocked (private browsing) ---
const ctx2 = await browser.newContext({ viewport: { width: 390, height: 844 } });
await ctx2.addInitScript(`Object.defineProperty(window,'localStorage',{get(){throw new DOMException('denied','SecurityError');}});`);
const pg2 = await ctx2.newPage();
const errs2 = [];
pg2.on('pageerror', (e) => errs2.push(String(e)));
await pg2.goto(url('book/index.html'));
await pg2.click('[aria-label="One more: Knife, 5½ to 9 in"]');
await pg2.waitForTimeout(250);
check('order builder works with storage blocked', (await pg2.innerText('.order-summary')).includes('× Knife'), await pg2.innerText('.order-summary'));
check('no errors with storage blocked', errs2.length === 0, errs2.join(' | '));

// --- nothing on any page is a dead control when scripting is off ---
// A button that is visible but cannot do anything is worse than no button: it looks like
// the site is broken. Anything that needs scripting ships hidden with a sentence in its
// An order waiting in the builder a week later, with nothing to say where it came from,
// reads as a mistake or as something already sent. Say so, and offer a way out.
{
  const url = pathToFileURL(path.join(DIR, 'book/index.html')).href;
  const fresh = await browser.newContext({ viewport: { width: 1280, height: 1000 } });
  const fp = await fresh.newPage();
  await fp.goto(url);
  await fp.waitForTimeout(150);
  check('a first visit says nothing about a previous order', !(await fp.isVisible('.order-resumed')));
  const rows = await fp.$$('.order-row');
  for (let k = 0; k < 2; k++) await rows[1].$eval('.stepper button:last-of-type', (e) => e.click());
  await fp.waitForTimeout(120);
  await fp.goto(url);
  await fp.waitForTimeout(200);
  check('coming back says where the order came from', await fp.isVisible('.order-resumed'));
  await fp.click('[data-act="clear-resumed"]');
  await fp.waitForTimeout(150);
  check('starting again empties it', (await fp.textContent('.order-summary')).includes('Add a knife'), await fp.textContent('.order-summary'));

  // An order that already went out is the one worth not sending twice.
  if (ENGINE === 'chromium') {
    const rows2 = await fp.$$('.order-row');
    for (let k = 0; k < 2; k++) await rows2[1].$eval('.stepper button:last-of-type', (e) => e.click());
    await fp.fill('#od-name', 'Pat');
    await fp.fill('#od-reach', 'pat@example.com');
    await fp.click('[data-act="copy"]');
    await fp.waitForTimeout(200);
    await fp.goto(url);
    await fp.waitForTimeout(200);
    const said = await fp.evaluate(() => { const n = document.querySelector('.order-resumed'); return n && !n.hidden ? n.innerText.replace(/\s+/g, ' ').trim() : ''; });
    check('coming back after sending says it was sent, with the day', /^You sent this booking on \w+ \d+\./.test(said), said);
    check('and says what to do if it never arrived', /never have arrived/.test(said), said);
  }
  await fresh.close();
}

// Copy buttons relabel themselves, which only helps somebody looking at them. The same
// words have to reach a status line as well.
{
  await pg.goto(pathToFileURL(path.join(DIR, 'contact/index.html')).href);
  await pg.waitForTimeout(100);
  if (ENGINE === 'chromium') {
    await pg.click('[data-copy]');
    await pg.waitForTimeout(250);
    const said = await pg.evaluate(() => { const n = [...document.querySelectorAll('.spoken[role=status]')].pop(); return n ? n.textContent.trim() : ''; });
    check('copying says so where it can be heard', said.length > 0, said);
  }
}

// A browser old enough to choke on modern syntax is not the same as one with scripting
// switched off: the file fails to parse, nothing runs, and without care the page is left
// showing a slider and an Add button that do nothing at all. The head decides by trying to
// parse an arrow function, so this pretends to be a browser that cannot.
if (ENGINE === 'chromium') {
  const old = await browser.newContext({ viewport: { width: 1000, height: 900 } });
  await old.addInitScript("window.Function = function () { throw new SyntaxError('too old'); };");
  const op = await old.newPage();
  for (const [f, sels] of [['sharpening/index.html', ['#ruler-prices-len', '.r-add']], ['book/index.html', ['.stepper button', '.order-side']]]) {
    await op.goto(pathToFileURL(path.join(DIR, f)).href);
    await op.waitForTimeout(200);
    for (const sel of sels) {
      const shown = await op.evaluate((s) => { const e = document.querySelector(s); if (!e) return false; const st = getComputedStyle(e); const r = e.getBoundingClientRect(); return st.display !== 'none' && r.width > 0 && r.height > 0; }, sel);
      check(`a browser too old to run the scripts does not see ${sel} on ${f}`, !shown);
    }
  }
  await old.close();
}

// The pages are typeset, and check.mjs proves that of the markup. Text that arrives
// through a data attribute escapes that pass entirely — the ruler read its examples from
// one and put a typewriter apostrophe on screen next to a typeset one in the table below.
{
  await pg.goto(pathToFileURL(path.join(DIR, 'sharpening/index.html')).href);
  await pg.waitForTimeout(150);
  await pg.fill('#ruler-prices-len', '6');
  await pg.waitForTimeout(150);
  const said = (await pg.textContent('#ruler-prices output')).trim();
  check('the ruler writes typeset apostrophes', !/[\p{L}\p{N}]'[\p{L}]/u.test(said), said);

  await pg.goto(pathToFileURL(path.join(DIR, 'book/index.html')).href);
  await pg.waitForTimeout(150);
  const rows = await pg.$$('.order-row');
  await rows[1].$eval('.stepper button:last-of-type', (e) => e.click());
  await pg.waitForTimeout(150);
  const sum = (await pg.textContent('.order-summary')).trim();
  check('the order summary writes typeset apostrophes', !/[\p{L}\p{N}]'[\p{L}]/u.test(sum), sum.slice(0, 80));

  // And the email the customer sends, and the line that tells them it opened.
  await pg.fill('#od-name', 'Pat');
  await pg.fill('#od-reach', 'pat@example.com');
  // A drop-off, whatever the last visit left chosen: a remembered mail-in under its minimum has no email to read.
  await pg.$eval('input[value=drop-off]', (e) => e.click());
  // Clicked from the page, like the steppers above: Firefox's pointer path through this
  // reused page drops the synthetic clicks, which a visitor's real taps don't.
  await pg.$eval('.when-days .chip:not([aria-disabled])', (e) => e.click());
  await pg.$eval('.when-times .chip:not([aria-disabled])', (e) => e.click());
  await pg.waitForTimeout(120);
  const mailBody = new URL(await pg.getAttribute('[data-act="book"]', 'href')).searchParams.get('body') || '';
  check('the order email is typeset too', !/[\p{L}\p{N}]'[\p{L}]/u.test(mailBody), mailBody.slice(0, 70));
}

// The days on the Book page sit in English sentences, so they have to be in English too,
// whatever language the visitor's browser is set to. Lincoln is a resettlement city; this is
// not a hypothetical reader.
if (ENGINE === 'chromium') {
  const other = await browser.newContext({ viewport: { width: 1000, height: 900 }, locale: 'ja-JP' });
  const op = await other.newPage();
  await op.goto(pathToFileURL(path.join(DIR, 'book/index.html')).href);
  await op.waitForTimeout(250);
  const said = (await op.textContent('.when-days')).replace(/\s+/g, ' ');
  check('the booking days are written in the page\'s language', !/[\u3000-\u9fff]/.test(said) && /(Mon|Tue|Wed|Thu|Fri|Sat|Sun) [A-Z][a-z]{2} \d/.test(said), said.slice(0, 90));
  await other.close();
}

// The kitchen estimator quotes real money, so its arithmetic is checked against
// data/site.json rather than against itself: band prices, the discount from five knives,
// the free pickup from ten, and the months-not-four-weeks conversion.
{
  const s = JSON.parse(fs.readFileSync(path.resolve(process.env.SITE_JSON || 'data/site.json'), 'utf8'));
  const num = (v) => Number(String(v).replace(/[^0-9.]/g, ''));
  const chef = s.lengthBands[1].price, paring = s.lengthBands[0].price;
  await pg.goto(pathToFileURL(path.join(DIR, 'business/index.html')).href);
  const out = async () => (await pg.textContent('.est-out')).replace(/\s+/g, ' ').trim();

  await pg.fill('#est-b1', '2');
  const small = 2 * chef + s.pickup.fee;
  check('estimator charges pickup under the free threshold', (await out()).includes('$' + small), await out());

  await pg.fill('#est-b1', String(s.pickup.freeFromKnives));
  const gross = s.pickup.freeFromKnives * chef;
  const net = gross - gross * num(s.bundle.discount) / 100;
  const want = '$' + (net % 1 ? net.toFixed(2) : String(net));
  check('estimator drops the pickup fee and takes the discount', (await out()).includes(want), `${want} / ${await out()}`);

  await pg.selectOption('#q-often', 'Every two weeks');
  check('a fortnightly round is 26 a year, not 24',
    (await out()).includes('$' + Math.round(net * 26 / 12).toLocaleString('en-US')), await out());

  // Typed numbers, unlike tapped ones, can be anything. Whatever the page works the
  // figure out from has to be what the box shows.
  for (const [typed, shown] of [['-5', '0'], ['9999', '999'], ['3.7', '3']]) {
    await pg.fill('#est-b1', typed);
    await pg.waitForTimeout(100);
    const now = await pg.inputValue('#est-b1');
    check(`typing ${typed} into the estimator leaves ${shown} in the box`, now === shown, now);
  }
  await pg.fill('#est-b1', String(s.pickup.freeFromKnives));
  await pg.waitForTimeout(100);

  check('the estimate fills in the knife count for the quote',
    (await pg.inputValue('#q-knives')) === String(s.pickup.freeFromKnives), await pg.inputValue('#q-knives'));
  // The estimate itself has to travel with the quote: a chef who counted their knives and
  // read a figure should not have the email say only "about 10 knives".
  {
    const extra = await pg.evaluate(() => document.querySelector('form.quote').getAttribute('data-extra') || '');
    const figure = (await pg.innerText('.est-figure')).trim();
    check('the quote email will carry what was counted', extra.includes(`${s.pickup.freeFromKnives} \u00d7 `), extra);
    check('the quote email will carry the estimate shown', extra.includes('Site estimate: ' + figure), `${figure} | ${extra}`);
  }
  await pg.fill('#q-knives', '40');
  await pg.fill('#est-b0', String(paring > 0 ? 1 : 1));
  check('a hand-typed knife count is left alone', (await pg.inputValue('#q-knives')) === '40', await pg.inputValue('#q-knives'));
}

// place, and the script swaps them over. Check both halves of that on every page.
const ctx3 = await browser.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
const pg3 = await ctx3.newPage();
const htmlPages = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full);
    else if (e.name === 'index.html') htmlPages.push(full);
  }
})(DIR);
const visible = () => {
  const vis = (e) => { const s = getComputedStyle(e), b = e.getBoundingClientRect();
    return s.display !== 'none' && s.visibility !== 'hidden' && b.width > 0 && b.height > 0; };
  // A field in a form with no way to send it is as dead as a button that does nothing:
  // the mail-writing forms showed their inputs without the button that submits them.
  const stranded = [...document.querySelectorAll('form')].filter((f) => ![...f.querySelectorAll('button, input[type=submit]')].some(vis))
    .flatMap((f) => [...f.querySelectorAll('input, select, textarea')].filter((e) => vis(e) && !e.closest('[aria-hidden="true"]')).map((e) => e.id || e.name));
  return { dead: [...document.querySelectorAll('button')].filter(vis).map((e) => e.textContent.trim().slice(0, 30)),
           stranded,
           fallback: [...document.querySelectorAll('.no-js')].filter(vis).length };
};
for (const f of htmlPages) {
  await pg3.goto(pathToFileURL(f).href);
  const r = await pg3.evaluate(visible);
  check(`no dead buttons without scripting: ${path.relative(DIR, f)}`, r.dead.length === 0, r.dead.join(', '));
  check(`no fields without a way to send them, without scripting: ${path.relative(DIR, f)}`, r.stranded.length === 0, r.stranded.join(', '));
}
// The accessibility page promises that anything needing scripting is hidden until it
// works, "with a plain alternative in its place". The kitchen estimator was hidden with
// nothing in its place for two releases. Check both halves of that swap.
{
  await pg3.goto(pathToFileURL(path.join(DIR, 'business/index.html')).href);
  const r = await pg3.evaluate(() => ({
    est: !!document.querySelector('.est') && getComputedStyle(document.querySelector('.est')).display !== 'none',
    standIn: !!document.querySelector('.est-noscript') && getComputedStyle(document.querySelector('.est-noscript')).display !== 'none',
  }));
  check('without scripting the estimator is hidden', !r.est);
  check('without scripting something stands in for the estimator', r.standIn);
  await pg.goto(pathToFileURL(path.join(DIR, 'business/index.html')).href);
  await pg.waitForTimeout(120);
  const q = await pg.evaluate(() => getComputedStyle(document.querySelector('.est-noscript')).display);
  check('with scripting the stand-in gets out of the way', q === 'none', q);
}

// ...and with scripting on, the stand-in sentences get out of the way.
for (const f of htmlPages) {
  await pg.goto(pathToFileURL(f).href);
  await pg.waitForTimeout(80);
  const r = await pg.evaluate(visible);
  check(`no leftover no-script text: ${path.relative(DIR, f)}`, r.fallback === 0, String(r.fallback));
}

// A browser with no clipboard API. The ones inside other apps often have none, and a
// scanned QR code lands in one about as often as it lands in Safari or Chrome. "Email it to
// me instead" is no use when the order only exists inside the page, so it has to be put
// somewhere a thumb can reach it.
{
  const noClip = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await noClip.addInitScript(() => { try { Object.defineProperty(navigator, 'clipboard', { get: () => undefined }); } catch (e) {} });
  const np = await noClip.newPage();
  await np.goto(pathToFileURL(path.join(DIR, 'book/index.html')).href);
  await np.waitForTimeout(250);
  await np.locator('[data-id] .stepper button:last-child').nth(1).click();
  await np.fill('#od-name', 'Test Name');
  await np.fill('#od-reach', 'test@example.invalid');
  await np.waitForTimeout(120);
  await np.locator('[data-act="copy"]').click();
  await np.waitForTimeout(200);
  const box = np.locator('[data-order-text]');
  const shown = await box.count() ? await box.isVisible() : false;
  check('with no clipboard, the order is shown to copy by hand', shown);
  if (shown) {
    const text = await box.inputValue();
    check('the hand-copy box holds the whole order', /Estimated total/.test(text) && /Test Name/.test(text), text.slice(0, 60));
  }
  // The restaurant quote is the same button on the page worth the most per customer, and it
  // did nothing at all without a clipboard.
  const qp = await noClip.newPage();
  await qp.goto(pathToFileURL(path.join(DIR, 'business/index.html')).href);
  await qp.waitForTimeout(250);
  await qp.fill('#q-business', 'Test Kitchen');
  await qp.fill('#q-contact', 'chef@example.invalid');
  // Sending the form sets window.location to a mailto:, which in Firefox leaves a navigation
  // in flight that swallows the next driver click. The button is dispatched from inside the
  // page instead: the same click event reaches the same handler, without the driver waiting
  // on a navigation that will never finish.
  await qp.evaluate(() => document.querySelector('form.quote button[type=submit]').click());
  await qp.waitForTimeout(200);
  await qp.evaluate(() => document.querySelector('.quote-copy').click());
  await qp.waitForTimeout(200);
  const qbox = qp.locator('[data-quote-text]');
  const qshown = await qbox.count() ? await qbox.isVisible() : false;
  check('with no clipboard, the quote is shown to copy by hand', qshown);
  if (qshown) check('the quote box holds what was typed', /Test Kitchen/.test(await qbox.inputValue()));
  await qp.close();

  // "Remind me in 3 months" used to say "Reminder created" whether or not anything had
  // been. A browser that refuses the download now gets the date in words instead, which is
  // the part that is useful either way.
  const rp2 = await noClip.newPage();
  await rp2.addInitScript(() => { URL.createObjectURL = () => { throw new Error('blocked'); }; });
  await rp2.goto(pathToFileURL(path.join(DIR, 'care/index.html')).href);
  await rp2.waitForTimeout(200);
  await rp2.evaluate(() => document.querySelector('[data-remind]').click());
  await rp2.waitForTimeout(200);
  const rNote = await rp2.locator('[data-remind]').locator('xpath=..').locator('.small').innerText();
  check('a blocked calendar download still gives the date', /\d/.test(rNote) && !/Reminder created/.test(rNote), rNote);
  await rp2.close();
  await noClip.close();
}

// --- booking for real, through the backend ---
// With bookingEndpoint set, the Book page posts the booking instead of opening an email.
// The page is built with a made-up endpoint and every request to it is answered by
// backend/Code.gs itself, run in scripts/backend-sim.mjs: the same code the owner deploys.
// Two people try the same drop-off time; the second must be turned away, not double-booked.
if (ENGINE === 'chromium') {
  const { execFileSync } = await import('node:child_process');
  const os = await import('node:os');
  const { makeBackend } = await import('./backend-sim.mjs');
  const tmpB = fs.mkdtempSync(path.join(os.tmpdir(), 'sw-booking-'));
  const real = JSON.parse(fs.readFileSync(path.resolve(process.env.SITE_JSON || 'data/site.json'), 'utf8'));
  const ENDPOINT = 'https://script.google.com/macros/s/TEST/exec';
  fs.writeFileSync(path.join(tmpB, 'site.json'), JSON.stringify({ ...real, bookingEndpoint: ENDPOINT }));
  execFileSync(process.execPath, [path.resolve('src/build.mjs')], { env: { ...process.env, OFFLINE: '1', SITE_JSON: path.join(tmpB, 'site.json'), OUT_DIR: path.join(tmpB, 'out'), NO_PDFS: '1' }, stdio: 'ignore' });
  const be = makeBackend();
  const bctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await bctx.route(ENDPOINT + '**', async (route) => {
    const req = route.request();
    const q = Object.fromEntries(new URL(req.url()).searchParams);
    const res = req.method() === 'POST' ? be.post(req.postData() || '') : be.get(q);
    await route.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(res) });
  });
  // Two visitors open the page at the same time and pick the same drop-off time.
  const prepare = async (name) => {
    const bp = await bctx.newPage();
    await bp.goto(pathToFileURL(path.join(tmpB, 'out', 'book/index.html')).href);
    await bp.waitForTimeout(300);
    await bp.$eval('[aria-label="One more: Knife, 5½ to 9 in"]', (e) => e.click());
    await bp.$eval('input[value=drop-off]', (e) => e.click());
    await bp.$eval('.when-days .chip', (e) => e.click());
    await bp.$eval('.when-times .chip', (e) => e.click());
    await bp.fill('#od-name', name);
    await bp.fill('#od-reach', name.toLowerCase() + '@example.com');
    return bp;
  };
  const submit = async (bp) => {
    const before = bp.url();
    await bp.$eval('[data-act="book"]', (e) => e.click());
    await bp.waitForTimeout(500);
    const done = await bp.evaluate(() => { const n = document.querySelector('.order-done'); return n && !n.hidden ? n.innerText.replace(/\s+/g, ' ') : ''; });
    return { done, said: (await bp.textContent('#order')).replace(/\s+/g, ' '), left: bp.url() !== before };
  };
  const sam = await prepare('Sam'), lee = await prepare('Lee');
  const first = await submit(sam);
  check('a booking through the backend is confirmed on the page', /Booked/.test(first.done) && /SW-\d{4}/.test(first.done), first.done || first.said.slice(-200));
  check('it never opens the email app', !first.left);
  const rows = be.sheets.Bookings ? be.sheets.Bookings.rows.length - 1 : 0;
  check('the booking is written to the sheet', rows === 1, String(rows));
  check('the owner and the customer are both emailed', be.outbox.length === 2, be.outbox.map((m) => m.to).join(', '));
  const second = await submit(lee);
  check('the same time cannot be booked twice', !second.done && /booked that time a moment ago/.test(second.said), second.said.slice(-300));
  check('and the taken time is marked on the page', await lee.$eval('.when-times .chip', (e) => e.getAttribute('aria-disabled') === 'true'));
  // Somebody arriving later sees it taken before they pick it.
  const later = await bctx.newPage();
  await later.goto(pathToFileURL(path.join(tmpB, 'out', 'book/index.html')).href);
  await later.waitForTimeout(400);
  await later.$eval('input[value=drop-off]', (e) => e.click());
  check('a later visitor sees the time as taken', await later.$eval('.when-times .chip', (e) => e.getAttribute('aria-disabled') === 'true'));
  await bctx.close();
  fs.rmSync(tmpB, { recursive: true, force: true });
}

await browser.close();
if (fails.length) {
  console.error(`${fails.length} problem(s):\n  - ${fails.join('\n  - ')}`);
  process.exit(1);
}
console.log(`OK (${ENGINE}): ruler, order builder, order email, printable PDFs and the quote form all behave`);
