// Jigsaw piece geometry shared by every puzzle illustration in the product.
//
// piecePath(w, h, edges, { knob, radius }) returns an SVG path for a w×h piece
// whose origin is its top-left body corner. Each edge is:
//    1  → tab (bulges outward)
//   -1  → blank (notch cut inward)
//    0  → flat
// A tab on one piece and a blank on its neighbour use identical geometry, so
// adjacent pieces interlock exactly. Tabs protrude by knobDepth(knob).

// Classic knob profile in knob units: s runs along the edge (0 = edge midpoint),
// v runs along the normal (negative = away from the body).
const KNOB = [
  [[-0.06, -0.02], [-0.05, -0.06], [-0.08, -0.1]],
  [[-0.15, -0.18], [-0.1, -0.27], [0, -0.27]],
  [[0.1, -0.27], [0.15, -0.18], [0.08, -0.1]],
  [[0.05, -0.06], [0.06, -0.02], [0.1, 0]],
];
const NECK = 0.1;

export const knobDepth = (knob) => knob * 0.27;

const f = (n) => Math.round(n * 100) / 100;

// Draw one edge from p0 to p1 (already offset for corner radii).
const edge = (p0, p1, dir, normal, type, knob) => {
  if (!type) return `L ${f(p1[0])} ${f(p1[1])}`;
  const mid = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2];
  const pt = ([s, v]) => {
    const out = -v * type * knob;
    return `${f(mid[0] + dir[0] * s * knob + normal[0] * out)} ${f(mid[1] + dir[1] * s * knob + normal[1] * out)}`;
  };
  const start = pt([-NECK, 0]);
  return `L ${start} ` + KNOB.map((seg) => `C ${seg.map(pt).join(', ')}`).join(' ') + ` L ${f(p1[0])} ${f(p1[1])}`;
};

export const piecePath = (w, h, { top = 0, right = 0, bottom = 0, left = 0 } = {}, { knob = Math.min(w, h) * 0.9, radius = 14 } = {}) => {
  const r = radius;
  return [
    `M ${r} 0`,
    edge([r, 0], [w - r, 0], [1, 0], [0, -1], top, knob),
    `A ${r} ${r} 0 0 1 ${w} ${r}`,
    edge([w, r], [w, h - r], [0, 1], [1, 0], right, knob),
    `A ${r} ${r} 0 0 1 ${w - r} ${h}`,
    edge([w - r, h], [r, h], [-1, 0], [0, 1], bottom, knob),
    `A ${r} ${r} 0 0 1 0 ${h - r}`,
    edge([0, h - r], [0, r], [0, -1], [-1, 0], left, knob),
    `A ${r} ${r} 0 0 1 ${r} 0 Z`,
  ].join(' ');
};
