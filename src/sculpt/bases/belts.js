// Fifteen belts and sashes, closed in a ring and standing on edge, the fastening towards you (+z).
import { sd, op, noise3, TAU, clamp, lerp, smooth01, curve, oval, rope, twist, outline, sheet, flat, mirrorX, around, petals, balls, cut, turn, press, P } from '../shapes.js';
import { knead } from '../clays.js';
import { onto, loop } from './heads.js';
const { sin, cos, abs, hypot, PI, max, min } = Math;
const R = 0.62, Z = 0.76;
const U = (x, z) => Math.atan2(x, z / Z) * R * 0.89;                         // distance round the belt
const N = Math.round;
/** A strap closed in a ring, h tall, t thick either side. */
const ring = (h, t, y0 = 0, r = 0.018) => flat((x, y, z) => { const a = abs(hypot(x, z) - R) - t + r, b = abs(y - y0 - h / 2) - h / 2 + r; return min(max(a, b), 0) + hypot(max(a, 0), max(b, 0)) - r; }, 1, Z);
/** Where a fitting sits: angle round the belt, height, how proud. */
const seat = (a, y, lift = 0) => { const n = [sin(a), cos(a) / Z], l = hypot(...n); return { at: [sin(a) * R + n[0] / l * lift, y, cos(a) * R * Z + n[1] / l * lift], rot: [0, Math.atan2(n[0], n[1]), 0] }; };
const ringOf = (n, y, lift, skip = 0, off = 0) => Array.from({ length: n }, (_, i) => (i + off) / n * TAU).filter((a) => abs(Math.atan2(sin(a), cos(a))) > skip).map((a) => seat(a, y, lift));
const box2 = (w, h, r = 0.03) => (x, y) => { const a = abs(x) - w + r, b = abs(y) - h + r; return min(max(a, b), 0) + hypot(max(a, 0), max(b, 0)) - r; };
const frame = (w, h, t, half = 0.024) => { const b = box2(w, h, 0.05); return sheet((x, y) => abs(b(x, y)) - t, half, 0.016); };
const stud = (r) => op.intersect(sd.sphere(0, 0, 0, r), (x, y, z) => -z - r * 0.2);
/** A cloth tail that falls from the knot and runs out over the table. */
const tail = (pts, w, d = 0.026) => { const c = curve(pts, 8); return (x, y, z) => { let b = 9; for (let i = 1; i < c.length; i++) { const p = c[i - 1], q = c[i], v = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], e = [x - p[0], y - p[1], z - p[2]], l = v[0] ** 2 + v[1] ** 2 + v[2] ** 2, t = clamp((e[0] * v[0] + e[1] * v[1] + e[2] * v[2]) / l), s = (i - 1 + t) / (c.length - 1), dx = e[0] - v[0] * t, r = hypot(max(0, abs(dx) - w * (0.55 + 0.45 * s)), e[1] - v[1] * t, e[2] - v[2] * t); if (r < b) b = r; } return b - d; }; };

function wear(k, f, h, o = {}) {
  k.mounts = { emblem: { from: [0.44, h * 0.55, 1.4], dir: [-0.08, 0, -1], size: min(0.135, h * 0.5) }, relic: { from: [-0.44, 0, 1.4], dir: [0.08, 0, -1], over: [0, h + 0.2, -R * Z], stand: true, size: 0.42 },
    band: [loop(f, h * 0.88, 0, { from: 0.35, to: TAU - 0.35, n: 26 })], bandSize: 0.062, run: loop(f, h * 0.5, 0, { from: 1.0, to: 1.7, n: 4 }).concat(), runSize: 0.1,
    flank: [{ from: [1.5, h * 0.62, 0.06], dir: [-1, 0, 0] }, { from: [-1.5, h * 0.62, 0.06], dir: [1, 0, 0] }], flankSize: 0.2,
    seam: [[-0.2, h * 0.95, 0.7], [-0.26, h * 0.7, 0.7], [-0.22, h * 0.5, 0.7], [-0.32, h * 0.3, 0.7], [-0.29, h * 0.05, 0.7]], tally: [[-0.24, h * 0.13, 0.8], [-0.54, h * 0.13, 0.55]], seal: { from: [0.24, h * 0.1, 1.4], size: 0.09 }, ...o }; }

