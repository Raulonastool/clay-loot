// Extra sculpting tools in claymation's own language: every shape here is (x, y, z) => distance, the same as
// kit.sd, so they mix freely with kit.sd / kit.op and go through kit.sculpt. What the kit lacks and a museum of
// equipment needs: turned profiles, cut sheets, ground blades, hollow garments, and pressed surface patterns.
import { sd as kitSd, op, noise3 } from 'claymation/kit';
export { op, noise3 };
export const TAU = Math.PI * 2;
const { abs, min, max, floor, sin, cos, sqrt, PI } = Math, hypot = (a, b, c = 0) => sqrt(a * a + b * b + c * c); // Math.hypot guards against overflow, and pays for it on every sample

/** The kit's coil, the same distance to the last digit, found by looking in the nearest half first. A long one (a hem, a
 * belt's edge) asks a dozen questions instead of a hundred. */
function coil(points, r0, r1 = r0) {
  const n = points.length - 1, S = new Float64Array(n * 9), T = []; // each length: from, along, one over its length squared, radius, how the radius changes
  for (let i = 0; i < n; i++) { const a = points[i], b = points[i + 1], ra = r0 + (r1 - r0) * (i / n), rb = r0 + (r1 - r0) * ((i + 1) / n), u = b[0] - a[0], v = b[1] - a[1], w = b[2] - a[2]; S.set([a[0], a[1], a[2], u, v, w, u * u + v * v + w * w, ra, rb - ra], i * 9); }
  const grow = (from, to) => { const at = T.length; T.push(0, 0, 0, 0, 0, from, to); let c = [0, 0, 0]; for (let i = from; i <= to; i++) for (let k = 0; k < 3; k++) c[k] += points[i][k] / (to - from + 1); let r = 0; for (let i = from; i <= to; i++) r = max(r, hypot(points[i][0] - c[0], points[i][1] - c[1], points[i][2] - c[2]) + max(r0, r1)); T[at] = c[0]; T[at + 1] = c[1]; T[at + 2] = c[2]; T[at + 3] = r; if (to - from > 3) { const mid = (from + to) >> 1; grow(from, mid); T[at + 4] = grow(mid, to); } return at; };
  grow(0, n); const B = Float64Array.from(T), stack = new Int32Array(64), low = new Float64Array(64);
  let last = 0; // the next question is nearly always about the next grain of clay, so ask the length that answered the last one first
  const from = (i, x, y, z) => { const p = x - S[i], q = y - S[i + 1], s = z - S[i + 2], u = S[i + 3], v = S[i + 4], w = S[i + 5]; let h = (p * u + q * v + s * w) / (S[i + 6] || 1); h = h > 0 ? (h < 1 ? h : 1) : 0; const e = p - u * h, f = q - v * h, g = s - w * h; return sqrt(e * e + f * f + g * g) - (S[i + 7] + S[i + 8] * h); };
  return (x, y, z) => { let d = from(last, x, y, z), top = 1; stack[0] = 0; low[0] = -Infinity;
    while (top) { const at = stack[--top]; if (low[top] >= d) continue; const far = B[at + 4];
      if (far) { const L = at + 7, a = x - B[L], b = y - B[L + 1], c = z - B[L + 2], e = x - B[far], f = y - B[far + 1], g = z - B[far + 2], l = sqrt(a * a + b * b + c * c) - B[L + 3], r = sqrt(e * e + f * f + g * g) - B[far + 3];
        if (l < r) { if (r < d) { stack[top] = far; low[top++] = r; } if (l < d) { stack[top] = L; low[top++] = l; } } else { if (l < d) { stack[top] = L; low[top++] = l; } if (r < d) { stack[top] = far; low[top++] = r; } } continue; }
      for (let i = B[at + 5] * 9, end = B[at + 6] * 9; i < end; i += 9) { const k = from(i, x, y, z); if (k < d) { d = k; last = i; } } }
    return d; };
}
export const sd = { ...kitSd, coil };
export const clamp = (v, a = 0, b = 1) => min(b, max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth01 = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };

