// Outline of a chef's knife blade, heel at X0, tip at the given length in inches.
// Shared by the build (first drawing) and the browser (live drawing as the slider moves).
export function bladePath(len, X0, PX) {
  const L = len * PX;
  const r = (n) => Math.round(n * 10) / 10;
  const spineY = 124, edgeY = 197, tipY = 172;
  return [
    `M${X0},${spineY}`,
    `H${r(X0 + L * 0.66)}`,
    `C${r(X0 + L * 0.88)},${spineY + 2} ${r(X0 + L * 0.97)},${spineY + 24} ${r(X0 + L)},${tipY}`,
    `C${r(X0 + L * 0.9)},${edgeY - 4} ${r(X0 + L * 0.68)},${edgeY} ${r(X0 + L * 0.42)},${edgeY}`,
    `H${X0}Z`,
  ].join(' ');
}
