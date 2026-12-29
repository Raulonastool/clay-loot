// Things that come in twos: fifteen pairs of footwear and fifteen pairs of gloves. One is sculpted; its fellow
// is the same clay turned over, as a cobbler's lasts are.
import { sd, op, noise3, TAU, clamp, lerp, smooth01, curve, oval, rope, twist, outline, sheet, flat, mirrorX, around, petals, balls, cut, turn, press, P } from '../shapes.js';
import { knead } from '../clays.js';
const { sin, cos, abs, hypot, PI, max, min } = Math;
const G = (k) => (k.trim === 'brass' ? 'gold' : k.trim);

/** Everything added inside is modelled once, about its own middle, and set down twice. */
function two(k, gap, splay, make, lean = 0) {
  const sides = [1, -1].map((s) => ({ s, m: { at: [gap * s, 0, 0], rot: [0, splay * s, lean * s], scale: [s, 1, 1] } }));
  make((name, shape, clay, { shapeAt: p, ...o } = {}) => { let f = shape; if (p) { const [x, y, z] = p.rot ?? [0, 0, 0], n = p.scale ?? 1; f = turn(n === 1 ? f : op.scale(f, n, n, n), { x, y, z }, p.at); }
    k.add(name, f, clay, { ...o, copies: sides.map((e) => e.m) }); });
}
const march = (f, from, dir) => { const p = from.slice(), l = hypot(...dir); for (let i = 0; i < 80; i++) { const d = f(...p); if (d < 0.003) break; for (let a = 0; a < 3; a++) p[a] += dir[a] / l * d * 0.8; } return p; };
/** Ring round the leg or wrist. */
const round = (f, y, lift = 0, { x = 0, z = 0, from = 0, to = TAU, n = 22 } = {}) => Array.from({ length: n + 1 }, (_, i) => { const a = lerp(from, to, i / n), p = march(f, [x + sin(a), y, z + cos(a)], [-sin(a), 0, -cos(a)]); return [p[0] + sin(a) * lift, y, p[2] + cos(a) * lift]; });
const lay = (f, pts, r, lift = 0, r1 = r) => rope(pts.map(([x, y]) => { const p = march(f, [x, y, 1.3], [0, 0, -1]); return [p[0], p[1], p[2] + lift]; }), r, r1, 3);

// ---------------------------------------------------------------- feet
const SOLE = (g = 0) => outline(curve([[0, 0.56 + g], [0.12 + g * 0.8, 0.5 + g * 0.6], [0.16 + g, 0.3], [0.11 + g, 0.05], [0.12 + g, -0.14], [0, -0.23 - g], [-0.12 - g, -0.14], [-0.115 - g, 0.05], [-0.18 - g, 0.3], [-0.13 - g * 0.8, 0.49 + g * 0.6]], 5, true));
const slab = (f2, y0, y1, r = 0.02) => { const s = sheet(f2, (y1 - y0) / 2, r); return (x, y, z) => s(x, z, y - (y0 + y1) / 2); };
/** A boot about a last: toe towards +z. Returns the outer form; `open` hollows it. */
function last({ h = 0.9, leg = 0.17, top = leg, toe = 0, point = 0, base = 0.06, calf = 0.0 } = {}) {
  const ys = base + 0.12, zl = -0.08, parts = [sd.ellipsoid(-0.015, ys + 0.0, 0.33, 0.155 - point * 0.1, 0.115, 0.23 + point), sd.capsule([-0.01, ys + 0.05, 0.22], [0, ys + 0.18, 0.0], 0.115, 0.15), sd.ellipsoid(0, ys + 0.02, -0.08, 0.125, 0.14, 0.145), sd.capsule([0, ys + 0.1, zl], [0, h * 0.62, zl - calf], leg * 0.88, leg), sd.capsule([0, h * 0.6, zl - calf], [0, h + 0.1, zl], leg, top)];
  if (toe) parts.push(sd.coil(curve([[-0.01, ys - 0.02, 0.45], [-0.01, ys + 0.0, 0.6], [-0.01, ys + toe * 0.6, 0.7], [-0.01, ys + toe, 0.62]], 6), 0.085, 0.022));
  const f = op.blend(0.09, ...parts); return (x, y, z) => max(f(x, y, z), base - y);
}
const open = (f, h, t = 0.06, dip = 0) => (x, y, z) => { const top = y - h + dip * z - 4 * max(0, z - 0.24); return max(f(x, y, z), top, -max(f(x, y, z) + t, 0.24 - y)); };
/** Marks for a pair. y0..h is the leg, zf the front of the shin. */
function shod(k, h, o = {}) { const y = h * 0.72, g = 0.27;
  k.mounts = { emblem: { from: [g, y, 1.6], size: h < 0.55 ? 0.085 : 0.115, twin: true }, relic: { from: [g, 3, -0.09], dir: [0, -1, 0], over: [0, 0.27, -0.36], stand: true, size: 0.42 },
    band: [1, -1].map((s) => oval(0.24, 0.24, h * 0.9, { n: 18 }).map((p) => [p[0] + g * s, p[1], p[2] - 0.08])), bandSize: 0.06, run: [[g - 0.09, h * 0.5, 0.5], [g + 0.06, h * 0.52, 0.5]], runSize: 0.09,
    flank: [{ from: [1.5, h * 0.62, -0.08], dir: [-1, 0, 0] }, { from: [-1.5, h * 0.62, -0.08], dir: [1, 0, 0] }], flankSize: 0.2,
    seam: [[-g - 0.05, h * 0.95, 0.4], [-g + 0.05, h * 0.8, 0.4], [-g - 0.03, h * 0.62, 0.4], [-g + 0.05, h * 0.46, 0.5], [-g - 0.02, 0.27, 0.6], [-g + 0.04, 0.2, 0.75]], tally: [[-g - 0.18, 0.13, 0.62], [-g + 0.12, 0.13, 0.75]], seal: { from: [1.5, 0.22, 0.12], dir: [-1, 0, 0], size: 0.08 }, ...o }; }
const claws = (n, l, r = 0.045, y = 0.12) => op.union(...Array.from({ length: n }, (_, i) => { const x = lerp(-0.12, 0.09, i / (n - 1)), z = 0.5 - 2.2 * (x + 0.015) ** 2; return rope([[x, y + 0.03, z - 0.03], [x * 1.15, y + 0.03, z + l * 0.55], [x * 1.2, 0.03, z + l]], r, 0.009); }));
const winglet = op.union(...[0, 1, 2, 3].map((i) => { const a = 0.35 + i * 0.36, l = 0.34 - i * 0.05; return rope([[0, 0, 0], [-sin(a) * l * 0.55, cos(a) * l * 0.55 + 0.03, 0.01 * i], [-sin(a) * l, cos(a) * l + 0.05, 0.012 * i]], 0.034, 0.018); }), sd.sphere(-0.01, 0.01, 0.02, 0.05));
const wing = { at: [0.15, 0.34, -0.1], rot: [0, PI / 2, 0] };
const boot = (k, make, gap = 0.27, splay = 0.13) => two(k, gap, splay, make);

