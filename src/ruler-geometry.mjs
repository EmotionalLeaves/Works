// The knife on the ruler, drawn the same way as the hero knife: tapered handle,
// bolster, a bevel line and a lit edge.
//
// The profile is the one in the logo: a straight spine that runs to the tip, a deep heel,
// and an edge that is flat near the heel and then rises in one long belly to meet the
// spine at a point. Every knife the site draws comes through here, so the mark and the drawings are
// the same knife.
//
// The blade gets deeper as it gets longer, the way real knives do — a 3 in paring
// knife is a shallow blade, a 10 in chef's knife is a deep one — up to a cap that
// keeps it clear of the price bands above. The edge stays on the same line just
// above the ruler, so the spine and the handle move instead.
//
// Each exported function is self-contained, including the depth formula: the build
// stringifies them into assets/ruler.js, where module scope doesn't come along.
export const EDGE_Y = 215;

export function bladePath(len, X0, PX) {
  const r = (n) => Math.round(n * 10) / 10;
  const edgeY = 215, H = Math.min(114, Math.max(30, len * PX * 0.26)), spineY = r(edgeY - H);
  const L = len * PX, x = (f) => r(X0 + L * f), tipY = r(spineY + H * 0.14);
  return `M${X0},${spineY} H${x(0.8)}`
    + ` C${x(0.92)},${spineY} ${x(0.98)},${r(spineY + H * 0.05)} ${x(1)},${tipY}`
    + ` C${x(0.9)},${r(edgeY - H * 0.3)} ${x(0.68)},${edgeY} ${x(0.38)},${edgeY} H${X0}Z`;
}

// The cutting edge on its own, so it can carry the copper edge-light.
export function edgePath(len, X0, PX) {
  const r = (n) => Math.round(n * 10) / 10;
  const edgeY = 215, H = Math.min(114, Math.max(30, len * PX * 0.26)), spineY = r(edgeY - H);
  const L = len * PX, x = (f) => r(X0 + L * f), tipY = r(spineY + H * 0.14);
  return `M${X0},${edgeY} H${x(0.38)} C${x(0.68)},${edgeY} ${x(0.9)},${r(edgeY - H * 0.3)} ${x(1)},${tipY}`;
}

// The grind line just above the edge.
export function bevelPath(len, X0, PX) {
  const r = (n) => Math.round(n * 10) / 10;
  const edgeY = 215, H = Math.min(114, Math.max(30, len * PX * 0.26)), spineY = r(edgeY - H);
  const L = len * PX, x = (f) => r(X0 + L * f);
  return `M${r(X0 + 3)},${r(edgeY - H * 0.18)} H${x(0.4)} C${x(0.66)},${r(edgeY - H * 0.19)} ${x(0.85)},${r(edgeY - H * 0.44)} ${x(0.95)},${r(spineY + H * 0.3)}`;
}

// Handle, bolster and rivets. They sit on the blade's heel, so they move with it.
// Shape is the hero knife's handle mapped into the box the ruler leaves it.
export function handleShapes(hx, X0, len, PX) {
  const r = (n) => Math.round(n * 10) / 10;
  const edgeY = 215, H = Math.min(114, Math.max(30, len * PX * 0.26)), spineY = r(edgeY - H);
  const hh = r(Math.min(55, Math.max(24, H * 0.6)));
  const topY = r(spineY + (H - hh) / 2), botY = r(topY + hh);
  const bolsterW = r((X0 - hx) * 0.12), hw = X0 - hx - bolsterW;
  const px = (f) => r(hx + hw * f), py = (f) => r(topY + hh * f);
  return {
    handle: `M${px(0)},${py(0.114)} Q${px(-0.064)},${py(0.523)} ${px(0)},${py(0.932)}`
      + ` L${px(0.936)},${py(1)} Q${px(0.991)},${py(0.977)} ${px(1)},${py(0.841)}`
      + ` L${px(1)},${py(0.159)} Q${px(0.991)},${py(0.023)} ${px(0.936)},${py(0)} Z`,
    bolster: `M${px(1)},${r(topY - hh * 0.05)} H${X0} V${r(edgeY - H * 0.18)} Q${r(X0 - bolsterW * 0.6)},${r(botY + hh * 0.1)} ${px(1)},${botY} Z`,
    rivets: [0.26, 0.5, 0.74].map((f) => ({ cx: px(f), cy: py(0.5) })),
    r: r(Math.max(2.2, hh * 0.085)),
  };
}

// The top edge of the blade on its own: the straight run and the sweep down to the tip.
// A flat-ground spine catches the light as a line along that edge, and drawing it as a
// straight line — which it was, until the blade started tapering — leaves it hanging in
// the air past the point where the blade falls away beneath it.
export function spinePath(len, X0, PX) {
  const r = (n) => Math.round(n * 10) / 10;
  const edgeY = 215, H = Math.min(114, Math.max(30, len * PX * 0.26)), spineY = r(edgeY - H);
  const L = len * PX, x = (f) => r(X0 + L * f), tipY = r(spineY + H * 0.14);
  return `M${X0},${spineY} H${x(0.8)} C${x(0.92)},${spineY} ${x(0.98)},${r(spineY + H * 0.05)} ${x(1)},${tipY}`;
}

// Soft highlight down the flat of the blade, like the hero knife's sheen.
export function sheenPath(len, X0, PX) {
  const r = (n) => Math.round(n * 10) / 10;
  const edgeY = 215, H = Math.min(114, Math.max(30, len * PX * 0.26)), spineY = r(edgeY - H);
  const L = len * PX, x = (f) => r(X0 + L * f);
  return `M${x(0.05)},${r(spineY + H * 0.2)} H${x(0.6)} C${x(0.76)},${r(spineY + H * 0.21)} ${x(0.86)},${r(spineY + H * 0.25)} ${x(0.93)},${r(spineY + H * 0.31)}`;
}

// Where the tip sits, so the marker line can start at the point and not cross the blade.
export function tipY(len, PX) {
  const r = (n) => Math.round(n * 10) / 10;
  const edgeY = 215, H = Math.min(114, Math.max(30, len * PX * 0.26));
  return r(edgeY - H + H * 0.14);
}