// ---- curves
/** Points -> a soft curve through them (Catmull-Rom), n steps between each pair. Works in 2D and 3D. */
export function curve(pts, n = 6, closed = false) {
  const N = pts.length, out = [], at = (i) => (closed ? pts[(i + N) % N] : pts[clamp(i, 0, N - 1)]);
  for (let i = 0; i < (closed ? N : N - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    for (let s = 0; s < n; s++) { const t = s / n, t2 = t * t, t3 = t2 * t;
      out.push(b.map((_, k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3))); } }
  if (!closed) out.push(pts[N - 1].slice());
  return out;
}
/** An oval of points in the xz plane. a runs from the front (+z), clockwise seen from above is positive x first. */
export const oval = (rx, rz, y = 0, { from = 0, to = TAU, n = 48, dy = null } = {}) =>
  Array.from({ length: n + 1 }, (_, i) => { const a = lerp(from, to, i / n); return [sin(a) * rx, y + (dy ? dy(a) : 0), cos(a) * rz]; });
export const rope = (pts, r0, r1 = r0, n = 6) => sd.coil(curve(pts, n), r0, r1);
/** Two or more strands wound round each other along a path. */
export function twist(pts, r, turns, strands = 2, spread = r * 0.85, n = 10) {
  const c = curve(pts, n), L = c.length, all = [];
  for (let s = 0; s < strands; s++) all.push(sd.coil(c.map((p, i) => { const q = c[min(L - 1, i + 1)], o = c[max(0, i - 1)], t = [q[0] - o[0], q[1] - o[1], q[2] - o[2]], l = hypot(...t) || 1; t.forEach((_, k) => (t[k] /= l));
    const u = abs(t[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0], b = cross(t, u), bl = hypot(...b) || 1; b.forEach((_, k) => (b[k] /= bl)); const m = cross(b, t), a = i / (L - 1) * turns * TAU + s / strands * TAU;
    return p.map((v, k) => v + (b[k] * cos(a) + m[k] * sin(a)) * spread); }), r));
  return op.union(...all);
}
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// ---- flat outlines: (u, v) => signed distance. Baked into a grid so a long outline costs one lookup.
export function outline(pts) { const n = pts.length;
  return bake((x, y) => { let d = Infinity, s = 1;
    for (let i = 0, j = n - 1; i < n; j = i++) { const a = pts[i], b = pts[j], ex = b[0] - a[0], ey = b[1] - a[1], wx = x - a[0], wy = y - a[1], t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1e-9)), qx = wx - ex * t, qy = wy - ey * t;
      d = min(d, qx * qx + qy * qy); const c1 = y >= a[1], c2 = y < b[1], c3 = ex * wy > ey * wx; if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s; }
    return s * sqrt(d); }, pts); }
/** A drawn line with thickness: the wall of a hollow turned form. */
export function line(pts, r) { const n = pts.length - 1;
  return bake((x, y) => { let d = Infinity; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[i + 1], ex = b[0] - a[0], ey = b[1] - a[1], t = clamp(((x - a[0]) * ex + (y - a[1]) * ey) / (ex * ex + ey * ey || 1e-9)); d = min(d, hypot(x - a[0] - ex * t, y - a[1] - ey * t)); } return d - r; }, pts, r); }
function bake(f, pts, r = 0) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; for (const [x, y] of pts) { x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y); }
  const p = 0.1 + r; x0 -= p; y0 -= p; x1 += p; y1 += p; const h = max(0.008, (x1 - x0 + y1 - y0) / 320), nx = Math.ceil((x1 - x0) / h) + 2, ny = Math.ceil((y1 - y0) / h) + 2, g = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) g[i + nx * j] = f(x0 + i * h, y0 + j * h);
  const X = x0 + (nx - 1.001) * h, Y = y0 + (ny - 1.001) * h;
  return (x, y) => { const cx = x < x0 ? x0 : x > X ? X : x, cy = y < y0 ? y0 : y > Y ? Y : y, o = cx === x && cy === y ? 0 : hypot(x - cx, y - cy);
    const u = (cx - x0) / h, v = (cy - y0) / h, i = u | 0, j = v | 0, a = u - i, b = v - j, k = i + nx * j; return (g[k] * (1 - a) + g[k + 1] * a) * (1 - b) + (g[k + nx] * (1 - a) + g[k + nx + 1] * a) * b + o; };
}

// ---- from flat to solid
/** A form turned on a wheel: a profile of [radius, height]. */
export const turned = (f2) => (x, y, z) => f2(hypot(x, z), y);
/** Cut from a sheet lying in xy, half thick, edges rounded by r. */
export const sheet = (f2, half, r = 0.02, z0 = 0) => (x, y, z) => { const a = f2(x, y) + r, b = abs(z - z0) - half + r; return min(max(a, b), 0) + hypot(max(a, 0), max(b, 0)) - r; };
/** A ground blade: thick along the middle, falling to an edge over `bevel`. */
export const ground = (f2, half, bevel, r = 0.012, fuller = null) => { const s = half / bevel, k = 1 / sqrt(1 + s * s);
  return (x, y, z) => { const d = f2(x, y); let t = min(half, max(0, -d) * s); if (fuller) t -= fuller(x, y); return max(d, (abs(z) - t) * k) - r; }; };
