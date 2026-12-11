// Every knife the site draws comes through here, and the knife is the one in the logo.
//
// These numbers are measured, not judged by eye: the logo's knife was traced, turned so the
// spine lies level, and its outline sampled every ten pixels. What it shows:
//   - the blade is 0.34 as deep as its edge is long, heel to tip;
//   - the spine is straight for half the edge's length, then drops to a tip that sits 30%
//     of the way down the blade;
//   - the edge is flat for a short run past the heel and then one long belly up to the tip;
//   - the heel is a point, with a curved notch back up into a neck 0.42 of the blade deep;
//   - the handle carries on level with the spine, swells in the middle, pinches, and ends
//     in a hook that drops towards the edge side; three rivets sit a little above its middle;
//   - there is no bolster.
//
// X0 is the heel: the point where the cutting edge starts. That is where a blade is
// measured from ("heel to tip", as the page says), so it is where the ruler's zero is. The
// neck runs back from there to the handle, 0.65 of a neck-height long, and the handle is
// shortened by the same amount so it still ends at hx.
//
// The neck, and with it the handle, is kept between 0.54 and 0.92 of an inch at the
// drawing's own scale. A paring knife's handle is about as deep as its blade, not 0.42 of
// it, and a handle scaled down with a 2 in blade came out as a stick; a handle scaled up
// with a 13 in blade on the phone's ruler, where an inch is 32 units and the handle 146
// long, came out as a block with a hook on it.
//
// The blade gets deeper as it gets longer up to a cap that keeps it clear of the price
// bands above the ruler. The edge stays on the same line just above the ruler, so the
// spine and the handle move instead.
//
// The logo's knife is a chef's knife, and a 3 in paring knife is not a small chef's knife:
// it is slimmer, has almost no heel, a plainer and shorter handle, and a point that sits
// near the middle of the blade. knifeShape() gives every proportion as a smooth function
// of length, so the drawing changes kind as the ruler's slider moves: paring up to 3 in,
// the logo's own proportions at 6 in, and past that a blade that keeps lengthening while
// its depth eases towards a ceiling (a slicer is long, not tall). Nothing in it switches
// at a threshold; each value is blended, so there is no length at which the knife jumps.
//
// The build stringifies these functions into assets/ruler.js one by one, where module scope
// doesn't come along: each uses only its arguments and knifeShape, which is passed in first.
export const EDGE_Y = 215;

export function knifeShape(len, PX) {
  const L = len * PX;
  const u = Math.max(0, Math.min(1, (len - 3) / 3)), s = u * u * (3 - 2 * u); // 0 paring, 1 chef
  const mix = (a, b) => a + (b - a) * s;
  const raw = L * mix(0.22, 0.34);
  // Eases into a ceiling of 2.19 in of depth instead of hitting it. The ceiling is in inches
  // at the drawing's own scale (114 units on the wide ruler), so the phone's ruler, the
  // stage drawings and the home page all draw a 12 in knife as the same slicer.
  const cap = PX * 2.19, ease = PX * 0.19, knee = cap - ease;
  const H = Math.max(PX * 0.5, raw < knee ? raw : cap - ease * Math.exp(-(raw - knee) / ease));
  const N = Math.min(PX * 0.92, Math.max(PX * 0.42, H * mix(0.8, 0.42)));
  return {
    L, H, N, s,
    spineY: 215 - H,
    spineFlat: mix(0.38, 0.51),  // how far the spine runs straight
    c1: mix(0.3, 0.25),          // how gently it starts to fall
    c2x: mix(0.84, 0.92), c2g: mix(0.52, 0.393), // how it arrives at the point
    tipG: mix(0.62, 0.305),      // how far down the blade the point sits
    bellyFrom: mix(0.18, 0.13),  // how far the edge runs flat before it rises
    e1x: mix(0.55, 0.51), e2x: mix(0.84, 0.85), e2y: mix(0.95, 0.82),
    amp: mix(0.6, 1),            // how much of the logo handle's swell and hook
    handleLen: mix(0.8, 1),      // share of the space behind the blade the handle takes
  };
}

export function bladePath(len, X0, PX) {
  const r = (n) => Math.round(n * 10) / 10, k = knifeShape(len, PX);
  const x = (f) => r(X0 + k.L * f), y = (g) => r(k.spineY + k.H * g), nx = (m) => r(X0 - k.N * m);
  const drop = k.H - k.N;
  return `M${nx(0.65)},${r(k.spineY)} H${x(k.spineFlat)}`
    + ` C${x(k.spineFlat + k.c1)},${r(k.spineY)} ${x(k.c2x)},${y(k.tipG * k.c2g)} ${x(1)},${y(k.tipG)}`
    + ` C${x(k.e2x)},${y(k.e2y)} ${x(k.e1x)},215 ${x(k.bellyFrom)},215 H${X0}`
    + ` C${nx(0.02)},${r(k.spineY + k.N + drop * 0.48)} ${nx(0.19)},${r(k.spineY + k.N + drop * 0.1)} ${nx(0.65)},${r(k.spineY + k.N)}Z`;
}