export const FOOT = [
  function holyGreaves(k) {
    const h = 1.0, f = last({ h, leg: 0.16, top: 0.2 }), s = press(f, (x, y, z) => (z > 0.02 ? 0.03 * smooth01(0.07, 0, abs(x)) * smooth01(0.3, 0.5, y) : 0));
    boot(k, (add) => {
      add('greave', open(s, h, 0.06, -0.5), 'chalkw', { detail: 76, lumps: 0.5, material: { shine: 0.9, grip: 0.3 } });
      add('lames', op.union(...[0.18, 0.28, 0.38].map((z, i) => op.intersect(op.inflate(f, 0.022), (x, y, q) => max(abs(q - z - (y - 0.2) * 0.35) - 0.035, 0.09 - y)))), 'silver', { detail: 92, lumps: 0.5 });
      add('gilding', op.union(rope(round(f, 0.32, 0.01, { z: -0.06 }), 0.028), lay(s, [[0, 0.42], [0, 0.62], [0, 0.84]], 0.026, 0.004), lay(s, [[-0.09, 0.72], [0.09, 0.72]], 0.024, 0.008)), G(k), { detail: 92 });
      add('sole', slab(SOLE(0.015), 0.0, 0.075), 'gold', { detail: 78 });
      add('wings', winglet, 'silver', { ...{}, detail: 100, shapeAt: wing });
      add('knee', op.union(sd.ellipsoid(0, 0.95, 0.13, 0.07, 0.07, 0.05), ...Array.from({ length: 11 }, (_, i) => i / 11 * TAU).map((a) => sd.capsule([sin(a) * 0.06, 0.95 + cos(a) * 0.06, 0.13], [sin(a) * 0.135, 0.95 + cos(a) * 0.135, 0.125], 0.022, 0.008))), 'gold', { detail: 96 });
    });
    shod(k, h, { emblem: { from: [0.27, 0.86, 1.6], size: 0.1, twin: true } });
  },
  function ornateGreaves(k) {
    const h = 1.0, f = last({ h, leg: 0.165, top: 0.2, point: 0.08 });
    const curl = (s, x0, y0, r) => { const p = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * 1.3 * TAU, q = r * (1 - i / 17); p.push([s * (x0 + sin(a) * q), y0 + cos(a) * q]); } return p; };
    boot(k, (add) => {
      add('greave', open(f, h, 0.06, -0.3), 'lapis', { detail: 72, lumps: 0.6, material: { shine: 0.9 } });
      add('scrolls', op.union(...[1, -1].flatMap((s) => [lay(f, curl(s, 0.07, 0.74, 0.055), 0.016, 0.006), lay(f, curl(s, 0.065, 0.54, 0.045), 0.014, 0.006)]), lay(f, [[0, 0.42], [0, 0.9]], 0.016, 0.006)), G(k), { detail: 110 });
      add('rims', op.union(rope(round(f, 0.96, 0.004, { z: -0.08 }), 0.034), rope(round(f, 0.33, 0.012, { z: -0.06 }), 0.03), slab(SOLE(0.018), 0, 0.075)), 'gold', { detail: 84 });
      add('fan', press(turn(sheet((x, y) => max(hypot(x, y) - 0.17, -y - 0.03), 0.024, 0.02), { x: -0.12 }, [0, 0.92, 0.155]), (x, y) => 0.016 * abs(cos(Math.atan2(x, y - 0.9) * 7))), 'gold', { detail: 96 });
      add('jewels', op.union(sd.ellipsoid(0, 0.95, 0.19, 0.036, 0.046, 0.03), sd.sphere(-0.01, 0.31, 0.29, 0.036), sd.sphere(-0.01, 0.225, 0.47, 0.03)), 'ruby', { detail: 125, lumps: 0, dents: 0 });
    });
    shod(k, h, { emblem: { from: [0.27, 0.64, 1.6], size: 0.1, twin: true } });
  },
  function greaves(k) {
    const h = 1.0, f = last({ h, leg: 0.165, top: 0.19 }), sh = press(f, (x, y, z) => { const v = (y * 6) % 1; return (y > 0.36 && z > -0.02 ? 0.034 * smooth01(0.1, 0, abs(x)) : 0) + (y > 0.32 ? 0 : 0.0 * v); });
    boot(k, (add) => {
      add('shin', open(sh, h, 0.06, -0.35), 'steel', { detail: 74, lumps: 0.8, dents: 4 });
      add('lames', op.union(...[0.08, 0.17, 0.26, 0.35, 0.44].map((z, i) => op.intersect(op.inflate(f, 0.03 - i * 0.003), (x, y, q) => max(abs(q - z - (y - 0.2) * 0.5) - 0.042, 0.08 - y)))), 'steel', { detail: 90, lumps: 0.6 });
      add('knee', op.blend(0.03, sd.ellipsoid(0, 0.98, 0.07, 0.17, 0.13, 0.12), sheet((x, y) => hypot(x - 0.19, (y - 0.97) * 0.9) - 0.085, 0.022, 0.018, 0.02)), 'iron', { detail: 82 });
      add('straps', op.union(rope(round(f, 0.5, 0.008, { z: -0.08, from: 1.2, to: TAU - 1.2 }), 0.03), rope(round(f, 0.78, 0.008, { z: -0.08, from: 1.2, to: TAU - 1.2 }), 0.03)), 'strap', { detail: 82 });
      add('rivets', op.union(...[0.42, 0.58, 0.74].map((y) => sd.sphere(...march(f, [0.7, y, 0.09], [-0.8, 0, -0.25]), 0.022)), sd.sphere(0, 1.0, 0.19, 0.034)), k.trim, { detail: 120 });
      add('sole', slab(SOLE(0.012), 0, 0.07), 'strap', { detail: 74 });
    });
    shod(k, h);
  },
  function chainBoots(k) {
    const h = 0.86, f = last({ h, leg: 0.175, top: 0.2 }), pt = (x, y, z) => P.chain(y > 0.3 ? Math.atan2(x, z + 0.08) * 0.17 : x, y > 0.3 ? y : z - y, 0.078), c = (x, y, z) => knead('ink', 'steel', smooth01(0.04, 0.58, pt(x, y, z)));
    boot(k, (add) => {
      add('mail', press(open(f, h), (x, y, z) => 0.028 * pt(x, y, z)), 'steel', { detail: 122, lumps: 0.4, dents: 0, paint: c });
      add('cuff', op.union(rope(round(f, h - 0.01, 0.0, { z: -0.08 }), 0.045), rope(round(f, 0.33, 0.016, { z: -0.06 }), 0.036)), 'hardleather', { detail: 80 });
      add('buckle', op.union(turn(sd.torus(0, 0, 0, 0.055, 0.017), { x: PI / 2 }, [0.02, 0.33, 0.19])), k.trim, { detail: 115 });
      add('toe', op.intersect(op.inflate(f, 0.05), (x, y, z) => max(0.4 + 0.5 * x * x - z, 0.07 - y)), 'iron', { detail: 86 });
      add('sole', slab(SOLE(0.02), 0, 0.085), 'strap', { detail: 74 });
    });
    shod(k, h);
  },
  function heavyBoots(k) {
    const h = 0.8, f = last({ h, leg: 0.2, top: 0.215, base: 0.13 });
    boot(k, (add) => {
      add('boot', open(f, h, 0.075), 'umber', { detail: 66, lumps: 1.5, dents: 6 });
      add('sole', op.union(slab(SOLE(0.045), 0.05, 0.155, 0.03), op.intersect(slab(SOLE(0.045), 0, 0.1, 0.02), (x, y, z) => abs(z - 0.09) * -1 + 0.075)), 'ink', { detail: 72, lumps: 1.3 });
      add('cap', op.intersect(op.inflate(f, 0.036), (x, y, z) => max(0.31 + (y - 0.2) * 0.4 - z, 0.13 - y)), 'iron', { detail: 78, lumps: 1.2, dents: 4 });
      add('straps', op.union(...[0.4, 0.62].map((y) => { const s = op.inflate(f, 0.03); return (x, a, z) => max(s(x, a, z), abs(a - y) - 0.052) - 0.006; })), 'strap', { detail: 78 });
      add('buckles', op.union(...[0.4, 0.62].map((y) => { const z = march(f, [0.06, y, 1.2], [0, 0, -1])[2] + 0.045; return op.union(sheet((x, a) => abs(max(abs(x - 0.06) - 0.055, abs(a - y) - 0.062)) - 0.013, 0.02, 0.012, z), sd.capsule([0.01, y, z], [0.12, y, z + 0.015], 0.013)); })), k.trim, { detail: 115 });
      add('nails', op.union(...Array.from({ length: 9 }, (_, i) => { const a = -1.6 + i * 0.4, x = sin(a) * 0.19 - 0.01, z = 0.33 + cos(a) * 0.26; return sd.sphere(x, 0.105, z, 0.025); })), 'steel', { detail: 110, lumps: 0 });
      add('roll', rope(round(f, h - 0.01, -0.005, { z: -0.08 }), 0.058), 'wool', { detail: 70, lumps: 1.8 });
    }, 0.3);
    shod(k, h, { emblem: { from: [0.27, 0.51, 1.6], size: 0.095, twin: true } });
  },
  function demonhideBoots(k) {
    const h = 0.88, f = last({ h, leg: 0.17, top: 0.2, calf: 0.03 }), pt = (x, y, z) => P.hide(x, y, z, 0.13);
    boot(k, (add) => {
      add('hide', press(open(f, h, 0.06, 0.4), (x, y, z) => 0.024 * pt(x, y, z)), 'demon', { detail: 88, lumps: 1.5, paint: (x, y, z) => knead('demondark', 'demon', smooth01(0.05, 0.8, pt(x, y, z))) });
      add('claws', claws(4, 0.24, 0.056), k.trim === 'brass' ? 'horn' : k.trim, { detail: 92 });
      add('spurs', op.union(rope([[0, 0.24, -0.2], [0, 0.3, -0.36], [0, 0.44, -0.42]], 0.06, 0.01), rope([[0, 0.5, -0.24], [0, 0.58, -0.36], [0, 0.7, -0.38]], 0.046, 0.01), rope([[0.14, 0.76, -0.1], [0.29, 0.86, -0.12], [0.31, 1.04, -0.12]], 0.05, 0.01)), 'horn', { detail: 84 });
      add('eye', sd.sphere(0, 0.5, 0.105, 0.062), 'amber', { detail: 110, lumps: 0, dents: 0 });
      add('pupil', sd.ellipsoid(0, 0.5, 0.162, 0.011, 0.04, 0.012), 'ink', { detail: 150, lumps: 0, dents: 0 });
      add('lids', op.union(rope([[-0.095, 0.5, 0.09], [0, 0.565, 0.145], [0.095, 0.5, 0.09]], 0.027), rope([[-0.095, 0.5, 0.09], [0, 0.435, 0.145], [0.095, 0.5, 0.09]], 0.027)), 'demondark', { detail: 105 });
      add('sole', slab(SOLE(0.0), 0, 0.07), 'demondark', { detail: 74, lumps: 1.5 });
    });
    shod(k, h, { emblem: { from: [0.27, 0.72, 1.6], size: 0.085, twin: true }, run: [[0.2, 0.31, 0.6], [0.32, 0.31, 0.6]] });
  },
  function dragonskinBoots(k) {
    const h = 0.9, f = last({ h, leg: 0.17, top: 0.2 }), pt = (x, y, z) => P.scales(y > 0.32 ? Math.atan2(x, z + 0.08) * 0.17 : x, y > 0.32 ? y : 0.3 - z + y, 0.088);
    boot(k, (add) => {
      add('scales', press(open(f, h, 0.06, -0.5), (x, y, z) => 0.03 * pt(x, y, z)), 'dragon', { detail: 108, paint: (x, y, z) => knead('dragondark', 'dragon', smooth01(0, 0.75, pt(x, y, z))) });
      add('claws', claws(3, 0.22, 0.06), k.trim === 'brass' ? 'bone' : k.trim, { detail: 92 });
      add('belly', op.intersect(press(op.inflate(f, 0.02), (x, y) => 0.024 * (1 - ((y * 11) % 1 + 1) % 1)), (x, y, z) => max(abs(x) - 0.062, 0.36 - y, y - h + 0.03, -z)), 'dragonbelly', { detail: 96 });
      add('fins', op.union(...[0.36, 0.5, 0.64, 0.78].map((y, i) => sd.capsule([0, y, -0.23], [0, y + 0.1, -0.38 + i * 0.015], 0.052, 0.01)), ...[1, -1].map((s) => sd.capsule([s * 0.17, h - 0.04, -0.05], [s * 0.28, h + 0.13, -0.09], 0.05, 0.01))), 'dragondark', { detail: 88 });
      add('sole', slab(SOLE(0.005), 0, 0.07), 'dragondark', { detail: 74 });
    });
    shod(k, h);
  },
  function studdedBoots(k) {
    const h = 0.86, f = last({ h, leg: 0.175, top: 0.2 }), st = []; for (let j = 0; j < 5; j++) for (let i = 0; i < 9; i++) { const a = (i + (j & 1) / 2) / 9 * TAU, y = 0.36 + j * 0.095; st.push(march(f, [sin(a), y, -0.08 + cos(a)], [-sin(a), 0, -cos(a)])); } for (const [x, z] of [[-0.07, 0.38], [0.05, 0.38], [-0.01, 0.46], [-0.01, 0.3], [0.09, 0.28], [-0.11, 0.28]]) st.push(march(f, [x, 1, z], [0, -1, 0]));
    boot(k, (add) => {
      add('boot', open(f, h), 'leather', { detail: 68, lumps: 1.2 });
      add('studs', balls(st, 0.03), 'steel', { detail: 92, lumps: 0.2, dents: 0 });
      add('cuff', (x, y, z) => { const d = f(x, y, z); return max(d - 0.03, abs(y - h + 0.06) - 0.06, -d - 0.05); }, 'hardleather', { detail: 76 });
      add('strap', op.union(rope(round(f, 0.3, 0.012, { z: -0.05 }), 0.032)), 'strap', { detail: 82 });
      add('ring', turn(sd.torus(0, 0, 0, 0.055, 0.017), { z: PI / 2 }, [0.18, 0.3, -0.04]), k.trim, { detail: 115 });
      add('sole', op.union(slab(SOLE(0.022), 0.02, 0.085), sd.box(0, 0.035, -0.11, 0.12, 0.035, 0.1, 0.02)), 'strap', { detail: 76 });
    });
    shod(k, h);
  },
  function hardLeatherBoots(k) {
    const h = 0.94, f = last({ h, leg: 0.17, top: 0.21 }), s = press(f, (x, y) => (y > 0.38 ? 0.036 * (1 - (((y - 0.38) * 5.4) % 1)) : 0));
    boot(k, (add) => {
      add('boot', open(s, h), 'hardleather', { detail: 78, lumps: 1, dents: 4 });
      add('rivets', op.union(...[0.42, 0.6, 0.79].flatMap((y) => [-0.55, 0.55].map((a) => { const p = march(s, [sin(a), y + 0.02, cos(a) - 0.08], [-sin(a), 0, -cos(a)]); return sd.sphere(...p, 0.025); }))), k.trim, { detail: 115, lumps: 0 });
      add('vamp', op.intersect(op.inflate(f, 0.022), (x, y, z) => max(abs(z - 0.27 - (y - 0.15) * 0.3) - 0.07, 0.07 - y)), 'strap', { detail: 86 });
      add('toe', op.intersect(op.inflate(f, 0.018), (x, y, z) => max(0.43 - z, 0.07 - y)), 'strap', { detail: 86 });
      add('sole', op.union(slab(SOLE(0.022), 0.03, 0.09), sd.box(0, 0.04, -0.11, 0.125, 0.04, 0.1, 0.02)), 'ink', { detail: 76 });
    });
    shod(k, h, { emblem: { from: [0.27, 0.68, 1.6], size: 0.11, twin: true } });
  },
  function leatherBoots(k) {
    const h = 0.8, f0 = last({ h, leg: 0.165, top: 0.19 }), f = press(f0, (x, y, z) => 0.022 * sin(y * 34 + 2 * sin(Math.atan2(x, z) * 2)) * smooth01(0.3, 0.38, y) * smooth01(0.66, 0.5, y));
    boot(k, (add) => {
      add('boot', open(f, h), 'leather', { detail: 72, lumps: 1.5, dents: 5 });
      add('cuff', press(op.intersect(op.inflate(f0, 0.05), (x, y, z) => max(abs(y - h + 0.09) - 0.1 - 0.02 * sin(Math.atan2(x, z) * 3), -(f0(x, y, z) + 0.05))), (x, y, z) => 0.008 * noise3(x * 14, y * 14, z * 14)), 'tan', { detail: 76, lumps: 1.5 });
      const cr = [0.36, 0.29, 0.22, 0.14], pz = (x, z) => march(f, [x, 0.75, z + 0.28], [0, -1, -0.62]); 
      add('laces', op.union(...cr.slice(1).map((y, i) => op.union(rope([pz(-0.05, cr[i]), pz(0.05, y)].map((p) => [p[0], p[1], p[2] + 0.012]), 0.014), rope([pz(0.05, cr[i]), pz(-0.05, y)].map((p) => [p[0], p[1], p[2] + 0.02]), 0.014)))), k.trim === 'brass' ? 'buff' : k.trim, { detail: 115 });
      add('sole', op.union(slab(SOLE(0.018), 0.02, 0.08), sd.box(0, 0.03, -0.11, 0.115, 0.03, 0.095, 0.02)), 'strap', { detail: 76, lumps: 1.4 });
    });
    shod(k, h, { emblem: { from: [0.27, 0.71, 1.6], size: 0.1, twin: true } });
  },
  function divineSlippers(k) {
    const h = 0.36, f = last({ h, leg: 0.15, top: 0.17, toe: 0.22, base: 0.05 });
    boot(k, (add) => {
      add('slipper', open(f, h, 0.05, 0.3), 'divine', { detail: 78, lumps: 0.5 });
      add('piping', op.union(rope(round(f, h - 0.02, 0.0, { z: -0.06 }).map((p) => [p[0], p[1] - p[2] * 0.3, p[2]]), 0.028), slab(SOLE(0.004), 0, 0.055)), 'gold', { detail: 84 });
      add('wings', winglet, 'chalkw', { detail: 104, shapeAt: { at: [0.13, 0.26, -0.12], rot: [0, PI / 2, 0], scale: 1.15 } });
      add('star', petals(sd.capsule([0, 0, 0], [0, 0.075, 0], 0.026, 0.008), 5), G(k), { detail: 120, shapeAt: { at: [-0.01, 0.3, 0.33], rot: [-0.9, 0, 0] } });
      add('pearl', sd.sphere(-0.01, 0.4, 0.61, 0.046), 'pearl', { detail: 110, lumps: 0, dents: 0 });
    }, 0.25);
    shod(k, h, low);
  },
  function silkSlippers(k) {
    const h = 0.3, f = last({ h, leg: 0.15, top: 0.17, toe: 0.12, point: 0.05, base: 0.05 });
    boot(k, (add) => {
      add('slipper', open(f, h, 0.05, 0.25), 'silk', { detail: 78, lumps: 0.4, paint: (x, y, z) => knead('silk', 'silkplum', smooth01(0.36, 0.48, z + 0.03 * sin(x * 60))) });
      add('piping', rope(round(f, h - 0.02, 0.0, { z: -0.06 }).map((p) => [p[0], p[1] - p[2] * 0.25, p[2]]), 0.028), 'silkrose', { detail: 88 });
      add('pompom', press(sd.sphere(-0.01, 0.33, 0.3, 0.088), (x, y, z) => 0.03 * abs(noise3(x * 34, y * 34, z * 34))), k.trim === 'brass' ? 'silkrose' : k.trim, { detail: 100, lumps: 1.2 });
      add('dots', op.union(...[[0.13, 0.16, 0.2], [0.14, 0.15, 0.06], [0.13, 0.16, -0.08], [-0.17, 0.16, 0.28], [-0.15, 0.16, 0.12]].map(([x, y, z]) => sd.sphere(...march(f, [x * 4, y, z], [-x, 0, 0]), 0.021))), 'brightsilk', { detail: 125, lumps: 0 });
      add('sole', slab(SOLE(0.004), 0, 0.055), 'brightsilk', { detail: 80 });
    }, 0.25);
    shod(k, h, low);
  },
  function woolShoes(k) {
    const h = 0.42, f = last({ h, leg: 0.165, top: 0.18, base: 0.05 }), pt = (x, y, z) => P.knit(y > 0.3 ? Math.atan2(x, z + 0.08) * 0.165 : x, y > 0.3 ? y : 0.3 - z + y, 0.066);
    boot(k, (add) => {
      add('knit', press(open(f, h, 0.055), (x, y, z) => 0.026 * pt(x, y, z)), 'wool', { detail: 112, lumps: 0.8, paint: (x, y, z) => knead(z > 0.38 ? 'madder' : 'wool', 'ink', 0.25 * (1 - pt(x, y, z))) });
      add('roll', press(rope(round(f, h, 0.0, { z: -0.08 }), 0.066), (x, y, z) => 0.022 * abs(sin(Math.atan2(x, z + 0.08) * 17))), 'cotton', { detail: 90, lumps: 1.2 });
      add('button', cut(turn(sd.cylinder(0, 0, 0, 0.05, 0.017, 0.013), { x: 1.0 }, [0.0, 0.31, 0.17]), balls([[0.013, 0.325, 0.18], [-0.013, 0.325, 0.18]], 0.008), 0.004), k.trim === 'brass' ? 'oak' : k.trim, { detail: 140 });
      add('sole', slab(SOLE(0.012), 0, 0.06), 'buff', { detail: 76, lumps: 1.3 });
    }, 0.26);
    shod(k, h, low);
  },
  function linenShoes(k) {
    const h = 0.3, f = last({ h, leg: 0.15, top: 0.165, base: 0.07 });
    boot(k, (add) => {
      add('cloth', press(open(f, h, 0.05, 0.2), (x, y, z) => 0.01 * P.weave(x + z * 0.0, z + y, 0.04)), 'linen', { detail: 110, lumps: 1 });
      const ln = curve([[0, 0.56], [0.14, 0.49], [0.18, 0.3], [0.13, 0.05], [0.14, -0.14], [0, -0.24], [-0.14, -0.14], [-0.135, 0.05], [-0.2, 0.3], [-0.15, 0.48]], 3, true); ln.push(ln[0]);
      add('rope sole', op.union(twist(ln.map(([x, z]) => [x, 0.03, z]), 0.022, 22, 2, 0.018, 2), twist(ln.map(([x, z]) => [x, 0.085, z]), 0.022, 22, 2, 0.018, 2), slab(SOLE(-0.01), 0.01, 0.09)), 'buff', { detail: 100 });
      add('ties', op.union(rope(round(f, 0.27, 0.01, { z: -0.07 }), 0.022), rope([[-0.13, 0.17, 0.17], [-0.02, 0.29, 0.17], [0.13, 0.25, 0.02]], 0.022), rope([[0.12, 0.17, 0.17], [0.02, 0.3, 0.17], [-0.13, 0.25, 0.02]], 0.022), rope([[0, 0.29, 0.18], [0.08, 0.38, 0.22], [0.13, 0.31, 0.25], [0.01, 0.29, 0.19]], 0.018), rope([[0, 0.29, 0.18], [-0.08, 0.38, 0.22], [-0.13, 0.31, 0.25], [-0.01, 0.29, 0.19]], 0.018)), k.trim === 'brass' ? 'woad' : k.trim, { detail: 105 });
      add('toe', op.intersect(op.inflate(f, 0.012), (x, y, z) => max(0.42 - z, 0.08 - y)), 'cotton', { detail: 92 });
    }, 0.26);
    shod(k, h, low);
  },
  function shoes(k) {
    const h = 0.32, f = last({ h, leg: 0.155, top: 0.165, base: 0.07 });
    boot(k, (add) => {
      add('shoe', open(f, h, 0.05, 0.1), 'russet', { detail: 72, lumps: 1.6, dents: 6 });
      add('tongue', op.blend(0.02, turn(sheet(outline(curve([[-0.07, -0.1], [0.07, -0.1], [0.08, 0.1], [0, 0.14], [-0.08, 0.1]], 4, true)), 0.02, 0.016), { x: -0.55 }, [0, 0.33, 0.12])), 'umber', { detail: 88 });
      add('laces', op.union(...[0.15, 0.2, 0.25].map((z) => { const y = march(f, [0, 1, z], [0, -1, 0])[1] + 0.012; return rope([[-0.075, y - 0.02, z], [0, y, z], [0.075, y - 0.02, z]], 0.016); }), rope([[0, 0.31, 0.18], [0.08, 0.37, 0.22], [0.12, 0.29, 0.25], [0.01, 0.31, 0.19]], 0.016), rope([[0, 0.31, 0.18], [-0.08, 0.37, 0.22], [-0.12, 0.29, 0.25], [-0.01, 0.31, 0.19]], 0.016)), k.trim === 'brass' ? 'cotton' : k.trim, { detail: 120 });
      add('patch', op.intersect(op.inflate(f, 0.014), (x, y, z) => max(abs(z - 0.41) - 0.06, abs(x + 0.09) - 0.06, 0.13 - y)), 'moss', { detail: 100 });
      add('sole', op.union(slab(SOLE(0.022), 0.025, 0.085), sd.box(0, 0.035, -0.11, 0.125, 0.035, 0.1, 0.02)), 'umber', { detail: 74, lumps: 1.6 });
    }, 0.26);
    shod(k, h, low);
  },
];
const low = { emblem: { from: [0.27, 2, 0.4], dir: [0, -1, -0.15], up: [0, 0, -1], size: 0.09, twin: true }, relic: { from: [0, 0, 0], over: [0, 0.27, -0.45], stand: true, size: 0.42 }, bandSize: 0.052,
  band: [1, -1].map((s) => oval(0.24, 0.24, 0.2, { from: 0.9, to: TAU - 0.9, n: 14 }).map((p) => [p[0] + 0.26 * s, p[1], p[2] - 0.05])), run: [[0.2, 0.2, 0.7], [0.33, 0.2, 0.7]], flank: [{ from: [1.5, 0.2, -0.06], dir: [-1, 0, 0] }, { from: [-1.5, 0.2, -0.06], dir: [1, 0, 0] }], flankSize: 0.17,
  seam: [[-0.36, 0.28, 0.1], [-0.3, 0.27, 0.22], [-0.34, 0.24, 0.32], [-0.26, 0.22, 0.4], [-0.3, 0.16, 0.6]], tally: [[-0.42, 0.105, 0.6], [-0.14, 0.105, 0.75]], seal: { from: [1.5, 0.15, 0.2], dir: [-1, 0, 0], size: 0.07 } };

