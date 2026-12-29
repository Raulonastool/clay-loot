// Fifteen helms, crowns, caps and hoods, resting on their own rims and looking at you (+z).
import { sd, op, noise3, TAU, clamp, lerp, smooth01, curve, oval, rope, twist, outline, line, turned, sheet, ground, flat, mirrorX, around, petals, heap, balls, cut, above, below, turn, press, P, wrap } from '../shapes.js';
import { knead } from '../clays.js';
import { ribbon } from './weapons.js';
const { sin, cos, abs, hypot, PI, max, min } = Math;
const shell = (f, t = 0.05, y0 = 0.01) => { const i = op.inflate(f, -t); return (x, y, z) => max(f(x, y, z), -i(x, y, z), y0 - y); };
const skull = (y = 0.62, rx = 0.43, ry = 0.5, rz = 0.5) => sd.ellipsoid(0, y, 0, rx, ry, rz);
export const onto = (f, a, y, lift = 0, r = 1.4) => { let p = [sin(a) * r, y, cos(a) * r]; for (let i = 0; i < 70; i++) { const d = f(...p); if (d < 0.003) break; p[0] -= sin(a) * d * 0.8; p[2] -= cos(a) * d * 0.8; } return [p[0] + sin(a) * lift, y, p[2] + cos(a) * lift]; };
export const loop = (f, y, lift = 0, { from = 0, to = TAU, n = 26, dy = null } = {}) => Array.from({ length: n + 1 }, (_, i) => { const a = lerp(from, to, i / n); return onto(f, a, y + (dy ? dy(a) : 0), lift); });

function top(k, f, o = {}) { const b = o.brow ?? 0.62, t = o.top ?? 1.12;
  k.mounts = { emblem: { from: [0, b, 1.6], size: 0.125 }, relic: { from: [0, 2.6, 0.04], dir: [0, -1, 0], up: [0, 0, 1], stand: true, size: 0.44 }, band: [loop(f, o.band ?? 0.1, 0, { n: 24 })], bandSize: 0.09,
    run: [[-0.4, b + 0.1, 0.5], [-0.2, b + 0.2, 0.6], [0.2, b + 0.2, 0.6], [0.4, b + 0.1, 0.5]], runSize: 0.13, flank: [{ from: [1.5, b + 0.1, 0.02], dir: [-1, 0, 0] }, { from: [-1.5, b + 0.1, 0.02], dir: [1, 0, 0] }], flankSize: 0.24,
    seam: [[0.05, t - 0.03, 0.2], [0.16, t - 0.16, 0.5], [0.1, t - 0.26, 0.6], [0.24, b + 0.14, 0.6], [0.2, b, 0.6], [0.32, b - 0.12, 0.5]], tally: [[-0.36, 0.2, 0.7], [-0.36, 0.42, 0.7]], seal: { from: [0.8, 0.16, 1.2], dir: [-0.6, 0, -1], size: 0.11 }, ...o.over }; }

/** A hood: a head of cloth melting into a cowl. The opening is a keyhole of shade. */
function hood(o = {}) { const { peak = 0, w = 0.4, cowl = 0.56, h = 1.2, face = 0.26, faceY = 0.72, depth = 1 } = o;
  const head = op.blend(0.1, sd.ellipsoid(0, h - 0.5, -0.02, w, 0.5, 0.44), sd.ellipsoid(0, h - 0.38, 0.14, w * 0.86, 0.38, 0.3), ...(peak ? [sd.capsule([0, h - 0.24, -0.2], [0, h - 0.1, -0.2 - peak], 0.24, 0.05)] : []));
  const cape = flat(turned(outline(curve([[0, -0.2], [cowl, -0.2], [cowl, 0.03], [cowl * 0.82, 0.18], [0.33, 0.36], [0.26, 0.5], [0, 0.55], [-0.3, 0.1]], 5, true))), 1, 0.8);
  const all = op.blend(0.12, head, cape), hole = op.blend(0.08, sd.ellipsoid(0, faceY, 0.44, face, 0.33, 0.34), sd.ellipsoid(0, faceY + 0.03, 0.2, face * 0.92, 0.29, 0.34));
  return { all, hole, f: (folds) => { const skin = folds ? press(all, folds, 0.12) : all; return cut((x, y, z) => max(skin(x, y, z), -all(x, y, z) - 0.1, 0.01 - y), hole, 0.05); } }; }
const rimOf = (all, hole, r, n = 24) => { const p = []; for (let i = 0; i <= n; i++) { const a = i / n * TAU; let lo = 0, hi = 0.7; const at = (q) => [sin(a) * q * 0.8, 0.72 + cos(a) * q]; let best = null; for (let s = 0; s < 26; s++) { const m = (lo + hi) / 2, [x, y] = at(m); let z = 1.2; for (let j = 0; j < 50; j++) { const d = all(x, y, z); if (d < 0.004) break; z -= d * 0.8; if (z < -1) break; } const inside = hole(x, y, z) < 0 && z > -0.9; if (inside) lo = m; else hi = m; best = [x, y, z]; } p.push(best); } return rope(p, r); };

