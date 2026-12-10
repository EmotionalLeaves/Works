// Checks the part of the site nobody can see.
//
// Three pages carry a schema.org block: the home page describes the business, the prices
// page lists the offers, the FAQ page lists the questions. A search engine reads those to
// decide what this business is, where it is and what it charges, and if one of them is
// wrong or stops parsing there is nothing on screen to show it. Nothing checked them until
// this file.
//
// Run: `node scripts/check-jsonld.mjs [dir]`
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR = path.resolve(process.argv[2] || path.join(ROOT, 'dist'));
const site = JSON.parse(fs.readFileSync(process.env.SITE_JSON || path.join(ROOT, 'data/site.json'), 'utf8'));
const problems = [];
const bad = (where, msg) => problems.push(`${where}: ${msg}`);

const pages = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.html$/.test(p)) pages.push(p);
  }
})(DIR);

const ids = new Set();        // every @id this site defines
const refs = [];              // every @id it points at
const found = new Map();      // page -> blocks

for (const file of pages) {
  const where = path.relative(DIR, file);
  const html = fs.readFileSync(file, 'utf8');
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  // Anything between the tags that could be read as markup means the block ended where the
  // build did not intend it to, or is about to.
  for (const [, raw] of blocks) {
    if (/[<>]/.test(raw)) bad(where, 'the schema.org block contains a raw < or >, so a setting can close the script tag early');
  }
  const parsed = [];
  for (const [, raw] of blocks) {
    try { parsed.push(JSON.parse(raw)); }
    catch (e) { bad(where, `the schema.org block is not valid JSON: ${e.message}`); }
  }
  found.set(where, parsed);
  for (const d of parsed) {
    if (d['@context'] !== 'https://schema.org') bad(where, `@context is ${JSON.stringify(d['@context'])}, not https://schema.org`);
    if (!d['@type']) bad(where, 'a block has no @type, so nothing reading it knows what it describes');
    // A node that is only an @id references something defined elsewhere; one with an @id
    // and other keys is the definition.
    (function scan(node) {
      if (Array.isArray(node)) return node.forEach(scan);
      if (!node || typeof node !== 'object') return;
      if (node['@id']) { if (Object.keys(node).length === 1) refs.push([where, node['@id']]); else ids.add(node['@id']); }
      for (const v of Object.values(node)) scan(v);
    })(d);
  }
}

// ---- the business itself
const home = (found.get('index.html') || []).find((d) => d['@type'] === 'LocalBusiness');
if (!home) bad('index.html', 'the home page has no LocalBusiness block, so a search engine has no business to show');
else {
  const want = {
    name: site.name,
    legalName: site.legalName,
    url: site.url,
    email: site.email || undefined,
    telephone: site.phone || undefined,
  };
  for (const [k, v] of Object.entries(want)) {
    if (v === undefined) { if (home[k] !== undefined) bad('index.html', `LocalBusiness has ${k} "${home[k]}" but the settings leave it empty`); continue; }
    if (home[k] !== v) bad('index.html', `LocalBusiness ${k} is ${JSON.stringify(home[k])}, settings say ${JSON.stringify(v)}`);
  }
  const a = home.address || {};
  const addr = { streetAddress: site.dropOffStreet || undefined, postalCode: site.dropOffPostalCode || undefined, addressLocality: site.city, addressRegion: site.region };
  for (const [k, v] of Object.entries(addr)) {
    if (v === undefined) continue;
    if (a[k] !== v) bad('index.html', `the address ${k} is ${JSON.stringify(a[k])}, settings say ${JSON.stringify(v)}`);
  }
  const prices = site.lengthBands.map((b) => b.price);
  const min = Math.min(...prices), max = Math.max(...prices);
  if (home.priceRange !== `$${min}–$${max}`) bad('index.html', `priceRange is ${JSON.stringify(home.priceRange)}, the bands run $${min} to $${max}`);
  // The city must be named somewhere a crawler can read it as this business's place.
  const served = JSON.stringify(home.areaServed || '');
  if (!served.includes(site.city)) bad('index.html', `areaServed never mentions ${site.city}`);
  // Mail-in goes anywhere in the US and the site says so on four pages; the structured data
  // has to agree, or the business reads as local-only to anything that only reads the data.
  if (site.mailIn && !served.includes('United States')) bad('index.html', 'the site takes mail-in from anywhere in the US but areaServed does not say so');
  const sameAs = home.sameAs || [];
  const expectProfiles = [...(site.instagram ? [`https://instagram.com/${site.instagram}`] : []), ...(site.profiles || [])];
  if (JSON.stringify(sameAs) !== JSON.stringify(expectProfiles.length ? expectProfiles : undefined) && !(sameAs.length === 0 && expectProfiles.length === 0)) {
    bad('index.html', `sameAs is ${JSON.stringify(sameAs)}, settings give ${JSON.stringify(expectProfiles)}`);
  }
}

