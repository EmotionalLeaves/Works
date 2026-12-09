// The knife on the ruler, drawn the same way as the hero knife: tapered handle,
// bolster, a chef's-knife profile with the tip high on the spine, a bevel line and
// a lit edge. Everything that depends on blade length lives here, because the build
// draws it once and the browser redraws it as the slider moves.
//
// Each exported function is self-contained: the build stringifies them into
// assets/ruler.js, where module scope doesn't come along.
export const SPINE_Y = 108, EDGE_Y = 199;

// Blade outline, heel at X0, tip at `len` inches. Proportions follow the hero
// knife: the spine runs straight to about two thirds, the tip sits high, and the
// edge lifts from just under half way.
export function bladePath(len, X0, PX) {
  const r = (n) => Math.round(n * 10) / 10;
  const spineY = 108, edgeY = 199, H = edgeY - spineY;
  const L = len * PX, x = (f) => r(X0 + L * f), tipY = r(spineY + H * 0.39);
  return `M${X0},${spineY} H${x(0.68)} C${x(0.84)},${spineY + 2} ${x(0.95)},${r(spineY + H * 0.16)} ${x(1)},${tipY}`
    + ` C${x(0.92)},${r(edgeY - H * 0.1)} ${x(0.75)},${edgeY} ${x(0.49)},${edgeY} H${X0}Z`;
}

// The cutting edge on its own, so it can carry the copper edge-light.
export function edgePath(len, X0, PX) {
  const r = (n) => Math.round(n * 10) / 10;
  const spineY = 108, edgeY = 199, H = edgeY - spineY;
  const L = len * PX, x = (f) => r(X0 + L * f), tipY = r(spineY + H * 0.39);
  return `M${X0},${edgeY} H${x(0.49)} C${x(0.75)},${edgeY} ${x(0.92)},${r(edgeY - H * 0.1)} ${x(1)},${tipY}`;
}

// The grind line just above the edge.
export function bevelPath(len, X0, PX) {
  const r = (n) => Math.round(n * 10) / 10;
  const spineY = 108, edgeY = 199, H = edgeY - spineY;
  const L = len * PX, x = (f) => r(X0 + L * f);
  return `M${r(X0 + 3)},${r(edgeY - H * 0.2)} H${x(0.47)} C${x(0.72)},${r(edgeY - H * 0.22)} ${x(0.88)},${r(edgeY - H * 0.34)} ${x(0.96)},${r(spineY + H * 0.5)}`;
}

// Handle, bolster and rivets. Fixed, since the handle never changes length.
// The shape is the hero knife's handle mapped into the box the ruler leaves it.
export function handleShapes(hx, X0) {
  const r = (n) => Math.round(n * 10) / 10;
  const spineY = 108, edgeY = 199, H = edgeY - spineY;
  const bolsterW = r((X0 - hx) * 0.12);
  const hw = X0 - hx - bolsterW;
  const topY = 126, botY = 181, h = botY - topY;
  const px = (f) => r(hx + hw * f), py = (f) => r(topY + h * f);
  return {
    handle: `M${px(0)},${py(0.114)} Q${px(-0.064)},${py(0.523)} ${px(0)},${py(0.932)}`
      + ` L${px(0.936)},${py(1)} Q${px(0.991)},${py(0.977)} ${px(1)},${py(0.841)}`
      + ` L${px(1)},${py(0.159)} Q${px(0.991)},${py(0.023)} ${px(0.936)},${py(0)} Z`,
    bolster: `M${px(1)},${r(topY - 2)} H${X0} V${r(edgeY - H * 0.18)} Q${r(X0 - bolsterW * 0.6)},${r(botY + 4)} ${px(1)},${botY} Z`,
    rivets: [0.26, 0.5, 0.74].map((f) => ({ cx: px(f), cy: py(0.5) })),
  };
}
