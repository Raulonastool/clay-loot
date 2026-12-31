// Lays the pieces on the cloth, dresses them in clay and lets the wind at them.
import * as THREE from 'three'; import { CLAYS } from './clays.js'; import { FIELDS, pieces } from './recipe.js';
const rgb = (h) => [(h >> 16) & 255, (h >> 8) & 255, h & 255], hex = (a) => a.reduce((n, v) => (n << 8) | Math.round(Math.min(255, Math.max(0, v))), 0), mix = (a, b, t) => hex(rgb(a).map((v, i) => v + (rgb(b)[i] - v) * t)), lum = (h) => { const [r, g, b] = rgb(h); return (r * 0.3 + g * 0.59 + b * 0.11) / 255; };
const far = (a, b) => { const A = rgb(a), B = rgb(b), m = (A[0] + B[0]) / 2; return Math.sqrt((2 + m / 256) * (A[0] - B[0]) ** 2 + 4 * (A[1] - B[1]) ** 2 + (2 + (255 - m) / 256) * (A[2] - B[2]) ** 2); };
/** An element's clay, shifted lighter or darker when it would vanish into the field. */
const SWAP = { gold: 'white', orange: 'gold', red: 'wine', purple: 'rose', blue: 'sky', green: 'leaf', pine: 'leaf', white: 'steel', bone: 'tan', copper: 'bark', tan: 'bone' };
export function clayFor(role, field) { let c = CLAYS[role]; if (far(c, field) < 120 && SWAP[role]) c = CLAYS[SWAP[role]]; for (let i = 0; i < 4 && far(c, field) < 120; i++) c = mix(c, lum(field) > 0.36 ? 0x2a1c1c : 0xfff4e0, 0.24); return c; }
// ---- the wind: a slow swing with a light ripple. Written twice, for the page (GLSL) and for exports (JS).
// The cloth bends. Each element stays solid: it rides the cloth on one flat plane through its own middle (its anchor).
export const WIND = `float bnW(vec2 p, float t){ float f = pow(clamp(-p.y/7.2, 0.0, 1.0), 1.2); return f*(0.2 + 0.13*sin(t*0.7)) + f*0.085*sin(p.y*0.8 + t*1.4 + p.x*0.3) + f*0.04*sin(p.x*1.5 - t*1.7 + p.y*0.4); }
float bnX(vec2 p, float t){ float f = clamp(-p.y/7.2, 0.0, 1.0); return f*f*0.07*sin(t*0.8 + 0.4); }`;
export const windAt = (x, y, t) => { const f = Math.max(0, Math.min(1, -y / 7.2)) ** 1.2; return f * (0.2 + 0.13 * Math.sin(t * 0.7)) + f * 0.085 * Math.sin(y * 0.8 + t * 1.4 + x * 0.3) + f * 0.04 * Math.sin(x * 1.5 - t * 1.7 + y * 0.4); };
const side = (y, t) => Math.max(0, Math.min(1, -y / 7.2)) ** 2 * 0.07 * Math.sin(t * 0.8 + 0.4);
/** Where a point sits in the wind: centre, two directions along the cloth and one out of it. h is how far to look for the slope. */
export function seat(x, y, h, t) { const a = (windAt(x + h, y, t) - windAt(x - h, y, t)) / (2 * h), b = (windAt(x, y + h, t) - windAt(x, y - h, t)) / (2 * h), l = Math.hypot(a, b, 1), n = [-a / l, -b / l, 1 / l], q = Math.hypot(1, a), u = [1 / q, 0, a / q], v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]]; return { c: [x + side(y, t), y, windAt(x, y, t)], u, v, n }; }
export function blow(g, t, anchor = null) { const P = g.attributes.position, N = g.attributes.normal, fixed = anchor && seat(...anchor, t); for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), s = fixed ?? seat(x, y, 0.02, t), dx = fixed ? x - anchor[0] : 0, dy = fixed ? y - anchor[1] : 0, nx = N.getX(i), ny = N.getY(i), nz = N.getZ(i), at = (k) => s.c[k] + s.u[k] * dx + s.v[k] * dy + s.n[k] * z, no = (k) => s.u[k] * nx + s.v[k] * ny + s.n[k] * nz; P.setXYZ(i, at(0), at(1), at(2)); N.setXYZ(i, no(0), no(1), no(2)); } return g; }
/** The clay of each part of the cloth, from its field and second colours. */
export function clothClays(F, G = F) { const deep = (c) => (lum(c) < 0.25 ? mix(c, 0xffffff, 0.17) : mix(c, 0x1d1014, 0.3)); return { field: F, second: G, trim: deep(F), edging: deep(G), thread: lum(F) > 0.7 ? 0xb08a4a : 0xf0e2bf, wood: CLAYS.bark, gold: CLAYS.gold, cord: 0xd8c08c }; }
/** get(kind, name) gives the library parts. Returns [{ name, role, color, still, geometry }] in Banner space, unblown. */
export function assemble(b, get) {
  const F = FIELDS[b.field], G = FIELDS[b.second] ?? F, cloth = clothClays(F, G), out = [];
  for (const [k, n] of pieces(b)) if (k === 'cloth') for (const p of get(k, n)) out.push({ name: `cloth/${p.name}`, role: p.role, color: cloth[p.role], still: n === 'Crossbar', geometry: p.geometry.clone() });
  b.charges.forEach((c, i) => { const m = new THREE.Matrix4().makeTranslation(c.at[0], c.at[1], c.at[2] + 0.01).multiply(new THREE.Matrix4().makeRotationZ(c.turn * Math.PI / 180)).multiply(new THREE.Matrix4().makeScale(c.half * (c.girth ?? 1), c.half, c.half * Math.min(1.2, c.girth ?? 1))); for (const p of get('elements', c.e)) { const g = p.geometry.clone().applyMatrix4(m); out.push({ name: `element-${c.slot + 1}/${p.name}`, role: p.role, color: clayFor(p.role, F), still: false, anchor: [c.at[0], c.at[1], c.half * 0.6], geometry: g }); } });
  return out;
}