// ---- the offers, wherever they appear
const settingsPrices = new Map();
for (const b of site.lengthBands) settingsPrices.set(`Knife sharpening, ${b.label.charAt(0).toLowerCase() + b.label.slice(1)}`, b.price);
for (const o of site.otherServices) if (!String(o.price).trim().startsWith('+')) settingsPrices.set(o.name, Number(String(o.price).replace(/[^0-9.]/g, '')));

let offersSeen = 0;
for (const [where, blocks] of found) {
  (function scan(node) {
    if (Array.isArray(node)) return node.forEach(scan);
    if (!node || typeof node !== 'object') return;
    if (node['@type'] === 'Offer') {
      offersSeen++;
      const name = node.name;
      if (!settingsPrices.has(name)) bad(where, `an offer is called "${name}", which is not a price in data/site.json`);
      else if (node.price !== settingsPrices.get(name)) bad(where, `"${name}" is offered at ${JSON.stringify(node.price)}, settings say ${settingsPrices.get(name)}`);
      if (node.priceCurrency !== 'USD') bad(where, `"${name}" has no USD price currency, so the number means nothing`);
      if (typeof node.price !== 'number' || !(node.price > 0)) bad(where, `"${name}" is offered at ${JSON.stringify(node.price)}, which is not a price`);
    }
    for (const v of Object.values(node)) scan(v);
  })(blocks);
}
// Add-ons are priced on top of a sharpening, so they are deliberately left out; every other
// price has to be in there, or the site charges for something the data does not list.
const expectOffers = settingsPrices.size;
for (const [where, blocks] of found) {
  const cat = JSON.stringify(blocks).match(/"@type":"OfferCatalog"/g);
  if (!cat) continue;
  const names = new Set();
  (function scan(node) {
    if (Array.isArray(node)) return node.forEach(scan);
    if (!node || typeof node !== 'object') return;
    if (node['@type'] === 'Offer') names.add(node.name);
    for (const v of Object.values(node)) scan(v);
  })(blocks);
  const missing = [...settingsPrices.keys()].filter((n) => !names.has(n));
  if (missing.length) bad(where, `the offer catalog leaves out ${missing.map((m) => `"${m}"`).join(', ')}`);
}
if (!offersSeen) bad('the site', 'no page offers a price in a form a search engine can read');

// ---- the questions
for (const [where, blocks] of found) {
  const faq = blocks.find((d) => d['@type'] === 'FAQPage');
  if (!faq) continue;
  const html = fs.readFileSync(path.join(DIR, where), 'utf8');
  // What a person reads on the page, with the markup and the entities taken out.
  const text = html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ');
  const qs = faq.mainEntity || [];
  if (!qs.length) bad(where, 'the FAQPage block has no questions in it');
  // Google drops a FAQ whose answers are not on the page, so each one is checked against
  // what the page actually says. Compared without punctuation, since the typeset version on
  // the page uses curly quotes and dashes the data does not.
  // Compared on letters and digits alone. The page typesets its quotes and dashes, wraps the
  // email in a link, and ends up with a space before the full stop that the data has tight
  // against it — none of which is a difference in what it says.
  const flat = (t) => String(t).toLowerCase().replace(/[^a-z0-9]+/g, '');
  const pageText = flat(text);
  for (const q of qs) {
    if (q['@type'] !== 'Question') bad(where, `a FAQ entry is a ${q['@type']}, not a Question`);
    const name = q.name || '';
    const answer = (q.acceptedAnswer || {}).text || '';
    if (!answer) bad(where, `the question "${name}" has no answer in the data`);
    if (!pageText.includes(flat(name))) bad(where, `the question "${name}" is in the data but not on the page`);
    else if (answer && !pageText.includes(flat(answer))) bad(where, `the answer to "${name}" is not the one the page gives`);
  }
  // And the other way round: a question on the page but not in the data is a question that
  // can never show up in a search result.
  const onPage = [...html.matchAll(/<summary[^>]*><h3[^>]*>([\s\S]*?)<\/h3>/g)].map((m) => m[1].replace(/<[^>]+>/g, '').trim());
  const inData = qs.map((q) => flat(q.name));
  for (const h of onPage) if (!inData.includes(flat(h))) bad(where, `the page asks "${h}" but the data does not, so it can never appear in a search result`);
}

// ---- references
for (const [where, id] of refs) {
  if (!ids.has(id)) bad(where, `points at ${id}, which nothing on the site defines`);
}

if (problems.length) {
  console.error(`${problems.length} problem(s) in the structured data:\n  - ${problems.join('\n  - ')}`);
  process.exit(1);
}
const faqCount = [...found.values()].flat().filter((d) => d['@type'] === 'FAQPage').reduce((n, d) => n + (d.mainEntity || []).length, 0);
console.log(`OK: the business, ${offersSeen} offers across ${[...found.values()].filter((b) => b.length).length} pages and ${faqCount} questions all say what data/site.json says`);
