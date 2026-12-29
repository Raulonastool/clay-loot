// The Cold Kiln: the first world. Plain data and a few functions of the ground. x runs right, z runs towards you.
// Anyone can read, change or replace this file to make another world; sim.js plays it and scene.js draws it.
const { hypot, sin, cos, max, min, abs, PI } = Math;
const smooth = (a, b, v) => { const t = min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, blend = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return max(a, b) + h * h * k / 4; };
const oval = (x, z, X, Z, r, s = 1) => r - hypot(x - X, (z - Z) * s), strip = (x, z, a, b, r) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = min(1, max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return r - hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
const wander = (x, z) => 0.5 * sin(x * 0.55 + 1.3 * sin(z * 0.37)) + 0.4 * sin(z * 0.71 + 1.1 * sin(x * 0.43) + 2) + 0.22 * sin(x * 1.7 + z * 1.3);
/** How far inside the land a point is. Below nought is water. */
export function land(x, z) { let v = oval(x, z, 0, 3, 11.5, 1.15); for (const w of [oval(x, z, 0, 19, 6.6), oval(x, z, -21, 1, 9), strip(x, z, [-9, 3], [-15, 1], 3.2), oval(x, z, 0, -19.5, 8.6), strip(x, z, [0, -5], [0, -13], 3), oval(x, z, 13.5, 1, 4.6)]) v = blend(v, w, 1.6); return max(v, oval(x, z, 28.6, -3, 5)) + wander(x, z) * 0.55; }
export function height(x, z) { const v = land(x, z), shore = v < 0.9 ? -1.5 * smooth(0.9, -1.6, v) : 0; return shore + smooth(0.6, 3, v) * (0.12 * wander(x * 1.3 + 4, z * 1.3) + 0.55 * smooth(5.2, 3.6, hypot(x, z)) + 1.0 * smooth(-8.5, -13, z) + 0.8 * smooth(6, 3, hypot(x + 24, z + 3)) * 0.4); }
const PATHS = [[[0, 22], [0.6, 14], [-0.4, 8], [0, 4]], [[-1, 5], [-8, 3.4], [-14, 1.2], [-20, 0.8]], [[1, 5], [7, 3.6], [13, 1.4], [17, 0.6]], [[2.4, 2], [3, -4], [0.6, -9], [0, -16]]];
export const onPath = (x, z) => { let d = 99; for (const p of PATHS) for (let i = 1; i < p.length; i++) d = min(d, -strip(x, z, p[i - 1], p[i], 0)); return d + 0.18 * wander(x * 2.2, z * 2.2); };
const step = (i, x, z) => ({ i, x, z, r: 1.02 });
export const WORLD = {
  id: 'cold-kiln', name: 'The Cold Kiln', start: [0, 21.4], reach: 36, centre: [2.5, 0],
  kiln: { x: 0, z: 0, hearth: [0, 3.1] },
  embers: [
    { id: 'barrow', x: -23.6, z: -1.6, seal: 'watch', says: 'Something is guarding it.' },
    { id: 'islet', x: 30.2, z: -3.6, seal: null },
    { id: 'stones', x: 0, z: -19.4, seal: 'song', says: 'The stones remember a song. Stand on the slab and listen.' },
  ],
  steps: [step(0, 18.2, 0.4), step(1, 19.7, -0.5), step(2, 21.2, -0.1), step(3, 23.5, -1.5), step(4, 25.0, -2.3)],
  song: { slab: [0, -16.2], wake: 1.5, stones: [{ x: -5, z: -18.4, order: 6 }, { x: -2.7, z: -23.2, order: 12 }, { x: 2.7, z: -23.2, order: 15 }, { x: 5, z: -18.4, order: 0 }], tune: [1, 3, 0, 2] },
  foes: [
    { kind: 'husk', x: 1.6, z: 10.6 }, { kind: 'husk', x: -9.5, z: 4 }, { kind: 'husk', x: 10.5, z: 3.4 },
    { kind: 'husk', x: -18.5, z: 2.4, camp: 'watch' }, { kind: 'husk', x: -20.5, z: -2.5, camp: 'watch' }, { kind: 'husk', x: -22, z: 3.4, camp: 'watch' },
    { kind: 'husk', x: -25.4, z: 2.6, camp: 'watch', wave: 1 }, { kind: 'husk', x: -18.6, z: -3.6, camp: 'watch', wave: 1 }, { kind: 'spitter', x: -26.6, z: 0.4, camp: 'watch', wave: 1 },
    { kind: 'spitter', x: 29.2, z: -5.4 }, { kind: 'husk', x: 0.8, z: -10.5 },
  ],
  boss: { kind: 'hollow', x: 0, z: 5.2 },
  // [prop, x, z, size, turn, how wide it is to walk around (0: you can walk through it), tilt]
  props: [
    ['helm', -24.4, -4.6, 1, 0.5, 2.5, -0.2], ['sword', 9.6, -4.4, 1, 0.3, 0.75, 0], ['crown', 5.4, -25.4, 1, 0.4, 1.9, 0.24], ['ring', -7.8, 10.2, 1, 0.55, 1.5, 0.15], ['hammer', 31.6, 0.2, 1, -0.5, 1.2, 0.24],
    ['arch', 0.1, -11.6, 1.5, 0, -1.55, 0], ['column', -2.9, -11.9, 1.15, 0.2, 0.45, 0], ['ruin', 3.1, -11.7, 1.15, 0.6, 0.45, 0], ['ruin', -4.6, 16.2, 1.2, 0.3, 0.45, 0.1], ['column', 4.6, 16.6, 1.2, 0.5, 0.45, 0], ['ruin', 5.6, 14.5, 1, 1, 0.45, -0.16], ['ruin', -16.6, -4.4, 1.2, 0.9, 0.45, 0.1], ['ruin', -17.6, 6.6, 1.2, 0.1, 0.45, -0.1], ['ruin', 15.4, -2, 1.1, 0.4, 0.45, 0.08], ['ruin', 15.9, 3.2, 1.1, 0.8, 0.45, 0],
    ['house', -5.8, -4.6, 2.5, 0.5, 1.35, 0], ['house2', -8.4, -1.8, 2.3, 1.1, 1.25, 0], ['house', 6.2, 9.4, 2.4, -0.5, 1.3, 0],
    ['tree', -4.2, 12.2, 1.35, 0, 0.35, 0], ['tree2', 4, 12.8, 1.15, 1, 0.35, 0], ['tree', 9.4, 6.6, 1.4, 2, 0.35, 0], ['tree2', -9.8, 7.4, 1.4, 3, 0.35, 0], ['tree', -4.8, 21.2, 1.3, 4, 0.35, 0], ['tree2', 4.6, 21, 1.45, 2.4, 0.35, 0], ['tree', 6.2, -5.8, 1.3, 1.2, 0.35, 0], ['tree2', -15.2, 5, 1.3, 0.4, 0.35, 0], ['tree', -27.8, 4.4, 1.4, 5, 0.35, 0], ['tree2', -24, 7.4, 1.5, 1.6, 0.35, 0], ['tree', 26.4, 0.4, 1.2, 2.2, 0.35, 0],
    ['pine', -6.8, -16, 1.35, 0, 0.35, 0], ['pine2', -7.2, -21.6, 1.6, 1, 0.35, 0], ['pine', 7.2, -21, 1.5, 2, 0.35, 0], ['pine2', 6.6, -15.4, 1.3, 3, 0.35, 0], ['pine', 0.6, -26.6, 1.5, 4, 0.35, 0], ['pine2', -28.2, -2.4, 1.4, 5, 0.35, 0], ['pine', -3.4, -7, 1.25, 1, 0.35, 0], ['pine2', 25.4, -5.8, 1.35, 2, 0.35, 0],
    ['rock', -3.4, 8.8, 1.2, 0, 0.55, 0], ['rock2', 3.6, 18.6, 1.4, 1, 0.6, 0], ['rock', 11.6, -1.6, 1.5, 2, 0.65, 0], ['rock2', -12.4, 5.2, 1.2, 3, 0.55, 0], ['rock', -12.8, -1.4, 1.5, 4, 0.65, 0], ['rock2', 3.6, -8.2, 1.3, 5, 0.6, 0], ['rock', -5.6, -25, 1.6, 1, 0.7, 0], ['rock2', 32, -4.6, 1.2, 2, 0.55, 0], ['rock', -20.6, 7.6, 1.5, 0.6, 0.65, 0], ['rock2', 27, -7, 1.1, 0.3, 0.5, 0], ['rock', -2.8, 23.8, 1.1, 0.9, 0.5, 0],
  ],
  // where people from the hills may be found standing
  places: [[2.8, 15.2], [-4.4, 5.4], [5.4, 5.6], [-12.2, 3.6], [14.4, 2.2], [-3, -14.4], [-6.2, 8], [27.4, -1.2], [3.2, -14], [-19.8, 5.4]],
};
/** Every solid thing as a circle. A width below nought is a gate: two posts with a way between. */
export const solids = (w = WORLD) => [{ x: w.kiln.x, z: w.kiln.z - 0.1, r: 2.25 }, ...w.song.stones.map((s) => ({ x: s.x, z: s.z, r: 0.62 })), ...w.props.flatMap(([, x, z, , ry, r]) => (r > 0 ? [{ x, z, r }] : r < 0 ? [-1, 1].map((k) => ({ x: x + k * -r * 0.86 * cos(ry), z: z - k * -r * 0.86 * sin(ry), r: 0.42 })) : []))];
