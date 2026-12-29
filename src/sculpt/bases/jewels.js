// Three things for the neck and five for the finger, modelled as large as a hand so the work can be seen.
import { sd, op, noise3, TAU, lerp, smooth01, curve, rope, twist, outline, sheet, mirrorX, petals, cut, turn, press, P } from '../shapes.js';
import { knead } from '../clays.js';
const { sin, cos, abs, hypot, PI, max, min } = Math;
const G = (k) => (k.trim === 'brass' ? 'gold' : k.trim);
/** The line of a hanging chain: 0 at one shoulder, 1 at the other, through the bottom. */
const hang = (t, w = 0.52, h = 1.15, top = 1.62) => { const a = t * TAU; return [w * sin(a) * (1 - 0.16 * cos(a)), top - h / 2 + h / 2 * cos(a), 0.03 * cos(a)]; };
const along = (n, o, w, h, top) => Array.from({ length: n }, (_, i) => { const t = (i + (o ?? 0)) / n, p = hang(t, w, h, top), q = hang(t + 0.002, w, h, top); return { at: p, rot: [0, 0, Math.atan2(q[1] - p[1], q[0] - p[0])], t }; });
const ringZ = (r, t, at = [0, 0, 0]) => turn(sd.torus(0, 0, 0, r, t), { x: PI / 2 }, at);
const chain = (add, name, clay, n, r, w, h, top, o = {}) => { const L = along(n, 0, w, h, top), link = turn(op.scale(sd.torus(0, 0, 0, r, r * 0.3), 1.35, 1, 1), { x: PI / 2 }); add(name, link, clay, { detail: 120, lumps: 0.4, dents: 0, ...o, copies: L.map((c, i) => ({ at: c.at, rot: [0, 0, c.rot[2]], ...(i & 1 ? { twist: true } : {}) })) }); };
function neck(k, o = {}) { k.mounts = { emblem: { from: [0, 0.34, 1.4], size: 0.13 }, relic: { from: [0, 0, 0], over: [0, 1.03, 0.0], hang: true, size: 0.3 }, band: [[[-0.3, 0.72, 0.05], [0, 0.6, 0.05], [0.3, 0.72, 0.05]]], bandSize: 0.055, run: [[-0.5, 1.15, 0.03], [-0.4, 0.8, 0.03], [0.4, 0.8, 0.03], [0.5, 1.15, 0.03]], runSize: 0.075,
  flank: [{ from: [0.3, 0.3, 0.0], over: [0.4, 0.5, 0.0] }, { from: [-0.3, 0.3, 0.0], over: [-0.4, 0.5, 0.0] }], flankSize: 0.17, seam: [[0.02, 0.55, 0.3], [-0.05, 0.43, 0.3], [0.04, 0.33, 0.3], [-0.03, 0.22, 0.3], [0.03, 0.1, 0.3]], tally: [[-0.12, 0.13, 0.3], [0.12, 0.13, 0.3]], seal: { from: [0, 0, 0], over: [0.36, 1.53, 0.05], size: 0.08 }, ...o }; }

