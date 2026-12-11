// Fails (exit 1) if a drawing runs off the side of the window at any common width,
// or if any page pushes sideways when text is enlarged to 150% or 200%.
// The usual overflow test can't catch this: the hero sets overflow:hidden, so a
// knife with its tip cut off still reports a clean scrollWidth. Found exactly that
// bug between 1241 and 1330px, where a media query stopped about 90px too early.
// Run: `node scripts/check-graphics.mjs [dir]`  (defaults to dist-offline)
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { chromium, webkit, firefox } from 'playwright';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR = path.resolve(process.argv[2] || 'dist-offline');
const PAGES = ['index.html', 'sharpening/index.html', 'book/index.html', 'how-it-works/index.html'];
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
    // A price band's range has to stay inside its own box. The narrow bands are tight
    // enough that rewording one, or a new band, would quietly spill it over the divider.
    const spill = await page.evaluate(() => {
      const out = [];
      for (const g of document.querySelectorAll('.r-svg:not([style*="display: none"]) .r-band')) {
        const box = g.querySelector('rect'), text = g.querySelector('.r-label');
        if (!text || !box) continue;
        const b = box.getBoundingClientRect(), t = text.getBoundingClientRect();
        if (b.width === 0 || t.width === 0) continue;
        if (t.width > b.width - 4) out.push(`"${text.textContent}" is ${Math.round(t.width)}px in a ${Math.round(b.width)}px band`);
      }
      return out;
    });
    for (const o of spill) problems.push(`${p} at ${w}px: ${o}`);
    // The stage plates are drawn from the shared knife geometry with an overlay on top,
    // so moving a tag or a stone a few units can push it outside the frame, where it is
    // silently clipped rather than wrong. Compare each drawing's bounds with its viewBox.
    const outside = await page.evaluate(() => {
      const out = [];
      for (const svg of document.querySelectorAll('.sk')) {
        const v = svg.viewBox.baseVal, g = svg.getBBox();
        if (!g.width) continue;
        const over = [
          g.x < v.x - 1 && `${Math.round(v.x - g.x)}px past the left`,
          g.y < v.y - 1 && `${Math.round(v.y - g.y)}px past the top`,
          g.x + g.width > v.x + v.width + 1 && `${Math.round(g.x + g.width - v.x - v.width)}px past the right`,
          g.y + g.height > v.y + v.height + 1 && `${Math.round(g.y + g.height - v.y - v.height)}px past the bottom`,
        ].filter(Boolean);
        if (over.length) out.push(`a stage drawing runs ${over.join(' and ')} of its frame`);
      }
      return out;
    });
    for (const o of outside) problems.push(`${p} at ${w}px: ${o}`);
  }
  await page.close();
}
// Content that arrives after the first paint pushes the rest of the page down, which
// on a phone means tapping the wrong thing. The order builder used to score 0.70 here —
// the whole knife list appeared at once. The pages now measure between 0.00 and 0.10,
// bouncing around with the timing of the font swap, so the gate is Google's 0.25 "poor"
// line: it catches a regression of the kind above without failing on that noise.
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(`window.__cls = 0;
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; })
      .observe({ type: 'layout-shift', buffered: true });`);
  const page = await ctx.newPage();
  for (const p of ['index.html', 'sharpening/index.html', 'book/index.html', 'business/index.html', 'how-it-works/index.html']) {
    await page.goto(pathToFileURL(path.join(DIR, p)).href);
    await page.waitForTimeout(1200);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2));
    await page.waitForTimeout(500);
    const cls = await page.evaluate(() => window.__cls);
    if (cls > 0.25) problems.push(`${p}: the layout shifts ${cls.toFixed(2)} after it loads (0.25 is the gate) — something arrives late and pushes the page`);
  }
  await ctx.close();
}

const TEXT_PAGES = ['index.html', 'sharpening/index.html', 'book/index.html', 'faq/index.html',
  'contact/index.html', 'business/index.html', 'care/index.html', 'how-it-works/index.html',
  'about/index.html', 'terms/index.html', 'privacy/index.html', 'accessibility/index.html', 'print/index.html'];

// Printing turns the dark bands white but leaves their text whatever colour it was, so
// pale type becomes a ghost on paper. That is how the hero's three facts — the price,
// Every check in this suite finds its subject with a selector, and a selector that matches
// nothing passes quietly: the loop runs zero times and the run comes back green. Rename a
// class and a check stops checking without ever saying so. These are the selectors the
// rest of the suite depends on; each one has to find something.
{
  const expect = [
    ['.sk', 'how-it-works/index.html'],
    ['.r-svg:not([style*="display: none"]) .r-band', 'sharpening/index.html'],
    ['.order-method label', 'book/index.html'],
    ['.order-row', 'book/index.html'],
    ['.stepper button', 'book/index.html'],
    ['[data-spoken]', 'book/index.html'],
    ['[data-fee="pickup"]', 'book/index.html'],
    ['.order-resumed', 'book/index.html'],
    ['label[for]', 'book/index.html'],
    ['.ef-pair', 'care/index.html'],
    ['.stages li', 'how-it-works/index.html'],
    ['.est', 'business/index.html'],
    ['.no-js', 'business/index.html'],
    ['.print-index a[download]', 'print/index.html'],
    ['.tab p', 'print/flyer/index.html'],
    ['.br-tick', 'print/blade-ruler/index.html'],
    ['.sheet', 'print/flyer/index.html'],
  ];
  const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
  let at = '';
  for (const [sel, file] of expect) {
    if (file !== at) { await page.goto(pathToFileURL(path.join(DIR, file)).href); await page.waitForTimeout(80); at = file; }
    const n = await page.evaluate((s) => document.querySelectorAll(s).length, sel);
    if (!n) problems.push(`${file}: nothing matches "${sel}" any more, so whichever check looks for it is now passing without looking at anything`);
  }
  await page.close();
}

