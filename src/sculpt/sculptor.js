// The sculptor: collects the pieces of one artifact, finds places on its surface for ornament, and turns the
// result into geometry through claymation's kit.piece. Pure CPU work: runs in a page, a worker or Node.
import * as THREE from 'three';
import * as kit from 'claymation/kit';
import { clayOf } from './clays.js';
import { curve, clamp, lerp } from './shapes.js';

/** Deterministic stream of numbers from a string (FNV-1a into mulberry32). */
export function stream(seed) { let h = 2166136261; for (const c of String(seed)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h >>>= 0;
  return () => { h = (h + 0x6d2b79f5) >>> 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const V = (a) => new THREE.Vector3(...a), X = new THREE.Vector3(), E = new THREE.Euler(), ONE = new THREE.Matrix4();
export function matrix(t = {}) { const s = t.scale ?? 1; return new THREE.Matrix4().compose(V(t.at ?? [0, 0, 0]), t.q ? new THREE.Quaternion(...t.q) : new THREE.Quaternion().setFromEuler(E.set(...(t.rot ?? [0, 0, 0]), 'YXZ')), typeof s === 'number' ? new THREE.Vector3(s, s, s) : V(s)); }

export class Sculptor {
  constructor({ greatness = 10, seed = 'clay', trim = 'brass', trim2 = null, detail = 1 } = {}) {
    this.g = greatness; this.q = clamp(greatness / 14); this.random = stream(seed); this.trim = trim; this.trim2 = trim2 ?? trim; this.detail = detail;
    this.parts = []; this.mounts = {}; this.solid = []; this.n = 0;
  }
  /** Add a piece. shape is in its own space; `copies` places it (default once, where it was modelled). */
  add(name, shape, clay, o = {}) {
    const copies = o.copies ?? [o.at || o.rot || o.scale || o.q ? { at: o.at, rot: o.rot, scale: o.scale, q: o.q } : {}];
    const w = { seed: (o.ornament ? 0 : ++this.n) * 7 + 3, ...o };
    // Greatness is first of all a matter of finish: a poor piece is pinched and lumpy, a great one worked true.
    if (!o.ornament) { w.lumps = (o.lumps ?? 1) * lerp(1.5, 0.6, this.q); w.dents = (o.dents ?? 2) + Math.round(lerp(4, 0, this.q)); }
    const part = { name, shape, clay: clayOf(clay), copies: copies.map(matrix), o: w };
    this.parts.push(part);
    if (!o.loose) for (const m of part.copies) { const inv = m.clone().invert().elements, k = m.getMaxScaleOnAxis(); this.solid.push({ f: shape, i: inv, k, id: m.equals(ONE) }); }
    return part;
  }
  /** Distance to everything solid sculpted so far. */
  hull = (x, y, z) => { let d = 1e3; for (const s of this.solid) { const i = s.i, e = s.id ? s.f(x, y, z) : s.f(i[0] * x + i[4] * y + i[8] * z + i[12], i[1] * x + i[5] * y + i[9] * z + i[13], i[2] * x + i[6] * y + i[10] * z + i[14]) * s.k; if (e < d) d = e; } return d; };
  normal([x, y, z], e = 0.012) { const f = this.hull, n = [f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)], l = Math.hypot(...n) || 1; return n.map((v) => v / l); }
  /** Slide a point to the nearest surface. */
  settle(p) { p = p.slice(); for (let k = 0; k < 9; k++) { const d = this.hull(...p); if (Math.abs(d) < 0.002) break; const n = this.normal(p); for (let a = 0; a < 3; a++) p[a] -= n[a] * clamp(d, -0.12, 0.12) * 0.9; } return p; }
  /** March from outside along dir until the surface; gives a frame with +z out of the surface and +y up. */
  land({ from, dir = [0, 0, -1], up = [0, 1, 0], level = false, sink = 0 }) {
    const l = Math.hypot(...dir), d = dir.map((v) => v / l); let p = from.slice();
    for (let k = 0; k < 90; k++) { const s = this.hull(...p); if (s < 0.003) break; for (let a = 0; a < 3; a++) p[a] += d[a] * Math.min(s * 0.8, 0.2); if (Math.hypot(p[0] - from[0], p[1] - from[1], p[2] - from[2]) > 4) { p = this.settle(from); break; } }
    const n = level ? d.map((v) => -v) : this.normal(p, 0.03).map((v, a) => v - d[a] * 0.35); const m = Math.hypot(...n); for (let a = 0; a < 3; a++) { n[a] /= m; p[a] -= n[a] * sink; }
    return { at: p, q: facing(n, up) };
  }
  /** Even stations along a path pressed onto the surface: { at, q } with x along the path, z out. */
  stations(path, gap, { inset = 0, settle = true, soft = 4 } = {}) {
    const c = curve(path, soft).map((p) => (settle ? this.settle(p) : p)), L = [0]; for (let i = 1; i < c.length; i++) L.push(L[i - 1] + Math.hypot(...c[i].map((v, a) => v - c[i - 1][a])));
    const total = L[L.length - 1], n = Math.max(1, Math.round(total / gap)), out = [], open = Math.hypot(...c[0].map((v, a) => v - c[c.length - 1][a])) > gap * 0.6; let j = 0, by = null;
    for (let i = 0; i < n + (open ? 1 : 0); i++) { const s = i / n * total; while (j < L.length - 2 && L[j + 1] < s) j++; const t = clamp((s - L[j]) / (L[j + 1] - L[j] || 1)); let p = c[j].map((v, a) => lerp(v, c[j + 1][a], t)); if (settle) p = this.settle(p);
      const A = c[Math.max(0, j - 1)], B = c[Math.min(c.length - 1, j + 2)], z = V(this.normal(p, 0.03)), x = V(B).sub(V(A)); x.addScaledVector(z, -x.dot(z)).normalize(); const y = z.clone().cross(x);
      if (by ? y.dot(by) < 0 : (Math.abs(y.y) > 0.2 ? y.y : y.x) < 0) { y.negate(); x.negate(); } by = y.clone();
      out.push({ at: p.map((v, a) => v - z.getComponent(a) * inset), q: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)).toArray(), t: i / n, i }); }
    out.length_ = total; return out;
  }
  /** Set a motif (a list of [shape, clay, options]) at a frame. */
  stamp(name, motif, frames, size, o = {}) { const list = Array.isArray(frames) ? frames : [frames], box = o.tall ? [-1.15, -0.25, -1.15, 1.15, 2.25, 1.2] : [-1.15, -1.15, -1.15, 1.15, 1.15, 1.15];
    motif.forEach(([shape, clay, p = {}], i) => { const copies = list.filter((_, n) => !p.every || n % p.every[0] === p.every[1]).map((f) => ({ at: f.at, q: f.q, scale: size })); if (!copies.length) return;
      this.add(`${name}/${i}`, shape, clay, { loose: true, ornament: true, detail: o.detail ?? 30, within: box, cache: o.key && `${o.key}/${i}`, lumps: 0.7, dents: 0, seed: i * 7 + 5, copies }); }); }
}
export function facing(n, up = [0, 1, 0]) { const z = V(n).normalize(), y = V(up); if (Math.abs(y.dot(z)) > 0.93) y.set(0, 0, z.y > 0 ? -1 : 1); const x = y.cross(z).normalize(), u = z.clone().cross(x); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, u, z)).toArray(); }