export const NECK = [
  function necklace(k) {
    // A strand of many things, gathered over a life: every bead is a different walk.
    const add = k.add.bind(k), B = along(22, 0, 0.55, 1.2, 1.66);
    add('cord', rope(Array.from({ length: 41 }, (_, i) => hang(i / 40, 0.55, 1.2, 1.66)), 0.018, 0.018, 2), 'strap', { detail: 80 });
    const near = (t) => 1 - Math.min(1, abs(t - 0.5) * 2), set = (m) => B.filter((_, i) => (i + 22) % 4 === m).map((b) => ({ ...b, scale: 0.72 + near(b.t) * 0.55 }));
    add('melons', press(sd.ellipsoid(0, 0, 0, 0.082, 0.074, 0.074), (x, y, z) => 0.014 * abs(cos(Math.atan2(y, z) * 4))), 'lapis', { copies: set(0), detail: 98 });
    add('rounds', sd.sphere(0, 0, 0, 0.066), 'amber', { copies: set(2), detail: 95, lumps: 0.6, dents: 0 });
    add('wheels', op.union(...[-0.036, 0, 0.036].map((x) => op.scale(sd.sphere(x / 0.4, 0, 0, 0.058), 0.4, 1, 1))), k.trim, { copies: [...set(1), ...set(3)], detail: 100 });
    const drop = (x, l, a) => ({ x, l, a }), D = [[-0.33, 0.62], [-0.18, 0.53], [0.18, 0.53], [0.33, 0.62]];
    add('fangs', op.union(rope([[0, 0.02, 0], [0.012, -0.1, 0.02], [-0.02, -0.21, 0.0]], 0.044, 0.008)), 'tooth', { copies: D.map(([x, y], i) => ({ at: [x, y - 0.08, 0.02], rot: [0, 0, x * 0.5], scale: [x < 0 ? 1 : -1, abs(x) < 0.2 ? 1.2 : 0.95, 1] })), detail: 100 });
    add('caps', op.union(sd.cylinder(0, 0.015, 0, 0.05, 0.03, 0.016), ringZ(0.026, 0.01, [0, 0.06, 0])), k.trim, { copies: D.map(([x, y]) => ({ at: [x, y - 0.08, 0.02], rot: [0, 0, x * 0.5] })), detail: 120 });
    add('sun', op.union(sheet((x, y) => hypot(x, y) - 0.15, 0.032, 0.026), petals(sd.capsule([0, 0.13, 0], [0, 0.21, 0], 0.034, 0.018), 9), ringZ(0.034, 0.014, [0, 0.235, 0])), G(k), { at: [0, 0.25, 0.03], detail: 92 });
    add('heart', sd.ellipsoid(0, 0.25, 0.066, 0.075, 0.075, 0.036), 'ruby', { detail: 110, lumps: 0, dents: 0 });
    neck(k, { emblem: { from: [0, 0.25, 1.4], size: 0.1 }, run: [[-0.55, 1.06, 0.08], [-0.45, 0.76, 0.08], [0.45, 0.76, 0.08], [0.55, 1.06, 0.08]], seam: [[0.02, 0.4, 0.3], [-0.05, 0.32, 0.3], [0.05, 0.24, 0.3], [-0.02, 0.15, 0.3], [0.03, 0.06, 0.3]], flank: [{ over: [0.36, 0.3, 0.02] }, { over: [-0.36, 0.3, 0.02] }] });
  },
  function amulet(k) {
    // An eye in a heavy disc: it does not decorate the wearer, it watches over them.
    const add = k.add.bind(k), C = [0, 0.33, 0];
    add('cord', op.union(twist(Array.from({ length: 31 }, (_, i) => hang(i / 30, 0.42, 1.0, 1.66)), 0.024, 30), sd.sphere(0, 0.665, 0, 0.05)), 'blood', { detail: 88 });
    add('knots', op.union(...[0.36, 0.43, 0.57, 0.64].map((t) => sd.sphere(...hang(t, 0.42, 1.0, 1.66), 0.052))), G(k), { detail: 95 });
    add('disc', press(sheet((x, y) => hypot(x, y) - 0.31, 0.045, 0.032), (x, y, z) => (z > 0 ? 0.018 * smooth01(0.4, 0.6, abs(sin(Math.atan2(x, y) * 12))) * smooth01(0.19, 0.21, hypot(x, y)) * smooth01(0.285, 0.265, hypot(x, y)) : 0)), k.trim === 'brass' ? 'bronze' : k.trim, { at: C, detail: 86, lumps: 1 });
    add('rim', op.union(ringZ(0.3, 0.03), ringZ(0.185, 0.02, [0, 0, 0.04]), ringZ(0.05, 0.018, [0, 0.36, 0])), 'gold', { at: C, detail: 92 });
    add('white', sd.ellipsoid(0, 0, 0.02, 0.165, 0.1, 0.075), 'pearl', { at: C, detail: 100, lumps: 0.1, dents: 0 });
    add('iris', sd.ellipsoid(0, 0, 0.066, 0.075, 0.078, 0.04), 'emerald', { at: C, detail: 115, lumps: 0, dents: 0 }); add('pupil', sd.ellipsoid(0, 0, 0.1, 0.028, 0.034, 0.012), 'ink', { at: C, detail: 140, lumps: 0, dents: 0 });
    add('lids', op.union(rope([[-0.18, 0, 0.05], [-0.08, 0.09, 0.085], [0.08, 0.09, 0.085], [0.18, 0, 0.05]], 0.026), rope([[-0.18, 0, 0.05], [-0.08, -0.09, 0.085], [0.08, -0.09, 0.085], [0.18, 0, 0.05]], 0.026)), 'gold', { at: C, detail: 105 });
    add('drops', op.union(...[-0.17, 0, 0.17].map((x) => op.blend(0.01, sd.drop(x, -0.45 + abs(x) * 0.55, 0, 0.042, 0.012, 0.1)))), 'sapphire', { at: C, detail: 105, lumps: 0, dents: 0 });
    add('hoops', op.union(...[-0.17, 0, 0.17].map((x) => ringZ(0.024, 0.011, [x, -0.335 + abs(x) * 0.55, 0]))), 'gold', { at: C, detail: 125 });
    neck(k, { emblem: { from: [0, 0.605, 1.4], size: 0.095 }, relic: { over: [0, 1.05, 0], hang: true, size: 0.3 }, band: [Array.from({ length: 24 }, (_, i) => { const a = 0.35 + i / 23 * (TAU - 0.7); return [sin(a) * 0.245, 0.33 + cos(a) * 0.245, 0.06]; })], seam: [[0.2, 0.56, 0.3], [0.15, 0.47, 0.3], [0.21, 0.4, 0.3], [0.17, 0.3, 0.3], [0.23, 0.22, 0.3]], tally: [[-0.14, 0.12, 0.3], [0.14, 0.12, 0.3]] });
  },
  function pendant(k) {
    // One stone, held by a thicket of clay.
    const add = k.add.bind(k), n = 34, L = along(n, 0, 0.4, 0.94, 1.7), link = turn(op.scale(sd.torus(0, 0, 0, 0.036, 0.0115), 1.4, 1, 1), { x: PI / 2 });
    add('chain', link, 'silver', { copies: L.filter((_, i) => i % 2 === 0), detail: 118, lumps: 0.3, dents: 0 }); add('chain across', turn(link, { x: PI / 2 }), 'silver', { copies: L.filter((_, i) => i % 2), detail: 118, lumps: 0.3, dents: 0 });
    add('stone', op.blend(0.03, sd.drop(0, 0.24, 0, 0.17, 0.03, 0.34)), 'amethyst', { detail: 80, lumps: 0.2, dents: 0 });
    const vine = (a0, d) => rope(Array.from({ length: 13 }, (_, i) => { const t = i / 12, a = a0 + d * t * 2.6, y = 0.06 + t * 0.6, r = 0.185 * sin(min(1, 0.25 + t * 0.95) * PI * 0.72) * (1 - smooth01(0.45, 1, t) * 0.82) + 0.02; return [sin(a) * r, y, cos(a) * r]; }), 0.03, 0.02, 3);
    add('vines', op.union(vine(0, 1), vine(TAU / 3, 1), vine(2 * TAU / 3, 1), sd.sphere(0, 0.055, 0, 0.055)), k.trim === 'brass' ? 'silver' : k.trim, { detail: 92 });
    add('leaves', op.union(...[[0.12, 0.62, 0.05, 0.9], [-0.12, 0.6, 0.06, -0.9], [0.06, 0.69, 0.05, 0.35], [-0.055, 0.68, 0.06, -0.3]].map(([x, y, z, a]) => turn(op.scale(sd.sphere(0, 0.055, 0, 0.065), 0.55, 1.2, 0.3), { z: -a, x: 0.35 }, [x * 0.35, y, z]))), 'silver', { detail: 115 });
    add('bail', op.union(ringZ(0.052, 0.02, [0, 0.745, 0]), sd.sphere(0, 0.67, 0, 0.045)), 'silver', { detail: 110 });
    neck(k, { emblem: { from: [0, 0.27, 1.4], size: 0.105 }, relic: { over: [0, 1.13, 0], hang: true, size: 0.28 }, flank: [{ over: [0.3, 0.42, 0.0] }, { over: [-0.3, 0.42, 0.0] }], band: [[[-0.16, 0.73, 0.03], [-0.1, 0.78, 0.03]], [[0.1, 0.78, 0.03], [0.16, 0.73, 0.03]]], run: [[-0.42, 1.15, 0.03], [-0.34, 0.95, 0.03], [0.34, 0.95, 0.03], [0.42, 1.15, 0.03]] });
  },
];