// ---------------------------------------------------------------- hands
/** An upright hand, its back to you. curl 0..1, spread, thick. */
export function hand({ curl = 0.2, spread = 1, thick = 1, wrist = 0.15, cuff = 0.2, base = 0.42, len = 1 } = {}) {
  const F = [[-0.155, 0.31, -0.13], [-0.053, 0.37, -0.04], [0.053, 0.35, 0.05], [0.15, 0.27, 0.15]].map(([x, l, s]) => { const L = l * len, p = [[x * 0.95, base + 0.33, 0.02]]; let a = 0; for (let i = 0; i < 3; i++) { a += curl * (0.35 + i * 0.45); const q = p[i], d = L * [0.42, 0.33, 0.28][i]; p.push([q[0] + sin(s * spread) * cos(a) * d, q[1] + cos(a) * d, q[2] - sin(a) * d]); } return p; });
  const T = [[-0.13, base + 0.08, 0.0], [-0.25, base + 0.17, 0.01], [-0.32, base + 0.31, -0.02 - curl * 0.06], [-0.33 + curl * 0.07, base + 0.41, -0.05 - curl * 0.12]];
  const r = 0.058 * thick, palm = op.blend(0.08, sd.box(0, base + 0.18, 0, 0.16, 0.15, 0.06 * thick, 0.055), sd.ellipsoid(-0.1, base + 0.13, -0.02, 0.1, 0.12, 0.08), sd.capsule([0, base, 0], [0, base - 0.12, 0], wrist * 0.95, wrist));
  const fingers = F.map((p) => rope(p, r, r * 0.86, 4)), thumb = rope(T, r * 1.15, r * 0.95, 4);
  const solid = op.blend(0.035, palm, thumb, ...fingers), arm = flat(sd.cone(0, 0, 0, cuff, wrist, base - 0.02), 1, 0.86), all = op.blend(0.05, solid, arm);
  return { F, T, r, base, solid, all, f: (skin = all) => (x, y, z) => max(skin(x, y, z), 0.005 - y, -max(all(x, y, z) + 0.055, y - base + 0.16)) }; }
