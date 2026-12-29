// Fifteen garments and armours for the body. Hollow, open at the neck, standing on their own hem, facing +z.
import { sd, op, noise3, TAU, clamp, lerp, smooth01, curve, oval, rope, twist, outline, line, turned, sheet, ground, flat, mirrorX, around, petals, heap, balls, cut, above, below, turn, press, P, wrap } from '../shapes.js';
import { knead } from '../clays.js';
import { ribbon } from './weapons.js';
const { sin, cos, abs, hypot, PI, max, min, sqrt } = Math;
const D = 0.64;                                                    // how deep a body is for its width
const around1 = (x, z) => Math.atan2(x, z / D) * 0.5;              // distance round the body

/** A torso: waist, breast, shoulders. y runs from the hem (0) to the collar (h). */
const torso = ({ h = 1.42, waist = 0.4, chest = 0.5, hem = 0.44, shoulder = 0.52, neck = 0.2, drop = 0.1 } = {}) => {
  const body = turned(outline(curve([[0, -0.2], [hem, -0.2], [hem, 0.02], [waist, h * 0.36], [chest, h * 0.7], [chest * 0.86, h * 0.87], [neck * 1.35, h * 0.96], [0, h * 0.97], [-0.3, h * 0.4]], 6, true)));
  const yoke = mirrorX(sd.capsule([0, h * 0.87, 0], [shoulder - 0.1, h * 0.87 - drop, 0], 0.17, 0.135));
  return op.blend(0.14, flat(body, 1, D), op.scale(op.move(yoke, 0, 0, 0), 1, 1, 0.95), op.scale(sd.sphere(0, h * 0.68 / 1, 0.1, 0.34), 1.1, 1, 0.8));
};
/** Hollow it: walls t thick, a neck to put a head through, a floor to stand on. */
const hollow = (T, { h = 1.42, t = 0.11, neck = 0.19, vee = 0, arm = 0.15, armX = 0.5, armY = 0.79 } = {}) => {
  const inner = op.inflate(T, -t), hole = op.blend(0.05, sd.ellipsoid(0, h, 0.03, neck, 0.17, neck * 0.86), vee ? sd.capsule([0, h, 0.2], [0, h - vee, 0.36], 0.1, 0.025) : sd.sphere(0, h, 0.03, 0.05));
  const arms = arm ? mirrorX(sd.capsule([armX, h * armY, 0], [armX + 0.4, h * armY - 0.05, 0], arm, arm * 1.1)) : null;
  return (x, y, z) => { let d = max(T(x, y, z), 0.01 - y); d = max(d, -inner(x, y, z)); const k = 0.03, c = -hole(x, y, z), q = max(k - abs(d - c), 0) / k; d = max(d, c) + q * q * k * 0.25; if (arms) d = max(d, -arms(x, y, z)); return d; };
};
const sleeve = (pts, r0, r1, t = 0.045) => { const o = rope(pts, r0, r1), e = pts[pts.length - 1], b = pts[pts.length - 2], l = hypot(e[0] - b[0], e[1] - b[1], e[2] - b[2]), u = [0, 1, 2].map((a) => (e[a] - b[a]) / l), i = rope([...pts.slice(1), e.map((v, a) => v + u[a] * 0.3)], (r0 + r1) / 2 - t, r1 - t + 0.01); return mirrorX((x, y, z) => { const d = max(o(x, y, z), (x - e[0]) * u[0] + (y - e[1]) * u[1] + (z - e[2]) * u[2]); return max(d, -i(x, y, z)); }); };
const hem = (T, y, h = 0.035, t = 0.03) => (x, a, z) => max(T(x, a, z) - t, abs(a - y) - h) - 0.008;   // a band following the body
const collarRing = (h, rx, rz, r, tilt = 0.1) => rope(oval(rx, rz, h, { n: 16, dy: (a) => -tilt * cos(a) }), r);
const buttons = (pts, r = 0.028) => op.union(...pts.map(([x, y, z]) => turn(sd.cylinder(0, 0, 0, r, r * 0.45, r * 0.3), { x: PI / 2 }, [x, y, z])));
const zOf = (f, x, y) => { let z = 1.2; for (let i = 0; i < 60; i++) { const d = f(x, y, z); if (d < 0.003) break; z -= d * 0.8; } return z; };
const lace = (f, y0, y1, n, w, r = 0.014) => { const p = []; for (let i = 0; i < n; i++) { const a = lerp(y0, y1, i / n), b = lerp(y0, y1, (i + 1) / n); p.push(rope([[-w, a, zOf(f, -w, a)], [0, (a + b) / 2, zOf(f, 0, (a + b) / 2) + r * 1.4], [w, b, zOf(f, w, b)]], r), rope([[w, a, zOf(f, w, a)], [0, (a + b) / 2, zOf(f, 0, (a + b) / 2) + r * 0.4], [-w, b, zOf(f, -w, b)]], r)); } return op.union(...p); };
const stitch = (f, pts, gap = 0.055, r = 0.011) => { const c = curve(pts, 8), items = []; let s = 0; for (let i = 1; i < c.length; i++) { s += hypot(...c[i].map((v, a) => v - c[i - 1][a])); if (s > gap) { s = 0; const p = c[i], q = c[i - 1], z = zOf(f, p[0], p[1]), z2 = zOf(f, q[0], q[1]), l = hypot(p[0] - q[0], p[1] - q[1]) / (gap * 0.32) || 1; items.push([sd.capsule([p[0] - (p[0] - q[0]) / l, p[1] - (p[1] - q[1]) / l, (z + z2) / 2], [p[0] + (p[0] - q[0]) / l, p[1] + (p[1] - q[1]) / l, z], r), p[0], p[1], z, gap * 0.5]); } } return heap(items); };

function wear(k, o = {}) { const h = o.h ?? 1.42, w = o.w ?? 0.5;
  k.mounts = { emblem: { from: [0, h * 0.9, 1.6], dir: [0, -0.25, -1], size: 0.12 }, relic: { from: [0, h * 0.66, 1.6], size: 0.36 },
    band: [oval(w, w * D, o.hem ?? 0.09, { n: 28 })], bandSize: 0.1, run: [[-0.3, h * 0.44, 0.6], [-0.12, h * 0.4, 0.6], [0.12, h * 0.4, 0.6], [0.3, h * 0.44, 0.6]], runSize: 0.14,
    flank: [{ from: [0.42, h * 1.6, 0.06], dir: [0, -1, 0] }, { from: [-0.42, h * 1.6, 0.06], dir: [0, -1, 0] }], flankSize: 0.22,
    seam: [[0.34, h * 0.86, 0.5], [0.22, h * 0.72, 0.6], [0.27, h * 0.58, 0.6], [0.13, h * 0.5, 0.6], [0.2, h * 0.33, 0.6], [0.1, h * 0.2, 0.6]], tally: [[-0.32, h * 0.32, 0.6], [-0.27, h * 0.17, 0.6]], seal: { from: [0.24, h * 0.19, 1.4], size: 0.11 }, ...o.over }; }

