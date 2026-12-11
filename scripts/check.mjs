// Checks a built copy of the site. Run after building: `node scripts/check.mjs dist` (or dist-offline).
// Fails (exit 1) on: broken internal links or assets, pages without exactly one h1, a title or a
// description, images without alt text, invalid JSON-LD, leftover placeholder text, or duplicate ids.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.resolve(process.argv[2] || 'dist');
const errors = [];
const files = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (p.endsWith('.html')) files.push(p);
  }
})(dir);

const rel = (p) => path.relative(dir, p);
for (const file of files) {
  const html = fs.readFileSync(file, 'utf8');
  const where = rel(file);
  const isPrint = where.startsWith('print' + path.sep);
  const count = (re) => (html.match(re) || []).length;

  if (!/<title>[^<]{5,}<\/title>/.test(html)) errors.push(`${where}: missing title`);
  // Search results cut a title around 60 characters, so catch a long one here
  // rather than seeing it truncated in Google months later.
  const titleText = (html.match(/<title>([^<]*)<\/title>/) || [, ''])[1];
  if (!isPrint && titleText.length > 60) errors.push(`${where}: title is ${titleText.length} characters, over the 60 that search results show — "${titleText}"`);
  if (!isPrint && !/<meta name="description" content="[^"]{30,}"/.test(html)) errors.push(`${where}: missing or short description`);
  if (!isPrint && count(/<h1[\s>]/g) !== 1) errors.push(`${where}: expected one h1, found ${count(/<h1[\s>]/g)}`);
  // Headings are how anyone using a screen reader moves around a page. Skipping a level —
  // an h4 under an h2 — turns that outline into nonsense, and it is the kind of thing that
  // creeps in when a section is pasted from somewhere else.
  {
    const levels = [...html.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]));
    if (!levels.length) errors.push(`${where}: no headings at all`);
    else if (levels[0] !== 1) errors.push(`${where}: starts at h${levels[0]} — the first heading on a page should be its h1`);
    for (let i = 1; i < levels.length; i++) {
      if (levels[i] > levels[i - 1] + 1) errors.push(`${where}: heading order jumps from h${levels[i - 1]} to h${levels[i]}, skipping a level`);
    }
  }
  // Every image needs alt text, except a decorative one, which is written alt="" — that is
  // the spec's way of saying "skip this, it adds nothing a screen reader has not heard".
  // alt="" already gives the image a presentational role, so adding aria-hidden on top is
  // invalid; a missing alt attribute is the real fault, and that is what this catches.
  for (const m of html.matchAll(/<img\b[^>]*>/g)) if (!/\balt="/.test(m[0])) errors.push(`${where}: image with no alt attribute: ${m[0].slice(0, 80)}`);
  if (/TODO|lorem ipsum|undefined|NaN|\[object Object\]/i.test(html.replace(/<script[\s\S]*?<\/script>/g, ''))) errors.push(`${where}: placeholder or broken text`);

  // The business is in Nebraska: American spelling throughout.
  const text = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/g, ' ');
  const uk = text.match(/\b(colour|favourite|centre|organis\w+|realis\w+|recognis\w+|honour|labour|neighbour\w*|grey(?!-)|metre|cheque|aluminium|travell\w+|cancell(ed|ing))\b/gi);
  if (uk) errors.push(`${where}: British spelling: ${[...new Set(uk)].join(', ')}`);

  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const dup = ids.filter((v, i) => ids.indexOf(v) !== i);
  if (dup.length) errors.push(`${where}: duplicate ids ${[...new Set(dup)].join(', ')}`);

  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(m[1]); } catch { errors.push(`${where}: invalid JSON-LD`); }
  }

  // Internal links and assets must exist. The 404 page uses absolute links on the real site, so skip it there.
  if (where === '404.html' && !dir.endsWith('offline')) continue;
  for (const m of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const url = m[1];
    if (/^(https?:|mailto:|sms:|tel:|data:|#)/.test(url)) continue;
    const clean = url.split('#')[0].split('?')[0];
    if (!clean) continue;
    let target = path.resolve(path.dirname(file), clean);
    if (clean.endsWith('/')) target = path.join(target, 'index.html');
    // NO_PDFS=1: this build skipped scripts/pdfs.mjs (scripts/check-settings.mjs), so
    // neither the printable PDFs nor the preview images it draws alongside them exist.
    const madeByPdfs = url.endsWith('.pdf') || url.endsWith('/preview.png');
    if (!fs.existsSync(target) && !(process.env.NO_PDFS && madeByPdfs)) errors.push(`${where}: broken link ${url}`);
    const hash = url.split('#')[1];
    if (hash && target.endsWith('.html') && fs.existsSync(target)) {
      const t = fs.readFileSync(target, 'utf8');
      if (!t.includes(`id="${hash}"`)) errors.push(`${where}: link to missing anchor ${url}`);
    }
  }
}

// The QR images are static files with a URL baked into them. If the site URL in
// settings ever changes, they keep pointing at the old one and nothing shows it
// A setting nobody has written down is a setting the owner never uses. The banner for
// holiday closures sat in the settings file undocumented in the reference, which is the
// same as not having it.
(() => {
  if (process.env.SITE_JSON) return;
  const settings = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/site.json'), 'utf8'));
  // Both documents, separately: the README is the reference and the owner guide is what
  // the owner actually reads. A setting in one and not the other is how `profiles` came to
  // exist for a fortnight with nothing in the list of things worth filling in.
  for (const doc of ['README.md', 'OWNER-GUIDE.md']) {
    const f = path.join(ROOT, doc);
    if (!fs.existsSync(f)) continue;
    const text = fs.readFileSync(f, 'utf8');
    for (const key of Object.keys(settings)) {
      if (!text.includes('`' + key + '`')) errors.push(`data/site.json has a \`${key}\` setting that ${doc} never mentions, so nobody reading it knows it is there.`);
    }
  }
})();

// A script nobody has written down is a script nobody knows to run. og.mjs sat
// undocumented long enough to fall a redesign behind.
(() => {
  if (process.env.SITE_JSON) return;
  const readme = path.join(ROOT, 'README.md');
  if (!fs.existsSync(readme)) return;
  const text = fs.readFileSync(readme, 'utf8');
  for (const f of fs.readdirSync(path.join(ROOT, 'scripts'))) {
    if (!/\.(mjs|js|sh)$/.test(f)) continue;
    if (!text.includes(f)) errors.push(`scripts/${f} isn't mentioned in README.md, so nobody reading it knows the script exists or when to run it.`);
  }
})();

// Assets nobody links to. A 200px PNG of the logo rode along for weeks after the
// experiment that made it was abandoned — in the repo, in the build and in the offline
// copy people download. The font licences are the exception: they are shipped because the
// licence says to ship them, not because a page points at them.
(() => {
  const keep = new Set(['OFL-hanken-grotesk.txt', 'OFL-spectral.txt', '.keep']);
  const assetsDir = path.join(dir, 'assets');
  if (!fs.existsSync(assetsDir)) return;
  const linkable = new Set(['.html', '.css', '.js', '.webmanifest', '.xml', '.txt', '.svg']);
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
  // Read everything that can carry a link, not just the pages: the fonts are named only in
  // the stylesheet and the app icons only in the manifest.
  let text = '';
  for (const f of walk(dir)) if (linkable.has(path.extname(f))) text += fs.readFileSync(f, 'utf8');
  for (const f of walk(assetsDir)) {
    const name = path.basename(f);
    if (keep.has(name) || text.includes(name)) continue;
    errors.push(`${rel(f)} is in the build but nothing links to it (${Math.round(fs.statSync(f).size / 1024)}KB). Delete it, or add it to the keep list in check.mjs if it is there on purpose.`);
  }
})();

// An email address that isn't a link is one someone has to copy out by hand. Paper is
// the exception, so the printables and the print-only footer are left alone.
(() => {
  for (const f of files.filter((x) => x.endsWith('.html') && !rel(x).startsWith('print/'))) {
    let text = fs.readFileSync(f, 'utf8')
      .replace(/<p class="print-footer">[\s\S]*?<\/p>/g, ' ')
      .replace(/<a [^>]*>[\s\S]*?<\/a>/g, ' ')
      .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/g, ' ')
      .replace(/<[^>]+>/g, ' ');
    const m = text.match(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i);
    if (m) errors.push(`${rel(f)} prints the email address "${m[0]}" without making it a link`);
  }
})();

