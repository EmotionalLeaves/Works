// The drawn knife has to be the knife in the logo. Twice it was drawn from a description
// of the logo instead of from the logo, and twice the owner had to say so. This holds the
// geometry against the traced outline (scripts/fixtures/logo-knife.json), so a later
// "tidy-up" of the blade or handle can't quietly turn it back into some other knife.
//
// No browser needed: the paths are only M, H, L, C and Z with absolute coordinates, so
// they are sampled here and each traced point is measured to the nearest point drawn.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { bladePath, handleShapes, edgePath, spinePath, knifeShape } from '../src/ruler-geometry.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const trace = JSON.parse(fs.readFileSync(path.join(here, 'fixtures/logo-knife.json'), 'utf8'));

function sample(d) {
  const out = [];
  const toks = d.match(/[MHLCZ]|-?\d*\.?\d+/g);
  let i = 0, x = 0, y = 0, sx = 0, sy = 0, cmd = '';
  const num = () => Number(toks[i++]);
  const line = (x2, y2) => { for (let i = 0; i <= 50; i++) { const t = i / 50; out.push([x + (x2 - x) * t, y + (y2 - y) * t]); } x = x2; y = y2; };
  while (i < toks.length) {
    if (/[MHLCZ]/.test(toks[i])) cmd = toks[i++];
    if (cmd === 'M') { x = sx = num(); y = sy = num(); out.push([x, y]); cmd = 'L'; }
    else if (cmd === 'H') line(num(), y);
    else if (cmd === 'L') line(num(), num());
    else if (cmd === 'C') {
      const [x1, y1, x2, y2, x3, y3] = [num(), num(), num(), num(), num(), num()];
      for (let i = 0; i <= 100; i++) {
        const t = i / 100, u = 1 - t;
        out.push([u * u * u * x + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3, u * u * u * y + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3]);
      }
      x = x3; y = y3;
    } else if (cmd === 'Z') { line(sx, sy); }
    else throw new Error(`check-knife can't read "${cmd}" in a knife path`);
  }
  return out;
}
const nearest = (pts, px, py) => Math.sqrt(pts.reduce((m, [x, y]) => Math.min(m, (x - px) ** 2 + (y - py) ** 2), Infinity));

// A reference knife at the wide ruler's scale, 6 in long: long enough to be drawn at the
// logo's proportions, short enough that neither the depth cap nor the neck's limits apply.
// The trace measures along the whole length of steel, neck included; the geometry measures
// from the heel, which is 0.085 of the way along it. STEEL converts one to the other.
const LEN = 6, PX = 52, L = LEN * PX, STEEL = L / 0.915, X0 = 320;
const H = L * 0.34, spineY = 215 - H, N = H * 0.42;
const NECK = X0 - N * 0.65, HW = STEEL * (250 / 391.3), hx = NECK - HW;
const bx = (f) => X0 + (f - 0.085) * STEEL;
const fails = [];

const blade = sample(bladePath(LEN, X0, PX));
let worst = 0;
for (const [f, g] of trace.blade) worst = Math.max(worst, nearest(blade, bx(f), spineY + g * H) / H);
if (worst > 0.08) fails.push(`the blade strays ${(worst * 100).toFixed(0)}% of its depth from the logo's blade (8% allowed)`);

// The handle's trace is its grey fill, inside an outline about 0.12 neck-heights thick, and
// the drawn handle is the outside of that outline: so the allowance is wider here.
const handle = sample(handleShapes(hx, X0, LEN, PX).handle);
let worstH = 0;
for (const [p, q] of trace.handle) worstH = Math.max(worstH, nearest(handle, hx + p * HW, spineY + q * N) / N);
if (worstH > 0.3) fails.push(`the handle strays ${worstH.toFixed(2)} neck-heights from the logo's handle (0.30 allowed)`);

// The parts drawn on top of the blade have to follow the same outline.
const offBlade = (d) => Math.max(...sample(d).map(([x, y]) => nearest(blade, x, y)));
if (offBlade(edgePath(LEN, X0, PX)) > 0.6) fails.push('the lit edge is no longer on the blade\'s edge');
if (offBlade(spinePath(LEN, X0, PX)) > 0.6) fails.push('the spine highlight is no longer on the blade\'s spine');

// The ruler measures from X0, and the page tells people to measure heel to tip: so the
// cutting edge has to start exactly there and the tip has to land exactly one length on.
{
  const e = sample(edgePath(LEN, X0, PX)), first = e[0], last = e[e.length - 1];
  if (Math.abs(first[0] - X0) > 0.2) fails.push(`the heel is drawn ${(Math.abs(first[0] - X0) / PX).toFixed(2)} in away from the ruler's zero`);
  if (Math.abs(last[0] - (X0 + L)) > 0.2) fails.push(`a ${LEN} in knife is drawn ${((last[0] - X0) / PX).toFixed(2)} in from heel to tip`);
}

// The knife changes kind with its length, and it has to do it without a jump: the owner
// asked for the move from paring size to the long sizes to be smooth, with the blade and
// the handle both changing. Sweep the slider's whole range in twentieths of an inch at both
// ruler scales and hold every proportion to a small change per step; then hold the two ends
// to being different knives.
for (const px of [52, 32]) {
  let prev = null;
  for (let i = 0; i <= 220; i++) {
    const len = 2 + i * 0.05, k = knifeShape(len, px);
    if (prev) {
      const step = px * 0.05;
      const jumps = [['blade depth', Math.abs(k.H - prev.H) / step, 1.2], ['handle depth', Math.abs(k.N - prev.N) / step, 0.7],
        ['tip position', Math.abs(k.tipG - prev.tipG), 0.02], ['handle shape', Math.abs(k.amp - prev.amp), 0.03], ['handle length', Math.abs(k.handleLen - prev.handleLen), 0.02]];
      for (const [what, got, max] of jumps) if (got > max) { fails.push(`the ${what} jumps at ${len.toFixed(2)} in (scale ${px}): ${got.toFixed(3)} against ${max} allowed`); i = 999; break; }
    }
    prev = k;
  }
}
{
  const p = knifeShape(3, 52), c = knifeShape(8, 52);
  if (!(p.H / p.L < 0.27 && p.tipG > c.tipG + 0.15 && p.amp < 0.75 && p.handleLen < 0.85 && p.N / p.H > 0.7))
    fails.push('a 3 in knife is drawn as a small chef\'s knife: it should be slimmer, with its point lower, almost no heel and a plainer, shorter handle');
}

const hs = handleShapes(hx, X0, LEN, PX);
if (hs.rivets.length !== 3) fails.push(`the logo's handle has three rivets; this one has ${hs.rivets.length}`);
if (hs.bolster) fails.push("the logo's knife has no bolster");

if (fails.length) {
  console.error('The drawn knife is not the knife in the logo:\n  ' + fails.join('\n  '));
  console.error('The outline it is held to is scripts/fixtures/logo-knife.json, traced from the logo.');
  process.exit(1);
}
console.log(`OK: the drawn knife sits on the logo's knife (blade within ${(worst * 100).toFixed(1)}% of its depth, handle within ${worstH.toFixed(2)} neck-heights)`);
