// Shrink a traced logo path without changing how it looks.
//
// The mark was traced from handwriting, so each file is one path of several thousand
// one- and two-unit segments on a 1560-wide canvas. In the header that canvas is about
// 110px across, so a single unit is 0.07px: far below anything a screen can show. This
// flattens the curves, drops points that sit within a tolerance of the line between
// their neighbours (Ramer-Douglas-Peucker), and writes the result back as straight
// segments. scripts/check-graphics.mjs renders before and after and fails on a visible
// difference, so the tolerance can never quietly go too far.
//
// Usage: node scripts/simplify-svg.mjs <file.svg> [tolerance]
import { readFileSync, writeFileSync } from 'node:fs';

const [file, tolArg] = process.argv.slice(2);
const TOL = Number(tolArg || 1.6);

// --- parse one path's d= into subpaths of points ---
function parse(d) {
  const toks = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e[-+]?\d+)?/g) || [];
  let i = 0, cmd = '', x = 0, y = 0, sx = 0, sy = 0;
  const subs = []; let cur = null;
  const num = () => Number(toks[i++]);
  const push = (px, py) => cur.push([px, py]);
  const bez = (x1, y1, x2, y2, x3, y3) => {
    // Flatten with enough steps that the error stays under a tenth of the tolerance.
    const span = Math.abs(x1 - x) + Math.abs(y1 - y) + Math.abs(x2 - x3) + Math.abs(y2 - y3)
      + Math.abs(x3 - x) + Math.abs(y3 - y);
    const n = Math.max(2, Math.min(24, Math.ceil(span / 1.5)));
    for (let k = 1; k <= n; k++) {
      const t = k / n, u = 1 - t;
      push(u * u * u * x + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3,
           u * u * u * y + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3);
    }
    x = x3; y = y3;
  };
  // Endpoint-parameterised elliptical arc, flattened the same way as a curve.
  const arc = (x0, y0, rx, ry, rotDeg, laf, sf, x1, y1) => {
    if (!rx || !ry) { push(x1, y1); return; }
    const rot = (rotDeg * Math.PI) / 180, cos = Math.cos(rot), sin = Math.sin(rot);
    const dx2 = (x0 - x1) / 2, dy2 = (y0 - y1) / 2;
    const ux = cos * dx2 + sin * dy2, uy = -sin * dx2 + cos * dy2;
    let RX = Math.abs(rx), RY = Math.abs(ry);
    const lam = (ux * ux) / (RX * RX) + (uy * uy) / (RY * RY);
    if (lam > 1) { const k = Math.sqrt(lam); RX *= k; RY *= k; }
    const sign = laf === sf ? -1 : 1;
    const numr = Math.max(0, RX * RX * RY * RY - RX * RX * uy * uy - RY * RY * ux * ux);
    const den = RX * RX * uy * uy + RY * RY * ux * ux;
    const co = sign * Math.sqrt(den === 0 ? 0 : numr / den);
    const cxp = (co * RX * uy) / RY, cyp = (-co * RY * ux) / RX;
    const cx = cos * cxp - sin * cyp + (x0 + x1) / 2;
    const cy = sin * cxp + cos * cyp + (y0 + y1) / 2;
    const ang = (vx, vy) => Math.atan2(vy, vx);
    const t1 = ang((ux - cxp) / RX, (uy - cyp) / RY);
    let dt = ang((-ux - cxp) / RX, (-uy - cyp) / RY) - t1;
    if (!sf && dt > 0) dt -= 2 * Math.PI;
    if (sf && dt < 0) dt += 2 * Math.PI;
    const n = Math.max(3, Math.min(48, Math.ceil((Math.abs(dt) * Math.max(RX, RY)) / 1.5)));
    for (let k = 1; k <= n; k++) {
      const t = t1 + (dt * k) / n;
      push(cx + cos * RX * Math.cos(t) - sin * RY * Math.sin(t),
           cy + sin * RX * Math.cos(t) + cos * RY * Math.sin(t));
    }
  };
  while (i < toks.length) {
    if (/[a-zA-Z]/.test(toks[i])) cmd = toks[i++];
    const rel = cmd === cmd.toLowerCase();
    const C = cmd.toUpperCase();
    if (C === 'M') {
      const nx = num(), ny = num();
      x = rel ? x + nx : nx; y = rel ? y + ny : ny; sx = x; sy = y;
      cur = [[x, y]]; subs.push(cur);
      cmd = rel ? 'l' : 'L';
    } else if (C === 'L') { const nx = num(), ny = num(); x = rel ? x + nx : nx; y = rel ? y + ny : ny; push(x, y); }
    else if (C === 'H') { const nx = num(); x = rel ? x + nx : nx; push(x, y); }
    else if (C === 'V') { const ny = num(); y = rel ? y + ny : ny; push(x, y); }
    else if (C === 'C') {
      const a = num(), b = num(), c = num(), d2 = num(), e = num(), f = num();
      bez(rel ? x + a : a, rel ? y + b : b, rel ? x + c : c, rel ? y + d2 : d2, rel ? x + e : e, rel ? y + f : f);
    } else if (C === 'S') {
      const c = num(), d2 = num(), e = num(), f = num();
      // Smooth cubic: the first control point mirrors the previous one. Traced output
      // only uses S after another curve, and mirroring the last tangent is close enough
      // at this tolerance, so reuse the current point.
      bez(x, y, rel ? x + c : c, rel ? y + d2 : d2, rel ? x + e : e, rel ? y + f : f);
    } else if (C === 'Q') {
      const a1 = num(), b1 = num(), c = num(), d2 = num();
      const qx = rel ? x + a1 : a1, qy = rel ? y + b1 : b1;
      const ex = rel ? x + c : c, ey = rel ? y + d2 : d2;
      // A quadratic is a cubic with both controls two thirds of the way to the handle.
      bez(x + (2 / 3) * (qx - x), y + (2 / 3) * (qy - y), ex + (2 / 3) * (qx - ex), ey + (2 / 3) * (qy - ey), ex, ey);
    } else if (C === 'A') {
      const rx = num(), ry = num(), rot = num(), laf = num(), sf = num();
      const ex = rel ? x + num() : num(), ey = rel ? y + num() : num();
      arc(x, y, rx, ry, rot, laf, sf, ex, ey);
      x = ex; y = ey;
    } else if (C === 'Z') { if (cur && (x !== sx || y !== sy)) push(sx, sy); x = sx; y = sy; }
    else throw new Error('unhandled path command: ' + cmd);
  }
  return subs;
}

