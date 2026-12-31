// Lohmen Dreisler, the character from Caygeon's The Painter: tall and sinewy, a mess of dark hair, a patchy beard, simple clothes
// splashed with paint. He uses the shared body and skeleton, so he walks, waves and bows like everyone else. Not a likeness of the
// anonymous artist who works under the same name.
import * as THREE from 'three';
import { sd, op, noise3, rope, oval, mirrorX, press, turn, smooth01, curve } from '../sculpt/shapes.js';
import { Sculptor, carvePart } from '../sculpt/sculptor.js';
import { knead } from '../sculpt/clays.js';
import { createCharacter } from '../character/index.js';
import { bodyParts } from '../character/body.js';
import { assembleCharacter, poseAt } from '../character/figure.js';
import { BONES, PARENT, REST } from '../character/fit.js';
const { sin, cos, abs, hypot, max, min } = Math, C = sd.capsule, E = sd.ellipsoid, S = sd.sphere;
/** The four paints he buys in chapter 2. */
export const PAINTS = { smoke: 0x8b8d95, sky: 0x7fb2d6, moss: 0x7b8f45, lapis: 0x2f55a4 };
const HAIR = 0x2a2226, CLOTH = 0xdcc9a1, TROUSER = 0x5d5049, CLOAK = 0x4b5a52, DAB = Object.values(PAINTS);
export const lohmen = () => createCharacter({ people: 0, figure: 0, height: 100, build: 14, skin: 1, hair: 0, hairColor: 0, beard: 0, eyes: 0, mood: 4, cloth: 5, name: 'Lohmen Dreisler', items: { WEAPON: 'WEAPON.13.1' } }); // the wand only tells the hand to close; he holds a brush
/** Haphazard splashes: soft-edged spots and runs, scattered the same way every time. */
const splash = (base, n, box, seed) => { let r = seed; const R = () => ((r = (r * 16807) % 2147483647) / 2147483647), L = Array.from({ length: n }, (_, i) => [0, 1, 2].map((a) => box[a] + R() * (box[a + 3] - box[a])).concat(0.018 + R() ** 2 * 0.06, DAB[i % 4], R())); return (x, y, z) => { for (const [a, b, c, s, k, q] of L) { const wob = 0.016 * noise3(x * 22, y * 22, z * 22), d = hypot(x - a, y - b, z - c) - s + wob, run = q > 0.6 ? hypot(x - a, max(0, abs(y - b + s * 1.4) - s * 1.4), z - c) - s * 0.34 + wob * 0.5 : 1; if (min(d, run) < 0) return k; } return base; }; };
const tufts = (list) => op.blend(0.055, ...list.map(([a, b, c, r]) => rope([a, b, c], r, r * 0.3, 4)));
function parts(c) {
  const list = bodyParts(c).filter((p) => p.group !== 'feet'), k = new Sculptor({ greatness: 13, seed: 'lohmen' }), group = (g, make) => { const n = k.parts.length; make(); k.parts.slice(n).forEach((p) => { p.group = g; list.push(p); }); };
  for (const p of list) { if (p.name === 'bare tunic') { p.o.paint = splash(CLOTH, 54, [-0.36, 0.74, -0.05, 0.36, 1.95, 0.3], 11); p.o.detail = 104; } if (p.name === 'legs') { p.o.paint = splash(TROUSER, 40, [-0.36, 0.3, -0.05, 0.36, 1.0, 0.2], 77); p.o.detail = 80; } if (p.name === 'hands') { const skin = p.clay.color; p.o.paint = (x, y, z) => (y > 0.93 + 0.03 * noise3(x * 20, y * 20, 1) ? knead([skin], [x > 0 ? PAINTS.lapis : PAINTS.moss], 0.75) : noise3(x * 13, y * 13, z * 13) > 0.62 ? PAINTS.sky : skin); } }
  group('head', () => {
    const cap = (x, y, z) => max(E(0, 0.66, -0.045, 0.325, 0.385, 0.35)(x, y, z), 0.66 + 0.42 * max(0, z - 0.02) + 0.035 * sin(x * 21) - 0.62 * smooth01(0.04, -0.2, z) - y), L = []; // thick waves pushed every way, over the brow and past the ears
    for (let i = 0; i < 64; i++) { const a = i * 2.39996, t = Math.sqrt(i / 64) * 1.5, w = sin(i * 7.1), u = [sin(a) * sin(t), cos(t), cos(a) * sin(t)], p = [u[0] * 0.3, 0.67 + u[1] * 0.35, u[2] * 0.32 - 0.04]; if (p[2] > 0.15 && p[1] < 0.86) continue; const l = 0.12 + 0.05 * abs(sin(i * 3.7)), s = a + 0.9 + 0.7 * w, q = [sin(s), cos(s)]; L.push([p, [p[0] + u[0] * 0.065 + q[0] * l * 0.5, p[1] + u[1] * 0.06 + 0.015 * w, p[2] + u[2] * 0.06 + q[1] * l * 0.5], [p[0] + u[0] * 0.04 + q[0] * l * 1.05, p[1] - l * (0.2 + 0.65 * sin(t)), p[2] + u[2] * 0.04 + q[1] * l * 0.8], 0.078]); }
    for (const [x, d, s] of [[-0.23, 0.17, 0.4], [-0.15, 0.12, 0.9], [-0.05, 0.16, 1], [0.06, 0.1, 0.8], [0.15, 0.15, -0.5], [0.23, 0.19, -0.3]]) L.push([[x * 0.8, 0.96, 0.17], [x + 0.03 * s, 0.9, 0.29], [x + 0.11 * s, 0.9 - d, 0.315], 0.068]);
    for (const s of [-1, 1]) for (const [y, z, l] of [[0.66, 0.13, 0.2], [0.64, 0.04, 0.27], [0.62, -0.06, 0.33], [0.6, -0.17, 0.35]]) L.push([[s * 0.28, y, z], [s * (0.355 + 0.02 * sin(z * 50)), y - l * 0.55, z - 0.02], [s * (0.315 + 0.04 * sin(z * 40)), y - l, z + 0.03], 0.075]);
    for (let i = 0; i < 9; i++) { const x = (i - 4) * 0.062; L.push([[x, 0.52, -0.33], [x * 1.2, 0.34, -0.375], [x * 1.1 + 0.04 * sin(i * 4), 0.19 + 0.04 * sin(i * 2.7), -0.33], 0.075]); }
    k.add('hair mess', press(op.blend(0.06, cap, tufts(L)), (x, y, z) => 0.011 * sin(Math.atan2(x, z + 0.05) * 31 + y * 23 + 3 * noise3(x * 5, y * 5, z * 5))), [HAIR, 'chalk'], { detail: 82, lumps: 0.7 });
    const B = []; [-1.18, -1.0, -0.72, -0.5, -0.18, 0.02, 0.2, 0.56, 0.8, 1.1].forEach((a, i) => { const x = sin(a) * 0.225, y = 0.25 + 0.19 * (1 - cos(a)), z = cos(a) * 0.225 + 0.025, l = 0.05 + 0.035 * abs(sin(i * 2.3)) + (abs(a) < 0.3 ? 0.03 : 0); B.push([[x, y + 0.03, z], [x * 1.05, y - l * 0.4, z + 0.03], [x * 0.98, y - l, z + 0.02], 0.036 + 0.008 * sin(i * 5)]); }); // gaps left on purpose
    k.add('beard patches', op.union(...B.map((b) => rope(b.slice(0, 3), b[3], b[3] * 0.4, 4)), ...[-1, 1].map((s) => rope([[s * 0.022, 0.352, 0.3], [s * 0.075, 0.342, 0.292], [s * 0.115, 0.305, 0.268]], 0.021, 0.008))), [HAIR, 'chalk'], { detail: 112, lumps: 0.6 });
  });
  group('arms', () => k.add('sleeves', press(mirrorX((x, y, z) => { const d = C([0.35, 2.0, 0], [0.6, 1.64, 0.035], 0.152, 0.14)(x, y, z); return max(d, ((x - 0.4) * 0.53 - (y - 1.97) * 0.84) - 0.4); }), (x, y, z) => 0.012 * noise3(x * 9, y * 9, z * 9)), [CLOTH, 'chalk'], { detail: 82, lumps: 1, paint: splash(CLOTH, 26, [-0.7, 1.55, -0.1, 0.7, 2.0, 0.2], 5) }));
  group('feet', () => { const foot = op.blend(0.05, C([0.215, 0.5, -0.02], [0.225, 0.14, -0.045], 0.118, 0.1), E(0.23, 0.1, 0.1, 0.115, 0.1, 0.215)), low = (x, y, z) => max(foot(x, y, z), 0.005 - y); k.add('boots', mirrorX(press((x, y, z) => max(low(x, y, z), y - 0.5), (x, y) => 0.012 * sin(y * 46) * smooth01(0.3, 0.2, abs(y - 0.24) * 2))), [0x6b4330, 'wax'], { detail: 78, lumps: 1.1 }); k.add('boot cuffs', mirrorX((x, y, z) => op.inflate(foot, 0.022)(x, y, z) < 9 ? max(foot(x, y, z) - 0.025, abs(y - 0.47) - 0.05) : 9), [0x8a5a3c, 'wax'], { detail: 88 }); k.add('soles', mirrorX((x, y, z) => max(foot(x, y, z) - 0.014, y - 0.045, -y)), [0x33241f, 'matte'], { detail: 88 }); });
  group('torso', () => {
    // a short travelling cloak with its hood down, open in front
    const cl = (x, y, z) => { const t = smooth01(2.05, 0.95, y), rx = 0.2 + 0.33 * Math.sqrt(t) + 0.05 * t, rz = 0.18 + 0.2 * Math.sqrt(t) + 0.06 * t, a = Math.atan2(x / rx, z / rz), fold = 0.022 * sin(a * 11) * t, d = (hypot(x / rx, z / rz) - 1) * min(rx, rz) + fold; return max(abs(d) - 0.036, y - 2.06, 0.96 + 0.03 * sin(a * 5) - y, 0.55 * (z + 0.1 - 0.12 * smooth01(1.7, 2.02, y) * (abs(x) > 0.14 ? 1 : 0))) * 0.8; };
    k.add('cloak', cl, [CLOAK, 'chalk'], { detail: 100, lumps: 0.9 });
    k.add('hood', op.blend(0.05, rope(oval(0.235, 0.2, 2.03, { from: -2.5, to: 2.5, n: 22, dy: (a) => -0.06 * cos(a) }).map(([x, y, z]) => [x, y, z - 0.01]), 0.056), op.scale(E(0, 1.93, -0.27, 0.23, 0.17, 0.11), 1, 1, 1), rope([[0, 1.95, -0.33], [0, 1.78, -0.39], [0, 1.66, -0.35]], 0.12, 0.04)), [knead([CLOAK], 'ink', 0.12), 'chalk'], { detail: 70, lumps: 1.1 });
    k.add('clasp', S(0, 1.925, 0.215, 0.045), 'brass', { detail: 110, lumps: 0.3 });
    k.add('pouch', op.blend(0.03, sd.box(0.24, 1.16, 0.235, 0.075, 0.075, 0.05, 0.035), E(0.24, 1.21, 0.265, 0.085, 0.045, 0.045)), 'leather', { detail: 100 });
  });
  group('hands', () => k.add('wedding ring', turn(sd.torus(0, 0, 0, 0.078, 0.021), { z: 0.1 }, [-0.35, 0.83, 0.0]), 'gold', { detail: 130, lumps: 0 })); // still worn, five years on
  return list;
}
/** A round brush, bristles up, in its own space: about 2 long. */
export function brushParts(paint = PAINTS.lapis) { const k = new Sculptor({ greatness: 13, seed: 'brush' });
  k.add('haft', op.blend(0.03, C([0, -0.62, 0], [0, 0.1, 0], 0.03, 0.062), C([0, 0.1, 0], [0, 0.72, 0], 0.062, 0.045)), 'oak', { detail: 96, lumps: 0.7 }); k.add('ferrule', op.union(C([0, 0.7, 0], [0, 0.88, 0], 0.056, 0.066), sd.torus(0, 0.74, 0, 0.06, 0.016), sd.torus(0, 0.85, 0, 0.066, 0.016)), 'copper', { detail: 110, lumps: 0.3 });
  k.add('bristles', press(op.blend(0.02, E(0, 1.0, 0, 0.088, 0.16, 0.088), C([0, 1.05, 0], [0.012, 1.25, 0], 0.062, 0.012)), (x, y, z) => 0.008 * abs(sin(Math.atan2(x, z) * 9))), [0x6d4a33, 'chalk'], { detail: 120, lumps: 0.3, paint: (x, y, z) => (y > 1.03 + 0.03 * noise3(x * 20, y * 9, z * 20) ? paint : 0x6d4a33) }); return k.parts; }