export const HEAD = [
  function ancientHelm(k) {
    const f = op.blend(0.08, sd.ellipsoid(0, 0.72, -0.03, 0.42, 0.48, 0.5), flat(sd.cylinder(0, 0.33, 0, 0.4, 0.4, 0.1), 1, 1.12), sd.ellipsoid(0, 0.35, 0.22, 0.3, 0.36, 0.26));
    const face = op.union(mirrorX(turn(sd.ellipsoid(0, 0, 0, 0.13, 0.062, 0.3), { z: -0.16 }, [0.165, 0.6, 0.46])), sheet(outline([[-0.035, 0.5], [0.035, 0.5], [0.085, 0.0], [0.13, -0.1], [-0.13, -0.1], [-0.085, 0.0]]), 0.5, 0.01, 0.5));
    k.add('helm', cut(shell(f), face, 0.03), 'verdigris', { detail: 74, lumps: 1.1, dents: 4, paint: (x, y, z) => knead('bronze', 'verdigris', smooth01(-0.45, 0.35, noise3(x * 5, y * 4, z * 5) + 0.5 * noise3(x * 13, y * 13, z * 13))) });
    k.add('nasal', rope([[0, 0.78, onto(f, 0, 0.78)[2]], [0, 0.62, onto(f, 0, 0.62)[2] + 0.03], [0, 0.36, onto(f, 0, 0.36)[2] + 0.035]], 0.05, 0.03), 'bronze', { detail: 88 });
    k.add('brows', mirrorX(rope([[0.03, 0.72, onto(f, 0.06, 0.72)[2] + 0.02], onto(f, 0.35, 0.735, 0.02), onto(f, 0.62, 0.68, 0.02), onto(f, 0.8, 0.56, 0.01)], 0.032, 0.018)), 'bronze', { detail: 92 });
    const arc = Array.from({ length: 15 }, (_, i) => { const a = lerp(-0.75, 2.35, i / 14); return [0, 0.72 + cos(a) * 0.5, -sin(a) * 0.53 - 0.03]; });
    k.add('ridge', rope(arc, 0.05), 'bronze', { detail: 84 });
    const crest = (x, y, z) => { const a = Math.atan2(-(z + 0.03), y - 0.72), r = hypot(y - 0.72, z + 0.03), R = 0.79 + 0.05 * sin(a * 2 + 0.6); if (a < -1 || a > 2.75) return hypot(x, r - 0.6) + 0.1; const e = 0.045 + 0.035 * smooth01(0.55, 0.75, r); return max(abs(x) - e - 0.012 * abs(sin(a * 30 + r * 6)), r - R - 0.02 * sin(a * 30), 0.5 - r, -a - 0.78, a - 2.45) - 0.012; };
    k.add('crest', crest, k.trim === 'brass' ? 'madder' : k.trim, { detail: 78, lumps: 1.2 });
    k.add('rim', op.union(rope(loop(f, 0.045, 0.0, { from: 0.42, to: TAU - 0.42 }), 0.03), balls(loop(f, 0.12, 0.004, { from: 0.55, to: TAU - 0.55, n: 20 }), 0.022)), 'bronze', { detail: 90 });
    top(k, f, { brow: 0.86, top: 1.18, over: { relic: { from: [0, 2.6, 0.2], dir: [0, -1, 0], up: [0, 0, 1], stand: true, size: 0.4 }, tally: [[-0.36, 0.16, 0.6], [-0.36, 0.42, 0.6]] } });
  },
  function ornateHelm(k) {
    const f = op.blend(0.08, skull(0.64, 0.43, 0.47, 0.49), flat(sd.cylinder(0, 0.24, 0, 0.36, 0.28, 0.08), 1, 1.1));
    const brim = (x, y, z) => { const r = hypot(x, z), a = Math.atan2(x, z), lift = 0.07 * cos(a * 2); return max(abs(y - 0.62 - lift + (r - 0.42) * 0.25) - 0.022, r - 0.6 - 0.12 * max(0, cos(a)) ** 2, 0.36 - r) * 0.8 - 0.012; };
    k.add('helm', cut(shell(f), sd.ellipsoid(0, 0.3, 0.5, 0.25, 0.3, 0.36), 0.03), 'silver', { detail: 72, lumps: 0.6 });
    k.add('brim', brim, k.trim === 'brass' ? 'gold' : k.trim, { detail: 76, lumps: 0.6 });
    const vine = []; for (let i = 0; i <= 40; i++) { const a = lerp(-2.4, 2.4, i / 40); vine.push(onto(f, a, 0.83 + 0.055 * sin(a * 7), 0.008)); }
    k.add('laurel', op.union(rope(vine, 0.017, 0.017, 2), ...Array.from({ length: 15 }, (_, i) => { const a = lerp(-2.2, 2.2, i / 14), p = onto(f, a, 0.83 + 0.055 * sin(a * 7), 0.02); return turn(op.scale(sd.drop(0, -0.02, 0, 0.032, 0.008, 0.13), 1, 1, 0.55), { z: (i & 1 ? 1 : -1) * 0.8, y: a, x: -0.3 }, p); })), 'gold', { detail: 98 });
    k.add('comb', sheet(outline(curve([[0.42, 0.82], [0.36, 1.12], [0.06, 1.24], [-0.3, 1.16], [-0.5, 0.86], [-0.36, 0.86], [0, 1.02], [0.3, 0.86]], 5, true)), 0.034, 0.02), k.trim === 'brass' ? 'gold' : k.trim, { rot: [0, -PI / 2, 0], detail: 80 });
    const plume = (s, l) => press(rope([[0.03 * s, 1.08, -0.24], [0.1 * s, 1.36, -0.34], [0.2 * s, 1.46 * l, -0.56], [0.26 * s, 1.24 * l, -0.76], [0.22 * s, 1.0, -0.8]], 0.06, 0.1), (x, y, z) => 0.028 * abs(sin((y * 1.2 + z * 0.9) * 26)));
    k.add('plumes', op.union(plume(0.2, 1.06), plume(1.4, 0.98)), 'silkrose', { detail: 74 }); k.add('plume', plume(-1.2, 0.99), 'divine', { detail: 74 });
    k.add('cheeks', mirrorX(turn(sheet(outline(curve([[0, 0.24], [0.15, 0.2], [0.15, -0.02], [0.04, -0.24], [-0.06, -0.06]], 5, true)), 0.026, 0.016), { y: 1.0 }, [0.36, 0.33, 0.24])), 'silver', { detail: 84 });
    k.add('gems', op.union(sd.sphere(...onto(f, 0, 0.78, 0.02), 0.05), mirrorX(sd.sphere(0.4, 0.36, 0.28, 0.034))), 'sapphire', { detail: 110, lumps: 0.1, dents: 0 });
    top(k, f, { brow: 0.95, band: 0.5, over: { relic: { from: [0, 2.6, 0.12], dir: [0, -1, 0], up: [0, 0, 1], stand: true, size: 0.42 }, band: [loop(f, 0.52, 0, { from: 0.9, to: TAU - 0.9 })], bandSize: 0.075, seam: [[0.05, 1.1, 0.2], [0.14, 1.02, 0.5], [0.22, 0.94, 0.6], [0.15, 0.86, 0.6], [0.26, 0.76, 0.6]], tally: [[-0.3, 0.12, 0.6], [-0.3, 0.32, 0.6]] } });
  },
  function greatHelm(k) {
    const f = op.blend(0.03, flat(turned(outline([[0, -0.1], [0.4, -0.1], [0.43, 0.5], [0.4, 0.9], [0.35, 1.02], [0, 1.05], [-0.1, 0.5]])), 1, 1.14), sd.ellipsoid(0, 0.42, 0.2, 0.35, 0.4, 0.33));
    const slit = op.union(mirrorX(sd.box(0.2, 0.63, 0.5, 0.15, 0.022, 0.3, 0.02)), mirrorX(balls([[0.12, 0.38, 0.5], [0.2, 0.38, 0.47], [0.28, 0.38, 0.42], [0.12, 0.29, 0.5], [0.2, 0.29, 0.47], [0.28, 0.29, 0.42], [0.12, 0.2, 0.5], [0.2, 0.2, 0.47], [0.28, 0.2, 0.42]].map((p) => [p[0], p[1], onto(f, Math.atan2(p[0], 0.5), p[1])[2]]), 0.026)));
    k.add('bucket', cut(press(shell(f), (x, y, z) => (y > 0.52 && y < 0.76 ? 0.012 : 0)), slit, 0.014), 'pewter', { detail: 80, lumps: 0.8, dents: 5 });
    const cr = (y) => onto(f, 0, y, 0.012);
    k.add('cross', op.union(rope([cr(0.08), cr(0.35), cr(0.62), cr(0.9)], 0.042), mirrorX(rope([onto(f, 0.02, 0.72, 0.01), onto(f, 0.4, 0.72, 0.01), onto(f, 0.8, 0.72, 0.01), onto(f, 1.2, 0.72, 0.008)], 0.032)), mirrorX(rope([onto(f, 0.02, 0.545, 0.01), onto(f, 0.4, 0.545, 0.01), onto(f, 0.8, 0.545, 0.01), onto(f, 1.2, 0.545, 0.008)], 0.028))), k.trim, { detail: 86 });
    k.add('rivets', op.union(...loop(f, 0.95, 0.002, { n: 16 }).map((p) => sd.sphere(...p, 0.024)), ...loop(f, 0.09, 0.002, { from: 0.3, to: TAU - 0.3, n: 14 }).map((p) => sd.sphere(...p, 0.024)), ...[0.2, 0.38, 0.8].map((y) => sd.sphere(...onto(f, 0, y, 0.05), 0.02))), 'steel', { detail: 105, lumps: 0.2 });
    k.add('rims', op.union(rope(loop(f, 0.03, 0), 0.03), rope(loop(f, 1.0, -0.005), 0.026)), 'iron', { detail: 84 });
    k.add('plate', flat(sd.cylinder(0, 1.045, 0, 0.3, 0.022, 0.016), 1, 1.14), 'iron', { detail: 74 });
    top(k, f, { brow: 0.86, top: 1.04, over: { band: [loop(f, 0.12, 0)], tally: [[-0.34, 0.16, 0.6], [-0.34, 0.4, 0.6]] } });
  },
  function fullHelm(k) {
    const f = op.blend(0.08, sd.ellipsoid(0, 0.66, -0.06, 0.41, 0.5, 0.47), sd.capsule([0, 0.9, -0.12], [0, 1.14, -0.24], 0.2, 0.05), flat(sd.cylinder(0, 0.2, -0.04, 0.35, 0.3, 0.08), 1, 1.05));
    k.add('bascinet', shell(f), 'steel', { detail: 70, lumps: 0.7, dents: 3 });
    const snout = op.blend(0.1, sd.ellipsoid(0, 0.52, 0.12, 0.41, 0.33, 0.4), sd.capsule([0, 0.5, 0.36], [0, 0.42, 0.72], 0.2, 0.045));
    const sl = op.union(mirrorX(turn(sd.box(0, 0, 0, 0.13, 0.024, 0.2, 0.02), { z: -0.12, y: 0.4 }, [0.17, 0.66, 0.42])), ...[0, 1, 2, 3].flatMap((i) => [0, 1].map((j) => mirrorX(sd.sphere(0.115 + j * 0.045 - i * 0.012, 0.46 - j * 0.07 - i * 0.01, 0.52 + i * 0.05 - j * 0.05, 0.02)))));
    k.add('visor', cut(op.intersect(shell(snout, 0.05, 0.16), (x, y, z) => -0.02 - z + 0.1 * abs(y - 0.5)), sl, 0.014), 'silver', { detail: 88, lumps: 0.6 });
    k.add('ridge', op.union(rope([[0, 0.83, 0.33], [0, 0.72, 0.5], [0, 0.56, 0.62], [0, 0.44, 0.76]], 0.026), mirrorX(rope([[0.03, 0.735, 0.49], [0.18, 0.735, 0.45], [0.33, 0.7, 0.3], [0.41, 0.6, 0.1]], 0.024))), k.trim, { detail: 95 });
    k.add('hinges', mirrorX(op.blend(0.01, turn(sd.cylinder(0, 0, 0, 0.085, 0.03, 0.018), { z: PI / 2 }, [0.42, 0.62, 0.0]), sd.sphere(0.455, 0.62, 0, 0.038))), k.trim, { detail: 92 });
    k.add('aventail', press(flat(turned(line([[0.36, 0.26], [0.4, 0.14], [0.5, 0.02]], 0.03)), 1, 1), (x, y, z) => 0.03 * P.chain(wrap(x, z, 0.42), y, 0.088)), 'iron', { detail: 108, lumps: 0.5, dents: 0, paint: (x, y, z) => knead('ink', 'steel', smooth01(0.05, 0.6, P.chain(wrap(x, z, 0.42), y, 0.088))) });
    k.add('band', rope(loop(f, 0.27, 0.01), 0.03), 'strap', { detail: 80 });
    k.add('finial', op.blend(0.02, sd.sphere(0, 1.17, -0.25, 0.055), sd.capsule([0, 1.18, -0.25], [0, 1.32, -0.3], 0.03, 0.01)), k.trim, { detail: 100 });
    top(k, f, { brow: 0.88, top: 1.1, over: { band: [loop(f, 0.33, 0, { from: 0.9, to: TAU - 0.9 })], bandSize: 0.075, relic: { from: [0, 2.6, 0.02], dir: [0, -1, 0], up: [0, 0, 1], stand: true, size: 0.42 }, flank: [{ from: [1.5, 0.84, -0.12], dir: [-1, 0, 0] }, { from: [-1.5, 0.84, -0.12], dir: [1, 0, 0] }], tally: [[-0.36, 0.4, 0.5], [-0.4, 0.55, 0.5]] } });
  },
  function helm(k) {
    const f = op.blend(0.06, turned(outline(curve([[0, -0.1], [0.45, -0.1], [0.46, 0.2], [0.41, 0.48], [0.25, 0.74], [0.05, 0.88], [0, 0.9], [-0.2, 0.3]], 6, true))), sd.sphere(0, 0.84, 0, 0.05));
    k.add('dome', shell(flat(f, 0.94, 1.08)), 'iron', { detail: 72, lumps: 1.1, dents: 5 });
    const F = flat(f, 0.94, 1.08), rib = (a) => rope([0.12, 0.3, 0.48, 0.64, 0.78, 0.86].map((y) => onto(F, a, y, 0.006)), 0.036, 0.028);
    k.add('ribs', op.union(rib(0), rib(PI / 2), rib(PI), rib(-PI / 2)), k.trim, { detail: 84 });
    k.add('brow', (x, y, z) => max(F(x, y, z) - 0.03, abs(y - 0.09) - 0.075) - 0.008, k.trim, { detail: 80 });
    k.add('nasal', sheet(outline(curve([[-0.05, 0.2], [0.05, 0.2], [0.045, 0.0], [0.075, -0.2], [0, -0.26], [-0.075, -0.2], [-0.045, 0.0]], 5, true)), 0.026, 0.018, 0.5), k.trim, { detail: 92 });
    k.add('rivets', op.union(...loop(F, 0.09, 0.036, { n: 16 }).map((p) => sd.sphere(...p, 0.024)), ...[0, 1, 2, 3].flatMap((i) => [0.32, 0.5, 0.66].map((y) => sd.sphere(...onto(F, i * PI / 2, y, 0.036), 0.02)))), 'steel', { detail: 108, lumps: 0.2 });
    k.add('knob', op.blend(0.02, sd.sphere(0, 0.95, 0, 0.055), sd.cylinder(0, 0.89, 0, 0.09, 0.02, 0.014)), k.trim, { detail: 95 });
    top(k, F, { brow: 0.42, top: 0.86, over: { emblem: { from: [0, 0.36, 1.6], size: 0.13 }, band: [loop(F, 0.21, 0)], tally: [[-0.36, 0.3, 0.6], [-0.26, 0.56, 0.6]], seam: [[0.05, 0.86, 0.2], [0.12, 0.74, 0.5], [0.1, 0.6, 0.6], [0.22, 0.48, 0.6], [0.18, 0.34, 0.6], [0.3, 0.24, 0.6]], seal: { from: [0.8, 0.12, 1.2], dir: [-0.6, 0, -1], size: 0.1 } } });
    k.lift = 0.26;
  },
  function demonCrown(k) {
    const r = 0.44, band = press((x, y, z) => { const a = Math.atan2(x, z); return max(abs(hypot(x, z) - r) - 0.055, abs(y - 0.18) - 0.15 - 0.05 * abs(sin(a * 4))) - 0.02; }, (x, y, z) => 0.022 * P.hide(x, y, z, 0.12));
    k.add('flesh', band, 'demon', { detail: 80, lumps: 1.4, paint: (x, y, z) => knead('demondark', 'demon', smooth01(0.1, 0.9, P.hide(x, y, z, 0.12))) });
    const horn = (a, h, R, lean, th) => rope([[sin(a) * R, 0.24, cos(a) * R], [sin(a) * (R + 0.13), 0.24 + h * 0.4, cos(a) * (R + 0.1)], [sin(a) * (R + 0.12 + lean), 0.24 + h * 0.75, cos(a) * (R + 0.08)], [sin(a) * (R - 0.04 + lean), 0.24 + h, cos(a) * (R - 0.06)]], th, 0.012);
    k.add('horns', press(op.union(...[1, -1].flatMap((s) => [horn(s * 1.15, 0.92, 0.42, 0.16, 0.115), horn(s * 0.48, 0.5, 0.42, 0, 0.07), horn(s * 1.95, 0.62, 0.42, 0, 0.08), horn(s * 2.75, 0.45, 0.42, 0, 0.065)])), (x, y) => 0.012 * abs(sin(y * 45)) * smooth01(1.1, 0.6, y)), 'horn', { detail: 78 });
    k.add('eyes', mirrorX(sd.ellipsoid(...onto(band, 0.34, 0.19, 0.012), 0.06, 0.036, 0.035)), 'ember', { detail: 110, lumps: 0.3, dents: 0, material: { shine: 1 } });
    k.add('pupils', mirrorX(sd.ellipsoid(...onto(band, 0.335, 0.19, 0.04), 0.01, 0.028, 0.016)), 'ink', { detail: 160, lumps: 0, dents: 0 });
    k.add('brows', mirrorX(rope([onto(band, 0.12, 0.22, 0.02), onto(band, 0.32, 0.26, 0.035), onto(band, 0.52, 0.33, 0.02)], 0.04, 0.024)), k.trim === 'brass' ? 'demondark' : k.trim, { detail: 92 });
    k.add('fangs', op.union(...Array.from({ length: 9 }, (_, i) => { const a = lerp(-0.6, 0.6, i / 8), p = onto(band, a, 0.07, 0.01); return sd.capsule(p, [p[0] * 1.03, -0.07 - 0.05 * (i % 2), p[2] * 1.03], 0.03, 0.007); })), 'tooth', { detail: 105 });
    k.add('ember', op.union(...[0.95, -0.95, 1.6, -1.6, 2.4, -2.4, PI].map((a) => sd.sphere(...onto(band, a, 0.18, -0.01), 0.045))), 'amber', { detail: 95, lumps: 0.2, dents: 0 });
    top(k, band, { brow: 0.4, top: 0.4, over: { emblem: { from: [0, 0.3, 1.6], size: 0.12 }, relic: { from: [0, 0.36, 0.44], dir: [0, 0, -1], stand: true, over: [0, 0.3, 0.44], size: 0.42 }, band: [loop(band, 0.08, 0, { from: 0.75, to: TAU - 0.75 })], bandSize: 0.08, run: [[-0.42, 0.34, 0.2], [-0.2, 0.36, 0.45], [0.2, 0.36, 0.45], [0.42, 0.34, 0.2]], tally: [[-0.4, 0.1, 0.36], [-0.44, 0.26, 0.3]], seam: [[0.12, 0.3, 0.6], [0.2, 0.12, 0.6], [0.28, 0.27, 0.5], [0.38, 0.12, 0.4], [0.46, 0.25, 0.2]] } });
    k.lift = 0.12;
  },
  function dragonsCrown(k) {
    // One small dragon, asleep in a ring, its own tail for a pillow. Its spines are the points of the crown.
    const R = 0.46, body = (a) => { const t = (a + 0.35) / TAU; return [sin(a) * R, 0.16 + 0.03 * sin(a * 2), cos(a) * R, lerp(0.125, 0.045, t ** 1.4)]; };
    const pts = [], n = 60; for (let i = 0; i <= n; i++) pts.push(body(-0.35 + i / n * (TAU - 0.12)));
    const tube = op.union(...pts.slice(1).map((p, i) => { const q = pts[i]; const f = sd.capsule(q.slice(0, 3), p.slice(0, 3), q[3], p[3]); return (x, y, z) => (hypot(x - q[0], y - q[1], z - q[2]) > 0.34 ? hypot(x - q[0], y - q[1], z - q[2]) - 0.2 : f(x, y, z)); }));
    const uv = (x, y, z) => [Math.atan2(y - 0.16, hypot(x, z) - R) * 0.12, -wrap(x, z, R)];
    k.add('body', press(tube, (x, y, z) => { const [u, v] = uv(x, y, z); return 0.022 * P.scales(u, v, 0.075); }), 'dragon', { detail: 100, lumps: 0.8, paint: (x, y, z) => { const [u, v] = uv(x, y, z); return y < 0.12 && hypot(x, z) > R - 0.03 ? knead('dragonbelly', 'oak', 0.2) : knead('dragondark', 'dragon', smooth01(0, 0.7, P.scales(u, v, 0.075))); } });
    const c = -0.35, hx = sin(c) * R, hz = cos(c) * R;
    const head = op.blend(0.04, sd.ellipsoid(0, 0, 0, 0.13, 0.1, 0.12), sd.ellipsoid(0.15, -0.03, 0, 0.13, 0.062, 0.085), sd.sphere(0.25, -0.02, 0, 0.055), mirrorZ(sd.sphere(0.04, 0.07, 0.07, 0.045)));
    k.add('head', cut(head, op.union(rope([[0.3, -0.055, 0.03], [0.18, -0.06, 0.09], [0.06, -0.03, 0.12]], 0.01), mirrorZ(sd.sphere(0.285, 0.015, 0.03, 0.013))), 0.012), 'dragon', { at: [hx + 0.02, 0.24, hz + 0.05], rot: [0.1, 0.34, 0], detail: 108 });
    k.add('lids', mirrorZ(sd.capsule([0.07, 0.07, 0.105], [0.0, 0.066, 0.108], 0.014)), 'dragonbelly', { at: [hx + 0.02, 0.24, hz + 0.05], rot: [0.1, 0.34, 0], detail: 140 });
    k.add('horns', mirrorZ(rope([[-0.05, 0.06, 0.06], [-0.16, 0.14, 0.09], [-0.24, 0.26, 0.09]], 0.036, 0.01)), k.trim === 'brass' ? 'bone' : k.trim, { at: [hx + 0.02, 0.24, hz + 0.05], rot: [0.1, 0.34, 0], detail: 100 });
    k.add('spines', op.union(...Array.from({ length: 13 }, (_, i) => { const a = 0.15 + i * 0.41, p = body(a), h = (i & 1 ? 0.2 : 0.36) * (1 - i / 22), o = [sin(a), cos(a)]; return op.blend(0.02, sd.capsule([p[0], p[1] + p[3] - 0.03, p[2]], [p[0] + o[0] * 0.05, p[1] + p[3] + h, p[2] + o[1] * 0.05], 0.062, 0.014)); })), k.trim === 'brass' ? 'gold' : k.trim, { detail: 84 });
    k.add('wings', mirrorZ0(op.union(...[0, 1, 2].map((i) => rope([[0, 0, 0], [0.12 + i * 0.1, 0.17 - i * 0.035, 0.02], [0.17 + i * 0.13, 0.03 - i * 0.0, 0.03]], 0.026, 0.01)), sheet(outline(curve([[0, 0.0], [0.14, 0.16], [0.4, 0.1], [0.42, 0.01], [0.3, -0.02], [0.18, -0.01], [0.08, -0.05]], 4, true)), 0.012, 0.01, 0.015))), 'dragondark', { copies: [{ at: [0.3, 0.26, 0.4], rot: [0, 0.9, 0.1] }, { at: [-0.4, 0.26, 0.26], rot: [0, 2.5, 0.1], scale: [-1, 1, 1] }], detail: 104 });
    top(k, tube, { brow: 0.24, over: { emblem: { from: [0.16, 0.18, 1.6], size: 0.12 }, relic: { from: [0, 0.3, 0.46], over: [0.12, 0.27, 0.46], size: 0.38 }, band: [loop(tube, 0.08, 0.0, { from: 0.2, to: TAU - 0.7 })], bandSize: 0.07, run: [[0.1, 0.2, 0.6], [0.3, 0.2, 0.5], [0.46, 0.2, 0.3], [0.56, 0.2, 0]], flank: [{ from: [1.5, 0.18, 0.05], dir: [-1, 0, 0] }, { from: [-1.5, 0.18, 0.05], dir: [1, 0, 0] }], tally: [[0.12, 0.07, 0.6], [0.46, 0.07, 0.36]], seam: [[0.0, 0.24, 0.6], [0.12, 0.12, 0.6], [0.22, 0.24, 0.55], [0.34, 0.13, 0.5], [0.45, 0.22, 0.36]], seal: { from: [-0.42, 0.13, 1.2], dir: [0.1, 0, -1], size: 0.1 } } });
  },
  function warCap(k) {
    const f = op.blend(0.05, sd.ellipsoid(0, 0.42, 0, 0.44, 0.42, 0.47), flat(sd.cylinder(0, 0.22, 0, 0.43, 0.2, 0.06), 1, 1.06));
    k.add('cap', shell(f, 0.055), 'hardleather', { detail: 68, lumps: 1.1 });
    const plate = (a0) => (x, y, z) => { const a = Math.atan2(x, z) - a0, b = abs(Math.atan2(sin(a), cos(a))); return max(f(x, y, z) - 0.03, 0.3 - y, b * hypot(x, z) - 0.27 * smooth01(0.95, 0.3, y) - 0.02); };
    k.add('plates', op.union(...[0, 1, 2, 3, 4].map((i) => plate(i / 5 * TAU))), 'steel', { detail: 78, lumps: 0.7, dents: 4 });
    k.add('fur', press((x, y, z) => { const q = hypot(hypot(x, z / 1.06) - 0.47, (y - 0.19) * 0.85); return q - 0.1; }, (x, y, z) => 0.045 * abs(noise3(Math.atan2(x, z) * 14, y * 5 + 3 * noise3(x * 4, 1, z * 4), z * 6)) + 0.02 * abs(sin(Math.atan2(x, z) * 38 + y * 12)), 0.12), 'wool', { detail: 78, lumps: 1.6, dents: 0, paint: (x, y, z) => knead('umber', 'wool', 0.55 + 0.6 * noise3(Math.atan2(x, z) * 14, y * 5 + 3 * noise3(x * 4, 1, z * 4), z * 6)) });
    k.add('spike', op.blend(0.03, sd.cone(0, 0.83, 0, 0.075, 0.012, 0.34), sd.cylinder(0, 0.83, 0, 0.13, 0.025, 0.016), sd.torus(0, 0.93, 0, 0.055, 0.022)), k.trim, { detail: 90 });
    k.add('rivets', op.union(...Array.from({ length: 10 }, (_, i) => sd.sphere(...onto(f, (i + 0.5) / 10 * TAU, 0.4, 0.034), 0.026)), ...Array.from({ length: 5 }, (_, i) => sd.sphere(...onto(f, i / 5 * TAU, 0.66, 0.034), 0.024))), k.trim, { detail: 108, lumps: 0.2 });
    const flap = sheet(outline(curve([[-0.13, 0.12], [0.13, 0.12], [0.12, -0.18], [0, -0.32], [-0.12, -0.18]], 5, true)), 0.036, 0.026);
    k.add('flaps', flap, 'hardleather', { copies: [1, -1].map((s) => ({ at: [0.46 * s, 0.1, 0], rot: [0, s * PI / 2, 0] })), detail: 76 });
    k.add('ties', mirrorX(rope([[0.47, -0.18, 0], [0.5, -0.26, 0.06], [0.47, -0.27, 0.16], [0.52, -0.275, 0.24]], 0.02)), 'buff', { detail: 95 });
    top(k, f, { brow: 0.52, top: 0.84, band: 0.33, over: { emblem: { from: [0, 0.55, 1.6], size: 0.13 }, relic: { from: [0, 2.6, 0.24], dir: [0, -1, -0.12], up: [0, 0, 1], stand: true, size: 0.38 }, band: [loop(f, 0.33, 0.03)], bandSize: 0.07, tally: [[-0.32, 0.44, 0.7], [-0.24, 0.66, 0.6]], seam: [[0.05, 0.84, 0.2], [0.14, 0.75, 0.5], [0.1, 0.65, 0.6], [0.22, 0.56, 0.6], [0.18, 0.44, 0.6], [0.3, 0.36, 0.6]], seal: { from: [0.8, 0.45, 1.2], dir: [-0.6, 0, -1], size: 0.1 } } });
    k.lift = 0.29;
  },
  function leatherCap(k) {
    const f = op.blend(0.05, sd.ellipsoid(0, 0.4, -0.01, 0.43, 0.44, 0.48), flat(sd.cylinder(0, 0.2, 0, 0.42, 0.18, 0.05), 1, 1.08)), six = (x, z) => P.tri(Math.atan2(x, z) / (TAU / 6) + 0.5);
    k.add('panels', cut(press(f, (x, y, z) => -0.03 * smooth01(0.12, 0, six(x, z) * hypot(x, z)) + 0.006 * noise3(x * 14, y * 14, z * 14)), op.union(op.inflate(f, -0.085), sd.box(0, -0.5, 0, 2, 0.51, 2, 0.01)), 0.01), 'leather', { detail: 78, lumps: 1.2, dents: 5 });
    const st = []; for (let i = 0; i < 6; i++) for (const o of [-0.09, 0.09]) for (let y = 0.2; y < 0.76; y += 0.075) { const a = (i + 0) / 6 * TAU + o / max(0.22, 0.45 * Math.sqrt(1 - ((y - 0.4) / 0.46) ** 2)), p = onto(f, a, y, 0.004), q = onto(f, a, y + 0.035, 0.004); st.push([sd.capsule(p, q, 0.0105), ...p, 0.05]); }
    k.add('stitches', heap(st), 'cotton', { detail: 118, lumps: 0.2, dents: 0 });
    k.add('button', op.blend(0.015, sd.ellipsoid(0, 0.84, -0.01, 0.075, 0.045, 0.075)), k.trim, { detail: 100 });
    k.add('brim', op.union((x, y, z) => max(f(x, y, z) - 0.034, abs(y - 0.08) - 0.065) - 0.008), 'strap', { detail: 78 });
    const flap = op.blend(0.02, sheet(outline(curve([[-0.15, 0.1], [0.15, 0.1], [0.14, -0.16], [0.03, -0.3], [-0.03, -0.3], [-0.14, -0.16]], 5, true)), 0.03, 0.022));
    k.add('flaps', flap, 'leather', { copies: [1, -1].map((s) => ({ at: [0.45 * s, 0.06, -0.02], rot: [0, s * PI / 2, 0] })), detail: 76 });
    k.add('strap', op.union(mirrorX(rope([[0.45, -0.19, 0], [0.4, -0.25, 0.12], [0.24, -0.265, 0.28], [0.06, -0.265, 0.36]], 0.024))), 'strap', { detail: 88 });
    k.add('buckle', turn(sd.torus(0, 0, 0, 0.055, 0.016), {}, [0.0, -0.26, 0.38]), k.trim, { detail: 115 });
    top(k, f, { brow: 0.4, top: 0.82, over: { emblem: { from: [0, 0.42, 1.6], size: 0.13 }, band: [loop(f, 0.17, 0)], bandSize: 0.07, tally: [[-0.32, 0.26, 0.7], [-0.24, 0.5, 0.6]], seam: [[0.05, 0.82, 0.2], [0.14, 0.73, 0.5], [0.1, 0.6, 0.6], [0.24, 0.5, 0.6], [0.18, 0.36, 0.6], [0.3, 0.26, 0.6]], seal: { from: [0.8, 0.09, 1.2], dir: [-0.6, 0, -1], size: 0.1 } } });
    k.lift = 0.27;
  },
  function cap(k) {
    // A felt cap with a feather, for someone with nowhere in particular to be.
    const f = op.blend(0.1, turn(sd.ellipsoid(0, 0, 0, 0.5, 0.24, 0.5), { z: 0.2, x: 0.08 }, [0.04, 0.36, -0.03]), sd.ellipsoid(0.33, 0.24, 0.05, 0.24, 0.16, 0.28), sd.cylinder(0, 0.16, 0, 0.4, 0.12, 0.05));
    k.add('felt', press(shell(f, 0.06), (x, y, z) => 0.03 * smooth01(0.3, 0.5, y) * abs(sin(Math.atan2(x - 0.04, z) * 5 + 1.2 * noise3(x * 3, y * 3, z * 3))) * smooth01(0.02, 0.3, hypot(x - 0.03, z))), 'moss', { detail: 70, lumps: 1.5, dents: 5 });
    k.add('band', press((x, y, z) => max(abs(hypot(x, z) - 0.4) - 0.045, abs(y - 0.09) - 0.085) - 0.012, (x, y, z) => 0.016 * P.knit(wrap(x, z, 0.4), y, 0.082)), 'russet', { detail: 100, lumps: 1 });
    k.add('stalk', rope([[0.03, 0.55, -0.03], [0.02, 0.64, -0.02], [0.06, 0.7, 0]], 0.034, 0.028), 'moss', { detail: 90 });
    const q = [[-0.4, 0.14, 0.12], [-0.5, 0.42, 0.04], [-0.52, 0.72, -0.1], [-0.4, 0.98, -0.26]], c = curve(q, 10);
    k.add('feather', (x, y, z) => { let b = 9; for (let i = 0; i < c.length - 1; i++) { const p = c[i], t = i / (c.length - 1), w = 0.095 * sin(clamp((t - 0.12) * 1.12) * PI) ** 0.6 * (t > 0.12 ? 1 : 0), dz = z - p[2] - 0.25 * (y - p[1]) * 0, e = hypot(max(0, abs(dz) - w), y - p[1], x - p[0] - 0.12 * abs(dz)) - 0.014 - 0.006 * sin((y * 1.4 + abs(dz)) * 90); b = min(b, e); } return b; }, k.trim === 'brass' ? 'madder' : k.trim, { detail: 98, lumps: 0.5 });
    k.add('quill', rope(q, 0.018, 0.009), 'cotton', { detail: 115, at: [-0.016, 0, 0] });
    k.add('pin', op.union(sd.sphere(-0.425, 0.14, 0.13, 0.045), rope([[-0.4, 0.13, 0.16], [-0.32, 0.15, 0.3]], 0.012)), k.trim, { detail: 110 });
    top(k, f, { brow: 0.36, top: 0.58, over: { emblem: { from: [0.12, 0.36, 1.6], size: 0.12 }, relic: { from: [0.06, 2.6, 0.16], dir: [0, -1, 0], up: [0, 0, 1], stand: true, size: 0.36 }, band: [loop(f, 0.055, 0.01)], bandSize: 0.07, run: [[-0.3, 0.25, 0.6], [-0.1, 0.24, 0.6], [0.15, 0.22, 0.6], [0.34, 0.2, 0.5]], tally: [[-0.24, 0.1, 0.6], [0.24, 0.1, 0.6]], seam: [[0.0, 0.58, 0.2], [0.1, 0.52, 0.4], [0.04, 0.46, 0.6], [0.24, 0.42, 0.6], [0.28, 0.3, 0.6], [0.4, 0.26, 0.5]], seal: { from: [0.8, 0.22, 1.2], dir: [-0.6, 0, -1], size: 0.1 } } });
  },
  function crown(k) {
    const R = 0.44, spread = (y) => R + 0.07 * smooth01(0.15, 0.75, y), prof = (x, y, z) => { const r = hypot(x, z), a = Math.atan2(x, z), w = TAU / 5, q = (a - w * Math.round(a / w)) * R, half = (a - w * (Math.floor(a / w) + 0.5)) * R; const fleur = min(hypot(q, (y - 0.56) * 0.8) - 0.085, max(abs(q) - 0.05, y - 0.55), hypot(abs(q) - 0.095, y - 0.45) - 0.045); const tri = max(abs(half) * 0.85 + (y - 0.42) * 0.45 - 0.0, y - 0.42); const base = max(y - 0.24, 0.02 - y); const up = min(base, max(min(fleur, tri), 0.1 - y)); return max(abs(r - spread(y)) - 0.032, up) - 0.012; };
    k.add('crown', prof, k.trim === 'brass' ? 'gold' : k.trim, { detail: 92, lumps: 0.8, dents: 3 });
    k.add('velvet', press(cut(sd.ellipsoid(0, 0.26, 0, 0.42, 0.27, 0.42), sd.box(0, -0.2, 0, 1, 0.24, 1, 0.01), 0.02), (x, y, z) => 0.045 * smooth01(0.03, 0.25, hypot(x, z)) * abs(cos(Math.atan2(x, z) * 4))), 'blood', { detail: 64, lumps: 1.1 });
    k.add('cords', op.union(twist(oval(R + 0.04, R + 0.04, 0.035, { n: 20 }), 0.026, 30), sd.torus(0, 0.235, 0, R + 0.045, 0.02), sd.sphere(0, 0.54, 0, 0.045)), 'gold', { detail: 90 });
    const w = TAU / 5; k.add('pearls', op.union(...[0, 1, 2, 3, 4].flatMap((i) => [sd.sphere(sin(i * w) * (spread(0.68)), 0.68, cos(i * w) * spread(0.68), 0.042), sd.sphere(sin((i + 0.5) * w) * spread(0.45), 0.45, cos((i + 0.5) * w) * spread(0.45), 0.034)])), 'pearl', { detail: 105, lumps: 0.2, dents: 0 });
    k.add('rubies', op.union(...[0, 1, 2, 3, 4].map((i) => turn(sd.ellipsoid(0, 0, 0, 0.055, 0.065, 0.035), { y: i * w }, [sin(i * w) * (R + 0.055), 0.14, cos(i * w) * (R + 0.055)]))), 'ruby', { detail: 105, lumps: 0.1, dents: 0 });
    k.add('sapphires', op.union(...[0, 1, 2, 3, 4].map((i) => turn(sd.box(0, 0, 0, 0.042, 0.042, 0.03, 0.02), { y: (i + 0.5) * w, z: PI / 4 }, [sin((i + 0.5) * w) * (R + 0.055), 0.14, cos((i + 0.5) * w) * (R + 0.055)]))), 'sapphire', { detail: 105, lumps: 0.1, dents: 0 });
    top(k, prof, { over: { emblem: { from: [0, 0.4, 1.6], size: 0.12 }, relic: { from: [0, 2, 0.0], dir: [0, -1, 0], up: [0, 0, 1], stand: true, size: 0.46 }, band: [oval(0.5, 0.5, 0.235, { n: 24 })], bandSize: 0.06, run: [[-0.42, 0.2, 0.25], [-0.2, 0.2, 0.45], [0.2, 0.2, 0.45], [0.42, 0.2, 0.25]], runSize: 0.1, flank: [{ from: [1.5, 0.3, 0.16], dir: [-1, 0, -0.1] }, { from: [-1.5, 0.3, 0.16], dir: [1, 0, -0.1] }], tally: [[-0.13, 0.075, 0.55], [-0.4, 0.075, 0.38]], seam: [[0.04, 0.6, 0.6], [-0.02, 0.48, 0.6], [0.06, 0.36, 0.6], [0.0, 0.26, 0.6], [0.12, 0.2, 0.6], [0.2, 0.08, 0.5]], seal: { from: [0.8, 0.13, 1.0], dir: [-0.55, 0, -0.8], size: 0.09 } } });
  },
  function divineHood(k) {
    const { all, hole, f } = hood({ h: 1.24, w: 0.38, cowl: 0.54 });
    k.add('hood', f((x, y, z) => 0.045 * smooth01(0.6, 0.1, y) * (0.5 + 0.5 * cos(Math.atan2(x, z) * 15)) + 0.02 * smooth01(0.4, 0.7, y) * abs(cos(y * 9 + z * 11))), 'divine', { detail: 68, lumps: 0.6, paint: (x, y, z) => knead('divine', 'sky', hole(x, y, z) < 0.03 && z < 0.4 ? 0.9 : 0.35 * smooth01(0.3, 0, y)) });
    k.add('edge', op.union(rimOf(all, hole, 0.036), rope(loop(all, 0.045, 0.01, { n: 30 }), 0.036)), 'gold', { detail: 82, lumps: 0.6 });
    k.add('halo', op.union(sd.torus(0, 0, 0, 0.44, 0.034), around(sd.capsule([0, 0, 0.47], [0, 0, 0.58], 0.03, 0.01), 12)), k.trim === 'brass' ? 'gold' : k.trim, { at: [0, 1.36, -0.08], rot: [0.32, 0, 0], detail: 76, loose: true });
    k.add('stem', rope([[0, 1.18, -0.36], [0, 1.34, -0.5], [0, 1.5, -0.5]], 0.022), 'gold', { detail: 88 });
    k.add('star', petals(sd.capsule([0, 0.0, 0], [0, 0.11, 0], 0.036, 0.008), 4), 'gold', { copies: [{ at: [0, 1.1, 0.41], rot: [-0.55, 0, 0] }, { at: [0.28, 0.2, 0.42], rot: [-0.7, 0.5, 0], scale: 0.7 }, { at: [-0.28, 0.2, 0.42], rot: [-0.7, -0.5, 0], scale: 0.7 }], detail: 110 });
    k.add('drops', op.union(sd.sphere(0, 1.1, 0.44, 0.03), rope([[-0.17, 0.3, 0.38], [0, 0.23, 0.46], [0.17, 0.3, 0.38]], 0.014), sd.ellipsoid(0, 0.18, 0.47, 0.036, 0.052, 0.034)), 'sapphire', { detail: 120, lumps: 0.1, dents: 0 });
    top(k, all, { over: { emblem: { from: [0, 0.16, 1.6], size: 0.13 }, relic: { from: [0, 2.6, 0.12], dir: [0, -1, 0], up: [0, 0, 1], stand: true, size: 0.38 }, band: [loop(all, 0.13, 0.02)], flank: [{ from: [1.5, 0.8, 0], dir: [-1, 0, 0] }, { from: [-1.5, 0.8, 0], dir: [1, 0, 0] }], ...hoodMarks } });
  },
  function silkHood(k) {
    const { all, hole, f } = hood({ h: 1.18, w: 0.36, cowl: 0.5, peak: 0.42 });
    k.add('hood', f((x, y, z) => 0.03 * abs(sin((y * 1.4 - z * 1.1 + 0.5 * abs(x)) * 10)) + 0.03 * smooth01(0.4, 0.05, y) * cos(Math.atan2(x, z) * 7 + 5 * y)), 'silk', { detail: 70, lumps: 0.5, dents: 1, paint: (x, y, z) => knead('silk', 'silkrose', hole(x, y, z) < 0.03 && z < 0.4 ? 1 : 0) });
    k.add('edge', rimOf(all, hole, 0.03), 'silkrose', { detail: 90, lumps: 0.5 });
    k.add('tail', op.union(op.folds(rope([[0, 1.03, -0.56], [0.02, 1.02, -0.76], [0.05, 0.84, -0.86], [0.08, 0.6, -0.84]], 0.085, 0.036), [0, 1, 1], 0.07, 0.016)), 'silk', { detail: 76 });
    k.add('tassel', op.union(sd.sphere(0.08, 0.57, -0.84, 0.05), op.folds(sd.cone(0.08, 0.3, -0.84, 0.075, 0.03, 0.25), [1, 0, 0.4], 0.032, 0.012)), k.trim === 'brass' ? 'brightsilk' : k.trim, { detail: 95 });
    k.add('scarf', op.union(op.intersect(press(flat(sd.torus(0, 0.33, 0, 0.32, 0.075), 1, 0.95), (x, y, z) => 0.02 * abs(sin(y * 34 + Math.atan2(x, z) * 2))), (x, y, z) => -all(x, y, z) - 0.05), op.blend(0.03, sd.ellipsoid(0.1, 0.28, 0.35, 0.08, 0.07, 0.06), rope([[0.1, 0.26, 0.38], [0.16, 0.12, 0.47], [0.13, 0.0, 0.5]], 0.05, 0.08), rope([[0.08, 0.26, 0.38], [0.02, 0.14, 0.46], [-0.03, 0.06, 0.5]], 0.045, 0.07))), 'silkplum', { detail: 76, lumps: 0.6 });
    k.add('moons', op.union(...Array.from({ length: 9 }, (_, i) => sd.sphere(...onto(k.solid[0].f, (i - 4) * 0.7, 0.1, 0.01), 0.03))), k.trim === 'brass' ? 'brightsilk' : k.trim, { detail: 105 });
    top(k, all, { over: { emblem: { from: [-0.26, 0.16, 1.6], size: 0.12 }, relic: { from: [0, 2.6, 0.08], dir: [0, -1, 0], up: [0, 0, 1], stand: true, size: 0.38 }, band: [loop(all, 0.045, 0.0)], flank: [{ from: [1.5, 0.76, 0], dir: [-1, 0, 0] }, { from: [-1.5, 0.76, 0], dir: [1, 0, 0] }], ...hoodMarks } });
  },
  function linenHood(k) {
    const { all, hole, f } = hood({ h: 1.12, w: 0.39, cowl: 0.6 }), wv = (x, y, z) => 0.01 * P.weave(y < 0.45 ? wrap(x, z, 0.45) : z, y, 0.044);
    k.add('hood', f((x, y, z) => wv(x, y, z) + 0.022 * smooth01(0.4, 0, y) * cos(Math.atan2(x, z) * 8) + 0.02 * abs(sin(y * 12 + z * 5)) * smooth01(0.9, 0.5, y)), 'linen', { detail: 96, lumps: 1 });
    const cloth = k.solid[0].f; k.add('fringe', op.union(...Array.from({ length: 46 }, (_, i) => { const a = i / 46 * TAU, p = onto(cloth, a, 0.06, -0.006); return (sd.capsule(p, [p[0] * 1.09, 0.0 + 0.012 * (i % 3), p[2] * 1.09], 0.019, 0.013)); })), 'linen', { detail: 88, lumps: 0.6 });
    k.add('seam', op.union(rope([[0, 1.13, 0.2], [0, 1.14, -0.05], [0, 1.03, -0.32], [0, 0.78, -0.46], [0, 0.5, -0.4]], 0.022), rimOf(all, hole, 0.034)), 'cotton', { detail: 90, lumps: 1.4 });
    k.add('drawcord', op.union(rope([[0.07, 0.4, 0.42], [0.1, 0.3, 0.44], [0.08, 0.17, 0.5], [0.12, 0.08, 0.55]], 0.018), rope([[-0.07, 0.4, 0.42], [-0.07, 0.28, 0.45], [-0.11, 0.18, 0.5]], 0.018), sd.sphere(0.12, 0.08, 0.55, 0.034), sd.sphere(-0.11, 0.17, 0.5, 0.034), rope([[-0.08, 0.4, 0.42], [0, 0.37, 0.45], [0.08, 0.4, 0.42]], 0.018)), k.trim === 'brass' ? 'madder' : k.trim, { detail: 100 });
    k.add('sprig', op.union(rope([[0.3, 0.12, 0.44], [0.33, 0.24, 0.38], [0.3, 0.34, 0.32]], 0.012), ...[[0.35, 0.2, 0.42, 0.7], [0.28, 0.24, 0.41, -0.6], [0.35, 0.3, 0.36, 0.6], [0.28, 0.33, 0.35, -0.5]].map(([x, y, z, a]) => turn(op.scale(sd.sphere(0, 0.03, 0, 0.036), 0.6, 1.3, 0.5), { z: -a }, [x, y, z]))), 'moss', { detail: 120 });
    top(k, all, { over: { emblem: { from: [-0.28, 0.16, 1.6], size: 0.12 }, relic: { from: [0, 2.6, 0.12], dir: [0, -1, 0], up: [0, 0, 1], stand: true, size: 0.38 }, flank: [{ from: [1.5, 0.74, 0], dir: [-1, 0, 0] }, { from: [-1.5, 0.74, 0], dir: [1, 0, 0] }], ...hoodMarks } });
  },
  function plainHood(k) {
    const { all, hole, f } = hood({ h: 1.2, w: 0.41, cowl: 0.57, face: 0.28, peak: 0.12 });
    k.add('hood', f((x, y, z) => 0.03 * smooth01(0.5, 0.05, y) * cos(Math.atan2(x, z) * 6 + 1.4 * noise3(x * 2, y * 2, z * 2)) + 0.025 * abs(sin(y * 8 + z * 6)) * smooth01(1.1, 0.6, y)), 'umber', { detail: 66, lumps: 1.6, dents: 6, paint: (x, y, z) => knead('umber', 'ink', hole(x, y, z) < 0.03 && z < 0.4 ? 0.6 : 0.0) });
    k.add('edge', rimOf(all, hole, 0.044), 'russet', { detail: 80, lumps: 1.5 });
    k.add('clasp', op.union(mirrorX(turn(sd.cylinder(0, 0, 0, 0.066, 0.022, 0.016), { x: 1.1 }, [0.11, 0.3, 0.4])), rope([[-0.1, 0.3, 0.42], [0, 0.27, 0.46], [0.1, 0.3, 0.42]], 0.018)), k.trim, { detail: 100 });
    const cloth = k.solid[0].f; k.add('hem', rope(loop(cloth, 0.05, 0.012, { n: 72 }), 0.034), 'russet', { detail: 74, lumps: 1.6 });
    k.add('darn', op.union(...[0, 1, 2, 3].map((i) => rope([onto(all, 0.75 + i * 0.05, 0.74 - i * 0.02, 0.006), onto(all, 0.8 + i * 0.05, 0.82 - i * 0.02, 0.006)], 0.013)), ...[0, 1].map((i) => rope([onto(all, 0.7, 0.76 + i * 0.04, 0.012), onto(all, 1.0, 0.72 + i * 0.04, 0.012)], 0.013))), 'buff', { detail: 125 });
    top(k, all, { over: { emblem: { from: [0, 0.14, 1.6], size: 0.13 }, relic: { from: [0, 2.6, 0.12], dir: [0, -1, 0], up: [0, 0, 1], stand: true, size: 0.38 }, flank: [{ from: [1.5, 0.78, 0], dir: [-1, 0, 0] }, { from: [-1.5, 0.78, 0], dir: [1, 0, 0] }], ...hoodMarks } });
  },
];
const hoodMarks = { run: [[-0.42, 0.23, 0.5], [-0.2, 0.26, 0.6], [0.2, 0.26, 0.6], [0.42, 0.23, 0.5]], tally: [[-0.14, 0.06, 0.8], [-0.44, 0.06, 0.6]], seam: [[0.05, 1.2, 0.3], [0.13, 1.12, 0.6], [0.26, 1.02, 0.6], [0.24, 0.92, 0.5], [0.34, 0.8, 0.5], [0.32, 0.62, 0.5]], seal: { from: [0.8, 0.12, 1.1], dir: [-0.6, 0, -1], size: 0.1 } };
function mirrorZ(f) { return (x, y, z) => f(x, y, abs(z)); }
function mirrorZ0(f) { return f; }
