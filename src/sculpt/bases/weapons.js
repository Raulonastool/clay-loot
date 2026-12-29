// Eighteen weapons. Each stands along y, its business end up, its face to +z.
import { sd, op, noise3, TAU, clamp, lerp, smooth01, curve, oval, rope, twist, outline, line, turned, sheet, ground, flat, mirrorX, around, petals, heap, balls, cut, above, below, turn, press, P, wrap } from '../shapes.js';
import { knead } from '../clays.js';
const { sin, cos, abs, hypot, PI, max, min } = Math;

/** Cord or hide wound round a grip: a coil that climbs. */
const winding = (y0, y1, R, r, gap = 1, rx = 1) => { const n = Math.round((y1 - y0) / (2 * r * gap)), pts = []; for (let i = 0; i <= n * 12; i++) { const a = i / 12 * TAU; pts.push([sin(a) * R * rx, lerp(y0, y1, i / (n * 12)), cos(a) * R]); } return sd.coil(pts, r); };
const shaft = (y0, y1, r0, r1 = r0, bend = 0) => rope([0, 1, 2, 3, 4].map((i) => [sin(i / 4 * PI) * bend, lerp(y0, y1, i / 4), 0]), r0, r1, 4);
const grain = (f, d = 0.006) => press(f, (x, y, z) => d * noise3(x * 26, y * 2.2, z * 26, 3));
const band = (y, R, h, r = 0.012) => sd.cylinder(0, y, 0, R, h, r);

/** Where ornament goes on a long weapon. */
function dress(k, { grip, head, crown, emblem, size = 0.13, flank, runX, seam, tally, relic = 0.34 }) {
  k.mounts = { emblem: { from: [emblem[0] ?? 0, emblem[1], 1], size }, relic: { ...crown, size: relic },
    band: [oval(0.5, 0.5, grip[1], { n: 20 }), ...(grip[2] ? [oval(0.5, 0.5, grip[2], { n: 20 })] : [])], bandSize: 0.07,
    run: runX, runSize: 0.11, flank, flankSize: 0.17, seam, tally: tally ?? [[0.03, grip[0] + 0.04, 0.4], [0.03, grip[1] - 0.05, 0.4]], seal: { from: [0.0, grip[0] + 0.02, 1], size: 0.085 } };
}

