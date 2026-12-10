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
// Each exported function is self-contained, including the depth formula: the build
// stringifies them into assets/ruler.js, where module scope doesn't come along.
export const EDGE_Y = 215;

export function bladePath(len, X0, PX) {
  const r = (n) => Math.round(n * 10) / 10;
  const edgeY = 215, H = Math.min(114, Math.max(30, len * PX * 0.34)), spineY = r(edgeY - H);
  const N = Math.min(PX * 0.92, Math.max(PX * 0.54, H * 0.42));
  const L = len * PX, x = (f) => r(X0 + L * f), y = (g) => r(spineY + H * g);
  const nx = (k) => r(X0 - N * k);
  return `M${nx(0.65)},${spineY} H${x(0.51)}`
    + ` C${x(0.76)},${spineY} ${x(0.92)},${y(0.12)} ${x(1)},${y(0.305)}`
    + ` C${x(0.85)},${y(0.82)} ${x(0.51)},${edgeY} ${x(0.13)},${edgeY} H${X0}`
    + ` C${nx(0.02)},${y(0.7)} ${nx(0.19)},${r(Math.min(edgeY, spineY + N * 1.14))} ${nx(0.65)},${r(spineY + N)}Z`;
}

// The cutting edge on its own, heel to tip, so it can carry the copper edge-light.
export function edgePath(len, X0, PX) {
  const r = (n) => Math.round(n * 10) / 10;
  const edgeY = 215, H = Math.min(114, Math.max(30, len * PX * 0.34)), spineY = r(edgeY - H);
  const L = len * PX, x = (f) => r(X0 + L * f), y = (g) => r(spineY + H * g);
  return `M${X0},${edgeY} H${x(0.13)} C${x(0.51)},${edgeY} ${x(0.85)},${y(0.82)} ${x(1)},${y(0.305)}`;
}

// The grind line just above the edge.
export function bevelPath(len, X0, PX) {
  const r = (n) => Math.round(n * 10) / 10;
  const edgeY = 215, H = Math.min(114, Math.max(30, len * PX * 0.34)), spineY = r(edgeY - H);
  const L = len * PX, x = (f) => r(X0 + L * f), y = (g) => r(spineY + H * g);
  return `M${x(0.02)},${y(0.84)} H${x(0.15)} C${x(0.48)},${y(0.84)} ${x(0.78)},${y(0.7)} ${x(0.95)},${y(0.36)}`;
}

// Handle and rivets. The handle runs level with the spine and meets the blade's neck, so
// it moves with them. p runs butt (0) to blade (1); q is depth in neck-heights.
export function handleShapes(hx, X0, len, PX) {
  const r = (n) => Math.round(n * 10) / 10;
  const edgeY = 215, H = Math.min(114, Math.max(30, len * PX * 0.34)), spineY = r(edgeY - H);
  const N = Math.min(PX * 0.92, Math.max(PX * 0.54, H * 0.42));
  const hw = X0 - N * 0.65 - hx;
  const P = (p, q) => `${r(hx + hw * p)},${r(spineY + N * q)}`;
  return {
    handle: `M${P(1, 0)} L${P(0.07, 0)}`
      + ` C${P(0.03, 0)} ${P(0, 0.1)} ${P(0, 0.3)}`
      + ` C${P(0, 0.9)} ${P(0.01, 1.3)} ${P(0.07, 1.46)}`
      + ` C${P(0.11, 1.55)} ${P(0.15, 1.54)} ${P(0.165, 1.3)}`
      + ` C${P(0.18, 1.05)} ${P(0.21, 0.89)} ${P(0.26, 0.89)}`
      + ` C${P(0.33, 0.89)} ${P(0.38, 1.29)} ${P(0.5, 1.29)}`
      + ` C${P(0.62, 1.29)} ${P(0.66, 1)} ${P(0.78, 0.98)}`
      + ` L${P(1, 1)} Z`,
    rivets: [0.12, 0.48, 0.84].map((p) => ({ cx: r(hx + hw * p), cy: r(spineY + N * 0.46) })),
    r: r(Math.max(2.2, N * 0.2)),
  };
}

// The top edge of the blade on its own: the straight run and the drop to the tip. A spine
// catches the light as a line along that edge, and drawing it as a straight line leaves
// it hanging in the air past the point where the blade falls away beneath it.
export function spinePath(len, X0, PX) {
  const r = (n) => Math.round(n * 10) / 10;
  const edgeY = 215, H = Math.min(114, Math.max(30, len * PX * 0.34)), spineY = r(edgeY - H);
  const N = Math.min(PX * 0.92, Math.max(PX * 0.54, H * 0.42));
  const L = len * PX, x = (f) => r(X0 + L * f), y = (g) => r(spineY + H * g);
  return `M${r(X0 - N * 0.65)},${spineY} H${x(0.51)} C${x(0.76)},${spineY} ${x(0.92)},${y(0.12)} ${x(1)},${y(0.305)}`;
}

// Soft highlight down the flat of the blade.
export function sheenPath(len, X0, PX) {
  const r = (n) => Math.round(n * 10) / 10;
  const edgeY = 215, H = Math.min(114, Math.max(30, len * PX * 0.34)), spineY = r(edgeY - H);
  const L = len * PX, x = (f) => r(X0 + L * f), y = (g) => r(spineY + H * g);
  return `M${x(0)},${y(0.2)} H${x(0.45)} C${x(0.65)},${y(0.2)} ${x(0.78)},${y(0.25)} ${x(0.89)},${y(0.34)}`;
}

// Where the tip sits, so the marker line can start at the point and not cross the blade.
export function tipY(len, PX) {
  const r = (n) => Math.round(n * 10) / 10;
  const edgeY = 215, H = Math.min(114, Math.max(30, len * PX * 0.34));
  return r(edgeY - H + H * 0.305);
}
