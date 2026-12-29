// Where the names go. Priority: silhouette, then Order, then the two name words, then the count of greatness.
import * as THREE from 'three';
import { catalog } from '../protocol/index.js';
import { ORDERS, RELICS, GROWTHS, PELLET, BAR, NOUGHT, SEAL } from './motifs.js';
import { facing } from './sculptor.js';
import { sd, curve, rope } from './shapes.js';

const paint = (motif, clay) => motif.map(([f, , o]) => [f, clay, o]);
const both = (m) => (m.twin ? [m, { ...m, from: [-m.from[0], ...m.from.slice(1)], dir: m.dir && [-m.dir[0], ...m.dir.slice(1)] }] : [m]);
const onto = (k, m) => (m.over ? { at: k.settle(m.over), q: facing([0, 0, 1]) } : k.land(m));

export function dress(k, d) {
  const M = k.mounts, order = d.orderIndex == null ? null : ORDERS[d.orderIndex];
  if (order) {
    const e = M.emblem; k.stamp('order crest', order.crest(), both(e).map((m) => onto(k, m)), e.size, { key: `crest-${order.key}`, detail: 26 });
    const b = M.bandSize * 0.62, frames = M.band.flatMap((p) => { const f = k.stations(p, b * order.gap, { inset: b * 0.1 }); return f; }).map((f, i) => ({ ...f, i }));
    // a border yields to the crest rather than running beneath it
    const clear = frames.filter((f) => !both(e).some((m) => { const c = m.from; return Math.hypot(f.at[0] - c[0], f.at[1] - c[1]) < e.size * 0.9 && f.at[2] > 0; }));
    if (clear.length) k.stamp('order border', order.border(), clear, b, { key: `border-${order.key}`, detail: 13 });
  }
  if (d.namePrefixIndex != null) {
    const r = M.relic, h = r.size * 0.5; let at, q = facing([0, 0, 1]);
    if (r.over) { at = r.over.slice(); let hit = false; for (let i = 0; i < 90; i++) { const s = k.hull(...at); if (s < 0.004) { hit = true; break; } at[1] -= Math.max(0.004, Math.min(s * 0.8, 0.12)); if (at[1] < 0) break; } if (!hit) at = [r.over[0], 0, r.over[2]]; }
    else { const f = k.land({ ...r, level: true }); at = f.at; if (!r.stand && r.dir?.[1] !== -1) { at = [at[0], at[1] - h * 0.95, at[2] + h * 0.35]; } }
    if (at[1] > 0.02) at[1] -= 0.02;
    const relic = RELICS[catalog.namePrefixes[d.namePrefixIndex]](), whole = (x, y, z) => relic.reduce((v, [f]) => Math.min(v, f(x, y, z)), 9);
    // a figure that does not reach the ground by itself gets a peg to stand on
    let low = 0; while (low < 1.2 && whole(0, low, 0) > 0) low += 0.02; if (low > 0.04) relic.push([sd.capsule([0, -0.05, 0], [0, low + 0.08, 0], 0.075), order.trim]);
    k.stamp('relic', relic, { at, q }, h, { key: `relic-${d.namePrefixIndex}`, detail: 34, tall: true });
  }
  if (d.nameSuffixIndex != null) {
    const g = GROWTHS[catalog.nameSuffixes[d.nameSuffixIndex]](), key = `growth-${d.nameSuffixIndex}`;
    const sides = M.flank.map((m) => { if (m.over) return { at: k.settle(k.settle(m.over)), q: rise([Math.sign(m.over[0]) * 0.8, 0.6, 0]) }; const f = k.land(m), n = k.normal(f.at, 0.04), out = [n[0] - (m.dir?.[0] ?? 0) * 0.6, Math.max(n[1], -0.1) - (m.dir?.[1] ?? 0) * 0.6 + 0.25, n[2] * 0.4]; return { at: f.at.map((v, a) => v - n[a] * M.flankSize * 0.08), q: rise(out) }; });
    k.stamp('growth', g, sides, M.flankSize * 0.8, { key, detail: 26, tall: true });
    const len = curve(M.run, 4).reduce((s, p, i, c) => (i ? s + Math.hypot(...p.map((v, a) => v - c[i - 1][a])) : 0), 0), gap = Math.max(M.runSize * 1.7, len / 5);
    const run = k.stations(M.run, gap).map((f) => ({ at: down(f, M.runSize * 0.42), q: f.q })).filter((f) => !d.orderIndex && d.orderIndex !== 0 || !both(M.emblem).some((m) => Math.hypot(f.at[0] - m.from[0], f.at[1] - m.from[1]) < M.emblem.size * 0.8));
    if (run.length) k.stamp('growth small', g, run, M.runSize * 0.5, { key: `${key}-s`, detail: 15, tall: true });
  }
  tally(k, d);
  if (d.plusOne) {
    // +1 is a piece that was broken, and was thought worth mending in gold.
    const seam = curve(M.seam, 5).map((p) => k.settle(p)), w = M.bandSize * 0.17;
    k.add('mend', rope(seam, w * 1.25, w * 0.9, 1), 'kintsugi', { ornament: true, loose: true, detail: 95, lumps: 0.5, dents: 0 });
    const twig = [1, 3].filter((i) => M.seam[i + 1]).map((i) => { const p = M.seam[i], s = i === 1 ? 1 : -1, l = M.bandSize * 1.5; return curve([p, [p[0] + s * l * 0.6, p[1] + l * 0.15, p[2]], [p[0] + s * l * 1.1, p[1] - l * 0.35, p[2]]].map((v) => k.settle(v)), 4); });
    if (twig.length) k.add('mend twigs', (() => { const f = twig.map((t) => rope(t, w, w * 0.5, 1)); return (x, y, z) => Math.min(...f.map((g) => g(x, y, z))); })(), 'kintsugi', { ornament: true, loose: true, detail: 105, lumps: 0.5, dents: 0 });
    k.stamp('mend drops', [[sd.ellipsoid(0, 0, 0.1, 0.8, 0.8, 0.5), 'kintsugi']], M.seam.slice(1, -1).map((p) => { const at = k.settle(p); return { at, q: facing(k.normal(at, 0.03)) }; }), w * 2.3, { key: 'drop', detail: 13 });
    k.stamp('master seal', SEAL, onto(k, M.seal), M.seal.size, { key: 'seal', detail: 26 });
  }
}
/** Dots and bars along the tally mount: 0 is an empty ring, 5 a bar, 20 is spoken by the mend itself. */
function tally(k, d) {
  if (d.greatness === 20) return; const M = k.mounts, bars = Math.floor(d.greatness / 5), dots = d.greatness % 5, marks = d.greatness ? [...Array(bars).fill('bar'), ...Array(dots).fill('dot')] : ['nought'];
  const [a, b] = M.tally, s = Math.min(M.bandSize * 0.3, 0.024), L = Math.hypot(...a.map((v, i) => v - b[i])), step = Math.min(s * 1.75, L / 6), clay = d.orderIndex != null ? ORDERS[d.orderIndex].trim2 : 'cotton', at = { bar: [], dot: [], nought: [] };
  marks.forEach((m, i) => { const t = ((i + 0.5) * step) / L, p = k.settle(a.map((v, e) => v + (b[e] - v) * t)), n = k.normal(p, 0.03), dir = b.map((v, i2) => v - a[i2]), z = new THREE.Vector3(...n), x = new THREE.Vector3(...dir); x.addScaledVector(z, -x.dot(z)).normalize(); const y = z.clone().cross(x); at[m].push({ at: p, q: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)).toArray() }); });
  for (const [m, motif] of [['bar', BAR], ['dot', PELLET], ['nought', NOUGHT]]) if (at[m].length) k.stamp(`tally ${m}`, paint(motif, clay), at[m], s, { key: `tally-${m}-${clay}`, detail: 13 });
}
const down = (f, l) => { const y = new THREE.Vector3(0, 1, 0).applyQuaternion(new THREE.Quaternion(...f.q)); return f.at.map((v, a) => v - y.getComponent(a) * l); };
/** A frame whose +y is n, still facing the viewer. */
const rise = (n) => { const y = new THREE.Vector3(...n).normalize(), z = new THREE.Vector3(0, 0, 1); z.addScaledVector(y, -z.dot(y)).normalize(); const x = y.clone().cross(z); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)).toArray(); };