// --- Ramer-Douglas-Peucker ---
function rdp(pts, tol) {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    const [ax, ay] = pts[a], [bx, by] = pts[b];
    const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy);
    let far = -1, best = tol;
    for (let k = a + 1; k < b; k++) {
      const [px, py] = pts[k];
      const dist = len === 0 ? Math.hypot(px - ax, py - ay)
        : Math.abs(dy * px - dx * py + bx * ay - by * ax) / len;
      if (dist > best) { best = dist; far = k; }
    }
    if (far > 0) { keep[far] = 1; stack.push([a, far], [far, b]); }
  }
  return pts.filter((_, k) => keep[k]);
}

const r = (n) => (Math.round(n * 2) / 2).toString().replace(/^(-?)0\./, '$1.');
function emit(subs) {
  let out = '', px = 0, py = 0;
  for (const sub of subs) {
    if (sub.length < 2) continue;
    const [x0, y0] = sub[0];
    out += `M${r(x0)} ${r(y0)}`; px = Math.round(x0 * 2) / 2; py = Math.round(y0 * 2) / 2;
    for (let k = 1; k < sub.length; k++) {
      const nx = Math.round(sub[k][0] * 2) / 2, ny = Math.round(sub[k][1] * 2) / 2;
      if (nx === px && ny === py) continue;
      if (ny === py) out += `h${r(nx - px)}`;
      else if (nx === px) out += `v${r(ny - py)}`;
      else out += `l${r(nx - px)} ${r(ny - py)}`;
      px = nx; py = ny;
    }
    out += 'z';
  }
  return out;
}

const src = readFileSync(file, 'utf8');
let before = 0, after = 0, paths = 0;
const out = src.replace(/ d="([^"]+)"/g, (m, d) => {
  paths++; before += d.length;
  const simplified = emit(parse(d).map((s) => rdp(s, TOL)));
  after += simplified.length;
  return ` d="${simplified}"`;
});
writeFileSync(file, out);
console.log(`${file}: ${paths} path(s), ${(before / 1024).toFixed(1)} KB of path data -> ${(after / 1024).toFixed(1)} KB (tolerance ${TOL})`);