/** Squeeze a round form into an oval one (a torso, a head, a belt). */
export const flat = (f, sx, sz) => { const m = min(sx, sz); return (x, y, z) => f(x / sx, y, z / sz) * m; };
export const mirrorX = (f) => (x, y, z) => f(abs(x), y, z);
/** n copies round the y axis, the first facing +z. */
export const around = (f, n, turn = 0) => { const w = TAU / n; return (x, y, z) => { const r = hypot(x, z); let a = Math.atan2(x, z) - turn; a -= w * Math.round(a / w); return f(sin(a) * r, y, cos(a) * r); }; };
/** n copies round the z axis (a flower, a star seen from the front), the first pointing up. */
export const petals = (f, n, turn = 0) => { const w = TAU / n; return (x, y, z) => { const r = hypot(x, y); let a = Math.atan2(x, y) - turn; a -= w * Math.round(a / w); return f(sin(a) * r, cos(a) * r, z); }; };
/** A big union that skips members far from the sample. Items: [shape, x, y, z, reach]. */
export const heap = (items) => (x, y, z) => { let d = 1e3; for (const g of items) { const l = hypot(x - g[1], y - g[2], z - g[3]) - g[4]; if (l < d) d = min(d, l > 0.35 ? l + 0.02 : g[0](x, y, z)); } return d; };
export const balls = (pts, r) => (x, y, z) => { let d = 1e3; for (const p of pts) { const l = hypot(x - p[0], y - p[1], z - p[2]) - (p[3] ?? r); if (l < d) d = l; } return d; };
export const cut = (f, g, k = 0.02) => op.carve(k, f, g);
export const above = (y0) => (x, y) => y0 - y;     // keep what is above y0 (use with op.intersect)
export const below = (y0) => (x, y) => y - y0;
export const turn = (f, { x = 0, y = 0, z = 0 } = {}, at = [0, 0, 0]) => { let g = f; if (z) g = op.rotateZ(g, z); if (x) g = op.rotateX(g, x); if (y) g = op.rotateY(g, y); return at[0] || at[1] || at[2] ? op.move(g, ...at) : g; };
/** Press a pattern h(x, y, z) (height, world units) into the skin of a shape. */
export const press = (f, h, reach = 0.09) => (x, y, z) => { const d = f(x, y, z); return d > reach || d < -reach ? d : d - h(x, y, z); };

// ---- pressed patterns, on (u, v) in world units; each gives 0..1
const tri = (v) => abs(v - floor(v) - 0.5) * 2;
export const P = {
  weave: (u, v, s) => { u /= s; v /= s; const k = (floor(u) + floor(v)) & 1; return k ? abs(sin(PI * u)) ** 0.7 * (0.45 + 0.55 * abs(sin(PI * v))) : abs(sin(PI * v)) ** 0.7 * (0.45 + 0.55 * abs(sin(PI * u))); },
  knit: (u, v, s) => { u /= s; const x = u - floor(u) - 0.5, ax = abs(x), leg = sqrt(max(0, 1 - ((ax - 0.25) / 0.25) ** 2)); return leg * (0.35 + 0.65 * abs(sin(PI * (v / s * 1.05 - ax * 1.3)))); },
  chain: (u, v, s) => { const R = s * 0.6, r = s * 0.17, j0 = Math.round(v / (s * 0.5)); let h = 0;
    for (let j = j0 - 2; j <= j0 + 2; j++) { const off = j & 1 ? s * 0.5 : 0, i0 = Math.round((u - off) / s); for (let i = i0 - 1; i <= i0 + 1; i++) { const du = u - off - i * s, dv = v - j * s * 0.5, d = hypot(du, dv) - R; if (abs(d) < r) h = max(h, 0.42 + sqrt(1 - (d / r) ** 2) * 0.4 + (j & 1 ? 1 : -1) * du / R * 0.2); } } return h; },
  scales: (u, v, s, long = 1.5) => { const row = s * 0.62, j0 = Math.ceil(v / row) + 2; for (let j = j0; j > j0 - 5; j--) { const off = j & 1 ? s * 0.5 : 0, du = (u - off - Math.round((u - off) / s) * s) / (s * 0.53), dv = (j * row - v) / (s * long * 0.72); if (dv < 0) continue; const e = du * du + dv * dv * dv; if (e < 1) return (0.25 + 0.6 * dv) * min(1, (1 - e) * 4) + 0.12 * max(0, 1 - abs(du) * 5); } return 0; },
  studs: (u, v, s, r = 0.3) => { const j = Math.round(v / s), off = j & 1 ? s * 0.5 : 0, du = u - off - Math.round((u - off) / s) * s, d = hypot(du, v - j * s) / (s * r); return d < 1 ? sqrt(1 - d * d) : 0; },
  quilt: (u, v, s) => { const a = (u + v) / s, b = (u - v) / s; return (abs(sin(PI * a)) * abs(sin(PI * b))) ** 0.45; },
  hide: (x, y, z, s) => { x /= s; y /= s; z /= s; const X = floor(x), Y = floor(y), Z = floor(z); let a = 9, b = 9;
    for (let k = -1; k < 2; k++) for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const q = X + i, w = Y + j, e = Z + k, n = noise3(q * 1.7 + 0.3, w * 1.3 + 0.7, e * 1.9 + 0.2, 5) * 0.35, m = noise3(q * 1.1 + 4.4, w * 1.6, e * 1.2 + 0.6, 8) * 0.35, d = hypot(q + 0.5 + n - x, w + 0.5 + m - y, e + 0.5 - n - z); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return smooth01(0, 0.35, b - a); },
  rib: (u, s) => abs(sin(PI * u / s)) ** 0.6,
  hammered: (x, y, z, s) => P.hide(x, y, z, s) * 0.4 + 0.6,
  tri,
};
/** Wrap coordinates for round things: [distance round, height]. */
export const wrap = (x, z, r) => Math.atan2(x, z) * r;