// One person does this work, so the pages say "I". "We" crept into the terms and the
// The copy is typeset, not typed: an apostrophe inside a word is ’ and a quotation mark
// is a pair of “ ”. One straight ' in a 50pt serif headline is the mark that says word
// processor. The build curls them on the way out, so a straight one left in the rendered
// text means a page escaped that pass — a new attribute read back as text, say.
(() => {
  for (const f of files.filter((x) => x.endsWith('.html'))) {
    const text = fs.readFileSync(f, 'utf8')
      .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/g, ' ')
      .replace(/<[^>]+>/g, ' ');
    const m = text.match(/[\p{L}\p{N}]'[\p{L}]|&quot;|&#39;/u);
    if (m) {
      const at = text.indexOf(m[0]);
      errors.push(`${rel(f)} has a typed quote mark where the rest of the site is typeset: ...${text.slice(Math.max(0, at - 40), at + 40).replace(/\s+/g, ' ').trim()}...`);
    }
  }
})();

// privacy page as boilerplate and sat there reading like a company with staff. The only
// legitimate plural is the one that means you-and-me, so those phrases are allowed by
// name and anything else is flagged.
(() => {
  const allowed = [/we'll agree/gi, /if we meet/gi, /a time we agree/gi];
  for (const f of files.filter((x) => x.endsWith('.html'))) {
    let text = fs.readFileSync(f, 'utf8')
      .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/g, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&[a-z]+;|&#\d+;/g, ' ')
      // The pages are typeset with proper apostrophes; the phrases below are written with
      // plain ones, and this check is about the voice, not the punctuation.
      .replace(/\u2019/g, "'");
    for (const ok of allowed) text = text.replace(ok, ' ');
    const m = text.match(/\b(we|We|our|Our|ours|us|Us)\b/);
    if (m) {
      const at = text.indexOf(m[0]);
      const near = text.slice(Math.max(0, at - 40), at + 40).replace(/\s+/g, ' ').trim();
      errors.push(`${rel(f)} says "${m[0]}" where the rest of the site says "I": ...${near}...`);
    }
  }
})();

// --steel is the quiet grey. On paper it reaches 3.6:1, which is fine for text of 24px or
// more and not enough below that. axe cannot test generated content — counters, list
// markers — so the two places this went wrong were invisible to it. This reads the
// stylesheet instead: any rule that paints text with --steel has to declare a size, and
// that size has to be large enough for 3.6:1 to be allowed.
(() => {
  if (process.env.SITE_JSON) return;
  const css = fs.readFileSync(path.join(ROOT, 'src/assets/styles.css'), 'utf8');
  for (const m of css.matchAll(/([^{}]+)\{([^{}]*color:\s*var\(--steel\)[^{}]*)\}/g)) {
    const selector = m[1].split('\n').pop().trim();
    const size = (m[2].match(/font(?:-size)?:[^;]*?([\d.]+)rem/) || [])[1];
    const px = size ? Number(size) * 16 : 0;
    if (px < 24) {
      errors.push(`styles.css: \`${selector}\` paints text with --steel at ${px ? `${px}px` : 'an unstated size'}. That grey is only 3.6:1 on paper, which needs 24px or more; use --steel-ink below that.`);
    }
  }
})();

// Photos of finished work come off a phone, where a single one is three to five megabytes.
// Nothing in the build resizes them, so one straight from the camera roll would be the
// heaviest thing on the site by a wide margin, downloaded over mobile data by everyone who
// opens the page. Catch it here, where the message can say what to do about it.
(() => {
  if (process.env.SITE_JSON) return;
  const LIMIT = 800 * 1024;
  const photos = [];
  const workDir = path.join(ROOT, 'src/assets/work');
  if (fs.existsSync(workDir)) {
    for (const f of fs.readdirSync(workDir)) if (/\.(jpe?g|png|webp|avif)$/i.test(f)) photos.push(['src/assets/work/' + f, path.join(workDir, f)]);
  }
  // The portrait on the About page comes off a phone the same way the work photos do.
  const settings = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/site.json'), 'utf8'));
  if (settings.portrait) {
    const pf = path.join(ROOT, 'src/assets', settings.portrait);
    if (!fs.existsSync(pf)) errors.push(`data/site.json points at a portrait, src/assets/${settings.portrait}, that isn't there.`);
    else photos.push(['src/assets/' + settings.portrait, pf]);
  }
  for (const [label, file] of photos) {
    const bytes = fs.statSync(file).size;
    if (bytes > LIMIT) errors.push(`${label} is ${(bytes / 1024 / 1024).toFixed(1)}MB — too heavy for a web page. Save it about 1600px across, which is more than the page ever shows, and it will come out under ${Math.round(LIMIT / 1024)}KB.`);
  }
})();

// REPLY-TEMPLATES.md is what gets pasted into real emails to customers, and it quotes
// prices in plain text. If a price in data/site.json changes and the templates don't, the
// owner quotes the old number to somebody's face. Check the figures still match.
(() => {
  if (process.env.SITE_JSON) return;
  const file = path.join(ROOT, 'REPLY-TEMPLATES.md');
  if (!fs.existsSync(file)) return;
  const text = fs.readFileSync(file, 'utf8');
  const s = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/site.json'), 'utf8'));
  const host = String(s.url).replace(/^https?:\/\//, '').replace(/\/$/, '');
  const chip = (s.otherServices || []).find((o) => /chip|tip/i.test(o.name));
  const wants = [
    [`$${s.pickup.fee}`, 'the weekend pickup fee'],
    [`${s.pickup.freeFromKnives} or more knives`, 'the knife count where pickup is free'],
    [`$${s.mailIn.returnShipping}`, 'mail-in return shipping'],
    [`${s.retouchDays} days`, 'the free-redo window'],
    [`${host}/review`, 'the review address'],
    ...(chip ? [[`${chip.price.replace('+', '')} on top`, `the ${chip.name.toLowerCase()} add-on`]] : []),
  ];
  for (const [needle, what] of wants) {
    if (!text.includes(needle)) errors.push(`REPLY-TEMPLATES.md: ${what} doesn't match data/site.json — expected to find "${needle}". Update the templates, or they'll quote the old figure to a customer.`);
  }
})();

// The owner's two documents list the printables. A sheet added without a line in them is
// a sheet she never finds out exists, which is how the kitchen sheet nearly shipped.
(() => {
  if (process.env.SITE_JSON) return;
  const printDir = path.join(dir, 'print');
  if (!fs.existsSync(printDir)) return;
  const sheets = fs.readdirSync(printDir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
  for (const doc of ['README.md', 'OWNER-GUIDE.md']) {
    const text = fs.existsSync(path.join(ROOT, doc)) ? fs.readFileSync(path.join(ROOT, doc), 'utf8') : '';
    if (!text) continue;
    for (const sheet of sheets) {
      if (!text.includes(`/print/${sheet}/`)) errors.push(`${doc}: doesn't mention the ${sheet} printable, so nobody reading it knows that sheet exists`);
    }
  }
})();

// until somebody scans a printed card. src/assets/qr/encoded.json records what
// each one encodes (confirmed by decoding the rendered images); check it matches.
// It lives in data/ so it isn't copied into the published site.
(() => {
  // Skipped for throwaway builds with synthetic settings (scripts/check-settings.mjs),
  // where the URL is deliberately wrong and a mismatch proves nothing.
  if (process.env.SITE_JSON) return;
  const manifestPath = path.join(ROOT, 'data/qr-encoded.json');
  if (!fs.existsSync(manifestPath)) return;
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const site = JSON.parse(fs.readFileSync(process.env.SITE_JSON ? path.resolve(process.env.SITE_JSON) : path.join(ROOT, 'data/site.json'), 'utf8'));
  const base = String(site.url).replace(/\/$/, '');
  const expected = { 'site.svg': base, 'book.svg': `${base}/book/`, 'review.svg': `${base}/review/`, 'business.svg': `${base}/business/` };
  for (const [file, encodes] of Object.entries(manifest)) {
    if (file.startsWith('_')) continue;
    const want = expected[file];
    if (!want) { errors.push(`assets/qr/${file}: encoded.json lists it but nothing says where it should point`); continue; }
    if (encodes !== want) errors.push(`assets/qr/${file}: encodes ${encodes} but settings say it should be ${want} — regenerate the QR image and update encoded.json`);
  }
  const recorded = Object.keys(manifest).filter((k) => !k.startsWith('_'));
  for (const f of fs.readdirSync(path.join(ROOT, 'src/assets/qr')).filter((f) => f.endsWith('.svg'))) {
    if (!recorded.includes(f)) errors.push(`assets/qr/${f}: no entry in encoded.json, so nothing checks where it points`);
  }
})();

// Every page is either public or private, and the two lists have to agree. A page that is
// in neither — built, indexable, and not in the sitemap — is invisible to search for no
// reason; a page in both is a private tool advertised to the world. Neither shows up by
// looking at the site.
(() => {
  const sitemapFile = path.join(dir, 'sitemap.xml');
  if (!fs.existsSync(sitemapFile)) { errors.push('there is no sitemap.xml'); return; }
  const xml = fs.readFileSync(sitemapFile, 'utf8');
  const listed = new Set((xml.match(/<loc>[^<]+<\/loc>/g) || []).map((l) => l.slice(5, -6)));
  const site = JSON.parse(fs.readFileSync(process.env.SITE_JSON ? path.resolve(process.env.SITE_JSON) : path.join(ROOT, 'data/site.json'), 'utf8'));
  const base = String(site.url).replace(/\/$/, '');

  const pages = [];
  (function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const f = path.join(d, e.name);
      if (e.isDirectory()) walk(f);
      else if (e.name === 'index.html') pages.push(f);
    }
  })(dir);

  for (const f of pages) {
    const rel = path.relative(dir, f).replace(/index\.html$/, '');
    const url = `${base}/${rel}`.replace(/([^:])\/\/+/g, '$1/');
    const noindex = /name="robots"[^>]*noindex|content="noindex/.test(fs.readFileSync(f, 'utf8'));
    const inMap = listed.has(url) || (rel === '' && listed.has(base + '/'));
    if (!noindex && !inMap) errors.push(`${rel || '/'}: nothing tells search engines to skip it and it isn't in sitemap.xml, so it would never be found`);
    if (noindex && inMap) errors.push(`${rel}: marked noindex and listed in sitemap.xml — the two disagree about whether it is public`);
  }
  for (const url of listed) {
    const rel = url.replace(base, '').replace(/^\//, '');
    const f = path.join(dir, rel, 'index.html');
    if (!fs.existsSync(f)) errors.push(`sitemap.xml lists ${url}, which the build doesn't make`);
  }
  const robots = path.join(dir, 'robots.txt');
  if (!fs.existsSync(robots)) errors.push('there is no robots.txt');
  else if (!fs.readFileSync(robots, 'utf8').includes(`${base}/sitemap.xml`)) {
    errors.push(`robots.txt doesn't point at ${base}/sitemap.xml, so the sitemap may never be read`);
  }
})();

// A page nobody links to is a page nobody finds. Every public page has to be reachable by
// following links from the home page; the owner's printables and the review page are
// deliberately unlinked and are marked noindex, which is how the two are told apart.
(() => {
  const all = [];
  (function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const f = path.join(d, e.name);
      if (e.isDirectory()) walk(f);
      else if (e.name === 'index.html') all.push(f);
    }
  })(dir);
  const key = (f) => path.relative(dir, f).replace(/index\.html$/, '').replace(/\/$/, '') || '/';
  const edges = new Map();
  for (const f of all) {
    const html = fs.readFileSync(f, 'utf8');
    const out = new Set();
    for (const m of html.matchAll(/href="([^"#?]*)/g)) {
      const h = m[1];
      // Links are written two ways: as folders on the web copy and as .html files in the
      // offline one, so both have to resolve or this check only works on half the builds.
      if (!h || /^(https?:|mailto:|tel:)/.test(h)) continue;
      if (/\.[a-z0-9]+$/i.test(h) && !/\.html$/i.test(h)) continue;
      const abs = path.resolve(path.dirname(f), h);
      const target = /\.html$/i.test(abs) ? abs : path.join(abs, 'index.html');
      if (fs.existsSync(target) && path.basename(target) === 'index.html') out.add(key(target));
    }
    edges.set(key(f), out);
  }
  const seen = new Set(['/']);
  const queue = ['/'];
  while (queue.length) for (const n of edges.get(queue.shift()) || []) if (!seen.has(n)) { seen.add(n); queue.push(n); }
  for (const f of all) {
    const k = key(f);
    if (seen.has(k)) continue;
    if (/name="robots"[^>]*noindex|content="noindex/.test(fs.readFileSync(f, 'utf8'))) continue;
    errors.push(`${k}: no link anywhere leads to it, and it isn't marked noindex — it is published and unfindable`);
  }
})();

// A browser tab is 16 pixels. An .ico holding only a big frame gets scaled down to it by
// the browser, and two letters in a serif turn to mud; frames drawn at the size they are
// used do not. Require the small ones to be in the file.
(() => {
  const ico = path.join(dir, 'assets/favicon.ico');
  if (!fs.existsSync(ico)) { errors.push('there is no favicon.ico'); return; }
  const b = fs.readFileSync(ico);
  if (b.readUInt16LE(0) !== 0 || b.readUInt16LE(2) !== 1) { errors.push('assets/favicon.ico is not an icon file'); return; }
  const count = b.readUInt16LE(4);
  const sizes = [];
  for (let i = 0; i < count; i++) sizes.push(b[6 + i * 16] || 256);
  for (const want of [16, 32]) {
    if (!sizes.includes(want)) errors.push(`assets/favicon.ico has no ${want}px frame (it holds ${sizes.join(', ')}), so a browser tab shows a shrunk-down version of a larger one`);
  }
})();

// A light-only site has to say so, or a browser in dark mode dresses the controls it draws
// itself in a dark palette and Chrome on Android may invert the page wholesale.
(() => {
  const css = path.join(dir, 'assets/styles.css');
  if (fs.existsSync(css) && !/color-scheme:\s*light/.test(fs.readFileSync(css, 'utf8'))) {
    errors.push('the stylesheet never says color-scheme: light, so a browser in dark mode is free to redraw the controls and invert the page');
  }
})();

// A picture that says it is one size and is another breaks quietly: an install prompt
// that never appears because the manifest promised a 512 and the file is a 256, or a link
// preview cropped by the card because the meta tag lied about the shape. Both are only
// ever seen somewhere else — a phone's home screen, somebody else's chat window.
(() => {
  const pngSize = (f) => {
    const b = fs.readFileSync(f);
    if (b.readUInt32BE(0) !== 0x89504e47) return null;
    return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  };
  const manifestFile = path.join(dir, 'manifest.webmanifest');
  if (fs.existsSync(manifestFile)) {
    const man = JSON.parse(fs.readFileSync(manifestFile, 'utf8'));
    for (const icon of man.icons || []) {
      const f = path.join(dir, icon.src.replace(/^\.?\//, ''));
      if (!fs.existsSync(f)) { errors.push(`manifest.webmanifest names ${icon.src}, which isn't there`); continue; }
      const got = pngSize(f);
      if (!got) { errors.push(`${icon.src}: the manifest lists it as an icon but it isn't a PNG`); continue; }
      if (icon.sizes && icon.sizes !== `${got.w}x${got.h}`) {
        errors.push(`${icon.src}: the manifest says ${icon.sizes} and the file is ${got.w}x${got.h} — a phone will refuse it`);
      }
    }
  }
  const home = path.join(dir, 'index.html');
  if (fs.existsSync(home)) {
    const html = fs.readFileSync(home, 'utf8');
    const w = Number((html.match(/og:image:width" content="(\d+)"/) || [])[1]);
    const h = Number((html.match(/og:image:height" content="(\d+)"/) || [])[1]);
    const og = path.join(dir, 'assets/og-image.png');
    if (w && h && fs.existsSync(og)) {
      const got = pngSize(og);
      if (got && (got.w !== w || got.h !== h)) {
        errors.push(`assets/og-image.png is ${got.w}x${got.h} but the page tells every chat app and search engine it is ${w}x${h}`);
      }
    }
  }
})();

// Windows high contrast replaces the page's colours with the system's own and leaves images
// alone. The header logo is drawn for the site's black bar — white letters, a pale grey
// knife — so under forced colours it sat on the system's white background with nothing in
// it reaching 3:1 contrast: the site had no mark in its header at all for anyone using it.
// An image with no part that would show on white needs a forced-colours rule swapping it
// for one that would, and the build already makes a dark version of the logo for printing.
(() => {
  const css = path.join(dir, 'assets/styles.css');
  if (!fs.existsSync(css)) return;
  const sheet = fs.readFileSync(css, 'utf8');
  const forced = (sheet.match(/@media[^{]*\(forced-colors:\s*active\)\s*\{[\s\S]*?\n?\s*\}\s*\}/g) || [])
    .concat(sheet.match(/@media[^{]*\(forced-colors:\s*active\)\s*\{[^{}]*\}/g) || []);
  const NAMED = { white: '#ffffff', black: '#000000' };
  // sRGB relative luminance, the one WCAG defines contrast with.
  const lum = (hex) => {
    const h = hex.length === 4 ? '#' + [...hex.slice(1)].map((c) => c + c).join('') : hex;
    if (!/^#[0-9a-f]{6}$/.test(h)) return null;
    const ch = [1, 3, 5].map((i) => {
      const v = parseInt(h.slice(i, i + 2), 16) / 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
  };
  const onWhite = (v) => {
    const l = lum(NAMED[v] || v);
    return l === null ? null : 1.05 / (l + 0.05);
  };
  const home = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  for (const m of home.matchAll(/<img[^>]*src="([^"]+\.svg)"[^>]*>/g)) {
    const file = path.join(dir, m[1].replace(/^\.\//, ''));
    if (!fs.existsSync(file)) continue;
    const art = fs.readFileSync(file, 'utf8');
    const paints = [...art.matchAll(/(?:fill|stroke)="([^"]+)"/g)].map((x) => x[1].toLowerCase())
      .filter((v) => v !== 'none' && !v.startsWith('url('));
    if (!paints.length) continue;
    const ratios = paints.map(onWhite);
    // An unreadable colour here means the image might be fine; don't guess.
    if (ratios.some((r) => r === null)) continue;
    const best = Math.max(...ratios);
    if (best >= 3) continue;
    if (!forced.some((rule) => /content\s*:\s*url\(/.test(rule))) {
      errors.push(`${path.basename(m[1])} has nothing in it that reaches 3:1 against white (its strongest colour manages ${best.toFixed(1)}:1), and nothing in the stylesheet swaps it under (forced-colors: active) — in Windows high contrast the header has no logo in it`);
    }
  }
})();

// Each printable declares the paper it wants in its own `@page size`, and a PDF is made from
// it to hand to a print shop or send to a phone. Nobody compares the two. The business card
// asks for 3.75 x 2.25in — a 3.5 x 2in card with an eighth of an inch of bleed all round —
// and if that PDF ever came out Letter-sized, a print shop would either reject it or trim a
// card out of the middle of a mostly blank page, and the first anyone would know is a box of
// them. The page size is in the PDF as a /MediaBox in points, so the two can be compared
// without anything installed.
(() => {
  const pts = (v) => Math.round(v * 72 * 1000) / 1000;
  const PAPER = { letter: [8.5, 11], legal: [8.5, 14], a4: [8.27, 11.69] };
  for (const f of files) {
    if (!/^print\/[^/]+\/index\.html$/.test(rel(f))) continue;
    const html = fs.readFileSync(f, 'utf8');
    const m = html.match(/@page\s*\{[^}]*size:\s*([^;}]+)/);
    if (!m) continue;
    const spec = m[1].trim().toLowerCase();
    let want;
    const inches = spec.match(/^([\d.]+)in\s+([\d.]+)in$/);
    if (inches) want = [Number(inches[1]), Number(inches[2])];
    else {
      const named = spec.replace(/\s*(landscape|portrait)\s*/, '').trim();
      if (!PAPER[named]) continue;
      want = PAPER[named].slice();
      if (/landscape/.test(spec)) want.reverse();
    }
    const dirName = path.dirname(f);
    const pdf = fs.readdirSync(dirName).find((n) => n.endsWith('.pdf'));
    if (!pdf) continue;
    const bytes = fs.readFileSync(path.join(dirName, pdf));
    const boxes = [...bytes.toString('latin1').matchAll(/\/MediaBox\s*\[\s*([\d.-]+)\s+([\d.-]+)\s+([\d.-]+)\s+([\d.-]+)\s*\]/g)]
      .map((b) => [Number(b[3]) - Number(b[1]), Number(b[4]) - Number(b[2])]);
    if (!boxes.length) { errors.push(`${pdf} has no page size in it`); continue; }
    // The business card is the one with a size a print shop will measure: a US card is
    // 3.5 x 2in, and a shop wants an eighth of an inch of bleed on every side to trim into.
    // The docs promise exactly that, so the artifact has to keep the promise.
    if (/business-card/.test(pdf)) {
      if (boxes.length !== 2) errors.push(`${pdf} has ${boxes.length} page(s); a card printed both sides is two`);
      const [w, h] = boxes[0];
      if (Math.abs(w - pts(3.75)) > 1 || Math.abs(h - pts(2.25)) > 1) {
        errors.push(`${pdf} is ${(w / 72).toFixed(3)} x ${(h / 72).toFixed(3)} in; a 3.5 x 2in card with the eighth-inch bleed the docs promise a print shop is 3.75 x 2.25in`);
      }
    }
    for (const [w, h] of boxes) {
      if (Math.abs(w - pts(want[0])) > 1 || Math.abs(h - pts(want[1])) > 1) {
        errors.push(`${pdf} is ${(w / 72).toFixed(2)} x ${(h / 72).toFixed(2)} in, but the sheet asks for ${want[0]} x ${want[1]} in — a print shop goes by the PDF`);
        break;
      }
    }
  }
})();

// On the web build every stylesheet and script is asked for by an address that changes
// when the file does, so a browser holding last week's stylesheet can't pair it with this
// week's page. The stamp has to be there and has to be the hash of the file as built.
if (path.basename(dir) === 'dist') {
  const crypto = await import('node:crypto');
  for (const f of files) {
    const html = fs.readFileSync(f, 'utf8');
    for (const m of html.matchAll(/(?:href|src)="([^"]*assets\/([\w-]+\.(?:css|js)))(\?v=([0-9a-f]+))?"/g)) {
      const file = path.join(dir, 'assets', m[2]);
      if (!fs.existsSync(file)) continue;
      const want = crypto.createHash('sha1').update(fs.readFileSync(file)).digest('hex').slice(0, 8);
      if (!m[4]) errors.push(`${rel(f)}: asks for ${m[2]} with no version stamp, so a returning visitor can get an old copy with a new page`);
      else if (m[4] !== want) errors.push(`${rel(f)}: asks for ${m[2]}?v=${m[4]} but the file built is ${want}`);
    }
  }
}

// One action, one name. A customer learns the site's words for things from its buttons:
// the same destination reached by "Book sharpening", "Build your order", "Send your order"
// and "Ask for a pickup" reads as four different things to do. Every button to the same
// place carries the same words, and nothing a customer presses still calls the booking an
// "order".
{
  const byDest = new Map();
  const norm = (href) => href.replace(/^(\.\.\/|\.\/)+/, '').replace(/^\//, '').replace(/index\.html/, '').replace(/#.*$/, '');
  for (const f of files) {
    const html = fs.readFileSync(f, 'utf8').replace(/<header[\s\S]*?<\/header>/, (m) => m.replace(/<nav[\s\S]*?<\/nav>/g, ''));
    for (const m of html.matchAll(/<a class="(btn[^"]*)"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)) {
      const href = m[2];
      if (/^(mailto|https?|tel|sms):/.test(href) || href.startsWith('#')) continue;
      const text = m[3].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
      const k = norm(href);
      if (!byDest.has(k)) byDest.set(k, new Map());
      const t = byDest.get(k); t.set(text, (t.get(text) || []).concat(rel(f)));
    }
    for (const m of html.matchAll(/<(?:a|button)\b[^>]*>([^<]*\b[Oo]rders?\b[^<]*)<\/(?:a|button)>/g)) errors.push(`${rel(f)}: a button or link still calls the booking an order: "${m[1].trim()}"`);
  }
  for (const [dest, texts] of byDest) {
    if (texts.size > 1) errors.push(`buttons to ${dest || 'the home page'} have ${texts.size} names: ${[...texts].map(([t, fs]) => `"${t}" (${[...new Set(fs)].slice(0, 3).join(', ')})`).join(', ')}`);
  }
}

if (errors.length) {
  console.error(`${errors.length} problem(s) in ${rel(dir) || dir}:\n` + errors.map((e) => '  - ' + e).join('\n'));
  // Easy mistake to make: the printables link to PDFs that a separate step builds,
  // so a fresh build with no PDFs yet looks like a page full of broken links.
  if (errors.every((e) => e.includes('broken link') && (e.endsWith('.pdf') || e.endsWith('/preview.png')))) {
    console.error(`\nThose all come from scripts/pdfs.mjs. Run \`node scripts/pdfs.mjs ${path.basename(dir)}\` after building, then check again.`);
  }
  process.exit(1);
}
console.log(`OK: ${files.length} pages checked in ${path.basename(dir)}`);