/** The box a shape fits in, found by feeling for it: a coarse pass, then a finer one inside. */
export function boundsOf(f, within) {
  let box = within ?? [-1.6, -0.7, -1.5, 1.6, 3.1, 1.5];
  for (const n of [26, 20]) { const s = [0, 1, 2].map((a) => (box[a + 3] - box[a]) / n), r = Math.hypot(...s) / 2, b = [9, 9, 9, -9, -9, -9];
    for (let k = 0; k < n; k++) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const p = [box[0] + (i + 0.5) * s[0], box[1] + (j + 0.5) * s[1], box[2] + (k + 0.5) * s[2]]; if (f(...p) < r) for (let a = 0; a < 3; a++) { b[a] = Math.min(b[a], p[a] - s[a] / 2); b[a + 3] = Math.max(b[a + 3], p[a] + s[a] / 2); } }
    if (b[0] > b[3]) throw new Error('nothing to sculpt'); box = b; }
  return box.map((v, a) => v + (a < 3 ? -0.03 : 0.03));
}

/** claymation's lumps and dents, held to what a wall can take: a thumb may press in, never through, and never bury a trim. */
function byHand(f, b, { seed, lumps = 1, dents = 2, flats = 0 }) {
  if (!lumps) return f; const span = Math.min(b[3] - b[0], b[4] - b[1], b[5] - b[2]), amount = 0.006 * lumps + span * 0.008 * lumps;
  let X = NaN, Y, Z, D; const once = (x, y, z) => (x === X && y === Y && z === Z ? D : ((X = x), (Y = y), (Z = z), (D = f(x, y, z)))); // both of us ask about the same place
  const h = kit.handmade(once, { seed, size: Math.max(0.12, span * 0.35), amount, dents, dentSize: span * 0.22, flats, bounds: b });
  return (x, y, z) => { const d = once(x, y, z); return d > 0.12 ? d : clamp(h(x, y, z), d - 0.014, d + 0.004); };
}
const kept = new Map();
/** One part -> { name, clay, material, position, normal, color, index }, its copies merged. */
export function carvePart(part, detail = 1) {
  const o = part.o, key = o.cache && `${o.cache}@${detail}`; let geo = key && kept.get(key);
  if (!geo) {
    const box = o.box ?? boundsOf(part.shape, o.within); const worked = byHand(part.shape, box, o); let mesh; // very small work needs a finer hand, whatever the sketch
    for (const finer of [1, 1.8, 3.2, 6]) { mesh?.geometry.dispose(); mesh = kit.piece(worked, box, part.clay.color, { seed: o.seed, lumps: 0, detail: (o.detail ?? 64) * detail * finer, floor: o.floor ?? null, ao: o.ao ?? 0.9, paint: o.paint ?? null }); if (mesh.geometry.index?.count) break; }
    mesh.material.dispose(); geo = mesh.geometry; if (!geo.index.count) throw new Error(`${part.name} is empty`);
    if (key) { kept.set(key, geo); if (kept.size > 240) kept.delete(kept.keys().next().value); }
  }
  const P = geo.attributes.position.array, N = geo.attributes.normal.array, C = geo.attributes.color.array, I = geo.index.array, c = part.copies.length, nv = P.length / 3;
  const position = new Float32Array(P.length * c), normal = new Float32Array(N.length * c), color = new Float32Array(C.length * c), index = new Uint32Array(I.length * c), v = new THREE.Vector3(), nm = new THREE.Matrix3();
  part.copies.forEach((m, k) => { nm.getNormalMatrix(m); const at = k * P.length, flip = m.determinant() < 0;
    for (let i = 0; i < P.length; i += 3) { v.set(P[i], P[i + 1], P[i + 2]).applyMatrix4(m); position[at + i] = v.x; position[at + i + 1] = v.y; position[at + i + 2] = v.z; v.set(N[i], N[i + 1], N[i + 2]).applyMatrix3(nm).normalize(); normal[at + i] = v.x; normal[at + i + 1] = v.y; normal[at + i + 2] = v.z; }
    color.set(C, at); for (let i = 0; i < I.length; i += 3) { const b = k * I.length + i, w = k * nv; index[b] = I[i] + w; index[b + 1] = I[i + (flip ? 2 : 1)] + w; index[b + 2] = I[i + (flip ? 1 : 2)] + w; } });
  return { name: part.name, clay: part.clay, painted: !!o.paint, material: o.material ?? null, seed: o.seed, ornament: !!o.ornament, position, normal, color, index };
}