// The cutting edge on its own, heel to tip, so it can carry the copper edge-light.
export function edgePath(len, X0, PX) {
  const r = (n) => Math.round(n * 10) / 10, k = knifeShape(len, PX);
  const x = (f) => r(X0 + k.L * f), y = (g) => r(k.spineY + k.H * g);
  return `M${X0},215 H${x(k.bellyFrom)} C${x(k.e1x)},215 ${x(k.e2x)},${y(k.e2y)} ${x(1)},${y(k.tipG)}`;
}

// The grind line just above the edge.
export function bevelPath(len, X0, PX) {
  const r = (n) => Math.round(n * 10) / 10, k = knifeShape(len, PX);
  const x = (f) => r(X0 + k.L * f), y = (g) => r(k.spineY + k.H * g);
  return `M${x(0.02)},${y(0.84)} H${x(k.bellyFrom + 0.02)} C${x(k.e1x - 0.03)},${y(0.84)} ${x(k.e2x - 0.07)},${y(k.e2y - 0.12)} ${x(0.95)},${y(k.tipG + 0.055)}`;
}

// Handle and rivets. The handle runs level with the spine and meets the blade's neck, so
// it moves with them. p runs butt (0) to blade (1); q is depth in neck-heights, and the
// logo's swell, pinch and hook are scaled by k.amp so a paring knife's handle is plainer.
export function handleShapes(hx, X0, len, PX) {
  const r = (n) => Math.round(n * 10) / 10, k = knifeShape(len, PX);
  const front = X0 - k.N * 0.65, hw = (front - hx) * k.handleLen, butt = front - hw;
  const P = (p, q) => `${r(butt + hw * p)},${r(k.spineY + k.N * (q > 0.95 || (q > 0.8 && p > 0.15) ? 1 + (q - 1) * k.amp : q))}`;
  return {
    handle: `M${P(1, 0)} L${P(0.07, 0)}`
      + ` C${P(0.03, 0)} ${P(0, 0.1)} ${P(0, 0.3)}`
      + ` C${P(0, 0.9)} ${P(0.01, 1.3)} ${P(0.07, 1.46)}`
      + ` C${P(0.11, 1.55)} ${P(0.15, 1.54)} ${P(0.165, 1.3)}`
      + ` C${P(0.18, 1.05)} ${P(0.21, 0.89)} ${P(0.26, 0.89)}`
      + ` C${P(0.33, 0.89)} ${P(0.38, 1.29)} ${P(0.5, 1.29)}`
      + ` C${P(0.62, 1.29)} ${P(0.66, 1)} ${P(0.78, 0.98)}`
      + ` L${P(1, 1)} Z`,
    rivets: [0.12, 0.48, 0.84].map((p) => ({ cx: r(butt + hw * p), cy: r(k.spineY + k.N * 0.46) })),
    r: r(Math.max(2.2, k.N * 0.2)),
  };
}

// The top edge of the blade on its own: the straight run and the drop to the tip. A spine
// catches the light as a line along that edge, and drawing it as a straight line leaves
// it hanging in the air past the point where the blade falls away beneath it.
export function spinePath(len, X0, PX) {
  const r = (n) => Math.round(n * 10) / 10, k = knifeShape(len, PX);
  const x = (f) => r(X0 + k.L * f), y = (g) => r(k.spineY + k.H * g);
  return `M${r(X0 - k.N * 0.65)},${r(k.spineY)} H${x(k.spineFlat)} C${x(k.spineFlat + k.c1)},${r(k.spineY)} ${x(k.c2x)},${y(k.tipG * k.c2g)} ${x(1)},${y(k.tipG)}`;
}

// Soft highlight down the flat of the blade.
export function sheenPath(len, X0, PX) {
  const r = (n) => Math.round(n * 10) / 10, k = knifeShape(len, PX);
  const x = (f) => r(X0 + k.L * f), y = (g) => r(k.spineY + k.H * g);
  return `M${x(0)},${y(0.2)} H${x(k.spineFlat - 0.06)} C${x(0.65)},${y(0.2)} ${x(0.78)},${y(0.2 + k.tipG * 0.164)} ${x(0.89)},${y(0.157 + k.tipG * 0.6)}`;
}

// Where the tip sits, so the marker line can start at the point and not cross the blade.
export function tipY(len, PX) {
  const k = knifeShape(len, PX);
  return Math.round((k.spineY + k.H * k.tipG) * 10) / 10;
}
