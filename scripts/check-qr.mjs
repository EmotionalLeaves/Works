// Reads every QR image the site prints and decodes it, rather than trusting a note about
// what it was meant to contain. These codes are on the flyer, its tear-off tabs, the
// business cards, the kitchen sheet, the price list, the care cards and the review cards:
// if one of them points somewhere wrong, it is wrong on paper, in somebody's hand, and
// nothing on screen would ever show it. No decoder is installed here, so this is one.
// Run: `node scripts/check-qr.mjs`
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const QR_DIR = path.join(ROOT, 'src/assets/qr');
const problems = [];

// segno writes each row as a run of horizontal strokes; turn that back into modules.
function matrixFromSvg(file) {
  const s = fs.readFileSync(file, 'utf8');
  const size = Number((s.match(/viewBox="0 0 (\d+) \1"/) || [])[1]);
  if (!size) throw new Error('no square viewBox');
  const d = (s.match(/ d="([^"]+)"/) || [])[1];
  if (!d) throw new Error('no path');
  const m = Array.from({ length: size }, () => new Array(size).fill(0));
  let x = 0, y = 0;
  for (const tok of d.match(/[MmhHvV][^MmhHvV]*/g) || []) {
    const cmd = tok[0];
    const n = (tok.slice(1).match(/-?\d*\.?\d+/g) || []).map(Number);
    if (cmd === 'M') { x = n[0]; y = n[1]; }
    else if (cmd === 'm') { x += n[0]; y += n[1]; }
    else if (cmd === 'h') { const row = Math.floor(y); for (let i = 0; i < n[0]; i++) m[row][Math.round(x) + i] = 1; x += n[0]; }
    else if (cmd === 'H') { const row = Math.floor(y); for (let i = Math.round(x); i < n[0]; i++) m[row][i] = 1; x = n[0]; }
    else throw new Error(`unexpected path command ${cmd}`);
  }
  return { m, size };
}

const ALIGN = { 1: [], 2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30], 6: [6, 34] };

function functionMap(size, version) {
  const f = Array.from({ length: size }, () => new Array(size).fill(0));
  const box = (r, c, h, w) => { for (let i = r; i < r + h; i++) for (let j = c; j < c + w; j++) if (i >= 0 && i < size && j >= 0 && j < size) f[i][j] = 1; };
  box(0, 0, 9, 9); box(0, size - 8, 9, 8); box(size - 8, 0, 8, 9);
  for (let i = 0; i < size; i++) { f[6][i] = 1; f[i][6] = 1; }
  for (const a of ALIGN[version] || []) for (const b of ALIGN[version] || []) {
    if ((a === 6 && b === 6) || (a === 6 && b === size - 7) || (a === size - 7 && b === 6)) continue;
    box(a - 2, b - 2, 5, 5);
  }
  return f;
}

const MASKS = [
  (i, j) => (i + j) % 2 === 0, (i, j) => i % 2 === 0, (i, j) => j % 3 === 0,
  (i, j) => (i + j) % 3 === 0, (i, j) => (Math.floor(i / 2) + Math.floor(j / 3)) % 2 === 0,
  (i, j) => ((i * j) % 2) + ((i * j) % 3) === 0, (i, j) => (((i * j) % 2) + ((i * j) % 3)) % 2 === 0,
  (i, j) => (((i + j) % 2) + ((i * j) % 3)) % 2 === 0,
];

function readFormat(m) {
  const bits = [];
  for (let i = 0; i < 6; i++) bits.push(m[8][i]);
  bits.push(m[8][7], m[8][8], m[7][8]);
  for (let i = 5; i >= 0; i--) bits.push(m[i][8]);
  let raw = 0;
  for (const b of bits) raw = (raw << 1) | b;
  const v = raw ^ 0b101010000010010;
  return { ec: ['M', 'L', 'H', 'Q'][(v >> 13) & 3], mask: (v >> 10) & 7 };
}