export const WAIST = [
  function ornateBelt(k) {
    const h = 0.26, f = ring(h, 0.04); k.add('velvet', f, 'blood', { detail: 62 });
    k.add('edges', op.union(rope(loop(f, 0.02, 0.0, { n: 30 }), 0.028), rope(loop(f, h - 0.02, 0.0, { n: 30 }), 0.028)), 'gold', { detail: 74, lumps: 0.6 });
    const scroll = (s) => { const p = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * 1.3 * TAU, q = 0.062 * (1 - i / 17); p.push([s * (0.068 + sin(a) * q), cos(a) * q * 1.1, 0]); } return rope(p, 0.015, 0.011, 2); };
    k.add('plaques', op.union(sheet(box2(0.012, 0.09, 0.01), 0.014, 0.01), scroll(1), scroll(-1)), k.trim === 'brass' ? 'gold' : k.trim, { copies: ringOf(10, h / 2, 0.045, 0.4), detail: 105 });
    k.add('jewels', sd.ellipsoid(0, 0, 0, 0.03, 0.042, 0.03), 'sapphire', { copies: ringOf(10, h / 2, 0.06, 0.4), detail: 130, lumps: 0, dents: 0 });
    k.add('sun', op.union(sheet((x, y) => hypot(x, y) - 0.17, 0.03, 0.02), petals(sd.capsule([0, 0.15, 0], [0, 0.24, 0], 0.034, 0.012), 16), op.scale(sd.torus(0, 0, 0, 0.1, 0.02), 1, 1, 1) && turn(sd.torus(0, 0, 0, 0.105, 0.02), { x: PI / 2 }, [0, 0, 0.03])), 'gold', { at: [0, h / 2 + 0.03, R * Z + 0.06], detail: 88 });
    k.add('heart', sd.ellipsoid(0, h / 2 + 0.03, R * Z + 0.1, 0.075, 0.075, 0.045), 'ruby', { detail: 110, lumps: 0, dents: 0 });
    wear(k, f, h);
  },
  function warBelt(k) {
    const h = 0.4, f = ring(h, 0.045); k.add('belt', press(f, (x, y, z) => 0.012 * smooth01(0.3, 0.05, abs(abs(y - h / 2) * 10 - 1.5))), 'hardleather', { detail: 64, lumps: 1.2 });
    k.add('strips', op.union(rope(loop(f, 0.035, 0.002, { n: 30 }), 0.032), rope(loop(f, h - 0.035, 0.002, { n: 30 }), 0.032)), 'iron', { detail: 72 });
    k.add('spikes', op.blend(0.012, turn(sd.cone(0, 0, 0, 0.052, 0.006, 0.17), { x: PI / 2 }), turn(sd.cylinder(0, 0, 0, 0.07, 0.016, 0.012), { x: PI / 2 })), 'steel', { copies: ringOf(11, h / 2, 0.045, 0.45), detail: 95, lumps: 0.3 });
    const skull = op.blend(0.05, sd.ellipsoid(0, 0.05, 0, 0.17, 0.16, 0.13), sd.box(0, -0.11, 0.02, 0.085, 0.07, 0.07, 0.03), mirrorX(sd.sphere(0.115, -0.03, 0.05, 0.045)));
    k.add('skull', cut(skull, op.union(mirrorX(sd.ellipsoid(0.066, 0.01, 0.14, 0.048, 0.052, 0.07)), sd.drop(0, -0.075, 0.13, 0.026, 0.008, 0.055), ...[-0.045, -0.015, 0.015, 0.045].map((x) => sd.box(x, -0.17, 0.1, 0.0045, 0.045, 0.05, 0.003))), 0.012), k.trim === 'brass' ? 'bone' : k.trim, { at: [0, h / 2 + 0.02, R * Z + 0.09], detail: 100 });
    k.add('blades', mirrorX(sheet(outline(curve([[0.13, 0.16], [0.36, 0.2], [0.44, 0.33], [0.42, 0.12], [0.3, 0.04], [0.13, 0.05]], 5, true)), 0.02, 0.014)), 'steel', { at: [0, 0.06, R * Z + 0.055], rot: [0, 0, 0], detail: 90 });
    wear(k, f, h, { emblem: { from: [0.52, h * 0.5, 1.4], dir: [-0.12, 0, -1], size: 0.13 } });
  },
  function platedBelt(k) {
    const h = 0.28, f = ring(h, 0.03, 0.02); k.add('belt', f, 'strap', { detail: 58 });
    const plate = op.blend(0.02, turn(sheet(outline(curve([[-0.13, -0.16], [0.1, -0.16], [0.145, 0], [0.1, 0.16], [-0.13, 0.16]], 4, true)), 0.02, 0.016), { y: 0.16 }), sd.capsule([0.06, -0.12, 0.012], [0.06, 0.12, 0.012], 0.018));
    k.add('plates', plate, 'steel', { copies: ringOf(16, h / 2 + 0.02, 0.05, 0.3), detail: 84, lumps: 0.7 });
    k.add('rivets', mirrorY(sd.sphere(-0.065, 0.11, 0.045, 0.02)), k.trim, { copies: ringOf(16, h / 2 + 0.02, 0.05, 0.3), detail: 120, lumps: 0 });
    const shield = outline(curve([[-0.18, 0.17], [0, 0.2], [0.18, 0.17], [0.17, -0.04], [0, -0.2], [-0.17, -0.04]], 5, true));
    k.add('shield', sheet(shield, 0.034, 0.024), 'silver', { at: [0, h / 2 + 0.02, R * Z + 0.07], detail: 84 });
    k.add('rim', op.union(sheet((x, y) => abs(shield(x, y) + 0.022) - 0.018, 0.02, 0.014, 0.034), sd.capsule([0, 0.16, 0.034], [0, -0.16, 0.034], 0.018), sd.capsule([-0.14, 0.03, 0.034], [0.14, 0.03, 0.034], 0.018)), k.trim, { at: [0, h / 2 + 0.02, R * Z + 0.07], detail: 100 });
    wear(k, f, h + 0.02);
  },
  function meshBelt(k) {
    const h = 0.3, f = ring(h, 0.034), pt = (x, y, z) => P.chain(U(x, z), y, 0.086);
    k.add('mesh', press(f, (x, y, z) => 0.034 * pt(x, y, z)), 'silver', { detail: 112, lumps: 0.4, dents: 0, paint: (x, y, z) => knead('ink', 'silver', smooth01(0.02, 0.55, pt(x, y, z))) });
    k.add('edges', op.union(twist(loop(f, 0.0, 0, { n: 26 }), 0.018, 46), twist(loop(f, h, 0, { n: 26 }), 0.018, 46)), 'steel', { detail: 88 });
    const T = turn(sd.torus(0, 0, 0, 0.12, 0.03), { x: PI / 2 });
    k.add('clasp', op.union(turn(T, { y: 0.35 }, [-0.085, 0, 0]), turn(T, { y: 0.35 }, [0.085, 0, 0.0])), k.trim, { at: [0, h / 2, R * Z + 0.09], detail: 96 });
    k.add('drops', op.blend(0.01, turn(sd.torus(0, 0, 0, 0.026, 0.01), { x: PI / 2 }, [0, 0, 0]), sd.drop(0, -0.07, 0, 0.032, 0.01, 0.06)), k.trim, { copies: ringOf(13, 0.09, 0.075, 0.5), detail: 120, lumps: 0.2 });
    wear(k, f, h);
  },
  function heavyBelt(k) {
    const h = 0.44, f = ring(h, 0.075, 0, 0.04); k.add('belt', press(f, (x, y, z) => 0.006 * noise3(x * 12, y * 12, z * 12) - 0.014 * smooth01(0.012, 0.004, abs(abs(y - h / 2) - 0.165))), 'umber', { detail: 62, lumps: 1.5, dents: 6 });
    k.add('overlay', ring(0.19, 0.105, 0.125, 0.03), 'hardleather', { detail: 60, lumps: 1.2 });
    k.add('buckle', op.union(frame(0.21, 0.2, 0.038, 0.042), sd.capsule([-0.2, 0.07, 0.03], [0.19, 0.07, 0.055], 0.027), sd.capsule([-0.2, -0.07, 0.03], [0.19, -0.07, 0.055], 0.027)), k.trim === 'brass' ? 'iron' : k.trim, { at: [0, h / 2, R * Z + 0.14], detail: 88, lumps: 1 });
    k.add('bolts', op.blend(0.01, turn(sd.cylinder(0, 0, 0, 0.055, 0.018, 0.012), { x: PI / 2 }), sd.sphere(0, 0, 0.012, 0.034)), 'iron', { copies: ringOf(12, h / 2, 0.11, 0.45), detail: 100, lumps: 0.5 });
    k.add('keeper', op.union(ring(0.2, 0.125, 0.12, 0.03)) && op.intersect(ring(0.27, 0.13, 0.085, 0.03), (x, y, z) => max(abs(x - 0.32) - 0.04, -z)), 'strap', { detail: 78 });
    wear(k, f, h, { emblem: { from: [0.5, h * 0.5, 1.4], dir: [-0.12, 0, -1], size: 0.135 } });
  },
  function demonhideBelt(k) {
    const h = 0.32, f = ring(h, 0.05, 0, 0.03), pt = (x, y, z) => P.hide(x, y, z, 0.12);
    k.add('hide', press(f, (x, y, z) => 0.026 * pt(x, y, z)), 'demon', { detail: 84, lumps: 1.6, paint: (x, y, z) => knead('demondark', 'demon', smooth01(0.05, 0.8, pt(x, y, z))) });
    const maw = op.blend(0.05, sd.ellipsoid(0, 0, 0, 0.23, 0.2, 0.1), mirrorX(sd.capsule([0.12, 0.13, 0.03], [0.2, 0.15, 0.0], 0.06)));
    k.add('maw', cut(maw, sd.ellipsoid(0, -0.035, 0.12, 0.16, 0.09, 0.12), 0.03), 'demondark', { at: [0, h / 2, R * Z + 0.08], detail: 88 });
    k.add('throat', sd.ellipsoid(0, h / 2 - 0.035, R * Z + 0.08, 0.13, 0.07, 0.03), 'ember', { detail: 80 });
    k.add('teeth', op.union(...[-0.12, -0.072, -0.024, 0.024, 0.072, 0.12].flatMap((x, i) => { const l = i === 1 || i === 4 ? 0.1 : 0.06; return [sd.capsule([x, 0.045 - x * x * 2, 0.09], [x * 0.96, 0.045 - l, 0.1], 0.021, 0.005), sd.capsule([x * 0.9 + 0.02, -0.115 + x * x * 2, 0.09], [x * 0.9 + 0.02, -0.06, 0.1], 0.018, 0.005)]; })), 'tooth', { at: [0, h / 2, R * Z + 0.08], detail: 120, lumps: 0.3 });
    k.add('eyes', mirrorX(sd.sphere(0.105, h / 2 + 0.11, R * Z + 0.15, 0.036)), 'amber', { detail: 120, lumps: 0, dents: 0 });
    k.add('horns', mirrorX(rope([[0.18, h / 2 + 0.13, R * Z + 0.08], [0.32, h / 2 + 0.18, R * Z + 0.1], [0.36, h / 2 + 0.33, R * Z + 0.09]], 0.05, 0.01)), k.trim === 'brass' ? 'horn' : k.trim, { detail: 95 });
    k.add('thorns', rope([[0, 0, 0], [0, 0.07, 0.08], [0, 0.16, 0.09]], 0.036, 0.007), 'horn', { copies: ringOf(9, h * 0.62, 0.04, 0.8), detail: 100 });
    wear(k, f, h, { emblem: { from: [0.5, h * 0.5, 1.4], dir: [-0.12, 0, -1], size: 0.13 } });
  },
  function dragonskinBelt(k) {
    const h = 0.3, f = ring(h, 0.042, 0, 0.026), pt = (x, y, z) => P.scales(U(x, z), y, 0.098);
    k.add('scales', press(f, (x, y, z) => 0.034 * pt(x, y, z)), 'dragon', { detail: 100, paint: (x, y, z) => knead('dragondark', 'dragon', smooth01(0, 0.75, pt(x, y, z))) });
    k.add('edges', op.union(rope(loop(f, 0.01, 0, { n: 30 }), 0.026), rope(loop(f, h, 0, { n: 30 }), 0.026)), 'dragonbelly', { detail: 74 });
    k.add('talons', op.union(...[-1, 1].flatMap((s) => [0.11, 0, -0.11].map((y) => rope([[s * 0.24, y, -0.01], [s * 0.17, y * 1.2, 0.09], [s * 0.05, y * 0.7, 0.1], [s * 0.035, y * 0.5, 0.05]], 0.04, 0.012)))), k.trim === 'brass' ? 'bone' : k.trim, { at: [0, h / 2, R * Z + 0.05], detail: 98 });
    k.add('knuckles', op.union(...[-1, 1].flatMap((s) => [0.11, 0, -0.11].map((y) => sd.sphere(s * 0.23, y, 0.02, 0.058)))), 'dragon', { at: [0, h / 2, R * Z + 0.05], detail: 84 });
    k.add('egg', sd.ellipsoid(0, h / 2, R * Z + 0.08, 0.1, 0.13, 0.08), 'emerald', { detail: 90, lumps: 0.1, dents: 0 });
    k.add('crest', op.union(...Array.from({ length: 13 }, (_, i) => { const a = 0.75 + i * (TAU - 1.5) / 12, p = seat(a, h, 0).at; return sd.capsule(p, [p[0] * 1.03, h + 0.1, p[2] * 1.03], 0.04, 0.01); })), 'dragondark', { detail: 90 });
    wear(k, f, h, { band: [loop(f, h * 0.18, 0, { from: 0.45, to: TAU - 0.45 })] });
  },
  function studdedBelt(k) {
    const h = 0.3, f = ring(h, 0.036); k.add('belt', f, 'leather', { detail: 62, lumps: 1.2 });
    k.add('studs', op.union(...[-1, 0, 1].map((j) => sd.sphere((j & 1) * 0.045, j * 0.088, 0, 0.034))), 'steel', { copies: ringOf(26, h / 2, 0.036, 0.26), detail: 100, lumps: 0.2, dents: 0 });
    k.add('buckle', op.union(frame(0.135, 0.17, 0.024, 0.026), sd.capsule([-0.13, 0, 0.02], [0.125, 0, 0.04], 0.018)), k.trim, { at: [0, h / 2, R * Z + 0.06], detail: 105 });
    k.add('tongue', tail([[0.14, h / 2, R * Z + 0.05], [0.33, h / 2 - 0.03, R * Z + 0.05], [0.44, h / 2 - 0.12, R * Z + 0.03], [0.48, h / 2 - 0.2, R * Z + 0.07]], 0.02, 0.02) && turn(sheet(outline(curve([[0, 0.09], [0.28, 0.09], [0.36, 0], [0.28, -0.09], [0, -0.09]], 3, true)), 0.02, 0.016), { y: 0.3, z: -0.1 }, [0.08, h / 2, R * Z + 0.075]), 'leather', { detail: 84 });
    wear(k, f, h, { emblem: { from: [0.58, h * 0.5, 1.4], dir: [-0.16, 0, -1], size: 0.12 } });
  },
  function hardLeatherBelt(k) {
    const h = 0.32, f = ring(h, 0.04); k.add('belt', f, 'strap', { detail: 58 });
    const tab = op.blend(0.02, sheet(outline(curve([[-0.085, -0.17], [0.085, -0.17], [0.095, 0.1], [0, 0.2], [-0.095, 0.1]], 4, true)), 0.028, 0.02), sheet((x, y) => abs(hypot(x, y - 0.03) - 0.045) - 0.012, 0.012, 0.01, 0.03));
    k.add('tabs', tab, 'hardleather', { copies: ringOf(15, h / 2, 0.055, 0.32), detail: 88, lumps: 1 });
    k.add('rivets', sd.sphere(0, -0.11, 0.035, 0.022), k.trim, { copies: ringOf(15, h / 2, 0.055, 0.32), detail: 120, lumps: 0 });
    k.add('buckle', op.union(sheet(box2(0.19, 0.17, 0.02), 0.03, 0.022), frame(0.14, 0.12, 0.016, 0.044), sheet((x, y) => (abs(x) + abs(y)) * 0.707 - 0.052, 0.054, 0.016)), k.trim === 'brass' ? 'bronze' : k.trim, { at: [0, h / 2, R * Z + 0.07], detail: 100 });
    wear(k, f, h);
  },
  function leatherBelt(k) {
    const h = 0.2, f = ring(h, 0.034); k.add('belt', f, 'tan', { detail: 66, lumps: 1.5, dents: 5 });
    k.add('buckle', op.union(frame(0.115, 0.135, 0.02, 0.022), sd.capsule([-0.11, 0, 0.015], [0.11, 0, 0.03], 0.015)), k.trim, { at: [0, h / 2, R * Z + 0.06], detail: 110 });
    k.add('end', cut(tail([[0.1, 0.1, 0.52], [0.25, 0.11, 0.545], [0.4, 0.09, 0.53], [0.52, 0.03, 0.6]], 0.02) && turn(sheet(outline(curve([[0, 0.085], [0.38, 0.085], [0.47, 0], [0.38, -0.085], [0, -0.085]], 3, true)), 0.018, 0.014), { y: 0.22, z: -0.16 }), balls([[0.2, 0], [0.3, 0], [0.12, 0]].map(([x]) => [x * cos(0.16) * cos(0.22), -x * sin(0.16), -x * sin(0.22) + 0.02]), 0.018), 0.008), 'tan', { at: [0.08, h / 2, R * Z + 0.07], detail: 92 });
    const pouch = op.blend(0.05, sd.ellipsoid(0, -0.02, 0.07, 0.15, 0.13, 0.1), sd.box(0, 0.05, 0.05, 0.12, 0.07, 0.05, 0.03)); const pa = seat(-0.85, 0.12, 0.03);
    k.add('pouch', press(pouch, (x, y) => 0.012 * abs(sin(x * 34)) * smooth01(0.09, 0.02, abs(y - 0.06))), 'leather', { ...pa, detail: 78 });
    k.add('flap', op.intersect(op.inflate(pouch, 0.022), (x, y, z) => max(-0.005 + 0.9 * abs(x) * 0.4 - y, -z)), 'hardleather', { ...pa, detail: 86 });
    k.add('toggle', sd.capsule([-0.03, 0.0, 0.19], [0.03, 0.0, 0.19], 0.02), 'bone', { ...pa, detail: 120 });
    wear(k, f, h, { relic: { from: [0, 0, 1], over: [0, h + 0.2, -R * Z], stand: true, size: 0.42 }, emblem: { from: [0.62, 0.11, 1.4], dir: [-0.25, 0, -1], size: 0.1 }, tally: [[-0.14, 0.04, 0.8], [-0.36, 0.04, 0.7]] });
  },
  function brightsilkSash(k) {
    const h = 0.34, f = ring(h, 0.05, 0, 0.04); k.add('sash', press(f, (x, y, z) => 0.026 * abs(sin(y * 24 + 0.7 * sin(U(x, z) * 5)))), 'brightsilk', { detail: 76, lumps: 0.6 });
    const bow = mirrorX(op.blend(0.03, rope([[0.04, 0, 0], [0.2, 0.13, 0.05], [0.36, 0.13, 0.06], [0.38, -0.02, 0.05], [0.2, -0.05, 0.03], [0.04, 0, 0]], 0.055), rope([[0.02, 0, 0], [0.12, -0.13, 0.08], [0.2, -0.2, 0.18]], 0.05, 0.085)));
    k.add('bow', press(op.scale(bow, 1, 1.15, 1), (x, y, z) => 0.018 * abs(sin(y * 40 + abs(x) * 22))), 'brightsilk', { at: [0, h / 2 + 0.06, R * Z + 0.11], detail: 84, lumps: 0.6 });
    k.add('knot', op.blend(0.02, sd.ellipsoid(0, 0, 0, 0.075, 0.1, 0.075)), 'silkrose', { at: [0, h / 2 + 0.06, R * Z + 0.16], detail: 90 });
    k.add('piping', op.union(rope(loop(f, 0.02, 0.0, { n: 30 }), 0.022), rope(loop(f, h - 0.02, 0.0, { n: 30 }), 0.022)), k.trim === 'brass' ? 'silkrose' : k.trim, { detail: 80 });
    k.add('suns', petals(sd.capsule([0, 0, 0], [0, 0.055, 0], 0.017, 0.007), 8), k.trim === 'brass' ? 'madder' : k.trim, { copies: ringOf(12, h / 2, 0.062, 0.65), detail: 120 });
    wear(k, f, h, { emblem: { from: [0.52, h * 0.5, 1.4], dir: [-0.12, 0, -1], size: 0.13 } });
  },
  function silkSash(k) {
    const h = 0.3, f = ring(h, 0.05, 0, 0.04); k.add('sash', press(f, (x, y, z) => 0.022 * abs(sin((y + 0.25 * sin(U(x, z) * 2.2)) * 26))), 'silk', { detail: 78, lumps: 0.5 });
    k.add('cross', op.intersect(press((x, y, z) => f(x, y, z) - 0.035, (x, y) => 0.012 * abs(sin(y * 40))), (x, y, z) => max(abs(y - h / 2 - 0.35 * x) - 0.075, -z, abs(x) - 0.42)), 'silkplum', { detail: 84, lumps: 0.5 });
    k.add('knot', op.folds(op.blend(0.04, sd.ellipsoid(0, 0, 0, 0.1, 0.11, 0.08), sd.sphere(0.06, 0.05, 0.03, 0.06)), [1, 0.6, 0], 0.05, 0.012), 'silk', { at: [-0.02, h / 2, R * Z + 0.12], detail: 90 });
    k.add('tails', op.union(tail([[-0.05, 0.13, 0.6], [-0.1, 0.06, 0.68], [-0.13, 0.03, 0.8], [-0.17, 0.03, 0.95]], 0.075), tail([[0.03, 0.13, 0.6], [0.09, 0.06, 0.68], [0.12, 0.03, 0.78], [0.18, 0.03, 0.88]], 0.07)), 'silk', { detail: 84, lumps: 0.6 });
    k.add('tassels', op.union(...[[-0.2, 1.0], [-0.14, 1.0], [0.16, 0.93], [0.22, 0.91]].map(([x, z]) => rope([[x * 0.98, 0.035, z - 0.05], [x, 0.03, z], [x * 1.05, 0.026, z + 0.07]], 0.02, 0.032))), k.trim === 'brass' ? 'brightsilk' : k.trim, { detail: 100 });
    wear(k, f, h, { emblem: { from: [0.5, h * 0.5, 1.4], dir: [-0.12, 0, -1], size: 0.13 } });
  },
  function woolSash(k) {
    const h = 0.32, f = ring(h, 0.05, 0, 0.035), stripe = (y) => (N(y / 0.064) % 2 ? 'wool' : 'moss');
    k.add('knit', press(f, (x, y, z) => 0.034 * P.knit(U(x, z), y, 0.074)), 'wool', { detail: 100, lumps: 0.7, paint: (x, y, z) => { const v = y / h; return knead(abs(v - 0.5) < 0.12 ? 'madder' : abs(v - 0.5) < 0.27 ? 'cotton' : 'moss', 'ink', 0.25 * (1 - P.knit(U(x, z), y, 0.074))); } });
    const t = (s) => tail([[0.03 * s, 0.17, 0.57], [0.1 * s, 0.07, 0.68], [0.17 * s, 0.035, 0.85], [0.24 * s, 0.035, 1.02]], 0.09, 0.034);
    k.add('ends', press(op.union(t(1), t(-1)), (x, y, z) => 0.024 * P.knit(x, z, 0.074)), 'wool', { detail: 96, paint: (x, y, z) => (abs(z - 0.93) < 0.05 ? knead('madder', 'ink', 0.1) : knead('moss', 'ink', 0.1)) });
    k.add('knot', press(sd.ellipsoid(0, h / 2, R * Z + 0.11, 0.12, 0.13, 0.09), (x, y) => 0.028 * P.knit(x, y, 0.074)), 'moss', { detail: 94 });
    k.add('pompoms', press(sd.sphere(0, 0, 0, 0.092), (x, y, z) => 0.03 * abs(noise3(x * 30, y * 30, z * 30))), k.trim === 'brass' ? 'cotton' : k.trim, { copies: [{ at: [0.27, 0.085, 1.12] }, { at: [-0.27, 0.085, 1.12] }], detail: 88, lumps: 1.5 });
    wear(k, f, h, { emblem: { from: [0.5, h * 0.5, 1.4], dir: [-0.12, 0, -1], size: 0.135 } });
  },
  function linenSash(k) {
    const h = 0.26, f = ring(h, 0.042, 0, 0.03), w = (x, y, z) => 0.01 * P.weave(U(x, z), y, 0.044);
    k.add('sash', press(f, (x, y, z) => w(x, y, z) + 0.016 * abs(sin(y * 17 + sin(U(x, z) * 3)))), 'linen', { detail: 96 });
    k.add('stripe', op.union(rope(loop(f, h * 0.76, 0.004, { n: 32 }), 0.017), rope(loop(f, h * 0.24, 0.004, { n: 32 }), 0.017)), k.trim === 'brass' ? 'woad' : k.trim, { detail: 92 });
    const s = seat(0.55, h / 2, 0.06).at;
    k.add('knot', press(op.blend(0.03, sd.ellipsoid(s[0], s[1], s[2], 0.1, 0.1, 0.08), sd.capsule([s[0] - 0.06, s[1] + 0.05, s[2]], [s[0] + 0.07, s[1] - 0.04, s[2] + 0.05], 0.055)), (x, y) => 0.01 * P.weave(x, y, 0.044)), 'linen', { detail: 96 });
    k.add('tails', press(op.union(tail([s, [s[0] + 0.02, 0.06, s[2] + 0.1], [s[0] - 0.02, 0.03, s[2] + 0.26], [s[0] - 0.12, 0.03, s[2] + 0.5]], 0.085, 0.022), tail([s, [s[0] + 0.12, 0.06, s[2] + 0.08], [s[0] + 0.2, 0.03, s[2] + 0.2], [s[0] + 0.24, 0.03, s[2] + 0.36]], 0.08, 0.022)), (x, y, z) => 0.009 * P.weave(x, z, 0.044)), 'linen', { detail: 96 });
    k.add('fringe', op.union(...[-0.06, -0.03, 0, 0.03, 0.06].flatMap((d) => [sd.capsule([s[0] - 0.12 + d, 0.03, s[2] + 0.49], [s[0] - 0.14 + d * 1.2, 0.016, s[2] + 0.58], 0.013, 0.009), sd.capsule([s[0] + 0.24 + d, 0.03, s[2] + 0.35], [s[0] + 0.255 + d * 1.2, 0.016, s[2] + 0.44], 0.013, 0.009)])), 'cotton', { detail: 120 });
    wear(k, f, h, { emblem: { from: [-0.3, h * 0.5, 1.4], dir: [0, 0, -1], size: 0.12 }, tally: [[-0.05, 0.05, 0.8], [0.2, 0.05, 0.8]], seam: [[0.06, h, 0.7], [0.0, h * 0.7, 0.7], [0.06, h * 0.5, 0.7], [-0.03, h * 0.3, 0.7], [0.0, 0.02, 0.7]], seal: { from: [-0.52, 0.06, 1.4], dir: [0.15, 0, -1], size: 0.085 } });
  },
  function sash(k) {
    const h = 0.24, f = op.union(twist(oval(R, R * Z, 0.12, { n: 26, dy: (a) => 0.02 * cos(a * 2) }), 0.078, 9, 2, 0.055));
    k.add('sash', press(f, (x, y, z) => 0.012 * sin(U(x, z) * 32 + y * 50)), 'madder', { detail: 72, lumps: 1.5, dents: 5 });
    k.add('knot', op.blend(0.03, sd.ellipsoid(0, 0.13, R * Z + 0.07, 0.12, 0.115, 0.1), sd.capsule([-0.09, 0.17, R * Z + 0.09], [0.09, 0.09, R * Z + 0.12], 0.07)), 'madder', { detail: 74, lumps: 1.5 });
    k.add('tails', press(op.union(tail([[0, 0.12, 0.57], [-0.08, 0.06, 0.68], [-0.14, 0.035, 0.82], [-0.12, 0.035, 0.98]], 0.075, 0.028), tail([[0, 0.12, 0.57], [0.1, 0.06, 0.66], [0.2, 0.035, 0.74], [0.32, 0.035, 0.84]], 0.07, 0.028)), (x, y, z) => 0.012 * sin(x * 55 + z * 12)), 'madder', { detail: 78, lumps: 1.4 });
    k.add('ring', turn(sd.torus(0, 0, 0, 0.105, 0.026), { z: PI / 2, y: 0.3 }, [0.33, 0.12, R * Z * 0.86]), k.trim === 'brass' ? 'oak' : k.trim, { detail: 100 });
    wear(k, f, h, { emblem: { from: [-0.34, h * 0.55, 1.4], size: 0.125 }, tally: [[-0.2, 0.08, 0.8], [-0.5, 0.08, 0.6]], seam: [[0.5, h, 0.4], [0.48, 0.2, 0.6], [0.5, 0.12, 0.6], [0.45, 0.05, 0.6]] });
  },
];
function mirrorY(f) { return (x, y, z) => f(x, abs(y), z); }