// Rings stand upright, the hole towards you, the stone on top. R is the middle of the band.
const R = 0.5;
function finger(k, o = {}) { const at = (a, r = R) => [sin(a) * r, cos(a) * r, 0]; k.mounts = { emblem: { from: [0, 0.55, 1.4], size: 0.13 }, relic: { over: [0, 1.0, 0], stand: true, size: 0.34 }, band: [Array.from({ length: 22 }, (_, i) => at(0.75 + i / 21 * (TAU - 1.5)).map((v, e) => (e === 2 ? 0.3 : v)))], bandSize: 0.062,
  run: [[...at(-1.1).slice(0, 2), 0.3], [...at(-0.8).slice(0, 2), 0.3], [...at(0.8).slice(0, 2), 0.3], [...at(1.1).slice(0, 2), 0.3]], runSize: 0.085, flank: [{ from: [1.4, 0.42, 0], dir: [-1, -0.12, 0] }, { from: [-1.4, 0.42, 0], dir: [1, -0.12, 0] }], flankSize: 0.2,
  seam: [[...at(2.2, 0.6).slice(0, 2), 0.2], [...at(2.32, 0.52).slice(0, 2), 0.3], [...at(2.45, 0.54).slice(0, 2), 0.3], [...at(2.56, 0.47).slice(0, 2), 0.3], [...at(2.75, 0.5).slice(0, 2), 0.3], [...at(2.86, 0.42).slice(0, 2), 0.2]], tally: [[...at(3.55, 0.5).slice(0, 2), 0.3], [...at(4.3, 0.5).slice(0, 2), 0.3]], seal: { from: [...at(1.75, 0.5).slice(0, 2), 1.2], size: 0.075 }, ...o }; }
