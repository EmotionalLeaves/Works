// Checks a built copy of the site. Run after building: `node scripts/check.mjs dist` (or dist-offline).
// Fails (exit 1) on: broken internal links or assets, pages without exactly one h1, a title or a
// description, images without alt text, invalid JSON-LD, leftover placeholder text, or duplicate ids.
import fs from 'node:fs';
import path from 'node:path';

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
  for (const m of html.matchAll(/<img\b[^>]*>/g)) if (!/\balt="[^"]+"/.test(m[0])) errors.push(`${where}: image without alt: ${m[0].slice(0, 80)}`);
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
    // NO_PDFS=1: the printable PDFs aren't made in this build (scripts/check-settings.mjs), so don't count them.
    if (!fs.existsSync(target) && !(process.env.NO_PDFS && url.endsWith('.pdf'))) errors.push(`${where}: broken link ${url}`);
    const hash = url.split('#')[1];
    if (hash && target.endsWith('.html') && fs.existsSync(target)) {
      const t = fs.readFileSync(target, 'utf8');
      if (!t.includes(`id="${hash}"`)) errors.push(`${where}: link to missing anchor ${url}`);
    }
  }
}

if (errors.length) {
  console.error(`${errors.length} problem(s) in ${rel(dir) || dir}:\n` + errors.map((e) => '  - ' + e).join('\n'));
  process.exit(1);
}
console.log(`OK: ${files.length} pages checked in ${path.basename(dir)}`);