/** Plates riding the finger bones. */
const knuckled = (H, w = 1.25, l = 0.44) => op.union(...H.F.concat([H.T.slice(1)]).flatMap((p) => p.slice(1).map((q, i) => { const a = p[i], m = a.map((v, e) => (v + q[e]) / 2), d = q.map((v, e) => v - a[e]), L = hypot(...d), u = d.map((v) => v / L * L * l); const c = sd.capsule([m[0] - u[0], m[1] - u[1], m[2] - u[2]], [m[0] + u[0], m[1] + u[1], m[2] + u[2]], H.r * w * 1.06, H.r * w * 0.88); return (x, y, z) => max(c(x, y, z), m[2] - 0.012 - z); })));
const tips = (H, l, r = 1, hook = 0.6) => op.union(...H.F.concat([H.T]).map((p) => { const a = p[p.length - 2], b = p[p.length - 1], d = b.map((v, e) => v - a[e]), L = hypot(...d), u = d.map((v) => v / L); return rope([b.map((v, e) => v - u[e] * 0.03), b.map((v, e) => v + u[e] * l * 0.55 + (e === 2 ? 0.02 : 0)), b.map((v, e) => v + u[e] * l + (e === 2 ? -l * hook : 0))], H.r * 0.86 * r, 0.008); }));
const gloves = (k, make, gap = 0.4, splay = -0.12) => two(k, gap, splay, make, -0.07);
function worn(k, o = {}) { const g = 0.4;
  k.mounts = { emblem: { from: [g + 0.02, 0.6, 1.6], size: 0.115, twin: true }, relic: { from: [0, 0, 0], over: [0, 0.27, -0.25], stand: true, size: 0.42 }, band: [1, -1].map((s) => oval(0.3, 0.3, 0.06, { n: 18 }).map((p) => [p[0] + g * s, p[1], p[2]])), bandSize: 0.062,
    run: [[g - 0.1, 0.25, 0.7], [g + 0.1, 0.25, 0.7]], runSize: 0.09, flank: [{ from: [1.6, 0.28, 0], dir: [-1, 0, 0] }, { from: [-1.6, 0.28, 0], dir: [1, 0, 0] }], flankSize: 0.19,
    seam: [[-g + 0.1, 0.74, 0.5], [-g + 0.03, 0.64, 0.5], [-g + 0.1, 0.55, 0.5], [-g, 0.44, 0.5], [-g + 0.06, 0.32, 0.5], [-g - 0.03, 0.2, 0.5]], tally: [[-g - 0.13, 0.13, 0.6], [-g + 0.13, 0.13, 0.6]], seal: { from: [g + 0.09, 0.15, 1.4], size: 0.08 }, ...o }; }