export const carveLohmen = (detail = 0.6) => parts(lohmen()).map((p) => ({ ...carvePart(p, detail), group: p.group }));
/** The whole man, on the shared skeleton. brush: null for empty hands. */
export function assembleLohmen(body, { brush = brushParts(), detail = 0.6 } = {}) { const c = lohmen(); if (!brush) c.items.WEAPON = null; return assembleCharacter(c, body, brush ? { WEAPON: brush.map((p) => { const q = carvePart(p, detail); for (let i = 0; i < q.position.length; i++) q.position[i] = q.position[i] * 0.62 + (i % 3 === 1 ? 0.3 : 0); return q; }) } : {}); }
// ---- sitting cross-legged, book in his lap: each limb is pointed where it should go, and the turns follow
const V = (a) => new THREE.Vector3(...a), basis = (d, f) => { const y = V(d).normalize(), z = V(f); z.addScaledVector(y, -z.dot(y)).normalize(); return new THREE.Matrix4().makeBasis(y.clone().cross(z), y, z); }, Z = [0, 0, 1];
const SIT = { spine: [0.16, 0, 0], chest: [0.16, 0, 0], neck: [0.12, 0, 0], head: [0.2, 0.05, 0.03] };
const AIM = { legUL: [[0.8, -0.18, 0.62], [0.2, 1, 0.2]], legLL: [[-0.93, -0.14, 0.34], [0.3, 0.55, 0.8]], footL: [[-0.55, -0.75, 0.2], [-0.5, 0.25, 0.8]], legUR: [[-0.8, -0.18, 0.62], [-0.2, 1, 0.2]], legLR: [[0.93, -0.14, 0.12], [-0.3, 0.55, 0.8]], footR: [[0.55, -0.75, 0.2], [0.5, 0.25, 0.8]], armUL: [[0.42, -0.86, 0.3], Z], armLL: [[-0.34, -0.72, 0.72], [0, 0.7, 0.6]], handL: [[-0.6, -0.42, 0.62], [0.1, 0.7, 0.55]], armUR: [[-0.42, -0.86, 0.3], Z], armLR: [[0.42, -0.16, 0.88], [0, 1, 0]], handR: [[0.62, -0.2, 0.72], [0.1, -0.75, 0.42]] };
const NEXT = { legU: 'legL', legL: 'foot', armU: 'armL', armL: 'hand' };
export function sit(root, { lean = 0 } = {}) { poseAt(root, 0, 'Stand'); const { bones, hips } = root.userData, W = {}; for (const n of BONES) { const s = n.slice(-1), k = n.slice(0, -1), up = PARENT[n] ? W[PARENT[n]] : new THREE.Quaternion(); let q;
    if (AIM[n]) { const nx = NEXT[k] ? k in NEXT && NEXT[k] + s : null, rest = nx ? REST[nx].map((v, i) => v - REST[n][i]) : k === 'hand' ? REST[n].map((v, i) => v - REST['armL' + s][i]) : [0, -1, 0]; const a = basis(rest, Z), b = basis(...AIM[n]); W[n] = new THREE.Quaternion().setFromRotationMatrix(b.multiply(a.transpose())); q = up.clone().invert().multiply(W[n]); }
    else { q = new THREE.Quaternion().setFromEuler(new THREE.Euler(...(SIT[n] ?? [0, 0, 0]).map((v, i) => v + (i ? 0 : lean * 0.3)))); W[n] = up.clone().multiply(q); } bones[n].quaternion.copy(q); }
  bones.hips.position.set(0, 0.24, hips[2]); root.updateMatrixWorld(true); return root; }