// Data codewords per block, by version and error-correction level: enough for the sizes a
// URL on this site reaches. [blocks, perBlock] or [b1, d1, b2, d2] for the split versions.
const BLOCKS = {
  '1L': [1, 19], '1M': [1, 16], '1Q': [1, 13], '1H': [1, 9],
  '2L': [1, 34], '2M': [1, 28], '2Q': [1, 22], '2H': [1, 16],
  '3L': [1, 55], '3M': [1, 44], '3Q': [2, 17], '3H': [2, 13],
  '4L': [1, 80], '4M': [2, 32], '4Q': [2, 24], '4H': [4, 9],
  '5L': [1, 108], '5M': [2, 43], '5Q': [2, 15, 2, 16], '5H': [2, 11, 2, 12],
  '6L': [2, 68], '6M': [4, 27], '6Q': [4, 19], '6H': [4, 15],
};

function dataBytes(m, size, version, mask, ec) {
  const f = functionMap(size, version);
  const mf = MASKS[mask];
  const bits = [];
  let col = size - 1, upward = true;
  while (col > 0) {
    if (col === 6) col -= 1;
    for (let k = 0; k < size; k++) {
      const row = upward ? size - 1 - k : k;
      for (const c of [col, col - 1]) {
        if (f[row][c]) continue;
        bits.push(mf(row, c) ? m[row][c] ^ 1 : m[row][c]);
      }
    }
    upward = !upward;
    col -= 2;
  }
  const cws = [];
  for (let i = 0; i + 7 < bits.length; i += 8) {
    let v = 0;
    for (let k = 0; k < 8; k++) v = (v << 1) | bits[i + k];
    cws.push(v);
  }
  const layout = BLOCKS[`${version}${ec}`];
  if (!layout) throw new Error(`no block layout known for version ${version} level ${ec}`);
  const groups = layout.length === 2 ? [[layout[0], layout[1]]] : [[layout[0], layout[1]], [layout[2], layout[3]]];
  const blocks = [];
  for (const [count, per] of groups) for (let i = 0; i < count; i++) blocks.push({ per, out: [] });
  const total = blocks.reduce((a, b) => a + b.per, 0);
  // Codewords are written one from each block in turn, so unpick them the same way.
  let at = 0;
  for (let i = 0; at < total; i++) {
    for (const b of blocks) {
      if (b.out.length > i && b.out.length >= b.per) continue;
      if (b.out.length < b.per) { b.out.push(cws[at++]); if (at >= total) break; }
    }
  }
  return Buffer.from(blocks.flatMap((b) => b.out));
}

function decode(file) {
  const { m, size } = matrixFromSvg(file);
  const version = (size - 17) / 4;
  if (!Number.isInteger(version)) throw new Error(`${size}x${size} is not a QR size`);
  const { ec, mask } = readFormat(m);
  const buf = dataBytes(m, size, version, mask, ec);
  let bit = 0;
  const take = (n) => { let v = 0; for (let k = 0; k < n; k++, bit++) v = (v << 1) | ((buf[bit >> 3] >> (7 - (bit & 7))) & 1); return v; };
  const mode = take(4);
  if (mode !== 4) throw new Error(`mode ${mode}, expected 8-bit byte mode`);
  const len = take(version <= 9 ? 8 : 16);
  const out = Buffer.alloc(len);
  for (let i = 0; i < len; i++) out[i] = take(8);
  return { text: out.toString('utf8'), version, ec, mask };
}

const site = JSON.parse(fs.readFileSync(process.env.SITE_JSON ? path.resolve(process.env.SITE_JSON) : path.join(ROOT, 'data/site.json'), 'utf8'));
const base = String(site.url).replace(/\/$/, '');
const expected = { 'site.svg': base, 'book.svg': `${base}/book/`, 'review.svg': `${base}/review/`, 'business.svg': `${base}/business/` };

for (const f of fs.readdirSync(QR_DIR).filter((x) => x.endsWith('.svg'))) {
  const want = expected[f];
  if (!want) { problems.push(`${f}: nothing says where this code should point`); continue; }
  try {
    const got = decode(path.join(QR_DIR, f));
    if (got.text !== want) problems.push(`${f}: scans as ${got.text} — it should be ${want}`);
    else console.log(`  ${f.padEnd(14)} v${got.version}-${got.ec} scans as ${got.text}`);
  } catch (e) {
    problems.push(`${f}: could not be read as a QR code (${e.message})`);
  }
}

if (problems.length) {
  console.error(`\n${problems.length} problem(s) with the printed codes:`);
  for (const p of problems) console.error('  - ' + p);
  process.exit(1);
}
console.log('OK: every QR code on the printed sheets scans to the address the settings give');
