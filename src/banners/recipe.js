// A Banner's record -> what to hang on it and where. The same number always gives the same Banner.
import { EDGES } from './cloth.js'; import { ELEMENTS } from './elements.js';
export const FIELDS = { red: 0xb52a2b, blue: 0x1c50ad, gold: 0xe3a52b, purple: 0x65397c, green: 0x2a7447, orange: 0xd96a24, black: 0x37353d, white: 0xece4d3 };
// Wide heads are thickened less so they stay on the cloth. The scythe's blade hangs to one side, so it is moved over.
const GIRTH = { Trident: 1.05, 'War Scythe': 1.0, 'Battle Axe': 0.98, Sword: 1.05, Dagger: 1.1, Warhammer: 1.0, 'Morning Star': 1.05 }, SHIFT = { 'War Scythe': 0.34, Warhammer: -0.05 };
// Divisions read directly off a painting win over the draw.
const SEEN = { 16328: 'potent chief', 15723: 'waved base', 11263: 'embattled base', 11800: 'potent chief', 17662: 'flaming chief' };
const EDGE = Object.keys(EDGES), hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return (h ^ (h >>> 13)) >>> 0; };
// How often each division turns up in the paintings, roughly. The crossed base was seen once.
const DECK = [...Array(6).fill(0), ...Array(7).fill(1), ...Array(12).fill(2), ...Array(12).fill(3), ...Array(9).fill(4), ...Array(3).fill(5), ...Array(10).fill(6), ...Array(9).fill(7), ...Array(4).fill(8), ...Array(10).fill(9), 10];
export const divisionOf = (number, style) => (style === 'Pattern' ? SEEN[+number] ?? EDGE[DECK[hash(number + 'edge') % DECK.length]] : null);
const FIX = { gree: 'green', wgold: 'gold' }, named = (c) => FIX[c] ?? c;
/** record: { number, elements: [3], style, color, finish } */
export function recipe(r) {
  const [field, second] = r.color.toLowerCase().split('/').map(named), els = r.elements, long = [], rest = []; els.forEach((e, i) => (ELEMENTS[e].long ? long : rest).push(i)); const out = [], put = (i, x, y, s, turn = 0, z = 0, slim = 1) => out.push({ e: els[i], slot: i, at: [x * (grow > 1 ? 1.02 : 1), division ? y : (y + 3.05) * 1.16 - 3.2, z], half: s * grow, turn, ...(ELEMENTS[els[i]].long ? { girth: (GIRTH[els[i]] ?? 1.4) * slim } : {}) }); const h = hash(r.number + 'lay');
  const division = r.division !== undefined ? r.division : divisionOf(r.number, r.style), grow = division ? 1 : 1.1, up = !division ? -0.08 : EDGES[division].from === 'top' ? -0.12 : 0.42; const Y = (v) => v + up;
  if (long.length === 3) long.forEach((l, k) => put(l, (k - 1) * 1.0 + (SHIFT[els[l]] ?? 0) * 0.75, Y(-3.05), 1.32, 0, 0, 0.92));
  else if (long.length === 2) { put(long[0], 0, Y(-2.1), 1.5, 40, 0, 0.8); put(long[1], 0, Y(-2.1), 1.5, -40, 0.2, 0.8); put(rest[0], 0, Y(-4.2), 0.8); }
  else if (long.length === 1) { put(long[0], -0.93 + (SHIFT[els[long[0]]] ?? 0), Y(-3.05), 1.55); put(rest[0], 0.58, Y(-2.1), 0.78); put(rest[1], 0.58, Y(-4.0), 0.78); }
  else { const pair = els[0] === els[1] ? [0, 1] : els[1] === els[2] ? [1, 2] : els[0] === els[2] ? [0, 2] : null, all = pair && els[0] === els[1] && els[1] === els[2], myth = els.map((e, i) => i).filter((i) => ELEMENTS[e(i)].category === 'Mythical'); function e(i) { return els[i]; } const lead = myth.length === 1 ? myth[0] : pair && !all ? [0, 1, 2].find((i) => !pair.includes(i)) : null, big = lead !== null ? myth.length === 1 || h % 2 === 0 : h % 2 === 0;
    if (big) { const L = lead ?? 0, [a, b] = [0, 1, 2].filter((i) => i !== L); put(L, 0, Y(-2.15), 1.2); put(a, -0.74, Y(-4.15), 0.66); put(b, 0.74, Y(-4.15), 0.66); } else { const L = lead ?? 2, [a, b] = [0, 1, 2].filter((i) => i !== L); put(a, -0.74, Y(-1.95), 0.7); put(b, 0.74, Y(-1.95), 0.7); put(L, 0, Y(-3.95), 0.98); } }
  return { ...r, field, second, division, hem: r.finish, charges: out };
}
export const pieces = (b) => [['cloth', 'Crossbar'], ['cloth', b.hem], ...(b.division ? [['cloth', `${b.division} on ${b.hem}`]] : []), ...[...new Set(b.charges.map((c) => c.e))].map((e) => ['elements', e])];