/** A band about z: section half-width w (radial), d (along z), swelling to the shoulders. */
const hoop = (w, d, swell = 0, r = 0.03) => (x, y, z) => { const q = hypot(x, y), a = Math.atan2(x, y), g = 1 + swell * smooth01(1.5, 0.2, abs(a)), e = abs(q - R) - w * (0.6 + 0.4 * g) + r, f = abs(z) - d * g + r; return min(max(e, f), 0) + hypot(max(e, 0), max(f, 0)) - r; };
const gem = (r, h, n = 8) => (x, y, z) => { const w = TAU / n, a = Math.atan2(x, z), b = a - w * Math.round(a / w), q = hypot(x, z) * cos(b); return max(q - r, q * 0.62 + y * 0.78 - (r * 0.62 + h * 0.42), q * 0.68 - y * 0.72 - r * 0.72, y - h * 0.62) - 0.012; };

export const RING = [
  function goldRing(k) {
    const f = press(hoop(0.075, 0.12, 0.75), (x, y, z) => 0.022 * abs(sin(Math.atan2(x, y) * 9 + z * 16)) * smooth01(0.7, 1.1, abs(Math.atan2(x, y))));
    k.add('band', f, G(k), { detail: 84, lumps: 0.8 });
    k.add('basket', op.union(turn(petals(sd.capsule([0.0, 0.1, 0], [0, 0.24, 0.2], 0.036, 0.03), 8), { x: -PI / 2 }, [0, 0.56, 0]), turn(sd.torus(0, 0, 0, 0.22, 0.034), {}, [0, 0.67, 0]), sd.ellipsoid(0, 0.57, 0, 0.17, 0.07, 0.17)), 'gold', { detail: 88 });
    k.add('ruby', gem(0.215, 0.2, 8), 'ruby', { at: [0, 0.75, 0], detail: 92, lumps: 0.1, dents: 0 });
    k.add('claws', petals8([0.215, 0.7], [0.15, 0.89], 4), 'gold', { detail: 104 });
    k.add('seeds', op.union(...[-0.42, -0.6, 0.42, 0.6].map((a) => sd.sphere(sin(a) * 0.54, cos(a) * 0.54, 0.185, 0.03))), 'pearl', { detail: 115, lumps: 0, dents: 0 });
    finger(k);
  },
  function silverRing(k) {
    const f = twist(Array.from({ length: 41 }, (_, i) => { const a = i / 40 * TAU; return [sin(a) * R, cos(a) * R, 0]; }), 0.058, 11, 3, 0.055, 2);
    k.add('band', f, k.trim === 'brass' ? 'silver' : k.trim, { detail: 84, lumps: 0.5 });
    const moon = (x, y) => max(hypot(x, y) - 0.27, 0.215 - hypot(x - 0.075, y - 0.075));
    k.add('moon', sheet(moon, 0.075, 0.04), 'silver', { at: [0, 0.8, 0], detail: 96, lumps: 0.6 });
    k.add('pearl', sd.sphere(0.055, 0.845, 0, 0.145), 'pearl', { detail: 88, lumps: 0.2, dents: 0 });
    k.add('collar', op.union(sd.ellipsoid(0, 0.55, 0, 0.15, 0.06, 0.12), mirrorX(sd.sphere(0.17, 0.5, 0, 0.075))), 'silver', { detail: 84 });
    k.add('stars', petals(sd.capsule([0, 0, 0], [0, 0.055, 0], 0.018, 0.005), 4), k.trim === 'brass' ? 'platinum' : k.trim, { copies: [[-0.15, 1.0], [-0.245, 0.82], [-0.17, 0.64]].map(([x, y], i) => ({ at: [x, y, 0.09], rot: [0, 0, i * 0.5], scale: 1 })), detail: 125 });
    finger(k, { emblem: { from: [0, 0.55, 1.4], size: 0.115 } });
  },
  function bronzeRing(k) {
    // A snake that has found its own tail, and thought better of it.
    const p = Array.from({ length: 49 }, (_, i) => { const t = i / 48, a = 0.32 + t * (TAU + 0.55); return [sin(a) * (R + 0.02), cos(a) * (R + 0.02), lerp(0.075, -0.12, t ** 1.0)]; }), body = sd.coil(p, 0.105, 0.03), pt = (x, y, z) => P.scales(Math.atan2(z, hypot(x, y) - R) * 0.1, Math.atan2(x, y) * R, 0.07);
    k.add('snake', press(body, (x, y, z) => 0.018 * pt(x, y, z)), k.trim === 'brass' ? 'bronze' : k.trim, { detail: 104, paint: k.trim === 'brass' ? (x, y, z) => knead('verdigris', 'bronze', smooth01(0.02, 0.5, pt(x, y, z)) + 0.2) : null });
    const head = op.blend(0.05, sd.ellipsoid(0, 0, 0, 0.15, 0.1, 0.13), sd.ellipsoid(-0.14, -0.02, 0, 0.12, 0.07, 0.085), sd.capsule([0.05, -0.02, 0], [0.22, -0.12, 0], 0.09, 0.1));
    k.add('head', cut(head, (x, y, z) => max(hypot(y + 0.035 + x * 0.05, 0) - 0.008, x + 0.02, 0.03 - abs(z) - 0.03), 0.012), 'bronze', { at: [0.1, 0.62, 0.07], rot: [0, 0.35, 0.16], detail: 100 });
    k.add('eyes', op.union(sd.sphere(-0.03, 0.055, 0.092, 0.034), sd.sphere(-0.03, 0.055, -0.092, 0.034)), 'emerald', { at: [0.1, 0.62, 0.07], rot: [0, 0.35, 0.16], detail: 120, lumps: 0, dents: 0 });
    k.add('tongue', op.union(rope([[-0.24, -0.04, 0], [-0.32, -0.04, 0], [-0.36, -0.02, 0]], 0.013), rope([[-0.355, -0.02, 0], [-0.41, 0.01, 0.03]], 0.011), rope([[-0.355, -0.02, 0], [-0.41, 0.01, -0.03]], 0.011)), 'blood', { at: [0.1, 0.62, 0.07], rot: [0, 0.35, 0.16], detail: 130 });
    k.add('crown', op.union(...[-0.05, 0, 0.05].map((z) => sd.capsule([0.05, 0.08, z], [0.08, 0.2 - abs(z), z * 1.3], 0.028, 0.008))), 'gold', { at: [0.1, 0.62, 0.07], rot: [0, 0.35, 0.16], detail: 120 });
    finger(k, { emblem: { from: [0.46, 0.26, 1.4], size: 0.105 }, relic: { over: [-0.02, 1.02, 0], stand: true, size: 0.32 } });
  },
  function platinumRing(k) {
    const f = mirrorZ((x, y, z) => { const a = Math.atan2(x, y); return hypot(hypot(x, y) - R - 0.012 * sin(a * 18), z - 0.075 - 0.055 * smooth01(1.3, 0.2, abs(a)) - 0.026 * cos(a * 9)) - 0.036; });
    k.add('band', f, k.trim === 'brass' ? 'platinum' : k.trim, { detail: 98, lumps: 0.4 });
    const small = Array.from({ length: 15 }, (_, i) => 0.8 + i / 14 * (TAU - 1.6)); k.add('bridges', op.union(...small.map((a) => sd.sphere(sin(a) * R, cos(a) * R, 0, 0.042))), 'opal', { detail: 98, lumps: 0, dents: 0 });
    k.add('gallery', op.union(sd.torus(0, 0.62, 0, 0.12, 0.026), sd.torus(0, 0.79, 0, 0.245, 0.028), turn(petals(op.union(rope([[-0.055, 0.12, 0.0], [-0.03, 0.2, 0.08], [0.05, 0.245, 0.16]], 0.022), rope([[0.055, 0.12, 0.0], [0.03, 0.2, 0.08], [-0.05, 0.245, 0.16]], 0.022)), 7), { x: -PI / 2 }, [0, 0.62, 0]), sd.ellipsoid(0, 0.56, 0, 0.13, 0.05, 0.15)), 'platinum', { detail: 100 });
    k.add('diamond', gem(0.235, 0.24, 10), 'opal', { at: [0, 0.87, 0], detail: 92, lumps: 0, dents: 0 });
    k.add('claws', petals8([0.25, 0.8], [0.17, 1.02], 6, 0.022), 'platinum', { detail: 115 });
    finger(k, { emblem: { from: [0, 0.5, 1.4], size: 0.105 }, relic: { over: [0, 1.13, 0], stand: true, size: 0.32 } });
  },
  function titaniumRing(k) {
    const n = 10, w = TAU / n, f = (x, y, z) => { let a = Math.atan2(x, y) - w / 2; a -= w * Math.round(a / w); const q = hypot(x, y), o = q * cos(a) - 0.575, i = 0.42 - q, s = abs(z) - 0.135, b = (o + s) * 0.707 + 0.03; return max(o, i, s, b) - 0.012; };
    const slot = (x, y, z) => max(abs(x) - 0.135 + 0.0 * y, 0.25 - y, abs(z) - 0.3);
    k.add('band', cut(press(f, (x, y, z) => (abs(z) < 0.045 && hypot(x, y) > 0.5 ? -0.03 : 0)), slot, 0.012), k.trim === 'brass' ? 'titanium' : k.trim, { detail: 92, lumps: 0.6 });
    k.add('inlay', cut((x, y, z) => max(abs(hypot(x, y) - 0.545) - 0.018, abs(z) - 0.04), sd.box(0, 0.6, 0, 0.17, 0.4, 0.3, 0.01), 0.01), 'ember', { detail: 88 });
    k.add('stone', (x, y, z) => { const u = x * 0.8 + y * 0.0, a = abs(x) + abs(z) * 0.6; return max(a * 0.86 - 0.16, abs(y) - 0.16, (a + abs(y)) * 0.6 - 0.165, abs(z) - 0.16) - 0.012 + u * 0; }, 'sapphire', { at: [0, 0.56, 0], detail: 100, lumps: 0, dents: 0 });
    k.add('jaws', mirrorX(op.union(sheet(outline([[0.13, 0.4], [0.27, 0.45], [0.3, 0.6], [0.2, 0.75], [0.13, 0.66]]), 0.15, 0.02), sd.sphere(0.22, 0.58, 0.15, 0.03))), 'steel', { detail: 94 });
    finger(k, { emblem: { from: [0.4, 0.33, 1.4], size: 0.1 }, relic: { over: [0, 0.92, 0], stand: true, size: 0.34 } });
  },
];
function mirrorZ(f) { return (x, y, z) => f(x, y, abs(z)); }
/** n claws round y, from [r, y] to [r, y]. */
function petals8(a, b, n, r = 0.03) { return op.union(...Array.from({ length: n }, (_, i) => { const t = (i + 0.5) / n * TAU; return rope([[sin(t) * a[0], a[1], cos(t) * a[0]], [sin(t) * (a[0] + 0.02), (a[1] + b[1]) / 2, cos(t) * (a[0] + 0.02)], [sin(t) * b[0], b[1], cos(t) * b[0]]], r, r * 0.8); })); }