/** Long robes share a cut, not a cloth: each passes its own skirt, sleeves and folds. */
const skirt = (h, hemR, waist, chest, { n = 11, depth = 0.05, sway = 0.6, top = 0.62, neck = 0.17, open = 0 } = {}) => {
  const T = torso({ h, waist, chest, hem: hemR, neck, shoulder: 0.46 });
  return press(T, (x, y, z) => depth * smooth01(h * top, 0.1, y) * (0.5 + 0.5 * cos(Math.atan2(x, z / D) * n + sway * sin(y * 3.1) + 0.7 * noise3(x * 1.4, y * 1.1, z * 1.4))) ** 1.4 - depth * 0.5 * smooth01(h * top, 0.1, y), 0.12);
};

export const CHEST = [
  function divineRobe(k) {
    const h = 1.75, S = skirt(h, 0.62, 0.34, 0.42, { n: 16, depth: 0.075, sway: 0.15 });
    k.add('robe', hollow(S, { h, arm: 0 }), 'divine', { detail: 66, lumps: 0.6, paint: (x, y) => knead('divine', 'sky', smooth01(0.42, 0.0, y) * 0.5) });
    k.add('wings', press(sleeve([[0.3, 1.5, 0], [0.55, 1.32, 0.03], [0.76, 0.98, 0.1], [0.86, 0.72, 0.16]], 0.15, 0.27), (x, y, z) => 0.03 * abs(cos((y * 0.7 + abs(x)) * 21))), 'divine', { detail: 68, lumps: 0.6 });
    k.add('cuffs', mirrorX(turn(op.scale(sd.torus(0, 0, 0, 0.25, 0.034), 1, 1, 1), { z: 0.36, x: -0.22 }, [0.857, 0.725, 0.158])), 'gold', { detail: 84 });
    k.add('halo', petals(op.union(sd.box(0, 0.35, 0, 0.034, 0.12, 0.024, 0.02), sd.capsule([0, 0.42, 0], [0, 0.56, 0], 0.036, 0.012), (x, y, z) => hypot(hypot(x, y) - 0.33, z) - 0.034), 13), k.trim === 'brass' ? 'gold' : k.trim, { at: [0, 1.76, -0.16], rot: [-0.14, 0, 0], detail: 84, loose: true });
    k.add('collar', op.union(collarRing(h - 0.05, 0.2, 0.17, 0.04), hem(S, 0.05, 0.05, 0.02)), 'gold', { detail: 76 });
    k.add('stole', op.union(mirrorX((x, y, z) => max(S(x, y, z) - 0.034, abs(x - 0.13 - 0.05 * (1.6 - y)) - 0.055, 0.32 - y, y - 1.56, -z)), sd.sphere(0, 1.34, 0.27, 0.055)), 'lapis', { detail: 78, lumps: 0.5 });
    k.add('stars', op.union(...[0.5, 0.78, 1.06, 1.32].flatMap((y) => [-1, 1].map((s) => { const x = s * (0.13 + 0.05 * (1.6 - y)); return sd.sphere(x, y, zOf(S, x, y) + 0.034, 0.025); }))), 'gold', { detail: 110 });
    wear(k, { h: 1.62, w: 0.62, hem: 0.16, over: { relic: { from: [0, 1.06, 1.6], size: 0.38 }, flank: [{ from: [0.7, 2.6, 0.06], dir: [0, -1, 0] }, { from: [-0.7, 2.6, 0.06], dir: [0, -1, 0] }] } });
  },
  function silkRobe(k) {
    const h = 1.66, S = skirt(h, 0.46, 0.36, 0.42, { n: 7, depth: 0.05, sway: 1.5 });
    const col = (x, y, z) => { const wave = 0.42 + 0.06 * sin(around1(x, z) * 13) + 0.03 * sin(around1(x, z) * 29 + 1); return knead('silk', y < wave - 0.13 ? 'divine' : 'silkplum', y < wave ? 0.95 : 0.0); };
    k.add('robe', hollow(S, { h, arm: 0, vee: 0.3 }), 'silk', { detail: 68, lumps: 0.6, paint: col });
    // broad hanging sleeves, cut square like a kite
    const sq = outline(curve([[0.3, 1.52], [0.62, 1.44], [0.98, 1.36], [1.0, 1.0], [0.97, 0.74], [0.76, 0.72], [0.62, 0.86], [0.5, 1.12], [0.36, 1.18]], 5, true));
    k.add('sleeves', mirrorX(cut(press(sheet(sq, 0.12, 0.09), (x, y) => 0.028 * abs(sin((x * 0.8 - y * 0.5) * 17))), sd.box(1.0, 1.05, 0, 0.09, 0.26, 0.055, 0.05), 0.03)), 'silk', { detail: 66, lumps: 0.6, paint: (x, y) => (abs(x) > 0.86 ? knead('silkplum', 'silk', 0) : knead('silk', 'silk', 0)) });
    k.add('lapels', op.union((x, y, z) => max(S(x, y, z) - 0.04, abs(x + 0.03 - (y - 1.02) * 0.42) - 0.05, 0.9 - y, y - 1.6, -z), (x, y, z) => max(S(x, y, z) - 0.052, abs(x - 0.03 + (y - 1.02) * 0.42) - 0.05, 0.2 - y, y - 1.6, -z)), 'silkrose', { detail: 80, lumps: 0.5 });
    k.add('obi', press((x, y, z) => max(S(x, y, z) - 0.066, abs(y - 0.92) - 0.115) - 0.01, (x, y) => -0.014 * smooth01(0.85, 1, abs(cos(y * 38)))), 'silkplum', { detail: 72, lumps: 0.5 });
    k.add('cord', op.union((x, y, z) => hypot(max(0, S(x, y, z) - 0.07), max(0, abs(y - 0.92) - 0.0)) - 0.024, rope([[0, 0.92, 0.34], [-0.08, 0.98, 0.37], [-0.13, 0.9, 0.37], [0, 0.9, 0.36], [0.13, 0.99, 0.37], [0.12, 0.88, 0.37], [0, 0.92, 0.36], [0.05, 0.76, 0.37], [0.03, 0.6, 0.37]], 0.022)), k.trim === 'brass' ? 'brightsilk' : k.trim, { detail: 88 });
    const petal = petals(op.scale(sd.sphere(0, 0.045, 0, 0.034), 0.9, 1.2, 0.5), 5);
    k.add('blossom', petal, 'silkrose', { detail: 120, copies: [[-0.16, 0.56], [0.2, 0.5], [0.05, 0.36], [-0.3, 0.42], [0.86, 1.2], [-0.74, 1.12], [-0.9, 1.0]].map(([x, y], i) => ({ at: [x, y, abs(x) > 0.5 ? 0.13 : zOf(S, x, y) + 0.012], rot: [0, x * 0.6, i], scale: 0.8 + (i % 3) * 0.18 })) });
    wear(k, { h: 1.6, w: 0.5, over: { relic: { from: [0, 0.55, 1.6], size: 0.34 }, emblem: { from: [-0.86, 0.94, 1.6], size: 0.13 }, flank: [{ from: [0.66, 2.6, 0.02], dir: [0, -1, 0] }, { from: [-0.66, 2.6, 0.02], dir: [0, -1, 0] }], seam: [[0.8, 1.34, 0.4], [0.7, 1.24, 0.4], [0.82, 1.12, 0.4], [0.72, 1.0, 0.4], [0.86, 0.86, 0.4]] } });
  },
  function linenRobe(k) {
    const h = 1.6, S = skirt(h, 0.5, 0.41, 0.44, { n: 9, depth: 0.045, sway: 0.5 }), w = (x, y, z) => 0.009 * P.weave(around1(x, z), y, 0.042);
    k.add('robe', press(hollow(S, { h, arm: 0, vee: 0.26 }), w), 'linen', { detail: 92, lumps: 1, paint: (x, y, z) => knead('linen', 'umber', 0.05 + 0.3 * smooth01(0.24, 0, y + 0.05 * noise3(x * 8, 1, z * 8))) });
    k.add('sleeves', press(sleeve([[0.3, 1.38, 0], [0.5, 1.24, 0.02], [0.66, 0.98, 0.07]], 0.15, 0.16), (x, y, z) => 0.009 * P.weave(z, y + abs(x), 0.042) + 0.02 * abs(cos((abs(x) - y) * 12))), 'linen', { detail: 92 });
    k.add('rolls', mirrorX(turn(sd.torus(0, 0, 0, 0.15, 0.042), { z: 0.42, x: 0.15 }, [0.635, 1.02, 0.062])), 'cotton', { detail: 80, lumps: 1.6 });
    k.add('rope', op.union(twist(oval(0.445, 0.305, 0.74, { n: 20, dy: (a) => 0.02 * cos(a) }), 0.026, 26, 2), twist([[0.06, 0.76, 0.34], [0.09, 0.62, 0.38], [0.07, 0.4, 0.4], [0.1, 0.26, 0.42]], 0.021, 7), twist([[0.02, 0.76, 0.34], [-0.03, 0.6, 0.385], [-0.02, 0.48, 0.4]], 0.021, 5), sd.sphere(0.04, 0.75, 0.35, 0.055), sd.sphere(0.1, 0.26, 0.42, 0.045), sd.sphere(-0.02, 0.48, 0.4, 0.045)), k.trim === 'brass' ? 'buff' : k.trim, { detail: 84 });
    k.add('lacing', lace(S, 1.15, 1.38, 3, 0.06, 0.014), 'russet', { detail: 110 });
    k.add('patch', press((x, y, z) => max(S(x, y, z) - 0.026, abs(x + 0.2) - 0.1, abs(y - 0.36) - 0.11, -z), (x, y) => 0.007 * P.weave(x + y, y - x, 0.04)), 'woad', { detail: 95 });
    k.add('stitches', op.union(stitch(S, [[-0.3, 0.48, 0], [-0.2, 0.48, 0], [-0.1, 0.48, 0]]), stitch(S, [[-0.3, 0.24, 0], [-0.2, 0.24, 0], [-0.1, 0.24, 0]]), stitch(S, [[-0.1, 0.46, 0], [-0.1, 0.36, 0], [-0.1, 0.26, 0]])), 'cotton', { detail: 120, at: [0, 0, 0.026] });
    wear(k, { h: 1.55, w: 0.54, over: { relic: { from: [0.0, 0.98, 1.6], size: 0.34 }, emblem: { from: [0.22, 0.42, 1.6], size: 0.13 } } });
  },
  function robe(k) {
    const h = 1.6, S = skirt(h, 0.53, 0.4, 0.44, { n: 6, depth: 0.06, sway: 0.9 });
    k.add('robe', cut(hollow(S, { h, arm: 0, vee: 0.12 }), (x, y, z) => max(abs(x) - 0.016 - 0.12 * smooth01(0.55, 0, y), y - 1.3, 0.1 - z), 0.03), 'russet', { detail: 66, lumps: 1.5, dents: 5 });
    k.add('sleeves', press(sleeve([[0.3, 1.38, 0], [0.55, 1.2, 0.02], [0.68, 0.9, 0.08], [0.71, 0.72, 0.13]], 0.15, 0.15), (x, y) => 0.022 * abs(cos((abs(x) * 0.6 - y) * 14))), 'russet', { detail: 66, lumps: 1.4 });
    const cowl = op.blend(0.06, turn(op.scale(sd.torus(0, 0, 0, 0.225, 0.082), 1.12, 1, 0.98), { x: 0.24 }, [0, 1.5, 0.0]), sd.ellipsoid(0, 1.38, -0.31, 0.22, 0.21, 0.11), sd.capsule([0, 1.24, -0.4], [0.03, 1.04, -0.46], 0.09, 0.03));
    k.add('cowl', press(cowl, (x, y, z) => 0.02 * abs(sin(Math.atan2(x, z) * 5 + y * 9))), 'umber', { detail: 68, lumps: 1.3 });
    k.add('lining', op.union(...[-1, 1].map((s) => (x, y, z) => max(S(x, y, z) - 0.018, abs(s * x - 0.055 - 0.12 * smooth01(0.55, 0, y)) - 0.032, y - 1.28, 0.1 - z, 0.03 - y))), 'buff', { detail: 78 });
    const by = [0.72, 0.9, 1.08, 1.24]; k.add('toggles', op.union(...by.map((y) => turn(sd.capsule([-0.07, 0, 0], [0.07, 0, 0], 0.024), { z: 0.15 }, [0, y, zOf(S, 0, y) + 0.034]))), k.trim === 'brass' ? 'birch' : k.trim, { detail: 105 });
    k.add('pocket', op.union((x, y, z) => max(S(x, y, z) - 0.04, abs(abs(x) - 0.28) - 0.095, abs(y - 0.56) - 0.095, 0.02 - z), (x, y, z) => max(S(x, y, z) - 0.055, abs(abs(x) - 0.28) - 0.105, abs(y - 0.665) - 0.02, 0.02 - z)), 'umber', { detail: 76, lumps: 1.4 });
    wear(k, { h: 1.5, w: 0.56, over: { relic: { from: [0.0, 1.0, 1.6], size: 0.34 }, emblem: { from: [0, 1.38, 1.6], size: 0.12 } } });
  },
  function shirt(k) {
    const h = 1.16, T = torso({ h, waist: 0.43, chest: 0.47, hem: 0.47, neck: 0.18, shoulder: 0.48 }), S = press(T, (x, y, z) => 0.03 * smooth01(0.75, 0.05, y) * cos(Math.atan2(x, z / D) * 7 + 2 * noise3(x * 2, y * 2, z * 2)) + 0.012 * sin((y * 1.2 + x) * 15) * smooth01(0.3, 0.6, abs(x)));
    k.add('body', hollow(S, { h, arm: 0, vee: 0.2 }), 'cotton', { detail: 74, lumps: 1.2 });
    k.add('sleeves', press(sleeve([[0.3, 0.97, 0], [0.52, 0.84, 0.02], [0.66, 0.62, 0.06]], 0.14, 0.13), (x, y) => 0.024 * abs(cos((abs(x) * 0.7 - y) * 16)) ** 2), 'cotton', { detail: 74 });
    k.add('cuffs', mirrorX(turn(op.union(sd.torus(0, 0.02, 0, 0.118, 0.034), sd.torus(0, -0.035, 0, 0.122, 0.034)), { z: 0.5, x: 0.2 }, [0.655, 0.63, 0.058])), 'chalkw', { detail: 90 });
    k.add('collar', op.blend(0.02, rope(oval(0.19, 0.165, h - 0.06, { from: 0.55, to: TAU - 0.55, n: 14 }), 0.045), mirrorX(turn(sheet(outline(curve([[0, 0], [0.13, 0.05], [0.12, -0.12], [0.02, -0.05]], 5, true)), 0.02, 0.016), { y: 0.5, x: -0.35, z: -0.25 }, [0.07, h - 0.08, 0.185]))), 'chalkw', { detail: 86 });
    k.add('placket', (x, y, z) => max(S(x, y, z) - 0.026, abs(x) - 0.045, 0.05 - y, y - 0.93, -z) - 0.004, 'chalkw', { detail: 90 });
    k.add('buttons', buttons([0.18, 0.38, 0.58, 0.78].map((y) => [0, y, zOf(S, 0, y) + 0.036]), 0.027), k.trim === 'brass' ? 'horn' : k.trim, { detail: 125, lumps: 0.3 });
    k.add('patch', press((x, y, z) => max(S(x, y, z) - 0.022, abs(x - 0.24) - 0.085, abs(y - 0.3) - 0.075, -z), (x, y) => (abs(x * 14 - Math.round(x * 14)) < 0.12 ? 0.006 : 0)), 'madder', { detail: 95 });
    k.add('stripes', op.union(...[-0.3, -0.2, -0.11, 0.11, 0.2, 0.3].map((u) => (x, y, z) => max(hypot(max(0, S(x, y, z)), (x - u * (0.9 + 0.1 * y))) - 0.011, y - 0.86, 0.04 - y, -z))), 'woad', { detail: 125, lumps: 0.3 });
    wear(k, { h: 1.12, w: 0.5, over: { emblem: { from: [-0.23, 0.76, 1.6], size: 0.12 }, relic: { from: [0, 0.56, 1.6], size: 0.34 }, flank: [{ from: [0.36, 2, 0.04], dir: [0, -1, 0] }, { from: [-0.36, 2, 0.04], dir: [0, -1, 0] }] } });
  },
  function demonHusk(k) {
    // Something climbed out of this. The ribs still hold its shape; the seam still glows.
    const T = torso({ h: 1.36, waist: 0.34, chest: 0.53, hem: 0.42, shoulder: 0.6, neck: 0.22, drop: 0.04 });
    const skin = press(T, (x, y, z) => { const a = Math.atan2(abs(x), z / D), rib = smooth01(0.38, 0.5, y) * smooth01(1.05, 0.95, y) * smooth01(0.2, 0.5, a); return 0.055 * rib * smooth01(0.1, 0.9, 0.5 + 0.5 * cos(y * 50 + a * 5)) + 0.014 * P.hide(x, y, z, 0.17) - 0.03 * smooth01(0.06, 0.0, abs(a - PI)) * 0; });
    const rift = (x, y, z) => max(abs(x - 0.03 * sin(y * 13) - 0.015 * sin(y * 31)) - 0.02 - 0.075 * smooth01(0.35, 0.75, y) * smooth01(1.2, 0.85, y), 0.12 - z, y - 1.2, 0.22 - y);
    k.add('husk', cut(hollow(skin, { h: 1.36, neck: 0.22, arm: 0.16, armX: 0.56 }), rift, 0.05), 'demon', { detail: 78, lumps: 1.3, dents: 4, paint: (x, y, z) => knead('demondark', 'demon', smooth01(-0.02, 0.07, rift(x, y, z)) * (0.55 + 0.45 * smooth01(-0.6, 0.6, noise3(x * 5, y * 5, z * 5)))) });
    k.add('ember', op.blend(0.05, sd.ellipsoid(0, 0.78, 0.06, 0.2, 0.36, 0.16), sd.sphere(0.05, 0.5, 0.08, 0.13)), 'ember', { detail: 60, lumps: 2 });
    k.add('horns', mirrorX(op.union(rope([[0.46, 1.14, 0], [0.66, 1.3, -0.02], [0.72, 1.52, -0.05], [0.63, 1.7, -0.08]], 0.105, 0.012), rope([[0.56, 1.02, 0.06], [0.76, 1.1, 0.08], [0.86, 1.24, 0.06]], 0.068, 0.01), rope([[0.5, 0.92, -0.05], [0.7, 0.92, -0.06], [0.82, 0.99, -0.07]], 0.052, 0.01))), 'horn', { detail: 76 });
    k.add('teeth', op.union(...[0.48, 0.6, 0.72, 0.84, 0.96, 1.06].flatMap((y, i) => [-1, 1].map((s) => { const x = s * (0.1 + 0.055 * smooth01(0.35, 0.75, y) * smooth01(1.2, 0.85, y)); return sd.capsule([x, y, zOf(T, x, y) + 0.02], [s * 0.015, y + 0.02 * s, zOf(T, 0, y) + 0.055], 0.028, 0.008); }))), 'tooth', { detail: 110 });
    k.add('sinew', op.union(collarRing(1.24, 0.27, 0.22, 0.05, 0.06), mirrorX(turn(sd.torus(0, 0, 0, 0.17, 0.042), { z: PI / 2 - 0.1 }, [0.55, 1.07, 0])), hem(T, 0.06, 0.03, 0.03)), k.trim === 'brass' ? 'demondark' : k.trim, { detail: 74, lumps: 1.6 });
    wear(k, { h: 1.34, over: { emblem: { from: [0.0, 0.3, 1.6], size: 0.13 }, relic: { from: [0.0, 1.08, 1.6], size: 0.34 }, flank: [{ from: [0.4, 2, 0.12], dir: [0, -1, 0] }, { from: [-0.4, 2, 0.12], dir: [0, -1, 0] }] } });
  },
  function dragonskinArmor(k) {
    const T = torso({ h: 1.4, waist: 0.39, chest: 0.52, hem: 0.48, shoulder: 0.56 }), belly = (x, z) => smooth01(0.2, 0.16, abs(x)) * (z > 0 ? 1 : 0);
    const S = press(T, (x, y, z) => { const b = belly(x, z); return (1 - b) * 0.036 * P.scales(around1(x, z), y, 0.135) + b * 0.035 * (1 - ((y * 9 + 3 * x * x * 9) % 1 + 1) % 1); });
    k.add('hide', hollow(S, { neck: 0.21, arm: 0.155, armX: 0.53 }), 'dragon', { detail: 92, lumps: 0.8, paint: (x, y, z) => { const b = belly(x, z); return b > 0.5 ? knead('dragonbelly', 'oak', 0.35 * (((y * 9 + 27 * x * x) % 1 + 1) % 1)) : knead('dragondark', 'dragon', smooth01(0, 0.8, P.scales(around1(x, z), y, 0.135)) + 0.15 * noise3(x * 4, y * 4, z * 4)); } });
    const plate = (r) => op.intersect(cut(sd.ellipsoid(0, 0, 0, r, r * 0.72, r), sd.ellipsoid(0, -0.06, 0, r * 0.9, r * 0.66, r * 0.9), 0.02), (x, y) => -y - 0.07);
    k.add('pauldrons', op.union(plate(0.25), turn(plate(0.21), {}, [0.06, -0.1, 0])), 'dragondark', { detail: 78, copies: [1, -1].map((s) => ({ at: [0.53 * s, 1.13, 0], rot: [0, 0, -0.42 * s], scale: [s, 1, 1] })) });
    k.add('spines', op.union(...[[0.42, 1.36, 0.14], [0.56, 1.35, 0.17], [0.69, 1.25, 0.13]].map(([x, y, l]) => mirrorX(rope([[x, y - 0.05, 0], [x + 0.03, y + l * 0.6, -0.02], [x + 0.09, y + l, -0.06]], 0.046, 0.01))), ...[0.35, 0.6, 0.85, 1.08].map((y) => sd.capsule([0, y, -0.29 - 0.05 * sin(y * 2.3)], [0, y + 0.09, -0.46], 0.06, 0.012))), k.trim === 'brass' ? 'bone' : k.trim, { detail: 86 });
    k.add('ruff', op.union(...Array.from({ length: 11 }, (_, i) => { const a = lerp(-2.5, 2.5, i / 10); return sd.capsule([sin(a) * 0.24, 1.24 - 0.06 * cos(a), cos(a) * 0.2], [sin(a) * 0.32, 1.36 - 0.06 * cos(a), cos(a) * 0.27], 0.045, 0.014); })), 'dragonbelly', { detail: 86 });
    k.add('hem', hem(T, 0.05, 0.035, 0.03), 'dragondark', { detail: 70 });
    wear(k, { h: 1.4, w: 0.54, over: { band: [oval(0.52, 0.34, 0.14, { n: 28 })], flank: [{ from: [0.44, 2, 0.17], dir: [0, -1, -0.3] }, { from: [-0.44, 2, 0.17], dir: [0, -1, -0.3] }] } });
  },
  function studdedLeather(k) {
    const T = torso({ h: 1.4, waist: 0.38, chest: 0.49, hem: 0.4 }), on = (x, y, z) => smooth01(0.33, 0.36, y) * smooth01(1.2, 1.17, y);
    k.add('jack', press(hollow(T, { neck: 0.2 }), (x, y, z) => 0.008 * noise3(x * 13, y * 13, z * 13) - 0.012 * smooth01(0.12, 0.02, P.tri(around1(x, z) / 0.125)) * on(x, y)), 'leather', { detail: 74, lumps: 1.1 });
    k.add('studs', (x, y, z) => { const d = T(x, y, z); if (abs(d) > 0.09) return abs(d) * 0.8; const h = P.studs(around1(x, z), y, 0.125, 0.23) * on(x, y); return max((d + 0.02 - (h > 0 ? 0.052 * h ** 0.8 + 0.006 : -0.03)) * 0.55, 0.36 - y); }, 'steel', { detail: 96, lumps: 0.2, dents: 0 });
    const flap = (y0, w) => sheet(outline(curve([[-w, y0], [w, y0], [w * 1.05, y0 - 0.26], [0, y0 - 0.33], [-w * 1.05, y0 - 0.26]], 4, true)), 0.022, 0.018);
    const tab = flap(0.38, 0.082); k.add('skirt', around((x, y, z) => tab(x, y, z - 0.42 - (0.38 - y) * 0.13), 14), 'hardleather', { scale: [1, 1, 0.7], detail: 76 });
    k.add('skirt studs', around(balls([[0, 0.27, 0.46], [0, 0.17, 0.474]], 0.024), 14), 'steel', { scale: [1, 1, 0.7], detail: 115, lumps: 0.2, dents: 0 });
    k.add('belt', hem(T, 0.38, 0.042, 0.045), 'strap', { detail: 74 });
    k.add('buckle', op.union(sheet((x, y) => abs(sd.box(0, 0.38, 0, 0.08, 0.062, 1, 0.02)(x, y, 0)) - 0.012, 0.02, 0.012, zOf(T, 0, 0.38) + 0.056), sd.capsule([-0.07, 0.38, 0.33], [0.08, 0.38, 0.345], 0.012)), k.trim, { detail: 110 });
    k.add('edges', op.union(collarRing(1.31, 0.235, 0.195, 0.036), mirrorX(turn(sd.torus(0, 0, 0, 0.165, 0.034), { z: PI / 2 - 0.12 }, [0.49, 1.11, 0]))), 'strap', { detail: 82 });
    k.add('straps', mirrorX((x, y, z) => max(op.inflate(T, 0.03)(x, y, z), abs(x - 0.27) - 0.045, 1.08 - y)), 'hardleather', { detail: 80 });
    wear(k, { h: 1.4, over: { band: [oval(0.44, 0.29, 0.47, { n: 28 })], bandSize: 0.085, emblem: { from: [0, 1.17, 1.6], size: 0.12 }, tally: [[-0.3, 0.6, 0.6], [-0.34, 0.86, 0.6]] } });
  },
  function hardLeather(k) {
    const T = torso({ h: 1.4, waist: 0.39, chest: 0.5, hem: 0.46 }), n = 5, lam = (y) => { const t = clamp((y - 0.0) / 0.78) * n, f = t - Math.floor(t); return y < 0.78 ? 0.045 * (1 - f) : 0; };
    const S = press(T, (x, y, z) => lam(y + 0.05 * (x / 0.5) ** 2) + 0.035 * smooth01(0.2, 0.0, abs(hypot((abs(x) - 0.19) * 1.0, (y - 0.98) * 1.1) - 0.17) * 6) * (z > 0 ? 1 : 0) * 0 + (z > 0 ? 0.045 * smooth01(0.2, 0.08, hypot(abs(x) - 0.17, (y - 0.96) * 1.15)) : 0));
    k.add('shell', hollow(S, { neck: 0.2 }), 'hardleather', { detail: 76, lumps: 0.9, dents: 4 });
    const cap = (r) => op.intersect(cut(sd.sphere(0, 0, 0, r), sd.sphere(0, -0.02, 0, r - 0.04), 0.02), (x, y) => -y - 0.02);
    k.add('caps', op.union(cap(0.24), turn(cap(0.215), {}, [0.05, -0.085, 0]), turn(cap(0.19), {}, [0.1, -0.17, 0])), 'hardleather', { detail: 76, copies: [1, -1].map((s) => ({ at: [0.5 * s, 1.12, 0], rot: [0, 0, -0.5 * s], scale: [s, 1, 1] })) });
    k.add('rivets', op.union(...[0.08, 0.24, 0.4, 0.55, 0.7].flatMap((y) => [-0.33, 0.33].map((x) => sd.sphere(x, y, zOf(S, x, y), 0.027))), ...[-1, 1].flatMap((s) => [-0.12, 0.12].map((z) => sd.sphere(s * 0.62, 1.27, z, 0.028)))), k.trim, { detail: 110, lumps: 0.2 });
    k.add('ridge', rope([[0, 0.8, zOf(S, 0, 0.8)], [0, 1.0, zOf(S, 0, 1.0) + 0.01], [0, 1.18, zOf(S, 0, 1.18)]], 0.03), 'strap', { detail: 90 });
    k.add('edges', op.union(collarRing(1.31, 0.235, 0.195, 0.04), mirrorX(rope([[0.05, 0.8, zOf(S, 0.05, 0.8)], [0.2, 0.775, zOf(S, 0.2, 0.775) + 0.005], [0.36, 0.83, zOf(S, 0.36, 0.83)]], 0.022))), 'strap', { detail: 86 });
    k.add('thong', mirrorX(op.union(...[0.18, 0.34, 0.5, 0.66].map((y) => sd.capsule([0.455, y - 0.05, 0.03], [0.46, y + 0.06, -0.03], 0.016)))), 'buff', { detail: 105 });
    wear(k, { h: 1.4, w: 0.52, over: { tally: [[-0.2, 0.62, 0.6], [-0.2, 0.36, 0.6]], band: [oval(0.54, 0.35, 0.06, { n: 28 })] } });
  },
  function leatherArmor(k) {
    const T = torso({ h: 1.3, waist: 0.41, chest: 0.49, hem: 0.47, shoulder: 0.47 }), S = press(T, (x, y, z) => 0.012 * sin((y * 1.5 + abs(x)) * 17) * smooth01(0.7, 0.4, y) + 0.01 * noise3(x * 9, y * 9, z * 9));
    k.add('jerkin', cut(hollow(S, { h: 1.3, neck: 0.18, vee: 0.1 }), (x, y, z) => max(abs(x) - 0.022 - 0.05 * smooth01(0.4, 0, y) - 0.03 * smooth01(0.95, 1.2, y), 0.1 - z), 0.025), 'leather', { detail: 74, lumps: 1.4, dents: 5 });
    k.add('under', (x, y, z) => max(T(x, y, z) + 0.03, abs(x) - 0.12, 0.42 - y, y - 1.12, 0.1 - z), 'cotton', { detail: 64 });
    k.add('lacing', lace(S, 0.42, 1.06, 5, 0.075, 0.017), k.trim === 'brass' ? 'buff' : k.trim, { detail: 98 });
    k.add('ends', op.union(rope([[-0.05, 1.06, 0.3], [-0.09, 0.98, 0.37], [-0.08, 0.86, 0.38]], 0.015), rope([[0.05, 1.06, 0.3], [0.1, 1.0, 0.36], [0.12, 0.9, 0.37]], 0.015)), k.trim === 'brass' ? 'buff' : k.trim, { detail: 110 });
    k.add('collar', op.blend(0.02, press(rope(oval(0.21, 0.175, 1.24, { from: 0.4, to: TAU - 0.4, n: 14 }), 0.06), (x, y, z) => 0.008 * sin(Math.atan2(x, z) * 20))), 'tan', { detail: 78 });
    k.add('yoke', mirrorX((x, y, z) => max(op.inflate(S, 0.024)(x, y, z), 0.94 + 0.1 * (0.45 - x) - y, 0.13 - x, x - 0.46, -0.3 - z, 0.02 - z)), 'tan', { detail: 78 });
    k.add('stitches', op.union(stitch(S, [[0.16, 0.99, 0], [0.3, 0.97, 0], [0.42, 0.965, 0]]), stitch(S, [[-0.16, 0.99, 0], [-0.3, 0.97, 0], [-0.42, 0.965, 0]]), stitch(S, [[0.1, 0.09, 0], [0.25, 0.09, 0], [0.4, 0.1, 0]]), stitch(S, [[-0.1, 0.09, 0], [-0.25, 0.09, 0], [-0.4, 0.1, 0]])), 'cotton', { at: [0, 0, 0.016], detail: 120 });
    k.add('pocket', op.union((x, y, z) => max(S(x, y, z) - 0.05, abs(x - 0.27) - 0.1, abs(y - 0.4) - 0.09, -z), (x, y, z) => max(S(x, y, z) - 0.068, abs(x - 0.27) - 0.108, abs(y - 0.47) - 0.045 + 0.4 * abs(x - 0.27), -z)), 'tan', { detail: 78 });
    k.add('snap', sd.sphere(0.27, 0.455, zOf(S, 0.27, 0.455) + 0.07, 0.026), k.trim, { detail: 120 });
    wear(k, { h: 1.3, w: 0.52, over: { emblem: { from: [-0.24, 0.42, 1.6], size: 0.13 }, relic: { from: [0, 0.8, 1.6], size: 0.34 }, seal: { from: [-0.26, 0.17, 1.4], size: 0.1 }, tally: [[-0.12, 0.6, 0.6], [-0.4, 0.62, 0.6]] } });
  },
  function holyChestplate(k) {
    const T = torso({ h: 1.4, waist: 0.37, chest: 0.52, hem: 0.43, shoulder: 0.52 });
    const S = press(T, (x, y, z) => (z > 0 ? 0.05 * smooth01(0.07, 0, abs(x)) * smooth01(0.1, 0.5, y) * smooth01(1.2, 1.0, y) : 0));
    k.add('plate', hollow(S, { neck: 0.21 }), 'chalkw', { detail: 72, lumps: 0.6, dents: 1, material: { shine: 0.9, grip: 0.35 } });
    // two wings folded over the breast, feather on feather
    const feather = (a, r0, l, w) => { const s = sin(a), c = cos(a), px = 0.07 + s * r0, py = 0.66 + c * r0 * 0.4; const m = min(l, (0.4 - px) / max(0.2, s)); return [[px, py], [px + s * m, py + c * m], w]; };
    const F = [...[0.35, 0.6, 0.85, 1.1, 1.36].map((a, i) => feather(a, 0.05, 0.52 - i * 0.05, 0.05)), ...[0.4, 0.75, 1.1, 1.45].map((a) => feather(a, 0.03, 0.24, 0.048))];
    k.add('wings', op.union(...F.flatMap(([a, b, w], i) => [-1, 1].map((s) => { const n = 5, p = Array.from({ length: n }, (_, j) => { const x = s * lerp(a[0], b[0], j / (n - 1)), y = lerp(a[1], b[1], j / (n - 1)) + 0.05 * sin(j / (n - 1) * PI); return [x, y, zOf(S, x, y) + (i > 4 ? 0.028 : 0.008) + j * 0.002]; }); return rope(p, w * 0.75, w * 0.55, 3); }))), 'silver', { detail: 84, lumps: 0.6 });
    k.add('sun', op.blend(0.015, turn(petals(sd.capsule([0, 0.05, 0], [0, 0.15, 0], 0.03, 0.01), 8), {}, [0, 0.72, zOf(S, 0, 0.72) + 0.02]), sd.ellipsoid(0, 0.72, zOf(S, 0, 0.72) + 0.025, 0.085, 0.085, 0.05)), k.trim === 'brass' ? 'gold' : k.trim, { detail: 100 });
    k.add('rims', op.union(collarRing(1.31, 0.24, 0.2, 0.042), mirrorX(turn(sd.torus(0, 0, 0, 0.17, 0.038), { z: PI / 2 - 0.12 }, [0.505, 1.11, 0])), hem(T, 0.05, 0.045, 0.03), hem(T, 0.36, 0.02, 0.026)), 'gold', { detail: 78, lumps: 0.6 });
    k.add('scrolls', op.union(ribbon([[-0.27, 0.35, 0.28], [-0.27, 0.2, 0.33], [-0.28, 0.06, 0.35], [-0.29, 0.03, 0.4]], 0.052), ribbon([[-0.17, 0.35, 0.31], [-0.17, 0.22, 0.355], [-0.17, 0.14, 0.36], [-0.17, 0.12, 0.39]], 0.04)), 'paper', { detail: 90 });
    k.add('wax seal', op.union(turn(sd.cylinder(0, 0, 0, 0.055, 0.018, 0.014), { x: PI / 2 }, [-0.27, 0.35, 0.31]), turn(sd.cylinder(0, 0, 0, 0.044, 0.018, 0.014), { x: PI / 2 }, [-0.165, 0.355, 0.335])), 'blood', { detail: 110 });
    wear(k, { h: 1.4, w: 0.48, over: { band: [oval(0.4, 0.26, 0.42, { n: 26 })], bandSize: 0.075, emblem: { from: [0, 1.17, 1.6], size: 0.125 }, relic: { from: [0, 0.76, 1.6], size: 0.38 } } });
  },
  function ornateChestplate(k) {
    const T = torso({ h: 1.4, waist: 0.36, chest: 0.52, hem: 0.5, shoulder: 0.52 });
    k.add('plate', hollow(T, { neck: 0.21 }), 'lapis', { detail: 72, lumps: 0.6, material: { shine: 0.9 } });
    const vine = (s, x0, y0, r, turns, dir) => { const p = []; for (let i = 0; i <= 22; i++) { const t = i / 22, a = dir * t * turns * TAU, q = r * (1 - t * 0.85); p.push([s * (x0 + sin(a) * q), y0 + cos(a) * q]); } return p; };
    const lay = (p, r, lift = 0.008) => rope(p.map(([x, y]) => [x, y, zOf(T, x, y) + lift]), r, r * 0.6, 2);
    k.add('scrollwork', op.union(...[-1, 1].flatMap((s) => [lay(vine(s, 0.2, 0.93, 0.13, 1.4, 1), 0.026), lay(vine(s, 0.17, 0.58, 0.1, 1.4, -1), 0.023), lay(vine(s, 0.35, 0.74, 0.075, 1.3, 1), 0.02), lay([[s * 0.2, 1.06], [s * 0.32, 1.09], [s * 0.4, 1.0]], 0.02), lay([[s * 0.03, 0.44], [s * 0.1, 0.42], [s * 0.17, 0.48]], 0.02)])), k.trim === 'brass' ? 'gold' : k.trim, { detail: 92, lumps: 0.5 });
    k.add('leaves', op.union(...[-1, 1].flatMap((s) => [[0.33, 0.9, 0.6], [0.09, 0.78, -0.6], [0.3, 0.6, 2.2], [0.09, 0.98, -0.3]].map(([x, y, a]) => turn(op.scale(sd.drop(0, 0, 0, 0.032, 0.008, 0.1), 1, 1, 0.5), { z: -s * a }, [s * x, y, zOf(T, s * x, y) + 0.01])))), 'gold', { detail: 110 });
    k.add('rims', op.union(twist(oval(0.24, 0.2, 1.31, { n: 14, dy: (a) => -0.1 * cos(a) }), 0.028, 14), mirrorX(turn(sd.torus(0, 0, 0, 0.17, 0.036), { z: PI / 2 - 0.12 }, [0.505, 1.11, 0])), hem(T, 0.05, 0.05, 0.03)), 'gold', { detail: 80 });
    k.add('peplum', around((x, y, z) => { const q = z - 0.43 - (0.3 - y) * 0.36; return max(hypot(x, (y - 0.2) * 0.9) - 0.115, abs(q) - 0.02) - 0.012; }, 13), 'gold', { scale: [1, 1, 0.66], detail: 74, lumps: 0.6 });
    k.add('jewels', op.union(sd.ellipsoid(0, 0.8, zOf(T, 0, 0.8) + 0.012, 0.055, 0.075, 0.04), mirrorX(sd.sphere(0.2, 0.93, zOf(T, 0.2, 0.93) + 0.015, 0.032)), mirrorX(sd.sphere(0.17, 0.58, zOf(T, 0.17, 0.58) + 0.015, 0.026))), 'ruby', { detail: 120, lumps: 0.1, dents: 0 });
    k.add('ruff', press(turned(line([[0.21, 1.27], [0.24, 1.36], [0.33, 1.42]], 0.02)), (x, y, z) => 0.02 * sin(Math.atan2(x, z) * 26)), 'cotton', { scale: [1, 1, 0.85], detail: 90 });
    wear(k, { h: 1.4, w: 0.44, over: { band: [oval(0.4, 0.26, 0.36, { n: 26 })], bandSize: 0.075, emblem: { from: [0, 1.13, 1.6], size: 0.12 } } });
  },
  function plateMail(k) {
    const T = torso({ h: 1.42, waist: 0.37, chest: 0.53, hem: 0.5, shoulder: 0.5 });
    const S = press(T, (x, y, z) => { const f = ((y * 7.4) % 1 + 1) % 1; return (y < 0.54 ? 0.05 * (1 - f) + 0.012 * (f < 0.12 ? 1 : 0) : 0) + (z > 0 && y > 0.5 ? 0.045 * smooth01(0.09, 0, abs(x)) * smooth01(0.55, 0.85, y) * smooth01(1.2, 1, y) : 0); });
    k.add('cuirass', hollow(S, { neck: 0.22 }), 'steel', { detail: 78, lumps: 0.6, dents: 3 });
    const dome = (r, sq = 1) => op.intersect(cut(op.scale(sd.sphere(0, 0, 0, r), 1, sq, 1.05), op.scale(sd.sphere(0, -0.03, 0, r - 0.035), 1, sq, 1.05), 0.02), (x, y) => -y - 0.03);
    k.add('pauldrons', op.union(dome(0.29, 0.85), turn(dome(0.255), { z: -0.15 }, [0.07, -0.1, 0]), turn(dome(0.225), { z: -0.3 }, [0.13, -0.2, 0]), rope([[-0.06, 0.2, -0.2], [-0.12, 0.31, -0.08], [-0.13, 0.33, 0.06], [-0.07, 0.23, 0.2]], 0.034)), 'steel', { detail: 78, lumps: 0.6, copies: [1, -1].map((s) => ({ at: [0.52 * s, 1.13, 0], rot: [0, 0, -0.42 * s], scale: [s, 1, 1] })) });
    k.add('gorget', flat(turned(line(curve([[0.33, 1.18], [0.25, 1.24], [0.225, 1.34], [0.245, 1.45]], 4), 0.026)), 1, 0.86), 'iron', { detail: 78, lumps: 0.6 });
    k.add('rims', op.union(collarRing(1.45, 0.245, 0.21, 0.03, 0), mirrorX(rope([[0.08, 1.16, zOf(S, 0.08, 1.16)], [0.26, 1.1, zOf(S, 0.26, 1.1) + 0.01], [0.34, 0.92, zOf(S, 0.34, 0.92)]], 0.021)), hem(T, 0.57, 0.03, 0.05)), k.trim, { detail: 84 });
    k.add('rivets', op.union(...[0.06, 0.2, 0.33, 0.47].flatMap((y) => [-0.28, 0.28].map((x) => sd.sphere(x, y, zOf(S, x, y) + 0.004, 0.024))), ...[-1, 1].flatMap((s) => [-0.17, 0, 0.17].map((z) => sd.sphere(s * 0.74, 1.15 - abs(z) * 0.1, z * 1.1, 0.026)))), k.trim, { detail: 115, lumps: 0.2 });
    k.add('tassets', op.intersect(press((x, y, z) => max(op.inflate(T, 0.085)(x, y, z), -op.inflate(T, 0.05)(x, y, z), abs(abs(x) - 0.24) - 0.14 + 0.35 * max(0, 0.16 - y), y - 0.34), (x, y) => 0.016 * P.rib(y, 0.1)), (x, y, z) => -z), 'steel', { detail: 76, lumps: 0.6 });
    wear(k, { h: 1.42, w: 0.5, over: { band: [oval(0.42, 0.28, 0.68, { n: 26 })], bandSize: 0.08, relic: { from: [0, 0.94, 1.6], size: 0.36 }, emblem: { from: [0, 1.18, 1.6], size: 0.115 }, tally: [[-0.18, 0.51, 0.6], [-0.18, 0.4, 0.6]], seal: { from: [0.23, 0.22, 1.4], size: 0.11 } } });
  },
  function chainMail(k) {
    const h = 1.42, T = torso({ h, waist: 0.42, chest: 0.5, hem: 0.52, shoulder: 0.5 }), S = press(T, (x, y, z) => 0.02 * smooth01(0.6, 0, y) * cos(Math.atan2(x, z) * 8)), pat = (x, y, z) => P.chain(around1(x, z), y, 0.098);
    const col = (h2) => knead('ink', 'steel', smooth01(0.05, 0.6, h2));
    k.add('mail', press(hollow(S, { h, arm: 0, neck: 0.2 }), (x, y, z) => 0.034 * pat(x, y, z)), 'steel', { detail: 118, lumps: 0.6, dents: 0, paint: (x, y, z) => col(pat(x, y, z)) });
    const sp = (x, y, z) => P.chain(Math.atan2(z, (abs(x) - 0.52) * 0.8 + (y - 1.02) * 0.6) * 0.16, abs(x) * 0.75 - y * 0.66, 0.098);
    k.add('sleeves', press(sleeve([[0.3, 1.2, 0], [0.5, 1.06, 0.01], [0.64, 0.86, 0.03]], 0.15, 0.165), (x, y, z) => 0.034 * sp(x, y, z)), 'steel', { detail: 118, lumps: 0.6, dents: 0, paint: (x, y, z) => col(sp(x, y, z)) });
    k.add('collar', op.union(flat(turned(line([[0.29, 1.27], [0.23, 1.3], [0.22, 1.39]], 0.026)), 1, 0.86), (x, y, z) => max(S(x, y, z) - 0.05, abs(x) - 0.055, 1.02 - y, y - 1.3, -z)), 'hardleather', { detail: 80 });
    k.add('ties', buttons([1.08, 1.18].map((y) => [0, y, zOf(S, 0, y) + 0.06]), 0.026), k.trim, { detail: 120 });
    k.add('dags', around((x, y, z) => { const v = 0.03 + abs(x) * 1.1; return max(abs(z - 0.545) - 0.018, abs(x) - 0.085, v - y, y - 0.13) - 0.008; }, 18), k.trim, { scale: [1, 1, D * 1.03], detail: 82, lumps: 0.6 });
    wear(k, { h, w: 0.56, over: { band: [oval(0.6, 0.39, 0.19, { n: 30 })], bandSize: 0.075, relic: { from: [0, 0.82, 1.6], size: 0.36 }, emblem: { from: [0, 1.22, 1.6], size: 0.12 } } });
  },
  function ringMail(k) {
    const T = torso({ h: 1.38, waist: 0.41, chest: 0.5, hem: 0.47 });
    k.add('coat', press(hollow(T, { h: 1.38, neck: 0.2 }), (x, y, z) => 0.012 * P.quilt(around1(x, z), y, 0.23)), 'buff', { detail: 72, lumps: 1.2 });
    const ring = sd.torus(0, 0, 0, 0.058, 0.0165), rings = []; const s = 0.15;
    for (let j = 0; j < 8; j++) for (let i = -9; i <= 9; i++) { const y = 0.11 + j * 0.118, a = (i + (j & 1) * 0.5) * s / 0.5; if (abs(a) > PI - 0.02) continue; let p = [sin(a) * 0.8, y, cos(a) * 0.8 * D]; const n = [sin(a), 0, cos(a)]; for (let q = 0; q < 40; q++) { const d = T(...p); if (d < 0.004) break; p = p.map((v, e) => v - n[e] * [1, 1, D][e] * d * 0.8); } if (y > 0.86 && abs(sin(a)) > 0.8) continue; const g = [T(p[0] + 0.02, p[1], p[2]) - T(p[0] - 0.02, p[1], p[2]), T(p[0], p[1] + 0.02, p[2]) - T(p[0], p[1] - 0.02, p[2]), T(p[0], p[1], p[2] + 0.02) - T(p[0], p[1], p[2] - 0.02)], l = hypot(...g); rings.push({ at: p.map((v, e) => v + g[e] / l * 0.008), rot: [Math.asin(clamp(-g[1] / l, -1, 1)) + PI / 2, Math.atan2(g[0], g[2]), 0] }); }
    k.add('rings', ring, 'iron', { detail: 95, lumps: 0.4, dents: 0, copies: rings });
    k.add('thongs', heap(rings.map((r) => [sd.capsule([r.at[0], r.at[1] + 0.03, r.at[2]], [r.at[0], r.at[1] + 0.078, r.at[2]], 0.013), r.at[0], r.at[1] + 0.05, r.at[2], 0.05])), 'strap', { detail: 100, lumps: 0.3 });
    k.add('edges', op.union(collarRing(1.29, 0.235, 0.195, 0.04), mirrorX(turn(sd.torus(0, 0, 0, 0.168, 0.038), { z: PI / 2 - 0.12 }, [0.49, 1.09, 0])), hem(T, 0.035, 0.028, 0.026)), 'strap', { detail: 78 });
    k.add('yoke', mirrorX((x, y, z) => max(op.inflate(T, 0.032)(x, y, z), 1.05 + 0.06 * sin(x * 22) - y, 0.1 - x, x - 0.48)), 'hardleather', { detail: 76 });
    k.add('clasps', op.union(mirrorX(turn(sd.cylinder(0, 0, 0, 0.06, 0.02, 0.014), { x: 1.15 }, [0.17, 1.15, zOf(T, 0.17, 1.15) + 0.03])), twist([[-0.17, 1.14, 0.36], [0, 1.09, 0.4], [0.17, 1.14, 0.36]], 0.016, 5)), k.trim, { detail: 100 });
    wear(k, { h: 1.38, w: 0.52, over: { band: [oval(0.53, 0.35, 0.05, { n: 28 })], bandSize: 0.085, relic: { from: [0, 0.76, 1.6], size: 0.36 } } });
  },
];