export const WEAPON = [
  function warhammer(k) {
    k.add('haft', grain(shaft(0.05, 2.12, 0.062, 0.055)), 'oak', { detail: 80 });
    k.add('grip', winding(0.14, 0.72, 0.066, 0.022), 'strap', { detail: 110 });
    k.add('butt', op.blend(0.03, sd.cylinder(0, 0.07, 0, 0.09, 0.055, 0.03), sd.sphere(0, 0.02, 0, 0.055)), 'iron');
    const face = op.blend(0.03, sd.box(0.33, 2.02, 0, 0.09, 0.175, 0.17, 0.03), sd.box(0.2, 2.02, 0, 0.09, 0.115, 0.11, 0.03), sd.box(0, 2.02, 0, 0.13, 0.13, 0.125, 0.035));
    const beak = rope([[-0.08, 2.03, 0], [-0.26, 2.06, 0], [-0.44, 2.01, 0], [-0.58, 1.86, 0]], 0.1, 0.018);
    const teeth = (x, y, z) => (x > 0.39 ? 0.018 * (P.tri(z / 0.085) > 0.3 && P.tri(y / 0.0875) > 0.3 ? 1 : 0) : 0);
    k.add('head', press(op.blend(0.05, face, beak, turn(sd.cone(0, 0, 0, 0.075, 0.01, 0.34), {}, [0, 2.12, 0])), teeth), 'steel', { detail: 92 });
    k.add('langets', sheet(outline(curve([[-0.045, 1.98], [0.045, 1.98], [0.04, 1.5], [0, 1.4], [-0.04, 1.5]], 4, true)), 0.074, 0.012), k.trim, { detail: 90 });
    k.add('rivets', balls([[0, 1.5, 0.076], [0, 1.68, 0.076], [0, 1.86, 0.076], [0, 1.5, -0.076], [0, 1.68, -0.076]], 0.02), 'steel', { detail: 130, lumps: 0.2 });
    k.add('collar', op.union(band(1.88, 0.088, 0.028), band(0.77, 0.088, 0.03), band(0.8, 0.075, 0.03)), k.trim, { detail: 90 });
    dress(k, { grip: [0.14, 1.12, 1.24], emblem: [0.02, 2.02], size: 0.12, crown: { from: [0, 3.2, 0], dir: [0, -1, 0], up: [0, 0, 1], stand: true }, flank: [{ from: [0.3, 3, 0], dir: [0, -1, 0] }, { from: [-0.24, 3, 0], dir: [0, -1, 0] }], runX: [[-0.05, 1.42, 0.3], [0.03, 1.25, 0.3], [-0.03, 1.05, 0.3], [0.02, 0.86, 0.3]], seam: [[0.4, 2.14, 0.3], [0.28, 2.02, 0.4], [0.14, 2.09, 0.4], [-0.1, 1.98, 0.4], [-0.3, 2.06, 0.3], [-0.48, 1.97, 0.3]] });
  },
  function quarterstaff(k) {
    const pts = [[0, 0.02, 0], [0.025, 0.7, 0.01], [-0.02, 1.35, 0], [0.02, 2.0, -0.01], [-0.01, 2.72, 0]];
    const spiral = (x, y, z) => { const on = smooth01(1.55, 1.62, y) * (1 - smooth01(2.3, 2.36, y)) + smooth01(0.42, 0.48, y) * (1 - smooth01(0.95, 1.02, y)); return -0.02 * on * smooth01(0.72, 0.95, cos(Math.atan2(x, z) * 2 - y * 17)); };
    k.add('staff', press(grain(rope(pts, 0.07, 0.066)), spiral), 'birch', { detail: 90, lumps: 1.2 });
    k.add('grip', winding(1.08, 1.5, 0.068, 0.019), k.trim === 'brass' ? 'madder' : k.trim, { detail: 115 });
    k.add('ferrules', op.union(op.blend(0.02, sd.cylinder(0, 2.62, 0, 0.09, 0.13, 0.03), sd.sphere(0, 2.75, 0, 0.075)), op.blend(0.02, sd.cylinder(0, 0.13, 0, 0.09, 0.13, 0.03))), 'bronze', { detail: 80 });
    k.add('rings', op.union(band(2.46, 0.085, 0.018), band(2.4, 0.085, 0.018), band(0.32, 0.086, 0.018), band(0.38, 0.086, 0.018), band(1.05, 0.084, 0.022), band(1.53, 0.084, 0.022)), 'iron', { detail: 95 });
    k.add('knots', heap([[sd.ellipsoid(0.055, 2.18, 0.03, 0.035, 0.06, 0.035), 0.055, 2.18, 0.03, 0.06], [sd.ellipsoid(-0.05, 0.7, 0.03, 0.03, 0.05, 0.03), -0.05, 0.7, 0.03, 0.05]]), 'birch', { detail: 90 });
    dress(k, { grip: [1.1, 1.6, 0.98], emblem: [0, 2.62], size: 0.12, relic: 0.36, crown: { from: [0, 3.4, 0], dir: [0, -1, 0], up: [0, 0, 1], stand: true }, flank: [{ from: [0.9, 2.44, 0], dir: [-1, 0, 0] }, { from: [-0.9, 2.44, 0], dir: [1, 0, 0] }], runX: [[-0.05, 2.36, 0.3], [0.05, 2.1, 0.3], [-0.05, 1.85, 0.3], [0.04, 1.62, 0.3]], seam: [[0.04, 0.95, 0.3], [-0.04, 0.8, 0.3], [0.05, 0.64, 0.3], [-0.03, 0.5, 0.3], [0.02, 0.4, 0.3]] });
  },
  function maul(k) {
    k.add('haft', grain(shaft(0.05, 1.95, 0.085, 0.092, 0.02), 0.012), 'walnut', { detail: 72, lumps: 1.4 });
    k.add('wrap', winding(0.16, 0.6, 0.09, 0.034), 'buff', { detail: 85 });
    k.add('knob', sd.ellipsoid(0, 0.06, 0, 0.125, 0.09, 0.125), 'walnut');
    const cask = turned(outline(curve([[0, -0.52], [0.24, -0.52], [0.29, -0.3], [0.315, 0], [0.29, 0.3], [0.24, 0.52], [0, 0.52], [-0.1, 0]], 5, true)));
    const barrel = turn(press(cask, (x, y, z) => (abs(y) > 0.5 ? 0.012 * cos(hypot(x, z) * 95) : -0.02 * smooth01(0.8, 1, cos(Math.atan2(x, z) * 9)))), { z: PI / 2 }, [0, 1.96, 0]);
    k.add('head', barrel, 'bark', { detail: 72, lumps: 1.5, dents: 5, paint: (x, y, z) => (abs(x) > 0.5 ? knead('birch', 'oak', 0.5 + 0.5 * cos(hypot(y - 1.96, z) * 95)) : knead('walnut', 'oak', 0.35 + 0.3 * noise3(x * 3, y * 20, z * 20))) });
    const hoop = (x, R) => turn(sheetRing(R, 0.055, 0.02), { z: PI / 2 }, [x, 1.96, 0]);
    k.add('hoops', op.union(hoop(-0.34, 0.297), hoop(0.34, 0.297), hoop(0, 0.322)), 'iron', { detail: 84 });
    k.add('bolts', balls([-0.34, 0, 0.34].flatMap((x) => [-0.9, 0, 0.9, PI].map((a) => [x, 1.96 + sin(a) * 0.325, cos(a) * 0.325])), 0.036), k.trim, { detail: 100 });
    k.add('wedge', sd.box(0, 2.3, 0, 0.05, 0.06, 0.1, 0.02), k.trim, { detail: 90 });
    dress(k, { grip: [0.16, 0.72, 1.42], emblem: [0, 1.96], size: 0.2, relic: 0.46, crown: { from: [0, 3.4, 0], dir: [0, -1, 0], up: [0, 0, 1], stand: true }, flank: [{ from: [1.4, 1.96, 0], dir: [-1, 0, 0] }, { from: [-1.4, 1.96, 0], dir: [1, 0, 0] }], runX: [[-0.05, 1.5, 0.3], [0.05, 1.25, 0.3], [-0.05, 1.0, 0.3], [0.05, 0.75, 0.3]], seam: [[-0.5, 2.1, 0.5], [-0.3, 2.0, 0.5], [-0.12, 2.12, 0.5], [0.1, 1.84, 0.6], [0.28, 1.9, 0.5], [0.5, 1.78, 0.4]] });
    k.mounts.bandSize = 0.1; k.mounts.runSize = 0.15;
  },
  function mace(k) {
    k.add('shaft', press(shaft(0.1, 1.5, 0.056), (x, y, z) => 0.012 * abs(cos(Math.atan2(x, z) * 3 + y * 7)) * smooth01(0.62, 0.68, y)), 'iron', { detail: 95 });
    k.add('grip', press(shaft(0.18, 0.6, 0.07, 0.066), (x, y, z) => 0.014 * P.quilt(wrap(x, z, 0.07), y, 0.075)), 'strap', { detail: 120 });
    k.add('pommel', op.blend(0.03, sd.sphere(0, 0.09, 0, 0.095), sd.cylinder(0, 0.18, 0, 0.09, 0.02, 0.015)), 'steel');
    const fin = outline(curve([[0.02, 1.36], [0.12, 1.42], [0.3, 1.6], [0.38, 1.73], [0.27, 1.86], [0.1, 1.98], [0.02, 2.02], [-0.1, 1.7]], 5, true));
    const flange = (x, y, z) => { const t = 0.036 * smooth01(0.42, 0.1, z) + 0.012; return max(fin(z, y), abs(x) - t) - 0.014; };
    k.add('head', op.blend(0.035, around(flange, 7), sd.ellipsoid(0, 1.7, 0, 0.13, 0.28, 0.13), turn(sd.cone(0, 0, 0, 0.065, 0.012, 0.18), {}, [0, 1.96, 0])), 'steel', { detail: 92, dents: 1 });
    k.add('collars', op.union(band(1.36, 0.1, 0.03), band(1.29, 0.08, 0.026), band(0.65, 0.09, 0.03), band(2.0, 0.085, 0.022)), k.trim, { detail: 95 });
    dress(k, { grip: [0.18, 0.74, 1.2], emblem: [0, 1.1], size: 0.11, relic: 0.34, crown: { from: [0, 3, 0], dir: [0, -1, 0], up: [0, 0, 1], stand: true }, flank: [0, 2].map((i) => ({ from: [sin(i ? -TAU / 7 : TAU / 7) * 1.4, 1.73, cos(TAU / 7) * 1.4], dir: [sin(i ? TAU / 7 : -TAU / 7), 0, -cos(TAU / 7)] })), runX: [[-0.04, 1.24, 0.3], [0.04, 1.08, 0.3], [-0.04, 0.92, 0.3], [0.04, 0.78, 0.3]], seam: [[0.02, 1.98, 0.3], [-0.05, 1.86, 0.4], [0.03, 1.74, 0.5], [-0.04, 1.6, 0.4], [0.02, 1.46, 0.3]] });
  },
  function club(k) {
    const pts = [[0.02, 0.06, 0], [-0.03, 0.5, 0.02], [0.04, 0.95, 0], [0, 1.4, -0.02], [0.07, 1.8, 0]], rad = [0.082, 0.078, 0.1, 0.18, 0.235];
    const body = (() => { const c = curve(pts, 8), fs = c.slice(1).map((p, i) => sd.capsule(c[i], p, rr(i / (c.length - 1)), rr((i + 1) / (c.length - 1)))); function rr(t) { const s = t * 4, i = min(3, s | 0); return lerp(rad[i], rad[i + 1], s - i); } return op.union(...fs); })();
    const stub = op.blend(0.05, body, sd.capsule([0.12, 1.32, 0.05], [0.36, 1.5, 0.12], 0.075, 0.05), sd.sphere(-0.17, 1.55, 0.1, 0.09), sd.sphere(0.1, 1.98, 0.09, 0.1), sd.sphere(-0.09, 1.92, -0.08, 0.13));
    const bark = press(stub, (x, y, z) => 0.02 * abs(sin(Math.atan2(x, z) * 6 + noise3(x * 3, y * 3, z * 3) * 4)) ** 0.7 - 0.05 * smooth01(0.07, 0.03, hypot(x + 0.06, (y - 1.62) * 0.7, z - 0.24)));
    k.add('wood', bark, 'bark', { detail: 72, lumps: 1.8, dents: 6, paint: (x, y, z) => knead('walnut', 'bark', 0.35 + abs(sin(Math.atan2(x, z) * 6 + noise3(x * 3, y * 3, z * 3) * 4)) * 0.75) });
    k.add('cut', sd.cylinder(0, 0, 0, 0.045, 0.012, 0.008), 'birch', { at: [0.372, 1.51, 0.124], rot: [0.3, 0, -0.95], detail: 130 });
    k.add('rope', winding(0.18, 0.58, 0.083, 0.03), 'linen', { detail: 95 });
    k.add('tail', rope([[0.07, 0.56, 0.07], [0.14, 0.44, 0.1], [0.12, 0.28, 0.12], [0.17, 0.2, 0.11]], 0.024, 0.02), 'linen', { detail: 100 });
    k.add('spikes', op.union(...[[0.5, 1.62], [1.7, 1.78], [-0.9, 1.72], [3.1, 1.66], [-2.1, 1.85], [2.5, 1.92]].map(([a, y]) => sd.capsule([sin(a) * 0.15 + 0.06, y, cos(a) * 0.15], [sin(a) * 0.44 + 0.06, y + 0.05, cos(a) * 0.44], 0.048, 0.012))), k.trim === 'brass' ? 'iron' : k.trim, { detail: 90 });
    dress(k, { grip: [0.2, 0.68, 1.12], emblem: [0.03, 1.42], size: 0.16, relic: 0.42, crown: { from: [0.05, 3, 0], dir: [0, -1, 0], up: [0, 0, 1], stand: true }, flank: [{ from: [1.4, 1.84, 0.1], dir: [-1, 0, 0] }, { from: [-1.4, 1.84, 0.1], dir: [1, 0, 0] }], runX: [[-0.05, 1.22, 0.4], [0.08, 1.04, 0.4], [-0.02, 0.86, 0.4], [0.05, 0.7, 0.4]], seam: [[0.12, 1.95, 0.5], [0.02, 1.8, 0.5], [0.16, 1.66, 0.5], [0.05, 1.52, 0.5], [0.12, 1.32, 0.5], [0.04, 1.16, 0.5]] });
    k.mounts.runSize = 0.13;
  },
  function katana(k) {
    const cx = (y) => -0.16 * ((y - 0.7) / 1.75) ** 2, L = [], R = []; for (let i = 0; i <= 14; i++) { const y = lerp(0.7, 2.34, i / 14), w = lerp(0.062, 0.05, i / 14); L.push([cx(y) - w, y]); R.push([cx(y) + w, y]); }
    const o = outline([...L, [cx(2.5) - 0.045, 2.52], ...R.reverse()]);
    const blade = (x, y, z) => { const s = x - cx(y), t = 0.026 * smooth01(0.066, -0.015, s) + 0.002; return max(o(x, y), abs(z) - t) - 0.008; };
    k.add('blade', blade, 'silver', { detail: 125, lumps: 0.35, dents: 0, paint: (x, y) => { const s = x - cx(y), w = 0.018 + 0.012 * sin(y * 26) + 0.007 * sin(y * 61); return knead('steel', 'chalkw', smooth01(w - 0.008, w + 0.008, s)); } });
    k.add('habaki', sd.box(0.0, 0.735, 0, 0.076, 0.05, 0.034, 0.012), k.trim, { detail: 110 });
    k.add('tsuba', press(turned(outline(curve([[0, -0.022], [0.2, -0.02], [0.225, 0], [0.2, 0.02], [0, 0.022], [-0.1, 0]], 4, true))), (x, y, z) => (abs(y) > 0.008 ? -0.018 * smooth01(0.5, 0.9, cos(Math.atan2(x, z) * 4)) * smooth01(0.085, 0.11, hypot(x, z)) * smooth01(0.19, 0.165, hypot(x, z)) : 0)), 'iron', { at: [0, 0.67, 0], scale: [1, 1.2, 0.92], detail: 105 });
    const hilt = flat(sd.capsule([0, 0.09, 0], [0, 0.63, 0], 0.052, 0.055), 1.25, 0.85);
    k.add('rayskin', press(hilt, (x, y, z) => 0.007 * P.studs(wrap(x, z, 0.055), y, 0.022, 0.42)), 'bone', { detail: 130, lumps: 0.3 });
    const N = 7, wr = (dir) => { const p = []; for (let i = 0; i <= N * 12; i++) { const a = i / 12 * PI * dir + (dir > 0 ? 0 : PI), y = lerp(0.1, 0.62, i / (N * 12)); p.push([sin(a) * 0.076, y, cos(a) * 0.053]); } return op.scale(sd.coil(p.map(([x, y, z]) => [x, y / 1.35, z]), 0.019), 1, 1.35, 1); };
    k.add('ito', op.union(wr(1), wr(-1)), k.trim === 'brass' ? 'ink' : k.trim, { detail: 130, lumps: 0.5 });
    k.add('kashira', op.union(flat(sd.cylinder(0, 0.075, 0, 0.062, 0.04, 0.025), 1.3, 0.95), flat(sd.cylinder(0, 0.635, 0, 0.062, 0.016, 0.01), 1.3, 0.95)), k.trim, { detail: 105 });
    k.add('sageo', rope([[0.02, 0.08, 0.06], [0.1, 0.0, 0.08], [0.17, 0.05, 0.07], [0.14, 0.15, 0.08], [0.2, 0.2, 0.06]], 0.015), 'madder', { detail: 120 });
    dress(k, { grip: [0.12, 0.6], emblem: [-0.005, 0.95], size: 0.105, relic: 0.34, crown: { from: [0, 0.66, 1], dir: [0, 0, -1], up: [0, 1, 0] }, flank: [{ from: [0.9, 0.67, 0], dir: [-1, 0, 0] }, { from: [-0.9, 0.67, 0], dir: [1, 0, 0] }], runX: [[0, 1.15, 0.2], [-0.03, 1.45, 0.2], [-0.07, 1.75, 0.2], [-0.12, 2.1, 0.2]], seam: [[-0.13, 2.35, 0.2], [-0.12, 2.1, 0.2], [-0.05, 1.9, 0.2], [-0.07, 1.65, 0.2], [0, 1.45, 0.2], [-0.03, 1.2, 0.2]] });
    k.mounts.band = [oval(0.4, 0.4, 0.71, { n: 20 })]; k.mounts.bandSize = 0.055; k.mounts.runSize = 0.085;
  },
  function falchion(k) {
    const o = outline(curve([[-0.07, 0.7], [-0.075, 1.2], [-0.09, 1.7], [-0.1, 2.02], [-0.02, 2.22], [0.05, 2.36], [0.17, 2.2], [0.235, 1.9], [0.19, 1.55], [0.11, 1.2], [0.075, 0.7]], 6, true));
    k.add('blade', ground(o, 0.042, 0.2, 0.01, (x, y) => 0.016 * smooth01(0.02, 0.008, abs(x + 0.055)) * smooth01(0.8, 0.9, y) * smooth01(1.95, 1.8, y)), 'steel', { detail: 100, dents: 3, flats: 0 });
    k.add('notches', balls([[-0.075, 1.86, 0.03], [-0.07, 1.78, 0.034], [-0.065, 1.7, 0.036]], 0.013), k.trim, { detail: 150, lumps: 0 });
    k.add('guard', op.blend(0.03, rope([[-0.3, 0.76, 0], [-0.16, 0.68, 0], [0, 0.67, 0], [0.16, 0.66, 0], [0.3, 0.58, 0]], 0.04, 0.04), sd.sphere(-0.31, 0.77, 0, 0.056), sd.sphere(0.31, 0.57, 0, 0.056), sd.box(0, 0.67, 0, 0.1, 0.05, 0.065, 0.025)), k.trim, { detail: 90 });
    k.add('grip', winding(0.2, 0.62, 0.052, 0.024, 1, 1.15), 'leather', { detail: 105 });
    k.add('core', shaft(0.1, 0.65, 0.05), 'strap');
    k.add('pommel', op.blend(0.03, sd.sphere(0.02, 0.1, 0, 0.085), sd.capsule([0.02, 0.1, 0], [0.13, 0.13, 0], 0.06, 0.035)), 'iron');
    dress(k, { grip: [0.2, 0.62], emblem: [0.02, 0.98], size: 0.13, relic: 0.36, crown: { from: [0, 0.67, 1] }, flank: [{ from: [0.9, 0.6, 0], dir: [-1, 0, 0] }, { from: [-0.9, 0.76, 0], dir: [1, 0, 0] }], runX: [[0.02, 1.2, 0.2], [0.04, 1.45, 0.2], [0.06, 1.75, 0.2], [0.07, 2.05, 0.2]], seam: [[0.2, 1.95, 0.2], [0.08, 1.84, 0.2], [0.1, 1.68, 0.2], [0, 1.5, 0.2], [0.05, 1.32, 0.2], [-0.04, 1.2, 0.2]] });
    k.mounts.band = [oval(0.4, 0.4, 0.74, { n: 20 })]; k.mounts.bandSize = 0.06; k.mounts.runSize = 0.11;
  },
  function scimitar(k) {
    const sp = curve([[0, 0.66], [0.06, 1.1], [0.02, 1.55], [-0.16, 1.98], [-0.46, 2.32]], 8), n = sp.length - 1, L = [], R = [];
    sp.forEach((p, i) => { const t = i / n, a = sp[max(0, i - 1)], b = sp[min(n, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = hypot(dx, dy), w = 0.065 + 0.075 * sin(clamp(t * 1.15) * PI) ** 1.5 * smooth01(0.2, 0.7, t); const e = t > 0.93 ? (1 - t) / 0.07 : 1; L.push([p[0] - dy / l * 0.05 * e, p[1] + dx / l * 0.05 * e]); R.push([p[0] + dy / l * w * e, p[1] - dx / l * w * e]); });
    const o = outline([...L, ...R.reverse()]);
    k.add('blade', ground(o, 0.034, 0.12, 0.009), 'silver', { detail: 105, lumps: 0.6, dents: 1, paint: (x, y, z) => knead('silver', 'steel', smooth01(0.1, 0.5, noise3(x * 5, y * 5 + 2 * noise3(x * 4, y * 9, 1), 3)) * 0.8) });
    k.add('guard', op.blend(0.035, rope([[-0.24, 0.8, 0], [-0.2, 0.68, 0], [0, 0.65, 0], [0.2, 0.62, 0], [0.24, 0.5, 0]], 0.034, 0.034), sd.sphere(-0.24, 0.81, 0, 0.05), sd.sphere(0.24, 0.49, 0, 0.05), sheet(outline(curve([[0, 0.52], [0.07, 0.65], [0, 0.82], [-0.07, 0.65]], 6, true)), 0.055, 0.02)), k.trim === 'brass' ? 'gold' : k.trim, { detail: 95 });
    const hp = [[0, 0.62, 0], [-0.015, 0.45, 0], [0.01, 0.26, 0], [0.06, 0.12, 0], [0.17, 0.07, 0], [0.24, 0.13, 0]];
    k.add('grip', press(rope(hp, 0.058, 0.062), (x, y) => 0.014 * P.rib(y + x * 0.6, 0.062)), 'ivory', { detail: 100 });
    k.add('cap', op.blend(0.02, sd.sphere(0.245, 0.135, 0, 0.072), sd.sphere(0.27, 0.2, 0, 0.034)), k.trim === 'brass' ? 'gold' : k.trim);
    k.add('stone', sd.sphere(0, 0.66, 0.06, 0.036), 'ruby', { detail: 150, lumps: 0.2, dents: 0 });
    k.add('tassel', op.union(rope([[0.24, 0.08, 0.05], [0.27, -0.02, 0.09], [0.29, -0.06, 0.1]], 0.014), op.folds(sd.cone(0.29, -0.26, 0.1, 0.07, 0.022, 0.21), [1, 0, 0.5], 0.028, 0.012)), 'madder', { detail: 115 });
    dress(k, { grip: [0.2, 0.55], emblem: [0.05, 0.98], size: 0.12, relic: 0.34, crown: { from: [0, 0.66, 1] }, flank: [{ from: [0.9, 0.55, 0], dir: [-1, 0, 0] }, { from: [-0.9, 0.76, 0], dir: [1, 0, 0] }], runX: [[0.07, 1.2, 0.2], [0.06, 1.5, 0.2], [-0.04, 1.78, 0.2], [-0.2, 2.06, 0.2]], seam: [[-0.32, 2.2, 0.2], [-0.16, 2.06, 0.2], [-0.1, 1.86, 0.2], [0.06, 1.72, 0.2], [0.02, 1.5, 0.2], [0.1, 1.3, 0.2]] });
    k.mounts.band = [oval(0.4, 0.4, 0.86, { n: 20 })]; k.mounts.bandSize = 0.055; k.mounts.runSize = 0.1;
  },
  function longSword(k) {
    const o = outline([[-0.092, 0.78], [-0.088, 1.5], [-0.07, 2.25], [0, 2.62], [0.07, 2.25], [0.088, 1.5], [0.092, 0.78]]);
    k.add('blade', ground(o, 0.036, 0.08, 0.009, (x, y) => 0.024 * smooth01(0.034, 0.016, abs(x)) * smooth01(1.95, 1.75, y)), 'silver', { detail: 100, lumps: 0.6, dents: 1 });
    k.add('guard', op.blend(0.03, mirrorX(rope([[0, 0.76, 0], [0.18, 0.76, 0], [0.34, 0.79, 0], [0.42, 0.83, 0]], 0.042, 0.034)), mirrorX(sd.ellipsoid(0.43, 0.835, 0, 0.055, 0.062, 0.05)), sd.box(0, 0.76, 0, 0.1, 0.058, 0.062, 0.025)), k.trim, { detail: 90 });
    k.add('grip', press(flat(sd.capsule([0, 0.2, 0], [0, 0.72, 0], 0.05, 0.056), 1.1, 0.9), (x, y) => 0.016 * P.rib(y + x * 0.5, 0.055)), 'hardleather', { detail: 115 });
    k.add('risers', op.union(band(0.46, 0.066, 0.02), band(0.7, 0.066, 0.018), band(0.2, 0.066, 0.018)), k.trim, { detail: 110 });
    k.add('pommel', turn(op.blend(0.02, sd.cylinder(0, 0, 0, 0.11, 0.038, 0.02), sd.cylinder(0, 0, 0, 0.066, 0.056, 0.02)), { x: PI / 2 }, [0, 0.1, 0]), 'steel', { detail: 95 });
    k.add('peen', op.union(sd.sphere(0, 0.1, 0.056, 0.03), sd.sphere(0, 0.1, -0.056, 0.03)), k.trim, { detail: 140, lumps: 0.1 });
    dress(k, { grip: [0.24, 0.66], emblem: [0, 1.0], size: 0.125, relic: 0.38, crown: { from: [0, 0.76, 1] }, flank: [{ from: [0.42, 1.6, 0], dir: [0, -1, 0] }, { from: [-0.42, 1.6, 0], dir: [0, -1, 0] }], runX: [[0, 1.25, 0.2], [0, 1.55, 0.2], [0, 1.85, 0.2], [0, 2.2, 0.2]], seam: [[0.02, 2.42, 0.2], [-0.04, 2.2, 0.2], [0.05, 2.0, 0.2], [-0.05, 1.76, 0.2], [0.05, 1.5, 0.2], [-0.03, 1.25, 0.2]] });
    k.mounts.band = [[[-0.36, 0.8, 0.3], [-0.2, 0.76, 0.3], [-0.12, 0.76, 0.3]], [[0.12, 0.76, 0.3], [0.2, 0.76, 0.3], [0.36, 0.8, 0.3]]]; k.mounts.bandSize = 0.06; k.mounts.runSize = 0.095;
  },
  function shortSword(k) {
    const o = outline(curve([[-0.1, 0.62], [-0.085, 0.85], [-0.1, 1.1], [-0.15, 1.35], [-0.12, 1.58], [0, 1.84], [0.12, 1.58], [0.15, 1.35], [0.1, 1.1], [0.085, 0.85], [0.1, 0.62]], 6, true));
    k.add('blade', ground(o, 0.05, 0.13, 0.01, (x) => -0.012 * smooth01(0.026, 0.01, abs(x))), 'bronze', { detail: 100, lumps: 0.9, dents: 3 });
    k.add('guard', op.blend(0.03, flat(sd.sphere(0, 0.58, 0, 0.17), 1.05, 0.62), sd.cylinder(0, 0.64, 0, 0.1, 0.02, 0.012)), 'walnut', { detail: 85 });
    k.add('grip', turned(outline(curve([[0, 0.18], [0.055, 0.2], [0.068, 0.26], [0.05, 0.3], [0.066, 0.36], [0.05, 0.4], [0.064, 0.46], [0.05, 0.5], [0.06, 0.54], [0, 0.56], [-0.06, 0.4]], 4, true))), 'bone', { detail: 105 });
    k.add('pommel', op.blend(0.02, sd.sphere(0, 0.11, 0, 0.118), sd.sphere(0, -0.01, 0, 0.03)), 'walnut');
    k.add('mounts', op.union(band(0.2, 0.076, 0.018), band(0.55, 0.076, 0.018), flat(sd.torus(0, 0.6, 0, 0.165, 0.02), 1.05, 0.62)), k.trim, { detail: 110 });
    dress(k, { grip: [0.2, 0.52], emblem: [0, 0.95], size: 0.13, relic: 0.36, crown: { from: [0, 0.6, 1] }, flank: [{ from: [0.9, 0.6, 0], dir: [-1, 0, 0] }, { from: [-0.9, 0.6, 0], dir: [1, 0, 0] }], runX: [[0, 1.16, 0.2], [0, 1.34, 0.2], [0, 1.52, 0.2], [0, 1.7, 0.2]], seam: [[0.08, 1.6, 0.2], [-0.05, 1.5, 0.2], [0.07, 1.34, 0.2], [-0.07, 1.2, 0.2], [0.05, 1.06, 0.2], [-0.04, 0.8, 0.2]] });
    k.mounts.band = [oval(0.4, 0.4, 0.68, { n: 20 })]; k.mounts.bandSize = 0.062; k.mounts.tally = [[0.05, 0.42, 0.4], [0.05, 0.22, 0.4]];
  },
  function ghostWand(k) {
    // A little sheeted spirit whose hem runs down and winds itself into a stick.
    const veil = turned(outline(curve([[0, 1.98], [0.17, 1.94], [0.235, 1.78], [0.2, 1.6], [0.17, 1.42], [0.1, 1.2], [0.05, 1.05], [0, 1.0], [-0.2, 1.5]], 6, true)));
    const drape = press(veil, (x, y, z) => 0.05 * smooth01(1.72, 1.35, y) * cos(Math.atan2(x, z) * 6 + y * 3) * smooth01(1.02, 1.3, y));
    const tail = twist([[0, 1.15, 0], [0.03, 0.85, 0], [-0.03, 0.5, 0.01], [0.02, 0.04, 0]], 0.036, 4.5, 3, 0.03);
    const arms = mirrorX(op.blend(0.05, sd.capsule([0.16, 1.62, 0.06], [0.3, 1.7, 0.16], 0.075, 0.05), sd.capsule([0.3, 1.7, 0.16], [0.34, 1.58, 0.2], 0.05, 0.02)));
    let g = op.blend(0.06, drape, arms, tail); g = cut(g, op.union(mirrorX(sd.ellipsoid(0.075, 1.8, 0.21, 0.034, 0.056, 0.07)), sd.ellipsoid(0, 1.66, 0.2, 0.034, 0.05, 0.07)), 0.02);
    k.add('ghost', g, 'ghost', { detail: 84, lumps: 0.8, paint: (x, y, z) => ((hypot((abs(x) - 0.075) / 0.042, (y - 1.8) / 0.062) < 1 || hypot(x / 0.04, (y - 1.66) / 0.056) < 1) && z > 0.1 ? 0x2d3a4a : knead('sky', 'ghost', smooth01(0.1, 1.5, y))) });
    k.add('wisps', op.union(rope([[-0.07, 1.96, 0], [-0.05, 2.1, 0], [0.05, 2.14, 0], [0.09, 2.24, 0], [0.03, 2.3, 0]], 0.035, 0.014), rope([[0.12, 0.98, 0.02], [0.17, 0.9, 0.05], [0.13, 0.8, 0.07], [0.06, 0.8, 0.07]], 0.02, 0.013)), 'ghost', { detail: 90 });
    k.add('bands', op.union(sd.torus(0, 0.72, 0, 0.066, 0.02), sd.torus(0, 0.3, 0, 0.066, 0.02), sd.torus(0, 0.25, 0, 0.066, 0.018)), k.trim === 'brass' ? 'silver' : k.trim, { detail: 110 });
    dress(k, { grip: [0.3, 0.86, 0.5], emblem: [0, 1.45], size: 0.125, relic: 0.34, crown: { from: [0, 3, 0], dir: [0, -1, 0], up: [0, 0, 1], stand: true }, flank: [{ from: [1.2, 1.62, 0], dir: [-1, 0, 0] }, { from: [-1.2, 1.62, 0], dir: [1, 0, 0] }], runX: [[-0.1, 1.3, 0.3], [0.05, 1.12, 0.3], [-0.03, 0.96, 0.3], [0.03, 0.8, 0.3]], seam: [[0.14, 1.85, 0.4], [0.17, 1.66, 0.4], [0.08, 1.55, 0.4], [0.14, 1.36, 0.4], [0.02, 1.25, 0.4], [0.04, 1.1, 0.3]] });
    k.mounts.bandSize = 0.05; k.mounts.runSize = 0.09;
  },
  function graveWand(k) {
    const slab = outline([[-0.21, 1.45], [0.21, 1.45], [0.21, 1.86], ...Array.from({ length: 13 }, (_, i) => [cos(i / 12 * PI) * 0.21, 1.86 + sin(i / 12 * PI) * 0.21]), [-0.21, 1.86]]);
    const stone = cut(sheet(slab, 0.072, 0.03), op.union(sheet(slab, 0.03, 0.01, 0.1), sd.box(0, 0, 0, 0, 0, 0, 0)), 0.012);
    const rim = (x, y, z) => max(sheet(slab, 0.072, 0.03)(x, y, z), 0);
    const face = (x, y, z) => { const d = slab(x, y); return z > 0.04 && d < -0.045 ? -0.022 * smooth01(-0.045, -0.055, d) : 0; };
    k.add('stone', press(sheet(slab, 0.075, 0.03), (x, y, z) => face(x, y, z) - 0.03 * smooth01(0.02, 0.004, abs(x - 0.1 - 0.05 * sin(y * 22))) * smooth01(1.92, 1.98, y)), 'stone', { detail: 88, lumps: 1.5, dents: 4 });
    const skull = op.union(cut(op.blend(0.03, sd.sphere(0, 1.84, 0.06, 0.088), sd.box(0, 1.76, 0.07, 0.045, 0.04, 0.04, 0.02)), mirrorX(sd.sphere(0.036, 1.835, 0.145, 0.026)), 0.01), turn(sd.capsule([-0.1, 0, 0], [0.1, 0, 0], 0.017), { z: 0.5 }, [0, 1.63, 0.075]), turn(sd.capsule([-0.1, 0, 0], [0.1, 0, 0], 0.017), { z: -0.5 }, [0, 1.63, 0.082]));
    k.add('skull', skull, 'bone', { detail: 130, lumps: 0.5 });
    k.add('mound', op.blend(0.05, sd.ellipsoid(0, 1.42, 0, 0.27, 0.09, 0.17), sd.sphere(0.17, 1.46, 0.09, 0.06), sd.sphere(-0.14, 1.45, 0.11, 0.05), sd.sphere(-0.2, 1.46, 0.02, 0.055)), 'earth', { detail: 85, lumps: 2, dents: 5 });
    k.add('roots', op.union(...[0, 1, 2, 3, 4].map((i) => { const a = i / 5 * TAU; return rope([[sin(a) * 0.17, 1.38, cos(a) * 0.1], [sin(a) * 0.13, 1.24, cos(a) * 0.09], [sin(a + 0.8) * 0.06, 1.05, cos(a + 0.8) * 0.06], [sin(a + 1.6) * 0.045, 0.86 - i * 0.05, cos(a + 1.6) * 0.045]], 0.034, 0.014); })), 'bark', { detail: 95 });
    k.add('stick', grain(shaft(0.05, 1.4, 0.04, 0.052, -0.02), 0.01), 'ebony', { detail: 95 });
    k.add('nails', op.union(...[0.18, 0.28, 0.38].map((y, i) => op.union(turn(sd.capsule([0, 0, -0.09], [0, 0, 0.09], 0.014), { y: i * 1.1 }, [0, y, 0]), turn(sd.cylinder(0, 0.095, 0, 0.03, 0.01, 0.006), { x: PI / 2, y: i * 1.1 }, [0, y, 0])))), k.trim === 'brass' ? 'iron' : k.trim, { detail: 130 });
    k.add('ivy', op.union(...[[-0.2, 1.52], [-0.18, 1.63], [-0.22, 1.72], [-0.14, 1.55]].map(([x, y], i) => turn(op.scale(sd.sphere(0, 0, 0, 0.042), 1, 0.8, 0.35), { z: i, y: -0.3 }, [x, y, 0.085]))), 'moss', { detail: 130 });
    dress(k, { grip: [0.42, 0.82, 0.12], emblem: [0, 1.56], size: 0.13, relic: 0.36, crown: { from: [0, 3, 0], dir: [0, -1, 0], up: [0, 0, 1], stand: true }, flank: [{ from: [1.2, 1.74, 0], dir: [-1, 0, 0] }, { from: [-1.2, 1.74, 0], dir: [1, 0, 0] }], runX: [[-0.03, 1.18, 0.3], [0.04, 1.0, 0.3], [-0.03, 0.82, 0.3], [0.03, 0.62, 0.3]], seam: [[0.12, 2.04, 0.3], [0.17, 1.92, 0.3], [0.13, 1.76, 0.3], [0.18, 1.62, 0.3], [0.12, 1.5, 0.3]] });
    k.mounts.bandSize = 0.05; k.mounts.runSize = 0.1;
  },
  function boneWand(k) {
    // A run of vertebrae between a knuckle and a hand that never let go of its pearl.
    const vert = op.blend(0.02, sd.cylinder(0, 0, 0, 0.062, 0.045, 0.025), sd.capsule([0, 0, -0.03], [0, -0.03, -0.14], 0.026, 0.012), mirrorX(sd.capsule([0.04, 0.01, 0], [0.13, 0.03, -0.02], 0.024, 0.013)));
    k.add('spine', vert, 'bone', { detail: 105, copies: Array.from({ length: 9 }, (_, i) => ({ at: [0.02 * sin(i * 0.9), 0.52 + i * 0.112, 0], rot: [0, i * 0.12 - 0.4, 0.05 * sin(i * 2)], scale: 0.82 + i * 0.03 })) });
    k.add('cord', shaft(0.45, 1.6, 0.028), 'demondark', { detail: 90 });
    k.add('femur', op.blend(0.05, sd.capsule([0, 0.12, 0], [0, 0.48, 0], 0.052, 0.045), mirrorX(sd.sphere(0.052, 0.07, 0, 0.068)), mirrorX(sd.sphere(0.04, 0.5, 0, 0.05))), 'bone');
    const finger = (a, l = 1) => { const s = sin(a), c = cos(a), q = (r, y) => [s * r, y, c * r]; return op.union(op.blend(0.02, sd.capsule(q(0.06, 1.58), q(0.17, 1.72), 0.036, 0.028), sd.sphere(...q(0.17, 1.72), 0.035), sd.capsule(q(0.17, 1.72), q(0.185, 1.86 * l), 0.028, 0.025), sd.sphere(...q(0.185, 1.86 * l), 0.032), sd.capsule(q(0.185, 1.86 * l), q(0.1, 1.98 * l), 0.025, 0.012))); };
    k.add('hand', op.blend(0.03, sd.ellipsoid(0, 1.56, 0, 0.1, 0.07, 0.085), ...[0.5, 1.6, 2.7, 3.9, 5.3].map((a, i) => finger(a, i === 1 ? 0.985 : 1))), 'bone', { detail: 110, lumps: 0.7 });
    k.add('pearl', sd.sphere(0, 1.81, 0, 0.13), k.trim === 'brass' ? 'amethyst' : [knead(k.trim, 'opal', 0.3), 'bead'], { detail: 80, lumps: 0.2, dents: 0 });
    k.add('ties', op.union(winding(0.4, 0.5, 0.058, 0.016), winding(1.49, 1.57, 0.075, 0.016)), 'madder', { detail: 130 });
    dress(k, { grip: [0.16, 0.3, 0.45], emblem: [0, 1.52], size: 0.11, relic: 0.32, crown: { from: [0, 3, 0], dir: [0, -1, 0], up: [0, 0, 1], stand: true }, flank: [{ from: [1.2, 1.56, 0.03], dir: [-1, 0, 0] }, { from: [-1.2, 1.56, 0.03], dir: [1, 0, 0] }], runX: [[-0.02, 1.4, 0.3], [0.03, 1.15, 0.3], [-0.02, 0.9, 0.3], [0.02, 0.62, 0.3]], seam: [[0.05, 1.9, 0.4], [-0.05, 1.8, 0.4], [0.05, 1.72, 0.4], [0, 1.6, 0.4], [0.03, 1.42, 0.3], [-0.02, 1.25, 0.3]] });
    k.mounts.bandSize = 0.05; k.mounts.runSize = 0.09; k.mounts.tally = [[0.02, 0.42, 0.4], [0.02, 0.14, 0.4]];
  },
  function wand(k) {
    // The plainest thing a wizard owns: a peeled twig, whittled in a spiral, with the bark left at the handle.
    const pts = [[0, 0.04, 0], [0.03, 0.45, 0], [-0.03, 0.9, 0.01], [0.03, 1.35, 0], [0.0, 1.72, 0]];
    k.add('twig', press(rope(pts, 0.062, 0.03), (x, y, z) => -0.016 * smooth01(0.6, 0.68, y) * smooth01(0.4, 0.95, cos(Math.atan2(x, z) - y * 24))), 'birch', { detail: 110, lumps: 1.1 });
    k.add('bark', press(rope(pts.slice(0, 2).concat([[0.02, 0.56, 0]]), 0.082, 0.07), (x, y, z) => 0.012 * noise3(x * 30, y * 6, z * 30)), 'bark', { detail: 100, lumps: 1.6, dents: 4 });
    k.add('offshoot', op.union(sd.capsule([0.05, 0.5, 0.03], [0.15, 0.6, 0.07], 0.034, 0.024), sd.capsule([-0.01, 1.2, 0], [-0.1, 1.34, 0.02], 0.022, 0.013)), 'birch', { detail: 110 });
    k.add('leaf', turn(sheet(outline(curve([[0, 0], [0.05, 0.07], [0, 0.19], [-0.05, 0.07]], 6, true)), 0.014, 0.012), { z: 0.7, x: 0.3 }, [-0.1, 1.33, 0.02]), 'moss', { detail: 140 });
    k.add('thread', winding(0.58, 0.68, 0.062, 0.014), k.trim === 'brass' ? 'madder' : k.trim, { detail: 140 });
    k.add('star', petals((x, y, z) => hypot(max(0, abs(x) - max(0, 0.055 - y * 0.32)), y > 0.155 ? y - 0.155 : 0, max(0, abs(z) - max(0.01, 0.05 - y * 0.25))) - 0.02, 5), 'brightsilk', { at: [0, 1.82, 0], detail: 105, lumps: 1.2 });
    dress(k, { grip: [0.1, 0.62, 0.76], emblem: [0.02, 0.4], size: 0.12, relic: 0.32, crown: { from: [0, 3, 0], dir: [0, -1, 0], up: [0, 0, 1], stand: true }, flank: [{ from: [0.9, 1.72, 0], dir: [-1, 0, 0] }, { from: [-0.9, 1.72, 0], dir: [1, 0, 0] }], runX: [[0.02, 1.6, 0.2], [0, 1.35, 0.2], [-0.02, 1.1, 0.2], [0, 0.82, 0.2]], seam: [[0.02, 1.56, 0.2], [0.03, 1.4, 0.2], [-0.02, 1.2, 0.2], [0, 1.0, 0.2], [0.01, 0.8, 0.2]] });
    k.mounts.bandSize = 0.05; k.mounts.runSize = 0.08; k.mounts.tally = [[0.05, 0.3, 0.4], [0.0, 0.06, 0.4]];
  },
  (k) => { // Grimoire: hide-bound, watching, clasped by claws
    book(k, { w: 0.62, h: 0.86, t: 0.2, cover: 'demondark', page: 'paper', spine: 4, dark: true, skin: (x, y, z) => 0.02 * P.hide(x, y, z, 0.13) });
    const eye = [0.02, 0.98, 0]; const lid = op.union(rope([[-0.2, 0.96, 0], [-0.1, 1.05, 0.03], [0.02, 1.09, 0.04], [0.14, 1.05, 0.03], [0.24, 0.96, 0]], 0.034, 0.03), rope([[-0.2, 0.96, 0], [-0.08, 0.89, 0.03], [0.02, 0.87, 0.04], [0.14, 0.89, 0.03], [0.24, 0.96, 0]], 0.03, 0.034));
    k.add('lids', lid, 'demon', { at: [0, 0, k.front], detail: 100 });
    k.add('eye', sd.ellipsoid(0.02, 0.97, 0, 0.15, 0.1, 0.06), 'amber', { at: [0, 0, k.front], detail: 110, lumps: 0.2, dents: 0, paint: (x, y) => (abs(x - 0.02) < 0.028 * (1 - ((y - 0.97) / 0.1) ** 2) ? 0x17101a : knead('amber', 'ember', hypot(x - 0.02, y - 0.97) * 7)) });
    const claw = (y) => op.union(rope([[k.w + 0.02, y, -k.front * 0.6], [k.w + 0.07, y, 0], [k.w + 0.03, y, k.front + 0.03], [k.w - 0.16, y - 0.02, k.front + 0.05], [k.w - 0.24, y - 0.06, k.front - 0.005]], 0.045, 0.014));
    k.add('claws', op.union(claw(0.62), claw(1.3)), 'horn', { detail: 90 });
    corners(k, k.trim === 'brass' ? 'iron' : k.trim, true); bookMounts(k, [0.02, 0.5], 0.19);
  },
  (k) => { // Chronicle: tall, many-gathered, ribboned; an hourglass keeps its place
    book(k, { w: 0.5, h: 1.0, t: 0.25, cover: 'woad', page: 'cotton', spine: 6, gather: 5 });
    k.add('glass', turned(outline(curve([[0, -0.19], [0.1, -0.19], [0.1, -0.1], [0.022, 0], [0.1, 0.1], [0.1, 0.19], [0, 0.19], [-0.05, 0]], 5, true))), 'opal', { at: [0, 1.06, k.front], scale: [1, 1, 0.55], detail: 100, lumps: 0.3, dents: 0, paint: (x, y) => (y < -0.09 || (y > 0.02 && y < 0.09) ? 0xe8b557 : 0xa9d6d4) });
    k.add('frame', op.union(sd.box(0, 0.2, 0, 0.14, 0.024, 0.075, 0.015), sd.box(0, -0.2, 0, 0.14, 0.024, 0.075, 0.015), mirrorX(rope([[0.12, -0.2, 0.02], [0.115, 0, 0.03], [0.12, 0.2, 0.02]], 0.018))), k.trim, { at: [0, 1.06, k.front], detail: 105 });
    k.add('strap', (x, y, z) => hypot(max(0, abs(y - 0.62) - 0.045), sd.box(0, 0.62, 0, k.w + 0.018, 2, k.front + 0.018, 0.05)(x, y, z)) - 0.012, 'leather', { detail: 80 });
    k.add('buckle', op.union(sheet((x, y) => abs(sd.box(0, 0, 0, 0.085, 0.085, 1, 0.03)(x, y, 0)) - 0.012, 0.022, 0.012), sd.capsule([-0.08, 0, 0.012], [0.07, 0, 0.02], 0.014)), k.trim, { at: [0.2, 0.62, k.front + 0.035], detail: 120 });
    k.add('ribbons', op.union(ribbon([[0.05, 0.12, 0.02], [0.09, 0.0, 0.1], [0.12, -0.08, 0.26], [0.1, -0.085, 0.42]], 0.035), ribbon([[-0.12, 0.12, 0.05], [-0.12, 0.0, 0.14], [-0.17, -0.08, 0.28], [-0.23, -0.085, 0.38]], 0.032)), 'madder', { detail: 90, lumps: 0.5 });
    corners(k, k.trim); bookMounts(k, [0, 0.38], 0.15); k.mounts.relic.from = [0, 3, 0];
  },
  (k) => { // Tome: a slab of a book, boards like doors
    book(k, { w: 0.7, h: 0.82, t: 0.34, cover: 'oak', page: 'paper', spine: 3, boards: 0.06, skin: (x, y, z) => 0.012 * noise3(x * 3, y * 28, z * 9) });
    const hinge = (y) => sheet(outline(curve([[-0.64, y - 0.06], [-0.2, y - 0.04], [0.02, y - 0.03], [0.1, y - 0.13], [0.24, y], [0.1, y + 0.13], [0.02, y + 0.03], [-0.2, y + 0.04], [-0.64, y + 0.06]], 5, true)), 0.02, 0.014, 0);
    k.add('hinges', op.union(hinge(0.56), hinge(1.24)), 'iron', { at: [0, 0, k.front + 0.008], detail: 82 });
    k.add('studs', balls([0.56, 1.24].flatMap((y) => [-0.5, -0.32, -0.14, 0.1].map((x) => [x, y, k.front + 0.03])), 0.026), k.trim, { detail: 110, lumps: 0.3 });
    k.add('boss', op.blend(0.02, turn(sd.cylinder(0, 0, 0, 0.15, 0.02, 0.012), { x: PI / 2 }, [0.02, 0.9, k.front + 0.01]), sd.ellipsoid(0.02, 0.9, k.front + 0.02, 0.1, 0.1, 0.055)), k.trim, { detail: 90 });
    k.add('lock', op.blend(0.02, sd.box(k.w + 0.02, 0.9, 0, 0.05, 0.11, k.front * 0.75, 0.03), sd.box(k.w - 0.07, 0.9, k.front + 0.005, 0.1, 0.05, 0.022, 0.015)), 'iron', { detail: 85 });
    k.add('keyhole', op.union(sd.sphere(k.w + 0.065, 0.93, 0, 0.026), sd.capsule([k.w + 0.065, 0.93, 0], [k.w + 0.065, 0.86, 0], 0.012, 0.02)), 'ink', { detail: 150, lumps: 0 });
    corners(k, 'iron'); bookMounts(k, [0.02, 0.9], 0.2); k.mounts.run = [[-0.5, 0.72, 1], [-0.2, 0.7, 1], [0.14, 0.7, 1], [0.5, 0.72, 1]];
  },
  (k) => { // Book: small, cloth-bound, loved
    book(k, { w: 0.46, h: 0.66, t: 0.13, cover: 'moss', page: 'cotton', spine: 0, skin: (x, y, z) => 0.008 * P.weave(x, y, 0.036), round: 0.05 });
    const leaf = op.union(sheet(outline(curve([[0, -0.13], [0.09, 0], [0.05, 0.12], [0, 0.2], [-0.05, 0.12], [-0.09, 0]], 6, true)), 0.014, 0.012));
    k.add('leaf', turn(cut(leaf, op.union(sd.capsule([0, -0.12, 0.02], [0, 0.16, 0.02], 0.008), ...[-0.03, 0.03, 0.09].map((y) => mirrorX(sd.capsule([0, y, 0.02], [0.06, y + 0.05, 0.02], 0.006)))), 0.008), { z: -0.35 }, [0.02, 0.88, k.front + 0.012]), 'buff', { detail: 150, lumps: 0.6 });
    k.add('frame', sheet((x, y) => abs(sd.box(0.03, 0.8, 0, 0.34, 0.52, 1, 0.05)(x, y, 0)) - 0.008, 0.012, 0.008, k.front), k.trim, { detail: 105 });
    k.add('bookmark', ribbon([[0.02, 1.4, 0.0], [0.04, 1.5, 0.05], [0.07, 1.47, 0.16], [0.07, 1.36, 0.2]], 0.034), 'madder', { detail: 110 });
    bookMounts(k, [0.02, 0.5], 0.16); k.mounts.runSize = 0.1;
  },
];

function sheetRing(R, h, t) { return (x, y, z) => { const a = abs(hypot(x, z) - R) - t, b = abs(y) - h; return min(max(a, b), 0) + hypot(max(a, 0), max(b, 0)) - 0.012; }; }
/** A flat ribbon along a path, w wide across x. */
export function ribbon(pts, w, t = 0.011) { const c = curve(pts, 6); return (x, y, z) => { let d = 9; for (let i = 1; i < c.length; i++) { const a = c[i - 1], b = c[i], ey = b[1] - a[1], ez = b[2] - a[2], ex = b[0] - a[0], s = clamp(((y - a[1]) * ey + (z - a[2]) * ez) / (ey * ey + ez * ez || 1e-9)), dx = max(0, abs(x - a[0] - ex * s) - w), q = hypot(dx, y - a[1] - ey * s, z - a[2] - ez * s); d = min(d, q); } return d - t; }; }

/** A real book: boards, a rounded back, and a block of leaves you can see the edges of. Stands on its tail. */
function book(k, { w, h, t, cover, page, spine, boards = 0.04, skin = null, round = 0.03, gather = 0, dark }) {
  const y = h, front = t + boards, W = w;
  Object.assign(k, { front: front + 0.004, w: W, h: y, bt: t });
  const board = (z) => sd.box(0, y, z, W, h - 0.02, boards * 0.85, round * 0.7), back = (x, yy, z) => { const dx = (x + W - 0.03) / 0.13, dz = z / front, r = hypot(dx, dz); const a = (abs(r - 1) - 0.0) * 0.12 - 0.026; return max(a, x + W - 0.05, abs(yy - y) - h + 0.035); };
  let shell = op.union(board(t + boards * 0.2), board(-t - boards * 0.2), back);
  if (spine) shell = op.blend(0.02, shell, ...Array.from({ length: spine }, (_, i) => { const yy = lerp(0.28, 2 * h - 0.28, spine === 1 ? 0.5 : i / (spine - 1)); return (x, a, z) => max(hypot((hypot((x + W - 0.03) / 0.15, z / (front + 0.015)) - 1) * 0.14, a - yy) - 0.036, x + W - 0.03); }));
  k.add('cover', skin ? press(shell, skin) : shell, k.dyed ?? cover, { detail: 74, lumps: 0.9, dents: 3, flats: 0 });
  const leaves = (x, a, z) => { const g = gather ? 0.018 * smooth01(0.6, 1, abs(cos(z / t * PI * gather / 2))) : 0; return -0.012 * abs(sin(z * 95 + 2 * noise3(x * 3, a * 3, z * 2))) - g; };
  const block = (x, a, z) => { const c = 0.05 * (1 - (z / t) ** 2); return sd.box(-0.03 + c * 0, y, 0, W - 0.05 - c * 0.6, h - 0.075, t - 0.004, 0.012)(x, a, z); };
  k.add('leaves', press(block, leaves), page, { detail: 96, lumps: 0.4, dents: 0, paint: (x, a, z) => knead(page, 'oak', 0.12 + 0.3 * (1 - abs(sin(z * 95 + 2 * noise3(x * 3, a * 3, z * 2))))) });
  k.add('bands', op.union(...[0.09, 2 * h - 0.09].map((yy) => sd.capsule([-W + 0.0, yy, -t * 0.8], [-W + 0.0, yy, t * 0.8], 0.026))), 'madder', { detail: 100 });
}
function corners(k, clay, spiky) { const tri = outline([[0, 0], [0.2, 0], [0.05, 0.05], [0, 0.2]]); const c = sheet(tri, k.front + 0.012, 0.014);
  const one = spiky ? op.blend(0.02, c, sd.capsule([0.05, 0.05, k.front], [0.03, 0.03, k.front + 0.09], 0.035, 0.012)) : op.union(c, sd.sphere(0.055, 0.055, k.front + 0.015, 0.026));
  k.add('corners', one, clay, { detail: 78, copies: [{ at: [k.w + 0.012, 2 * k.h - 0.008, 0], rot: [0, 0, PI] }, { at: [k.w + 0.012, 0.008, 0], rot: [0, 0, PI / 2] }] }); }
function bookMounts(k, [x, y], size) { const { w, h, front: f } = k, a = 2 * h;
  k.mounts = { emblem: { from: [x, y, 1], level: true, size }, relic: { from: [0, 3, 0], dir: [0, -1, 0], up: [0, 0, 1], stand: true, size: 0.4 },
    band: [[[-w + 0.12, a - 0.1, f], [0, a - 0.1, f], [w - 0.24, a - 0.1, f]], [[-w + 0.12, 0.1, f], [0, 0.1, f], [w - 0.24, 0.1, f]]], bandSize: 0.075, run: [[w - 0.1, 0.3, f], [w - 0.08, h * 0.8, f], [w - 0.1, h * 1.3, f], [w - 0.1, a - 0.28, f]], runSize: 0.12,
    flank: [{ from: [w - 0.06, 3, 0], dir: [0, -1, 0] }, { from: [-w + 0.08, 3, 0], dir: [0, -1, 0] }], flankSize: 0.19, seam: [[-w + 0.1, a - 0.25, f], [-0.2, a - 0.42, f], [-0.28, h, f], [0, h * 0.7, f], [-0.1, 0.4, f], [0.1, 0.12, f]], tally: [[-w + 0.075, 0.24, f], [-w + 0.075, a - 0.24, f]], seal: { from: [w - 0.17, 0.2, 1], size: 0.1 } };
}