const cuffRing = (H, y, r, lift = 0) => rope(round(H.all, y, lift), r);

export const HAND = [
  function holyGauntlets(k) {
    const H = hand({ curl: 0.12, spread: 0.8, cuff: 0.25 });
    gloves(k, (add) => {
      add('glove', H.f(), 'chalkw', { detail: 76, lumps: 0.5, material: { shine: 0.9, grip: 0.3 } }); add('plates', knuckled(H), 'silver', { detail: 94, lumps: 0.4 });
      add('sun', op.union(petals(sd.capsule([0, 0.05, 0], [0, 0.125, 0], 0.022, 0.007), 12), sd.ellipsoid(0, 0, 0, 0.055, 0.055, 0.036)), G(k), { detail: 112, shapeAt: { at: [0.01, 0.6, 0.075] } });
      add('rims', op.union(cuffRing(H, 0.04, 0.034), cuffRing(H, 0.37, 0.026, 0.006)), 'gold', { detail: 86 });
      add('feathers', op.union(...[-2, -1, 0, 1, 2].map((i) => rope([[i * 0.05, 0.07, 0.2], [i * 0.065, 0.18, 0.2], [i * 0.058, 0.31 - abs(i) * 0.03, 0.17]], 0.026, 0.02))), 'silver', { detail: 104 });
    });
    worn(k, { emblem: { from: [0.42, 0.2, 1.6], size: 0.11, twin: true } });
  },
  function ornateGauntlets(k) {
    const H = hand({ curl: 0.2, cuff: 0.27 }), curl = (s, x0, y0, r) => { const p = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * 1.3 * TAU, q = r * (1 - i / 17); p.push([s * (x0 + sin(a) * q), y0 + cos(a) * q]); } return p; };
    gloves(k, (add) => {
      add('glove', H.f(), 'lapis', { detail: 74, lumps: 0.6, material: { shine: 0.9 } });
      add('filigree', op.union(...[1, -1].flatMap((s) => [lay(H.all, curl(s, 0.075, 0.6, 0.055), 0.015, 0.005), lay(H.all, curl(s, 0.085, 0.2, 0.06), 0.016, 0.005)]), lay(H.all, [[0, 0.1], [0, 0.34]], 0.017, 0.005)), G(k), { detail: 112 });
      add('rings', op.union(...H.F.flatMap((p) => [1, 2].map((i) => { const a = p[i - 1], b = p[i], m = b, d = Math.atan2(b[0] - a[0], b[1] - a[1]); return turn(sd.torus(0, 0, 0, H.r * 0.95, 0.018), { z: -d }, m); }))), 'gold', { detail: 104 });
      add('rims', op.union(twist(round(H.all, 0.04), 0.024, 16), cuffRing(H, 0.38, 0.03, 0.004)), 'gold', { detail: 86 });
      add('jewels', op.union(sd.ellipsoid(0, 0.62, 0.075, 0.036, 0.05, 0.03), ...H.F.map((p) => sd.sphere(p[0][0], p[0][1] + 0.02, 0.085, 0.024))), 'ruby', { detail: 130, lumps: 0, dents: 0 });
    });
    worn(k, { emblem: { from: [0.42, 0.49, 1.6], size: 0.095, twin: true } });
  },
  function gauntlets(k) {
    const H = hand({ curl: 0.3, thick: 1.05, cuff: 0.27 });
    gloves(k, (add) => {
      add('under', H.f(), 'hardleather', { detail: 66 }); add('plates', knuckled(H, 1.28), 'steel', { detail: 92, lumps: 0.7 });
      add('back', op.union(...[0.47, 0.56, 0.65, 0.73].map((y, i) => op.intersect(op.inflate(H.solid, 0.034 - i * 0.004), (x, a, z) => max(abs(a - y + 0.7 * x * x) - 0.054, -0.01 - z, abs(x - 0.0) - 0.19)))), 'steel', { detail: 86, lumps: 0.7 });
      add('cuff', (x, y, z) => { const f = H.all(x, y, z); return max(f - 0.03, -(f + 0.0), y - 0.36, 0.005 - y); }, 'steel', { detail: 80, dents: 4 });
      add('ridge', op.union(lay(H.all, [[0, 0.06], [0, 0.34]], 0.024, 0.03), cuffRing(H, 0.03, 0.034, 0.02)), 'iron', { detail: 88 });
      add('knuckles', op.union(...H.F.map((p) => op.blend(0.01, turn(sd.cone(0, 0, 0, 0.044, 0.01, 0.075), { x: PI / 2 }, [p[0][0], p[0][1] + 0.01, 0.075])))), k.trim, { detail: 110 });
      add('rivets', op.union(...[-0.14, 0.14].flatMap((x) => [0.1, 0.28].map((y) => { const p = march(H.all, [x, y, 1], [0, 0, -1]); return sd.sphere(p[0], p[1], p[2] + 0.032, 0.022); }))), k.trim, { detail: 120 });
    });
    worn(k, { emblem: { from: [0.42, 0.2, 1.6], size: 0.1, twin: true } });
  },
  function chainGloves(k) {
    const H = hand({ curl: 0.18, cuff: 0.24 }), pt = (x, y, z) => P.chain(y < 0.4 ? Math.atan2(x, z) * 0.19 : x, y, 0.07);
    gloves(k, (add) => {
      add('mail', press(H.f(), (x, y, z) => 0.025 * pt(x, y, z)), 'steel', { detail: 128, lumps: 0.3, dents: 0, paint: (x, y, z) => knead('ink', 'steel', smooth01(0.04, 0.58, pt(x, y, z))) });
      add('strap', op.union(cuffRing(H, 0.36, 0.034, 0.01), cuffRing(H, 0.03, 0.034, 0.006)), 'hardleather', { detail: 84 });
      add('buckle', op.union(sheet((x, y) => abs(max(abs(x), abs(y)) - 0.05) - 0.012, 0.018, 0.012), sd.capsule([-0.05, 0, 0.005], [0.05, 0, 0.018], 0.011)), k.trim, { detail: 125, shapeAt: { at: [0, 0.36, 0.175] } });
    });
    worn(k);
  },
  function heavyGloves(k) {
    const H = hand({ curl: 0.42, thick: 1.42, spread: 1.25, cuff: 0.27, wrist: 0.18, len: 0.85 });
    gloves(k, (add) => {
      add('glove', H.f(), 'umber', { detail: 68, lumps: 1.5, dents: 5 });
      add('bar', op.blend(0.02, rope([[-0.19, 0.74, 0.06], [-0.08, 0.78, 0.115], [0.08, 0.77, 0.115], [0.19, 0.72, 0.06]], 0.05), ...H.F.map((p) => sd.sphere(p[0][0] * 1.05, p[0][1] + 0.01, 0.125, 0.052))), k.trim === 'brass' ? 'iron' : k.trim, { detail: 92, lumps: 1 });
      add('pad', op.intersect(op.inflate(H.solid, 0.034), (x, y, z) => max(abs(y - 0.57) - 0.09, abs(x) - 0.13, -z)), 'hardleather', { detail: 86 });
      add('straps', op.union(...[0.13, 0.29].map((y) => (x, a, z) => max(H.all(x, a, z) - 0.03, abs(a - y) - 0.045) - 0.006)), 'strap', { detail: 80 });
      add('buckles', op.union(...[0.13, 0.29].map((y) => { const z = march(H.all, [0.05, y, 1], [0, 0, -1])[2] + 0.045; return sheet((x, a) => abs(max(abs(x - 0.05), abs(a - y)) - 0.054) - 0.013, 0.018, 0.012, z); })), 'iron', { detail: 120 });
      add('lining', cuffRing(H, 0.03, 0.05), 'wool', { detail: 76, lumps: 1.8 });
    }, 0.42);
    worn(k, { emblem: { from: [0.44, 0.58, 1.6], size: 0.095, twin: true } });
  },
  function demonsHands(k) {
    const H = hand({ curl: 0.34, spread: 2.1, thick: 0.95, len: 1.15, cuff: 0.22 }), pt = (x, y, z) => P.hide(x, y, z, 0.12);
    gloves(k, (add) => {
      add('hand', press(H.f(), (x, y, z) => 0.022 * pt(x, y, z) + 0.022 * smooth01(0.028, 0, abs(((x * 9.4 + 0.5) % 1 + 1) % 1 - 0.5) / 9) * smooth01(0.46, 0.6, y) * smooth01(0.8, 0.7, y) * (z > 0 ? 1 : 0)), 'demon', { detail: 92, lumps: 1.5, paint: (x, y, z) => knead('demondark', 'demon', smooth01(0.05, 0.75, pt(x, y, z)) * smooth01(1.2, 0.7, y)) });
      add('talons', tips(H, 0.2, 1.05, 0.7), k.trim === 'brass' ? 'horn' : k.trim, { detail: 92 });
      add('spurs', op.union(...H.F.map((p) => rope([[p[0][0], p[0][1] - 0.01, 0.05], [p[0][0], p[0][1] + 0.03, 0.13], [p[0][0], p[0][1] + 0.1, 0.14]], 0.034, 0.007)), rope([[0.16, 0.2, -0.02], [0.3, 0.26, -0.03], [0.34, 0.42, -0.03]], 0.05, 0.009)), 'horn', { detail: 96 });
      add('eye', sd.sphere(0.0, 0.57, 0.06, 0.055), 'amber', { detail: 115, lumps: 0, dents: 0 }); add('pupil', sd.ellipsoid(0, 0.57, 0.112, 0.01, 0.036, 0.01), 'ink', { detail: 160, lumps: 0, dents: 0 });
      add('lids', op.union(rope([[-0.09, 0.57, 0.065], [0, 0.628, 0.1], [0.09, 0.57, 0.065]], 0.024), rope([[-0.09, 0.57, 0.065], [0, 0.512, 0.1], [0.09, 0.57, 0.065]], 0.024)), 'demondark', { detail: 110 });
      add('stump', press(cuffRing(H, 0.04, 0.05), (x, y, z) => 0.02 * noise3(x * 20, y * 20, z * 20)), 'demondark', { detail: 80, lumps: 2 });
    }, 0.42);
    worn(k, { emblem: { from: [0.42, 0.24, 1.6], size: 0.1, twin: true }, run: [[0.33, 0.4, 0.7], [0.5, 0.4, 0.7]] });
  },
  function dragonskinGloves(k) {
    const H = hand({ curl: 0.26, spread: 1.4, cuff: 0.26 }), pt = (x, y, z) => P.scales(y < 0.4 ? Math.atan2(x, z) * 0.2 : x, y, 0.08);
    gloves(k, (add) => {
      add('scales', press(H.f(), (x, y, z) => 0.026 * pt(x, y, z)), 'dragon', { detail: 114, paint: (x, y, z) => (z < -0.035 && y > 0.42 ? knead('dragonbelly', 'oak', 0.1) : knead('dragondark', 'dragon', smooth01(0, 0.75, pt(x, y, z)))) });
      add('claws', tips(H, 0.13, 0.95), k.trim === 'brass' ? 'bone' : k.trim, { detail: 100 });
      add('frill', op.union(...Array.from({ length: 11 }, (_, i) => { const a = -2.2 + i * 0.44, p = [sin(a) * 0.2, 0.3, cos(a) * 0.17]; return sd.capsule([p[0] * 0.95, 0.34, p[2] * 0.95], [p[0] * 1.55, 0.22 - 0.02 * (i & 1), p[2] * 1.55], 0.04, 0.012); })), 'dragondark', { detail: 90 });
      add('hem', cuffRing(H, 0.03, 0.034), 'dragonbelly', { detail: 80 });
    });
    worn(k, { run: [[0.32, 0.42, 0.7], [0.5, 0.42, 0.7]] });
  },
  function studdedGloves(k) {
    const H = hand({ curl: 0.24, cuff: 0.25 }), st = []; for (const y of [0.1, 0.19, 0.28]) for (let i = 0; i < 10; i++) { const a = (i + (y === 0.19 ? 0.5 : 0)) / 10 * TAU; st.push(march(H.all, [sin(a), y, cos(a)], [-sin(a), 0, -cos(a)])); } for (const y of [0.5, 0.58, 0.66]) for (const x of [-0.1, -0.035, 0.035, 0.1]) st.push(march(H.all, [x + (y === 0.58 ? 0.03 : 0), y, 1], [0, 0, -1])); for (const p of H.F) for (const i of [1, 2]) { const m = p[i - 1].map((v, e) => (v + p[i][e]) / 2); st.push([m[0], m[1], m[2] + H.r]); }
    gloves(k, (add) => { add('glove', H.f(), 'leather', { detail: 70, lumps: 1.2 }); add('studs', balls(st, 0.0255), 'steel', { detail: 100, lumps: 0.1, dents: 0 }); add('strap', op.union(cuffRing(H, 0.37, 0.03, 0.006), cuffRing(H, 0.03, 0.032)), 'strap', { detail: 82 }); add('ring', turn(sd.torus(0, 0, 0, 0.05, 0.016), { x: PI / 2 }, [0, 0.36, 0.17]), k.trim, { detail: 120 }); });
    worn(k);
  },
  function hardLeatherGloves(k) {
    const H = hand({ curl: 0.2, thick: 1.08, cuff: 0.29 });
    gloves(k, (add) => {
      add('glove', press(H.f(), (x, y) => (y < 0.36 ? 0.03 * (((y * 8.5) % 1 + 1) % 1) : 0)), 'hardleather', { detail: 80, lumps: 0.9 }); add('guards', knuckled(H, 1.2, 0.36), 'strap', { detail: 92 });
      add('back', sheet(outline(curve([[-0.13, 0.12], [0, 0.16], [0.13, 0.12], [0.1, -0.09], [0, -0.14], [-0.1, -0.09]], 4, true)), 0.02, 0.016), 'strap', { detail: 98, shapeAt: { at: [0, 0.6, 0.082] } });
      add('rivets', op.union(...[[-0.09, 0.69], [0.09, 0.69], [0, 0.5], [-0.15, 0.08], [0.15, 0.08], [-0.13, 0.2], [0.13, 0.2]].map(([x, y]) => { const p = march(H.all, [x, y, 1], [0, 0, -1]); return sd.sphere(p[0], p[1], p[2] + 0.03, 0.023); })), k.trim, { detail: 120, lumps: 0 });
      add('hem', cuffRing(H, 0.03, 0.03, 0.01), 'strap', { detail: 80 });
    });
    worn(k, { run: [[0.32, 0.38, 0.7], [0.5, 0.38, 0.7]] });
  },
  function leatherGloves(k) {
    const H = hand({ curl: 0.16, cuff: 0.21 });
    gloves(k, (add) => {
      add('glove', press(H.f(), (x, y, z) => 0.012 * sin(y * 40 + x * 10) * smooth01(0.22, 0.32, y) * smooth01(0.5, 0.42, y)), 'tan', { detail: 76, lumps: 1.4, dents: 4 });
      add('points', op.union(...[-0.075, 0, 0.075].map((x) => lay(H.all, [[x, 0.5], [x * 1.12, 0.6], [x * 1.2, 0.68]], 0.014, 0.004))), 'hardleather', { detail: 118 });
      add('cuff', (x, y, z) => { const f = H.all(x, y, z); return max(f - 0.03, -(f - 0.0) - 0.02, y - 0.17 - 0.03 * sin(Math.atan2(x, z) * 2), 0.005 - y); }, 'leather', { detail: 80, lumps: 1.4 });
      add('strap', cuffRing(H, 0.35, 0.028, 0.004), 'strap', { detail: 88 }); add('button', sd.ellipsoid(0.02, 0.35, 0.165, 0.036, 0.036, 0.022), k.trim, { detail: 130 });
      add('stitch', op.union(...Array.from({ length: 12 }, (_, i) => { const a = -1.5 + i * 0.27, p = march(H.all, [sin(a), 0.14, cos(a)], [-sin(a), 0, -cos(a)]); return sd.capsule([p[0] * 1.17 - cos(a) * 0.014, 0.135, p[2] * 1.17 + sin(a) * 0.014], [p[0] * 1.17 + cos(a) * 0.014, 0.135, p[2] * 1.17 - sin(a) * 0.014], 0.01); })), 'cotton', { detail: 130 });
    });
    worn(k, { run: [[0.32, 0.26, 0.7], [0.5, 0.26, 0.7]], tally: [[-0.53, 0.07, 0.6], [-0.27, 0.07, 0.6]] });
  },
  function divineGloves(k) {
    const H = hand({ curl: 0.06, spread: 0.55, thick: 0.86, cuff: 0.23, len: 1.08 });
    gloves(k, (add) => {
      add('glove', press(H.f(), (x, y, z) => 0.016 * abs(cos(Math.atan2(x, z) * 9)) * smooth01(0.36, 0.1, y)), 'divine', { detail: 82, lumps: 0.4 });
      add('halo', op.union(sd.torus(0, 0, 0, 0.27, 0.02), around(sd.capsule([0, 0, 0.28], [0, 0, 0.34], 0.018, 0.006), 12)), G(k), { detail: 90, shapeAt: { at: [0, 0.38, 0], rot: [0.16, 0, 0.1] } });
      add('spokes', op.union(...[0, 1, 2].map((i) => { const a = 0.5 + i * TAU / 3; return sd.capsule([sin(a) * 0.12, 0.37, cos(a) * 0.12], [sin(a) * 0.27, 0.38 - cos(a) * 0.04, cos(a) * 0.27], 0.012); })), 'gold', { detail: 110 });
      add('star', petals(sd.capsule([0, 0, 0], [0, 0.085, 0], 0.024, 0.006), 4), 'gold', { detail: 120, shapeAt: { at: [0, 0.6, 0.07] } });
      add('hem', cuffRing(H, 0.03, 0.03), 'gold', { detail: 86 }); add('pearls', op.union(...H.F.map((p) => sd.sphere(p[0][0], p[0][1] - 0.01, 0.075, 0.021))), 'pearl', { detail: 130, lumps: 0, dents: 0 });
    }, 0.42);
    worn(k, { emblem: { from: [0.44, 0.19, 1.6], size: 0.1, twin: true }, tally: [[-0.55, 0.1, 0.6], [-0.3, 0.1, 0.6]] });
  },
  function silkGloves(k) {
    const H = hand({ curl: 0.1, spread: 0.9, thick: 0.86, cuff: 0.19, wrist: 0.125 });
    gloves(k, (add) => {
      add('glove', press(H.f(), (x, y, z) => 0.014 * sin(y * 36 + 2 * sin(x * 9)) * smooth01(0.42, 0.3, y)), 'silk', { detail: 82, lumps: 0.4 });
      add('ruffle', op.union(...[0.05, 0.11].map((y, j) => press((x, a, z) => { const r = hypot(x, z), q = r - 0.24 + j * 0.02; return max(abs(a - y - 0.1 * (0.26 - r) - 0.016 * sin(Math.atan2(x, z) * 14 + j)) - 0.014, q, 0.15 - r) * 0.7; }, () => 0.004))), 'silkrose', { detail: 96, lumps: 0.6 });
      add('ribbon', op.union(cuffRing(H, 0.36, 0.026, 0.004), mirrorX(rope([[0, 0.36, 0.15], [0.07, 0.42, 0.18], [0.11, 0.36, 0.18], [0.01, 0.36, 0.16]], 0.02)), mirrorX(rope([[0, 0.36, 0.16], [0.05, 0.28, 0.19], [0.08, 0.21, 0.19]], 0.018, 0.026)), sd.sphere(0, 0.36, 0.165, 0.032)), k.trim === 'brass' ? 'brightsilk' : k.trim, { detail: 105 });
      add('buttons', op.union(...[0.47, 0.54, 0.61, 0.68].map((y) => { const p = march(H.all, [0.0, y, 1], [0, 0, -1]); return sd.sphere(...p, 0.018); })), 'pearl', { detail: 135, lumps: 0, dents: 0 });
    });
    worn(k, { emblem: { from: [0.5, 0.57, 1.6], size: 0.075, twin: true }, tally: [[-0.5, 0.25, 0.6], [-0.3, 0.25, 0.6]], band: [1, -1].map((s) => oval(0.3, 0.3, 0.2, { n: 16 }).map((p) => [p[0] + 0.4 * s, p[1], p[2]])), bandSize: 0.05 });
  },
  function woolGloves(k) {
    const H = hand({ curl: 0.12, spread: 1.3, thick: 1.25, cuff: 0.19, wrist: 0.16, len: 0.85 }), pt = (x, y, z) => P.knit(y < 0.4 ? Math.atan2(x, z) * 0.17 : x, y, 0.062);
    gloves(k, (add) => {
      add('knit', press(H.f(), (x, y, z) => 0.024 * pt(x, y, z)), 'wool', { detail: 118, lumps: 0.8, paint: (x, y, z) => { const c = y > 0.5 && y < 0.66 && z > 0 && (abs(x) + abs(y - 0.58)) % 0.08 < 0.034 ? 'cotton' : y > 0.94 ? 'madder' : 'moss'; return knead(c, 'ink', 0.22 * (1 - pt(x, y, z))); } });
      add('rib', press((x, y, z) => { const f = H.all(x, y, z); return max(f - 0.032, -f - 0.02, y - 0.24, 0.005 - y); }, (x, y, z) => 0.022 * abs(sin(Math.atan2(x, z) * 13))), 'cotton', { detail: 90, lumps: 1.2 });
      add('string', op.union(rope([[0.12, 0.03, 0.12], [0.2, 0.02, 0.24], [0.1, 0.02, 0.34], [-0.05, 0.02, 0.31]], 0.02)), k.trim === 'brass' ? 'madder' : k.trim, { detail: 96 });
    });
    worn(k, { run: [[0.32, 0.34, 0.7], [0.5, 0.34, 0.7]] });
  },
  function linenGloves(k) {
    const H = hand({ curl: 0.18, cuff: 0.18, wrist: 0.14 }), helix = (y0, y1, n) => { const p = []; for (let i = 0; i <= n * 10; i++) { const a = i / 10 * TAU, y = lerp(y0, y1, i / (n * 10)), q = march(H.all, [sin(a), y, cos(a)], [-sin(a), 0, -cos(a)]); p.push(q); } return rope(p, 0.032, 0.032, 1); };
    gloves(k, (add) => {
      add('glove', press(H.f(), (x, y) => 0.009 * P.weave(x, y, 0.036)), 'linen', { detail: 116 }); add('wraps', press(op.scale(helix(0.05, 0.62, 9), 1, 1, 1), (x, y) => 0.006 * P.weave(x, y, 0.034)), 'cotton', { detail: 98, lumps: 1.3 });
      add('end', op.union(rope([[0.1, 0.33, 0.15], [0.17, 0.25, 0.2], [0.16, 0.13, 0.22]], 0.024, 0.034), rope([[0.1, 0.33, 0.15], [0.05, 0.24, 0.21], [0.07, 0.15, 0.23]], 0.024, 0.032), sd.sphere(0.1, 0.34, 0.15, 0.042)), k.trim === 'brass' ? 'madder' : k.trim, { detail: 98 });
    });
    worn(k, { emblem: { from: [0.42, 0.66, 1.6], size: 0.09, twin: true } });
  },
  function plainGloves(k) {
    const H = hand({ curl: 0.14, spread: 1.1, thick: 1.08, cuff: 0.19, wrist: 0.155, len: 0.62 });
    gloves(k, (add) => {
      const cutTips = op.union(...H.F.concat([H.T]).map((p) => { const a = p[2], b = p[3], d = b.map((v, e) => v - a[e]), L = hypot(...d), u = d.map((v) => v / L); return sd.capsule(b.map((v, e) => v - u[e] * 0.05), b.map((v, e) => v + u[e] * 0.12), H.r * 0.64); })), beyond = op.union(...H.F.concat([H.T]).map((p) => { const a = p[2], b = p[3], d = b.map((v, e) => v - a[e]), L = hypot(...d), u = d.map((v) => v / L); return sd.sphere(...b.map((v, e) => v + u[e] * 0.11), 0.105); }));
      add('glove', cut(H.f(), op.union(cutTips, beyond), 0.012), 'russet', { detail: 82, lumps: 1.6, dents: 5 });
      add('hems', op.union(...H.F.concat([H.T]).map((p) => { const a = p[2], b = p[3], d = b.map((v, e) => v - a[e]), L = hypot(...d); return turn(sd.torus(0, 0, 0, H.r * 0.86, 0.018), { x: Math.asin(clamp(d[2] / L, -1, 1)), z: -Math.atan2(d[0], d[1]) }, b.map((v, e) => v + d[e] / L * 0.008)); }), cuffRing(H, 0.04, 0.036)), k.trim === 'brass' ? 'umber' : k.trim, { detail: 100, lumps: 1.4 });
      add('patch', op.intersect(op.inflate(H.solid, 0.016), (x, y, z) => max(abs(x - 0.03) - 0.09, abs(y - 0.57) - 0.085, -z)), 'moss', { detail: 100 });
      add('stitches', op.union(...[-0.07, -0.02, 0.03, 0.08, 0.13].flatMap((x) => [0.485, 0.655].map((y) => { const p = march(H.solid, [x, y, 1], [0, 0, -1]); return sd.capsule([x, y - 0.018, p[2] + 0.014], [x, y + 0.018, p[2] + 0.014], 0.009); }))), 'cotton', { detail: 140 });
    });
    worn(k);
  },
];