// Somebody who has asked their system for more contrast should get it. Measure every bit
// of text against the background actually behind it, and require AAA — 7:1 — rather than
// the 4.5:1 the ordinary design clears, since more contrast is the whole point of asking.
{
  const page = await browser.newPage({ viewport: { width: 1100, height: 1000 } });
  await page.emulateMedia({ contrast: 'more' });
  for (const p of ['index.html', 'sharpening/index.html', 'book/index.html', 'business/index.html', 'contact/index.html']) {
    await page.goto(pathToFileURL(path.join(DIR, p)).href);
    await page.waitForTimeout(200);
    const faint = await page.evaluate(() => {
      const lum = (c) => {
        const [r, g, b] = c.map((v) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const rgb = (v) => (v.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
      const behind = (el) => {
        for (let n = el; n && n !== document.documentElement; n = n.parentElement) {
          const c = getComputedStyle(n).backgroundColor;
          const m = c.match(/[\d.]+/g);
          if (m && (m[3] === undefined || Number(m[3]) > 0.5)) return rgb(c);
        }
        return [250, 248, 244];
      };
      const out = [];
      for (const el of document.querySelectorAll('p,li,dt,dd,figcaption,small,span.order-note')) {
        if (!el.offsetParent) continue;
        const txt = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join('');
        if (txt.length < 8) continue;
        const st = getComputedStyle(el);
        const m = st.color.match(/[\d.]+/g);
        if (!m || (m[3] !== undefined && Number(m[3]) < 0.5)) continue;
        const [a1, b1] = [lum(rgb(st.color)), lum(behind(el))].sort((x, y) => y - x);
        const ratio = (a1 + 0.05) / (b1 + 0.05);
        // The guidelines set a lower bar for large text, and keep it at AAA: 4.5:1 from
        // 24px, or from 18.66px when it is bold.
        const px = parseFloat(st.fontSize);
        const big = px >= 24 || (px >= 18.66 && Number(st.fontWeight) >= 700);
        const want = big ? 4.5 : 7;
        if (ratio < want) out.push(`${st.color} is ${ratio.toFixed(1)}:1, wanted ${want}:1 — "${txt.slice(0, 34)}"`);
      }
      return [...new Set(out)].slice(0, 4);
    });
    for (const f of faint) problems.push(`${p} with more contrast asked for: ${f}`);
  }
  await page.emulateMedia({ contrast: null });
  await page.close();
}

// the turnaround and the free redo — printed at #b8b2a6 on white. Every background in
// print resolves light, so any text colour short of 4.5:1 against white is a problem.
{
  const page = await browser.newPage({ viewport: { width: 1100, height: 1000 } });
  await page.emulateMedia({ media: 'print' });
  for (const p of TEXT_PAGES.concat(['review/index.html', '404.html'])) {
    await page.goto(pathToFileURL(path.join(DIR, p)).href);
    await page.waitForTimeout(200);
    const faint = await page.evaluate(() => {
      const lum = (c) => {
        const [r, g, b] = c.map((v) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const out = [];
      for (const el of document.querySelectorAll('h1,h2,h3,p,li,dt,dd,span,strong,a,figcaption,small')) {
        if (!el.offsetParent && getComputedStyle(el).position !== 'fixed') continue;
        const txt = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join('');
        if (txt.length < 3) continue;
        const m = getComputedStyle(el).color.match(/[\d.]+/g);
        if (!m) continue;
        if (m[3] !== undefined && Number(m[3]) < 0.5) continue;
        const ratio = 1.05 / (lum(m.slice(0, 3).map(Number)) + 0.05);
        if (ratio < 4.5) out.push(`${getComputedStyle(el).color} on paper is ${ratio.toFixed(1)}:1 — "${txt.slice(0, 30)}"`);
      }
      return [...new Set(out)].slice(0, 5);
    });
    for (const f of faint) problems.push(`${p} printed: ${f}`);
  }
  await page.close();
}

// The blade ruler is only worth printing if it is exactly to scale. A CSS inch is 96px
// by definition and Chrome carries that into the PDF, so measuring the rule here is the
// same as measuring the paper: rendering the PDF at 300dpi puts the 0 and 9 ticks
// 2700px apart, which is 9.0000in. A stray padding in px, or a zoom rule that leaked
// out of a screen media query, would quietly make the sheet lie.
{
  const page = await browser.newPage({ viewport: { width: 1400, height: 1000 } });
  await page.goto(pathToFileURL(path.join(DIR, 'print/blade-ruler/index.html')).href);
  await page.waitForTimeout(200);
  const r = await page.evaluate(() => {
    const out = [];
    for (const rule of document.querySelectorAll('.br-rule')) {
      const t = [...rule.querySelectorAll('.br-tick')];
      if (t.length < 2) continue;
      const a = t[0].getBoundingClientRect().left, b = t[t.length - 1].getBoundingClientRect().left;
      out.push({ inches: (b - a) / 96, ticks: t.length });
    }
    return out;
  });
  if (!r.length) problems.push('print/blade-ruler: no rule to measure');
  for (const { inches, ticks } of r) {
    if (Math.abs(inches - 9) > 0.01) problems.push(`print/blade-ruler: a rule measures ${inches.toFixed(3)}in end to end, not 9in — the sheet would print to the wrong scale`);
    if (ticks !== 37) problems.push(`print/blade-ruler: a rule has ${ticks} ticks, not the 37 a quarter-inch scale from 0 to 9 needs`);
  }
  // The numerals have to sit inside the rule and stand upright. Centred on their ticks, the
  // 0 and the 9 straddled the rule's own ends, the strip's row sat on its bottom border, and
  // all of them were slanted because the element they are written in is italic by default.
  const nums = await page.evaluate(() => {
    const out = [];
    for (const rule of document.querySelectorAll('.br-rule')) {
      // the frame is the rule's ::before, which may be drawn wider than the rule itself
      const rr = rule.getBoundingClientRect(), fs = getComputedStyle(rule, '::before');
      const box = { left: rr.left + (parseFloat(fs.left) || 0), right: rr.right - (parseFloat(fs.right) || 0), top: rr.top, bottom: rr.bottom };
      for (const n of rule.querySelectorAll('.br-num')) {
        const r = n.getBoundingClientRect();
        if (r.left < box.left + 1 || r.right > box.right - 1 || r.bottom > box.bottom - 1 || r.top < box.top + 1) out.push(`the "${n.textContent}" crosses the rule's border`);
        if (getComputedStyle(n).fontStyle !== 'normal') out.push(`the "${n.textContent}" is set in italics`);
      }
    }
    return [...new Set(out)];
  });
  for (const n of nums) problems.push(`print/blade-ruler: ${n}`);
  await page.close();
}

// A printable's preview page is a paper sheet shown on a screen, and a Letter sheet is
// 816px across before anything else — 1056 for a landscape one. On a phone that scrolls
// sideways unless the page scales itself down, which is easy to forget on a new sheet.
{
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  for (const dir of fs.readdirSync(path.join(DIR, 'print'), { withFileTypes: true })) {
    if (!dir.isDirectory()) continue;
    await page.goto(pathToFileURL(path.join(DIR, 'print', dir.name, 'index.html')).href);
    await page.waitForTimeout(150);
    const over = await page.evaluate(() => Math.round(document.documentElement.scrollWidth - document.documentElement.clientWidth));
    if (over > 1) problems.push(`print/${dir.name}/index.html scrolls ${over}px sideways on a 390px screen`);
  }
  await page.close();
}

// Several printables pin a footer to the bottom of the sheet with position:absolute,
// which takes it out of the flow: add a line of copy above and the content slides under
// the footer instead of pushing it down. Nothing about the page looks wrong until you
// read the PDF. Require a visible gap.
for (const dir of fs.readdirSync(path.join(DIR, 'print'), { withFileTypes: true }).filter((d) => d.isDirectory())) {
  const p = `print/${dir.name}/index.html`;
  const page = await browser.newPage({ viewport: { width: 1000, height: 1500 } });
  await page.goto(pathToFileURL(path.join(DIR, p)).href);
  await page.waitForTimeout(250);
  const worst = await page.evaluate(() => {
    const foot = document.querySelector('.foot, .pl-foot, .ks-foot, .br-foot');
    if (!foot) return null;
    const f = foot.getBoundingClientRect();
    let out = null;
    for (const el of foot.parentElement.children) {
      if (el === foot) continue;
      const r = el.getBoundingClientRect();
      if (!r.height) continue;
      const gap = f.top - r.bottom;
      if (!out || gap < out.gap) out = { cls: el.className || el.tagName, gap: Math.round(gap) };
    }
    return out;
  });
  if (worst && worst.gap < 8) problems.push(`${p}: .${worst.cls} comes within ${worst.gap}px of the footer pinned to the bottom of the sheet`);
}

// People print the prices page. A heading stranded at the foot of a sheet with its
// section overleaf reads as a mistake in the document, and the browser only avoids it if
// the print stylesheet asks. Paginate the page for real and look at what each sheet ends
// on.
// Reading a PDF back needs poppler (pdfinfo, pdftotext), which is here but is not on the
// GitHub runner, and the workflow that runs these checks isn't mine to change. So the
// check runs wherever the tools exist and says plainly when it has stood down, rather
// than failing a build over a missing utility.
const hasPoppler = (() => {
  try { execFileSync('pdfinfo', ['-v'], { stdio: 'ignore' }); return true; } catch { return false; }
})();
if (!hasPoppler) console.log('  (skipped the printed-page check: pdfinfo and pdftotext are not installed here)');
if (hasPoppler) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 1000 } });
  for (const f of ['sharpening/index.html', 'faq/index.html', 'how-it-works/index.html', 'care/index.html', 'book/index.html', 'business/index.html']) {
    await page.goto(pathToFileURL(path.join(DIR, f)).href);
    await page.evaluate(() => document.fonts.ready);
    if (f === 'business/index.html') {
      // Paper is a browser with scripting off: the interactive pieces give way to the
      // sentences written for somebody who hasn't got it, rather than printing a
      // dropdown that says "Choose one".
      await page.emulateMedia({ media: 'print' });
      const r = await page.evaluate(() => {
        const vis = (sel) => { const e = document.querySelector(sel); return !!e && getComputedStyle(e).display !== 'none'; };
        return { est: vis('.est'), standIn: vis('.est-noscript'), field: vis('form[data-mailto] .f'), sentence: vis('form[data-mailto] .no-js') };
      });
      if (r.est) problems.push('business printed: the estimator is on the page, where nobody can type in it');
      if (!r.standIn) problems.push('business printed: nothing stands in for the estimator');
      if (r.field) problems.push('business printed: the quote form fields are on the page');
      if (!r.sentence) problems.push('business printed: nothing says how to ask for a quote');
      await page.emulateMedia({ media: null });
    }
    if (f === 'book/index.html') {
      // An empty builder prints nothing worth looking at: put an order in it first.
      const rows = await page.$$('.order-row');
      for (let k = 0; k < 3; k++) await rows[1].$eval('.stepper button:last-of-type', (e) => e.click());
      await page.fill('#od-name', 'Pat');
      await page.evaluate(() => document.activeElement.blur());
      await page.waitForTimeout(120);
      const printed = await page.evaluate(() => {
        const vis = (sel) => { const e = document.querySelector(sel); return !!e && getComputedStyle(e).display !== 'none'; };
        return { steppers: vis('.stepper button'), summary: vis('.order-side'), empty: [...document.querySelectorAll('.order-row:not(.is-on)')].some((e) => getComputedStyle(e).display !== 'none') };
      });
      // Measured under print rules below; these are the screen values, kept for contrast.
      await page.emulateMedia({ media: 'print' });
      const p2 = await page.evaluate(() => {
        const vis = (sel) => { const e = document.querySelector(sel); return !!e && getComputedStyle(e).display !== 'none'; };
        return { steppers: vis('.stepper button'), summary: vis('.order-side'), empty: [...document.querySelectorAll('.order-row:not(.is-on)')].some((e) => getComputedStyle(e).display !== 'none') };
      });
      if (!printed.steppers || !printed.summary) problems.push('book: the order builder is not showing its controls or summary on screen');
      if (p2.steppers) problems.push('book printed: the + and − buttons are on the slip');
      if (!p2.summary) problems.push('book printed: the order summary is missing from the slip');
      if (p2.empty) problems.push('book printed: rows with no knives in them are on the slip');
      await page.emulateMedia({ media: null });
    }
    const heads = await page.evaluate(() => [...document.querySelectorAll('h1, h2, h3')]
      .map((h) => h.textContent.trim().replace(/\s+/g, ' ')).filter((t) => t.length > 2));
    // Real browsers fire this before they paginate; page.pdf() does not, and the page
    // uses it to open every collapsed question so the answers print with them.
    await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
    const pdf = path.join(os.tmpdir(), 'sotera-print-' + path.dirname(f).replace(/\W/g, '') + '.pdf');
    await page.pdf({ path: pdf, format: 'Letter', printBackground: true });
    const pages = Number((execFileSync('pdfinfo', [pdf], { encoding: 'utf8' }).match(/^Pages:\s+(\d+)/m) || [])[1] || 0);
    for (let n = 1; n < pages; n++) {
      const text = execFileSync('pdftotext', ['-f', String(n), '-l', String(n), pdf, '-'], { encoding: 'utf8' });
      const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
      const last = lines[lines.length - 1];
      if (last && heads.includes(last)) problems.push(`${f}: printed page ${n} of ${pages} ends on the heading "${last}", with its section overleaf`);
    }
    fs.rmSync(pdf, { force: true });
  }
  await page.close();
}

// The rule above measures the ruler end to end and counts its ticks, which a scale that is
// nine inches long but unevenly divided would pass. Three more things have to hold for the
// sheet to be worth printing. Every inch mark has to sit one inch — 96px — from the last
// one, on the sheet's ruler and on the cut-out strip. The check square, which is the only
// way to tell your printer shrank the page, has to be exactly an inch. And the price bands
// drawn along the scale have to end on the inch their band actually ends at in
// data/site.json, or the sheet quotes a price at the wrong blade length — which is the
// whole job of the sheet, done wrong, on paper, in somebody's hand.
{
  const rp = await browser.newPage({ viewport: { width: 1100, height: 900 } });
  await rp.emulateMedia({ media: 'print' });
  const sheet = path.join(DIR, 'print/blade-ruler/index.html');
  if (fs.existsSync(sheet)) {
    await rp.goto(pathToFileURL(sheet).href);
    await rp.waitForTimeout(250);
    const bands = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/site.json'), 'utf8')).lengthBands;
    const found = await rp.evaluate(() => {
      const mid = (el) => { const r = el.getBoundingClientRect(); return r.left + r.width / 2; };
      // The strip carries a second copy of the same ruler, so measure each by its own root
      // rather than by a selector that matches both.
      const marks = (root) => !root ? [] : [...root.querySelectorAll('.br-num')]
        .map((n) => ({ n: Number(n.textContent.trim()), x: mid(n) }))
        .filter((m) => Number.isFinite(m.n))
        .sort((a, b) => a.x - b.x);
      const gaps = (root) => { const m = marks(root); return m.slice(1).map((v, i) => ({ from: m[i].n, px: v.x - m[i].x })); };
      const zeroEl = [...document.querySelectorAll('.br-rule .br-num')].find((n) => n.textContent.trim() === '0');
      const zero = zeroEl ? mid(zeroEl) : null;
      const sq = document.querySelector('.br-check');
      const sqr = sq && sq.getBoundingClientRect();
      return {
        rule: gaps(document.querySelector('.br-rule')),
        strip: gaps(document.querySelector('.br-strip')),
        lastMark: Math.max(0, ...marks(document.querySelector('.br-rule')).map((m) => m.n)),
        square: sqr ? { w: sqr.width, h: sqr.height } : null,
        bands: zero === null ? [] : [...document.querySelectorAll('.br-band')].map((b) => {
          const r = b.getBoundingClientRect();
          return { from: (r.left - zero) / 96, to: (r.right - zero) / 96 };
        }),
      };
    });
    for (const [which, list] of [['ruler', found.rule], ['cut-out strip', found.strip]]) {
      if (!list.length) { problems.push(`print/blade-ruler: the ${which} has no inch marks to measure`); continue; }
      for (const g of list) {
        if (Math.abs(g.px - 96) > 0.6) problems.push(`print/blade-ruler: on the ${which}, ${g.from} in to ${g.from + 1} in measures ${(g.px / 96).toFixed(3)} in on paper — the sheet is printed at actual size and used to price a blade`);
      }
    }
    if (!found.square) problems.push('print/blade-ruler: the one-inch check square is gone, so nobody can tell whether their printer shrank the sheet');
    else for (const [side, v] of [['wide', found.square.w], ['tall', found.square.h]]) {
      if (Math.abs(v - 96) > 0.6) problems.push(`print/blade-ruler: the check square is ${(v / 96).toFixed(3)} in ${side}, and it is the one thing on the sheet that has to be exactly an inch`);
    }
    // Each band should start where the last one ended and end at its own `to`, clipped to
    // however much ruler fits on the paper.
    let start = 0;
    found.bands.forEach((b, i) => {
      const want = bands[i];
      if (!want) return;
      if (Math.abs(b.from - start) > 0.05) problems.push(`print/blade-ruler: the ${want.label} band starts at ${b.from.toFixed(2)} in on the scale, not ${start} in`);
      // The last band runs off the end of the paper, so it only has to reach the end of the
      // ruler; the ones before it have to stop exactly where their price stops.
      if (want.to <= found.lastMark) {
        if (Math.abs(b.to - want.to) > 0.05) problems.push(`print/blade-ruler: the ${want.label} band ends at ${b.to.toFixed(2)} in on the scale, and data/site.json says that band runs to ${want.to} in`);
      } else if (b.to < found.lastMark - 0.05) {
        problems.push(`print/blade-ruler: the ${want.label} band stops at ${b.to.toFixed(2)} in, short of the ${found.lastMark} in mark, so part of the ruler is priced at nothing`);
      }
      start = want.to;
    });
  }

  // The card sheet is ten business cards on one Letter page, to cut out with scissors. A US
  // card is 3.5 x 2in; a grid that drifted would give the owner ten cards that don't fit a
  // card holder, and the only way to find out is to cut one out.
  const cs = path.join(DIR, 'print/card-sheet/index.html');
  if (fs.existsSync(cs)) {
    await rp.goto(pathToFileURL(cs).href);
    await rp.waitForTimeout(250);
    const cards = await rp.evaluate(() => [...document.querySelectorAll('.cards > *')]
      .map((c) => { const r = c.getBoundingClientRect(); return { w: r.width, h: r.height }; }));
    if (cards.length !== 10) problems.push(`print/card-sheet: ${cards.length} cards on the sheet, not the ten the printables index promises`);
    for (const c of cards) {
      if (Math.abs(c.w - 3.5 * 96) > 0.6 || Math.abs(c.h - 2 * 96) > 0.6) {
        problems.push(`print/card-sheet: a card is ${(c.w / 96).toFixed(3)} x ${(c.h / 96).toFixed(3)} in, and a business card is 3.5 x 2in`);
        break;
      }
    }
  }
  await rp.close();
}

// Fonts on the first screen. A face the first screen needs and the page hasn't preloaded is
// discovered only after the stylesheet parses, so the text draws in a fallback and jumps
// when the real one lands — six figures beside the hero did exactly that, because only two
// of the three faces they use were preloaded. The other way round is waste: a file fetched
// at high priority for text nobody has scrolled to yet. Both are failures here. The Hanken
// weights all come out of one variable file, so this compares files rather than faces.
{
  const fp = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const FILE = (fam, weight) => fam.startsWith('Spectral')
    ? `spectral-${Number(weight) <= 350 ? 300 : 400}.woff2`
    : fam.startsWith('Hanken') ? 'hanken-grotesk.woff2' : null;
  for (const rel of PAGES.concat(['care/index.html', 'faq/index.html', 'about/index.html', 'contact/index.html', 'business/index.html'])) {
    const file = path.join(DIR, rel);
    if (!fs.existsSync(file)) continue;
    const html = fs.readFileSync(file, 'utf8');
    const preloaded = new Set([...html.matchAll(/<link rel="preload" href="[^"]*?\/([^/"]+\.woff2)"/g)].map((m) => m[1]));
    if (!preloaded.size) continue;   // the offline copy inlines its fonts and preloads none
    const needed = new Set();
    for (const w of [390, 1280]) {
      await fp.setViewportSize({ width: w, height: w === 390 ? 844 : 900 });
      await fp.goto(pathToFileURL(file).href);
      await fp.waitForTimeout(200);
      const faces = await fp.evaluate(() => {
        const out = [];
        for (const el of document.querySelectorAll('*')) {
          const b = el.getBoundingClientRect();
          if (b.top > innerHeight || b.bottom < 0 || !b.height) continue;
          if (!el.firstChild || el.firstChild.nodeType !== 3 || !el.textContent.trim()) continue;
          const cs = getComputedStyle(el);
          out.push([cs.fontFamily.split(',')[0].replace(/['"]/g, ''), cs.fontWeight]);
        }
        return out;
      });
      for (const [fam, weight] of faces) { const f = FILE(fam, weight); if (f) needed.add(f); }
    }
    for (const f of needed) if (!preloaded.has(f)) problems.push(`${rel}: the first screen is set in ${f} and the page doesn't preload it, so that text lands in a fallback and jumps when the real one arrives`);
    for (const f of preloaded) if (!needed.has(f)) problems.push(`${rel}: preloads ${f} at high priority and nothing on the first screen is set in it`);
  }
  await fp.close();
}

// How big each QR code actually is on paper. check-qr proves the codes carry the right
// address; this proves a phone can read them. A code's reliability is set by the size of one
// module, and the sheets put the same 29-module code in boxes from a third of an inch to an
// inch and a half. The tear-off tabs on the flyer had modules of 0.44mm — the code anyone is
// most likely to scan, pulled out of a pocket, often off a photocopy, and the first thing a
// cheap printer's dot gain takes away. Half a millimetre is the practical floor for a phone
// camera, so that is the line.
{
  const qp = await browser.newPage({ viewport: { width: 1200, height: 1600 } });
  await qp.emulateMedia({ media: 'print' });
  const modulesOf = (file) => {
    const src = path.join(DIR, 'assets/qr', path.basename(file));
    if (!fs.existsSync(src)) return null;
    const m = fs.readFileSync(src, 'utf8').match(/viewBox="0 0 (\d+) \d+"/);
    return m ? Number(m[1]) : null;
  };
  for (const dirent of fs.readdirSync(path.join(DIR, 'print'), { withFileTypes: true }).filter((d) => d.isDirectory())) {
    const rel = `print/${dirent.name}/index.html`;
    await qp.goto(pathToFileURL(path.join(DIR, rel)).href);
    await qp.waitForTimeout(180);
    const codes = await qp.evaluate(() => [...document.querySelectorAll('img[src*="/qr/"]')].map((el) => {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      const pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
      const border = parseFloat(cs.borderLeftWidth) + parseFloat(cs.borderRightWidth);
      return { src: el.getAttribute('src'), box: r.width, inner: r.width - (cs.boxSizing === 'border-box' ? pad + border : 0) };
    }));
    const seen = new Set();
    for (const c of codes) {
      if (c.box < 4) continue;
      const mods = modulesOf(c.src);
      if (!mods) continue;
      const mm = (c.inner / 96) * 25.4 / mods;
      const key = c.src + Math.round(mm * 100);
      if (seen.has(key)) continue;
      seen.add(key);
      if (mm < 0.5) problems.push(`${rel}: a ${mods}-module QR code prints with ${mm.toFixed(2)}mm modules (${((c.inner / 96) * 25.4).toFixed(1)}mm across) — under the half a millimetre a phone camera needs, so it may not scan off paper`);
    }
  }
  await qp.close();
}

// Lines drawn on the knife that aren't on the knife. The hero blade carries four marks on
// top of its outline — the spine highlight, the sheen, the grind line, the lit edge — and
// each is its own path. Reshaping the blade left the spine highlight as a straight line
// across a blade that now tapers, so it hung in the air past the point where the steel fell
// away beneath it: a hairline floating off the tip, on the first screen of the home page.
// Nothing measured it, because nothing was clipped, nothing overflowed and nothing moved.
// Every mark now has to sit inside the blade's own outline, or on it.
{
  const kp = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await kp.goto(pathToFileURL(path.join(DIR, 'index.html')).href);
  await kp.waitForTimeout(250);
  const stray = await kp.evaluate(() => {
    const svg = document.querySelector('.hero-knife');
    if (!svg) return ['there is no hero knife to check'];
    const blade = svg.querySelector('.hk-blade');
    if (!blade) return ['the hero knife has no blade path'];
    const out = [];
    for (const cls of ['hk-spine', 'hk-sheen', 'hk-bevel', 'hk-edge']) {
      const el = svg.querySelector('.' + cls);
      if (!el) { out.push(`.${cls} is gone from the hero knife`); continue; }
      const len = el.getTotalLength();
      let worst = 0;
      for (let i = 0; i <= 40; i++) {
        const pt = el.getPointAtLength((len * i) / 40);
        const p = new DOMPoint(pt.x, pt.y);
        if (blade.isPointInFill(p) || blade.isPointInStroke(p)) continue;
        // how far outside: walk up towards the blade until it is inside
        let d = 0;
        while (d < 12 && !blade.isPointInFill(new DOMPoint(pt.x, pt.y + d)) && !blade.isPointInFill(new DOMPoint(pt.x, pt.y - d))) d += 0.5;
        worst = Math.max(worst, d);
      }
      if (worst > 1.5) out.push(`.${cls} runs up to ${worst.toFixed(1)} units outside the blade it is drawn on`);
    }
    return out;
  });
  for (const t of stray) problems.push(`index.html: ${t}`);

  // The same rule for the other two knives the site draws: the one on the ruler, which has
  // to keep its marks on a blade that changes length as the slider moves, and the four on
  // How it works, which are the same drawing with a tag, a stone, a sheet of paper and a
  // wrap laid over them.
  for (const [rel, body, marks] of [
    ['sharpening/index.html', '.r-blade', ['.r-bevel', '.r-edge']],
    ['how-it-works/index.html', '.sk-blade', ['.sk-bevel', '.sk-edge']],
  ]) {
    await kp.goto(pathToFileURL(path.join(DIR, rel)).href);
    await kp.waitForTimeout(250);
    const out = await kp.evaluate(([body, marks]) => {
      const res = [];
      for (const svg of document.querySelectorAll('svg')) {
        const blade = svg.querySelector(body);
        if (!blade || !blade.getTotalLength) continue;
        if (!svg.getClientRects().length) continue;
        for (const sel of marks) {
          for (const el of svg.querySelectorAll(sel)) {
            const len = el.getTotalLength();
            if (!len) continue;
            let worst = 0;
            for (let i = 0; i <= 30; i++) {
              const pt = el.getPointAtLength((len * i) / 30);
              const p = new DOMPoint(pt.x, pt.y);
              if (blade.isPointInFill(p) || blade.isPointInStroke(p)) continue;
              let d = 0;
              while (d < 12 && !blade.isPointInFill(new DOMPoint(pt.x, pt.y + d)) && !blade.isPointInFill(new DOMPoint(pt.x, pt.y - d))) d += 0.5;
              worst = Math.max(worst, d);
            }
            if (worst > 1.5) res.push(`${sel} runs up to ${worst.toFixed(1)} units outside ${body}`);
          }
        }
      }
      return [...new Set(res)];
    }, [body, marks]);
    for (const t of out) problems.push(`${rel}: ${t}`);
  }
  await kp.close();
}

// Prose that drifts apart. The About page's layout was built around a portrait, and with no
// portrait set every paragraph became a grid item of its own: the text was all there, in the
// right order, nothing overflowed and nothing was clipped, so every check passed — and the
// page was a scatter of paragraphs with a hundred and fifty pixels of nothing between them.
// A layout that only holds together when an optional setting is filled in will come apart
// again, so the symptom is checked rather than the cause: two paragraphs that follow each
// other, in the same column, should not be further apart than a few lines of their own text.
// The widest gap the site has on purpose is 2.5 lines, where a card pushes its price to the
// bottom, so the bar is set well above that.
{
  const GAP_LINES = 3.5;
  const dirs = fs.readdirSync(DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name !== 'assets' && d.name !== 'print')
    .map((d) => `${d.name}/index.html`)
    .concat(['index.html']);
  for (const w of [390, 1280]) {
    const gp = await browser.newPage({ viewport: { width: w, height: 900 } });
    for (const rel of dirs) {
      await gp.goto(pathToFileURL(path.join(DIR, rel)).href);
      await gp.waitForTimeout(120);
      const drift = await gp.evaluate((lines) => {
        const out = [];
        for (const el of document.querySelectorAll('p')) {
          const next = el.nextElementSibling;
          if (!next || next.tagName !== 'P') continue;
          const a = el.getBoundingClientRect(), b = next.getBoundingClientRect();
          if (!a.height || !b.height) continue;
          if (Math.abs(a.left - b.left) > 2) continue;   // a deliberate second column, not a gap
          const lh = parseFloat(getComputedStyle(el).lineHeight) || 20;
          const gap = b.top - a.bottom;
          if (gap > lh * lines) out.push(`${Math.round(gap / lh)} lines of nothing after "${el.textContent.trim().slice(0, 40)}…"`);
        }
        return out;
      }, GAP_LINES);
      for (const d of drift) problems.push(`${rel} at ${w}px: ${d}`);
    }
    await gp.close();
  }
}

// The printed sheets fit because the words in data/site.json are short. "2 to 4 days" is
// eleven characters; an owner who writes "3 to 5 working days, longer around holidays" has
// changed nothing unreasonable, and before this check the flyer's tear-off tabs went 1.7
// inches off the paper. Build a copy with plausibly longer settings and measure the sheets
// again, so the layouts have to survive an ordinary edit.
{
  const long = structuredClone(JSON.parse(fs.readFileSync(path.join(ROOT, 'data/site.json'), 'utf8')));
  long.turnaround = '3 to 5 working days, longer around holidays';
  long.dropOffPlace = 'The loading dock behind Pioneers Park Nature Center, 3201 South Coddington Avenue, Lincoln';
  long.serviceArea = 'Lincoln and the surrounding Lancaster County towns';
  // A fourth price band is an ordinary thing for an owner to add, and the flyer and the
  // kitchen sheet both laid their prices out in exactly three columns until it was tried.
  long.lengthBands = [
    { label: 'Up to 3 inches', to: 3, price: 8, examples: 'Paring and pocket knives' },
    { label: '3 to 5 inches', to: 5, price: 10, examples: 'Utility and small knives' },
    { label: '5\u00bd to 9 inches', to: 9, price: 14, examples: "Chef's knives, santoku, nakiri, boning knives, filleting knives and carving knives" },
    { label: 'Over 9 inches', to: 14, price: 18, examples: "Slicers, long chef's knives and cleavers" },
  ];
  long.otherServices[0].name = 'Serrated bread and steak knives';
  // More services and a longer not-taken list: both are lists an owner adds to, and the
  // price list is one sheet with a footer pinned to the bottom of it.
  long.otherServices = long.otherServices.concat([
    { name: 'Mandoline and slicer blades', detail: 'Flat blades only', price: '$14' },
    { name: 'Cleavers and heavy choppers', detail: '', price: '$20' },
    { name: 'Mirror polish finish', detail: 'On any double-bevel knife', price: '+$15' },
  ]);
  long.notTaken = long.notTaken.concat([
    'Serrated bread knives with scalloped edges',
    'Hunting and skinning knives, for now',
    'Anything with a blade over 14 inches',
  ]);
  long.email = 'sharpening.enquiries@soteraworksllc.com';
  long.name = 'Sotera Works Sharpening';
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sotera-long-'));
  const json = path.join(tmp, 'site.json');
  const out = path.join(tmp, 'out');
  fs.writeFileSync(json, JSON.stringify(long, null, 2));
  execFileSync(process.execPath, [path.join(ROOT, 'src/build.mjs')], { env: { ...process.env, SITE_JSON: json, OUT_DIR: out, NO_PDFS: '1' }, stdio: 'ignore' });
  // The screen pages have the same exposure: a long drop-off address in a narrow column,
  // a band label that no longer fits its box on a phone.
  for (const w of [320, 390, 768, 1280]) {
    const sp = await browser.newPage({ viewport: { width: w, height: 860 } });
    for (const p of PAGES) {
      await sp.goto(pathToFileURL(path.join(out, p)).href);
      await sp.waitForTimeout(150);
      const off = await sp.evaluate((parts) => {
        const bad = [];
        for (const sel of parts) for (const el of document.querySelectorAll(sel)) {
          const r = el.getBoundingClientRect();
          if (r.width === 0) continue;
          if (r.right > innerWidth + 0.5) bad.push(`${sel} runs ${Math.round(r.right - innerWidth)}px past the right edge`);
          if (r.left < -0.5) bad.push(`${sel} runs ${Math.round(-r.left)}px past the left edge`);
        }
        const bands = [];
        for (const g of document.querySelectorAll('.r-svg:not([style*="display: none"]) .r-band')) {
          const box = g.querySelector('rect'), text = g.querySelector('.r-label');
          if (!text || !box) continue;
          const b = box.getBoundingClientRect(), t = text.getBoundingClientRect();
          if (b.width === 0 || t.width === 0) continue;
          if (t.width > b.width - 4) bands.push(`the band label "${text.textContent}" is wider than its box`);
        }
        return bad.concat(bands);
      }, PARTS);
      for (const o of off) problems.push(`${p} at ${w}px with longer settings: ${o}`);
    }
    await sp.close();
  }

  const page = await browser.newPage({ viewport: { width: 1200, height: 1600 } });
  for (const dirent of fs.readdirSync(path.join(out, 'print'), { withFileTypes: true }).filter((d) => d.isDirectory())) {
    const rel = `print/${dirent.name}/index.html`;
    await page.goto(pathToFileURL(path.join(out, rel)).href);
    await page.waitForTimeout(200);
    const worst = await page.evaluate(() => {
      let over = 0, who = '';
      for (const sheet of document.querySelectorAll('.sheet')) {
        const s = sheet.getBoundingClientRect();
        for (const el of sheet.querySelectorAll('*')) {
          if (el.tagName === 'SVG' || el.closest('svg')) continue;
          if (getComputedStyle(el).display === 'none') continue;
          const r = el.getBoundingClientRect();
          if (!r.width || !r.height) continue;
          const d = Math.round(Math.max(s.top - r.top, r.bottom - s.bottom, s.left - r.left, r.right - s.right));
          if (d > over) { over = d; who = (el.className || el.tagName).toString().slice(0, 24); }
        }
      }
      return { over, who };
    });
    // The pinned footers need checking here too: a longer list walks into them without
    // anything leaving the sheet, so the overflow measurement above never sees it.
    const foot = await page.evaluate(() => {
      const f = document.querySelector('.foot, .pl-foot, .ks-foot, .br-foot');
      if (!f) return null;
      const fb = f.getBoundingClientRect();
      let worst = null;
      for (const el of f.parentElement.children) {
        if (el === f) continue;
        const r = el.getBoundingClientRect();
        if (!r.height) continue;
        const gap = fb.top - r.bottom;
        if (!worst || gap < worst.gap) worst = { cls: (el.className || el.tagName).toString().slice(0, 20), gap: Math.round(gap) };
      }
      return worst;
    });
    if (foot && foot.gap < 8) problems.push(`${rel} with longer settings: .${foot.cls} comes within ${foot.gap}px of the pinned footer`);
    if (dirent.name === 'flyer') {
      // The tab text is allowed to wrap but never to be cut: the sheet fitting is no good
      // if a business name lost half its letters to do it.
      const cut = await page.evaluate(() => [...document.querySelectorAll('.tab p')]
        .some((p) => p.scrollHeight > p.clientHeight + 1 || p.scrollWidth > p.clientWidth + 1));
      if (cut) problems.push('print/flyer with longer settings: a tear-off tab has text cut off to make it fit');
    }
    if (worst.over > 2) problems.push(`${rel} with longer settings: .${worst.who} hangs ${worst.over}px off the sheet — an owner adding a price band or writing a longer turnaround or address would break this sheet`);
  }
  await page.close();
  fs.rmSync(tmp, { recursive: true, force: true });
}

// Nothing may hang off the edge of a printed sheet. The tear-off tabs are a box of fixed
// height holding sideways text, so one more word on a line runs it straight off the paper
// — the price went on a tab and took "$10" with it — and a PDF never complains. Measure
// every descendant against the sheet it sits on.
for (const dir of fs.readdirSync(path.join(DIR, 'print'), { withFileTypes: true }).filter((d) => d.isDirectory())) {
  const p = `print/${dir.name}/index.html`;
  const page = await browser.newPage({ viewport: { width: 1200, height: 1600 } });
  await page.goto(pathToFileURL(path.join(DIR, p)).href);
  await page.waitForTimeout(250);
  const spills = await page.evaluate(() => {
    const out = [];
    for (const sheet of document.querySelectorAll('.sheet')) {
      const s = sheet.getBoundingClientRect();
      for (const el of sheet.querySelectorAll('*')) {
        if (el.tagName === 'SVG' || el.closest('svg')) continue;
        const style = getComputedStyle(el);
        if (style.display === 'none' || style.position === 'fixed') continue;
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) continue;
        const over = Math.round(Math.max(s.top - r.top, r.bottom - s.bottom, s.left - r.left, r.right - s.right));
        if (over > 2) out.push({ cls: (el.className || el.tagName).toString().slice(0, 30), over, text: (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40) });
      }
    }
    return out.sort((a, b) => b.over - a.over).slice(0, 3);
  });
  for (const sp of spills) problems.push(`${p}: .${sp.cls} hangs ${sp.over}px off the sheet ("${sp.text}")`);
  await page.close();
}

// The knife across the bottom of the flyer and the kitchen sheet is a flex item on a
// fixed-height page, so adding a line of copy above it doesn't overflow the sheet: it
// quietly squeezes the drawing to half width instead. Twice now.
for (const [p, sel] of [['print/flyer/index.html', '.fl-knife'], ['print/kitchen-sheet/index.html', '.ks-knife']]) {
  const page = await browser.newPage({ viewport: { width: 1000, height: 1400 } });
  await page.goto(pathToFileURL(path.join(DIR, p)).href);
  await page.waitForTimeout(250);
  const r = await page.evaluate((s) => {
    const el = document.querySelector(s);
    if (!el) return null;
    const own = el.getBoundingClientRect().width;
    // The parent is the sheet, whose box includes the page margin; compare against the
    // width actually available inside it.
    const cs = getComputedStyle(el.parentElement);
    const box = el.parentElement.getBoundingClientRect().width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    return { own: Math.round(own), box: Math.round(box), share: own / box };
  }, sel);
  if (!r) problems.push(`${p}: no ${sel} to measure`);
  else if (r.share < 0.85) problems.push(`${p}: ${sel} is squeezed to ${Math.round(r.share * 100)}% of the sheet (${r.own}px of ${r.box}px) — something above it grew`);
  await page.close();
}

// A label has to read as belonging to its box: either directly above it, or beside it and
// close. A form laid out as a grid will happily put the labels in one column and the boxes
// in the other if the fields aren't wrapped, which is exactly what happened to the contact
// form when the quote form on another page gained two columns — labels stranded a column
// away from what they named. The estimator's short number boxes sit beside their labels on
// purpose, so the rule is distance, not alignment: level is fine within 56px.
const FORM_PAGES = ['book/index.html', 'contact/index.html', 'business/index.html'];
for (const w of [390, 1280]) {
  const page = await browser.newPage({ viewport: { width: w, height: 900 } });
  for (const p of FORM_PAGES) {
    await page.goto(pathToFileURL(path.join(DIR, p)).href);
    await page.waitForTimeout(200);
    const bad = await page.evaluate(() => {
      const out = [];
      for (const l of document.querySelectorAll('label[for]')) {
        const c = document.getElementById(l.getAttribute('for'));
        if (!c || !c.offsetParent) continue;
        const a = l.getBoundingClientRect(), b = c.getBoundingClientRect();
        if (!a.width || !b.width) continue;
        const level = a.bottom > b.top + 1;
        const gap = b.left - a.right;
        if (level && (gap > 56 || gap < -1)) out.push(`"${l.textContent.trim()}" is ${Math.round(gap)}px from its box and level with it, not above it`);
        else if (Math.abs(a.left - b.left) > 2) out.push(`"${l.textContent.trim()}" is ${Math.round(Math.abs(a.left - b.left))}px out of line with its box`);
      }
      return out;
    });
    for (const o of bad) problems.push(`${p} at ${w}px: ${o}`);
  }
  await page.close();
}

// Text at 200% must not push a page sideways (WCAG 1.4.4). The accessibility page
// claims AA, and before this check every page overflowed at 200% — the closed menu
// laid its links out in a row off-screen, long email addresses had nowhere to break,
// and "Accessibility" is one word wider than a phone at that size.

for (const root of ['24px', '32px']) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(`document.addEventListener('DOMContentLoaded',()=>{document.documentElement.style.fontSize='${root}';});`);
  const page = await ctx.newPage();
  for (const p of TEXT_PAGES) {
    await page.goto(pathToFileURL(path.join(DIR, p)).href);
    await page.waitForTimeout(150);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (over > 1) problems.push(`${p} with text at ${root}: the page is ${over}px wider than the screen`);
  }
  await ctx.close();
}

// A hint inside a field has to fit the field on the narrowest phone, or it reads as a
// sentence that stops half-way ("e.g. Thursday after 5, Saturday m"). Single-line inputs
// only: a textarea wraps its hint.
{
  const page = await browser.newPage({ viewport: { width: 320, height: 700 } });
  for (const p of ['book/index.html', 'business/index.html', 'contact/index.html']) {
    await page.goto(pathToFileURL(path.join(DIR, p)).href);
    const cut = await page.evaluate(() => [...document.querySelectorAll('main input[placeholder]')].filter((e) => e.getBoundingClientRect().width > 0).map((e) => {
      const c = getComputedStyle(e), ctx = document.createElement('canvas').getContext('2d');
      ctx.font = `${c.fontStyle} ${c.fontWeight} ${c.fontSize} ${c.fontFamily}`;
      const need = ctx.measureText(e.placeholder).width + (parseFloat(c.letterSpacing) || 0) * e.placeholder.length;
      const room = e.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight);
      return need > room ? `the hint "${e.placeholder}" needs ${Math.round(need)}px and its field has ${Math.round(room)}px` : '';
    }).filter(Boolean));
    for (const c of cut) problems.push(`${p} at 320px: ${c}`);
  }
  await page.close();
}

// A customer printing a page of the site gets no blank or near-blank last sheet. Two ways
// that happened: a footer line that printed last and went over on its own whenever the text
// ended within a line of a sheet's foot, and the last section's padding spilling 16px onto
// a new sheet. Each page is printed to Letter and the text on its last sheet counted.
if (hasPoppler) {
  const all = fs.readdirSync(DIR, { withFileTypes: true }).filter((d) => d.isDirectory() && d.name !== 'print' && fs.existsSync(path.join(DIR, d.name, 'index.html'))).map((d) => `${d.name}/index.html`).concat('index.html');
  const page = await browser.newPage();
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sheet-'));
  for (const p of all) {
    await page.goto(pathToFileURL(path.join(DIR, p)).href);
    const pdf = path.join(tmp, 'p.pdf');
    await page.pdf({ path: pdf, format: 'Letter', margin: { top: '0.5in', bottom: '0.5in', left: '0.5in', right: '0.5in' } });
    const n = Number((execFileSync('pdfinfo', [pdf], { encoding: 'utf8' }).match(/Pages:\s+(\d+)/) || [])[1] || 0);
    if (n < 2) continue;
    const last = execFileSync('pdftotext', ['-f', String(n), '-l', String(n), pdf, '-'], { encoding: 'utf8' }).replace(/\s+/g, '');
    if (last.length < 40) problems.push(`${p}: printed, its ${n}${n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'} and last sheet holds ${last.length ? `only "${last.slice(0, 30)}"` : 'nothing at all'}`);
  }
  fs.rmSync(tmp, { recursive: true, force: true });
  await page.close();
}

// No line of running text longer than about 90 characters. Past that the eye loses its
// place coming back to the left edge; the care page had a 109-character caption and a
// 97-character paragraph, both in a block widened for a drawing. Width over half the font
// size is a fair count of characters for these two typefaces.
{
  const all = fs.readdirSync(DIR, { withFileTypes: true }).filter((d) => d.isDirectory() && d.name !== 'print' && fs.existsSync(path.join(DIR, d.name, 'index.html'))).map((d) => `${d.name}/index.html`).concat('index.html');
  for (const w of [1280, 1920]) {
    const page = await browser.newPage({ viewport: { width: w, height: 860 } });
    for (const p of all) {
      await page.goto(pathToFileURL(path.join(DIR, p)).href);
      const long = await page.evaluate(() => {
        const out = [];
        for (const el of document.querySelectorAll('main p, main li, main dd, main figcaption')) {
          if (!el.getBoundingClientRect().height || el.closest('details:not([open])') || el.querySelector('input, select, textarea, label, svg')) continue;
          const range = document.createRange();
          range.selectNodeContents(el);
          const lines = {};
          for (const r of range.getClientRects()) { const k = Math.round(r.top / 4); lines[k] = lines[k] || [1e9, -1e9]; lines[k][0] = Math.min(lines[k][0], r.left); lines[k][1] = Math.max(lines[k][1], r.right); }
          if (Object.keys(lines).length < 2) continue;
          const chars = Math.max(...Object.values(lines).map((l) => l[1] - l[0])) / (parseFloat(getComputedStyle(el).fontSize) * 0.5);
          if (chars > 92) out.push(`about ${Math.round(chars)} characters to a line in "${el.textContent.trim().slice(0, 36)}…"`);
        }
        return out;
      });
      for (const l of long) problems.push(`${p} at ${w}px: ${l}`);
    }
    await page.close();
  }
}

// One field height. A line of text to type into is the same height on every form: the
// order form's fields were set a pixel-size smaller than the others, and the quote form's
// select was 5px shorter than the inputs beside it.
{
  // In every engine installed: a select is the one field each browser sizes its own way.
  for (const engine of [chromium, webkit, firefox]) {
  let eb;
  try { eb = engine === chromium ? browser : await engine.launch(); } catch { continue; }
  const page = await eb.newPage({ viewport: { width: 1280, height: 860 } });
  const seen = [];
  for (const p of ['book/index.html', 'business/index.html', 'contact/index.html']) {
    await page.goto(pathToFileURL(path.join(DIR, p)).href);
    const hs = await page.evaluate(() => [...document.querySelectorAll('main input:not([type=range]):not([type=radio]):not([type=checkbox]):not([type=number]), main select')].filter((e) => e.getBoundingClientRect().height > 0 && !e.closest('.est, .estimator')).map((e) => ({ id: e.id || e.name, h: e.getBoundingClientRect().height })));
    if (!hs.length) problems.push(`${p}: no form fields found to measure`);
    for (const h of hs) seen.push({ p, ...h });
  }
  const base = seen.length ? seen[0].h : 0;
  for (const f of seen) if (Math.abs(f.h - base) > 1) problems.push(`${f.p} (${engine.name()}): the field "${f.id}" is ${f.h.toFixed(1)}px tall where ${seen[0].p}'s "${seen[0].id}" is ${base.toFixed(1)}px`);
  await page.close();
  if (eb !== browser) await eb.close();
  }
}

// One top margin. A section's padding is the room above its first line; a first heading or
// figure that brings its own top margin starts the page lower than its neighbours (privacy,
// prices and knife care all did, by 30 to 36px).
{
  const all = fs.readdirSync(DIR, { withFileTypes: true }).filter((d) => d.isDirectory() && d.name !== 'print' && fs.existsSync(path.join(DIR, d.name, 'index.html'))).map((d) => `${d.name}/index.html`).concat('index.html');
  for (const w of [390, 1280]) {
    const page = await browser.newPage({ viewport: { width: w, height: 860 } });
    for (const p of all) {
      await page.goto(pathToFileURL(path.join(DIR, p)).href);
      const low = await page.evaluate(() => [...document.querySelectorAll('main > section.band')].map((sec, i) => {
        const tops = [...sec.querySelectorAll('p, h2, h3, li, svg, img, input, label, table, summary, .btn, button')].map((e) => e.getBoundingClientRect()).filter((r) => r.height > 0).map((r) => r.top);
        if (!tops.length) return '';
        const extra = Math.min(...tops) - sec.getBoundingClientRect().top - parseFloat(getComputedStyle(sec).paddingTop);
        return extra > 6 ? `section ${i + 1} starts ${Math.round(extra)}px below its own padding` : '';
      }).filter(Boolean));
      for (const l of low) problems.push(`${p} at ${w}px: ${l} — its first heading or figure is adding a top margin`);
    }
    await page.close();
  }
}

// One paragraph gap. Two paragraphs of the same kind, one straight after the other, are
// the same distance apart wherever they are. Where a run of text is split into columns that
// stack on a phone, the seam between the columns is the place this breaks: the care page
// had a two-line hole in the middle of one explanation, which the prose-drift check (3.5
// lines) is too coarse to see.
{
  const all = fs.readdirSync(DIR, { withFileTypes: true }).filter((d) => d.isDirectory() && d.name !== 'print' && fs.existsSync(path.join(DIR, d.name, 'index.html'))).map((d) => `${d.name}/index.html`).concat('index.html');
  for (const w of [390, 1280]) {
    const page = await browser.newPage({ viewport: { width: w, height: 860 } });
    for (const p of all) {
      await page.goto(pathToFileURL(path.join(DIR, p)).href);
      const holes = await page.evaluate(() => {
        const out = [];
        // a closed <details> keeps its contents laid out in newer Chromium (they still have a
        // height), so being hidden has to be asked for by name, not inferred from the box
        const ps = [...document.querySelectorAll('main p')].filter((el) => el.getBoundingClientRect().height > 0 && !el.closest('details:not([open])'));
        const blocks = [...document.querySelectorAll('main h1, main h2, main h3, main h4, main figure, main svg, main ul, main ol, main form, main .actions, main hr')].map((e) => e.getBoundingClientRect());
        for (let i = 1; i < ps.length; i++) {
          const a = ps[i - 1], c = ps[i];
          if (a.className !== c.className || a.querySelector('.btn') || c.querySelector('.btn')) continue;
          const sameRun = a.parentElement === c.parentElement || (a.parentElement.nextElementSibling === c.parentElement && a.parentElement.className === c.parentElement.className);
          if (!sameRun) continue;
          const ra = a.getBoundingClientRect(), rc = c.getBoundingClientRect();
          if (Math.abs(ra.left - rc.left) > 1) continue;
          const gap = rc.top - ra.bottom;
          if (gap <= 0 || gap > 70 || blocks.some((k) => k.top >= ra.bottom - 1 && k.bottom <= rc.top + 1)) continue;
          if (gap > parseFloat(getComputedStyle(a).fontSize) * 1.45) out.push(`${Math.round(gap)}px between "${a.textContent.trim().slice(0, 36)}…" and the paragraph after it`);
        }
        return out;
      });
      for (const h of holes) problems.push(`${p} at ${w}px: ${h} — more than a paragraph's gap inside one run of text`);
    }
    await page.close();
  }
}

// One handle. Every drawn knife is the logo's, and the logo's handle is long and slim. The
// length of the handle is whatever space each drawing leaves it, so a drawing with too little
// room draws a stub (the four stage drawings did, after the heel moved). Measured as drawn:
// the handle's box, hook included, has to be between 2.4 and 3.8 times as wide as it is tall.
{
  const page = await browser.newPage({ viewport: { width: 1280, height: 860 } });
  for (const [p, sels] of [['index.html', ['.hk-handle']], ['sharpening/index.html', ['.r-wide .r-handle']], ['how-it-works/index.html', ['.sk-handle']], ['print/flyer/index.html', ['.fl-knife path:first-of-type']]]) {
    await page.goto(pathToFileURL(path.join(DIR, p)).href);
    const got = await page.evaluate((list) => list.flatMap((sel) => [...document.querySelectorAll(sel)].map((el) => { const b = el.getBBox(); return { sel, ratio: b.width / b.height }; })), sels);
    if (!got.length) problems.push(`${p}: no drawn handle found to measure (${sels.join(', ')})`);
    for (const g of got) if (g.ratio < 2.4 || g.ratio > 3.8) problems.push(`${p}: the handle (${g.sel}) is ${g.ratio.toFixed(1)} times as wide as it is tall — the logo's is about 3.5, and outside 2.4 to 3.8 it stops looking like the same knife`);
  }
  // and the phone's ruler, which is a separate drawing
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto(pathToFileURL(path.join(DIR, 'sharpening/index.html')).href);
  const n = await page.evaluate(() => { const el = document.querySelector('.r-narrow .r-handle'); if (!el) return null; const b = el.getBBox(); return b.width / b.height; });
  if (n === null) problems.push('sharpening/index.html: no handle on the phone ruler to measure');
  else if (n < 2.4 || n > 3.8) problems.push(`sharpening/index.html: the phone ruler's handle is ${n.toFixed(1)} times as wide as it is tall (2.4 to 3.8 allowed)`);
  await page.close();
}

// One left edge. Every band of every page hangs its content off the same line the logo
// sits on; a section that overrides the page width (the About and Knife care pages both
// did, with `max-width: none`) starts at the window's edge instead, and on a wide screen
// the words sit a couple of hundred pixels left of the header above them. Nothing
// overflows and nothing is clipped, so only a ruler finds it.
{
  const all = fs.readdirSync(DIR, { withFileTypes: true }).filter((d) => d.isDirectory() && fs.existsSync(path.join(DIR, d.name, 'index.html'))).map((d) => `${d.name}/index.html`).concat('index.html');
  for (const w of [1280, 1920]) {
    const page = await browser.newPage({ viewport: { width: w, height: 860 } });
    for (const p of all) {
      await page.goto(pathToFileURL(path.join(DIR, p)).href);
      const off = await page.evaluate(() => {
        const brand = document.querySelector('.brand');
        if (!brand) return [];
        const line = brand.getBoundingClientRect().left;
        return [...document.querySelectorAll('main .wrap, footer .wrap')].map((el) => {
          const left = el.getBoundingClientRect().left + parseFloat(getComputedStyle(el).paddingLeft);
          return Math.abs(left - line) > 1.5 ? `".${el.className.trim().split(/\s+/).join('.')}" starts ${Math.round(Math.abs(left - line))}px ${left < line ? 'left' : 'right'} of the logo's edge` : '';
        }).filter(Boolean);
      });
      for (const o of off) problems.push(`${p} at ${w}px: ${o}`);
    }
    await page.close();
  }
}

await browser.close();

if (problems.length) {
  console.error(`${problems.length} layout problem(s):\n  - ${problems.join('\n  - ')}`);
  process.exit(1);
}
console.log(`OK: nothing is clipped at any of ${WIDTHS.length} widths from ${WIDTHS[0]} to ${WIDTHS[WIDTHS.length - 1]}, and every page still reflows with text at 150% and 200%`);
