// A character: a people, a body, a face, and up to eight pieces of valid Loot. Plain data, no renderer: this module
// can be used by a game, a story tool or a server on its own.
import { SLOTS, parseIdentity, identity, decodeOgBag, validateDescriptor } from '../protocol/index.js';
export const CHARACTER_VERSION = '1.0.0';
const flesh = [0xf0cfb6, 0xdcae8e, 0xbf8b69, 0x9a694c, 0x73493a, 0x4f3229];
/** The fifteen peoples. shape: how the shared body is stretched. skins: clays they are made of. */
export const PEOPLES = [
  { id: 'human', name: 'Human', skins: flesh, shape: {} },
  { id: 'elf', name: 'Elf', skins: [0xeeddce, 0xcda88b, 0x8e6853, 0xa1aac0, 0xb9c4ad, 0x5f5a72], shape: { height: 1.09, girth: 0.88, head: 0.94, leg: 1.08 } },
  { id: 'dwarf', name: 'Dwarf', skins: flesh, shape: { height: 0.8, girth: 1.24, head: 1.08, leg: 0.76, hand: 1.15, foot: 1.12, arm: 0.94 } },
  { id: 'giant', name: 'Giant', skins: [0xb4aa9d, 0xc4a68f, 0x8e9094, 0x917261, 0x7b877e, 0x675c58], shape: { height: 1.28, girth: 1.22, head: 0.78, hand: 1.16, foot: 1.1, arm: 1.08 } },
  { id: 'orc', name: 'Orc', skins: [0x7d8f60, 0x607659, 0x96976a, 0x7f8885, 0x856c5c, 0x4e584d], shape: { height: 1.08, girth: 1.2, head: 0.94, hand: 1.16, arm: 1.07 } },
  { id: 'goblin', name: 'Goblin', skins: [0x93a05d, 0x728f62, 0xb39a5f, 0x859d97, 0xa57a5e, 0x667151], shape: { height: 0.76, girth: 0.9, head: 1.16, hand: 1.14, foot: 1.14, leg: 0.86, arm: 1.1 } },
  { id: 'demonkin', name: 'Demonkin', skins: [0xa35054, 0x6e3b4f, 0x69547c, 0x38384b, 0xc5836e, 0xd5c6cf], shape: { height: 1.04, girth: 0.97, head: 0.96 } },
  { id: 'dragonkin', name: 'Dragonkin', skins: [0x4a7e61, 0xa05344, 0x4a6a87, 0xb09251, 0x4b4850, 0xd8d4ca], shape: { height: 1.12, girth: 1.12, head: 0.94, hand: 1.08, foot: 1.08 } },
  { id: 'foxfolk', name: 'Foxfolk', skins: [0xbd7147, 0x9b553d, 0xe3dfd8, 0x6d6b71, 0xc5a16e, 0x393337], shape: { height: 0.94, girth: 0.93, head: 1.02 } },
  { id: 'owlfolk', name: 'Owlfolk', skins: [0x997b60, 0xe5e1d6, 0x7a716b, 0xb38455, 0x584d54, 0x929aa0], shape: { height: 0.9, girth: 1.14, head: 1.08, leg: 0.84 } },
  { id: 'frogfolk', name: 'Frogfolk', skins: [0x669359, 0x3e7b75, 0xbe934a, 0x5b7aa4, 0xa1594e, 0x807554], shape: { height: 0.86, girth: 1.1, head: 1.08, leg: 0.86, hand: 1.1, foot: 1.2 } },
  { id: 'mothfolk', name: 'Mothfolk', skins: [0xeae1d2, 0xbda68a, 0xaab3a4, 0xd0acaf, 0x7d7785, 0xceb476], shape: { height: 0.96, girth: 0.9, head: 1.04 } },
  { id: 'sporefolk', name: 'Sporefolk', skins: [0xe9ddcb, 0xdbc4af, 0xd3cfca, 0xbda994, 0xb4a6b2, 0xa8af9e], shape: { height: 0.84, girth: 1.08, head: 1.06, leg: 0.8 } },
  { id: 'boneling', name: 'Boneling', skins: [0xe1d6bd, 0xf1eee5, 0xbfb096, 0x8b847b, 0xa0ada4, 0x4b484e], shape: { height: 1.0, girth: 0.86, head: 1.0 } },
  { id: 'clayborn', name: 'Clayborn', skins: [0x2b292f, 0x56453a, 0x96604c, 0x8d8a84, 0xcfc2ab, 0x3f494e], shape: { height: 1.06, girth: 1.14, head: 0.98, hand: 1.12, foot: 1.08 } },
];
export const FIGURES = ['Man', 'Woman', 'Neither'];
export const HAIR = ['None', 'Cropped', 'Curls', 'Swept', 'Long', 'Braids', 'Bun', 'Mohawk', 'Topknot'];
export const BEARDS = ['None', 'Moustache', 'Short', 'Full', 'Braided'];
export const MOODS = ['Calm', 'Merry', 'Stern', 'Fierce', 'Wistful'];
export const PAINTS = ['None', 'Band', 'Cheeks', 'Tears', 'Brow', 'Halves'];
export const POSES = ['Stand', 'Walk', 'Guard', 'Raise', 'Wave', 'Bow'];
export const HAIR_COLORS = [0x2a2226, 0x5a3824, 0x96562c, 0xc7502a, 0xdcae58, 0xe9e2d4, 0x8d8a90, 0x3f6f86, 0x7c4a80, 0x5d8050];
export const EYE_COLORS = [0x5a3a22, 0x3f7a4c, 0x2f6fae, 0x8b8f98, 0xe0962a, 0xc4283a, 0x7a44b0, 0x2fa39a];
export const PAINT_COLORS = [0xb3202f, 0xf0e8da, 0x24222c, 0x2f55a4, 0xe8b23c, 0x2c7f86, 0xd4688a, 0x7b8450];
export const CLOTH_COLORS = [0x6f5444, 0x4a3b36, 0x47698c, 0x7b8450, 0xb4523e, 0xdcc9a1, 0x5b3a63, 0x2b2933];
/** Every choice and how many there are, in the order they are written down. height and build run 0..100. */
export const TRAITS = { people: PEOPLES.length, figure: 3, height: 101, build: 101, skin: 6, hair: HAIR.length, hairColor: 10, beard: BEARDS.length, eyes: 8, mood: MOODS.length, paint: PAINTS.length, paintColor: 8, cloth: 8, pose: POSES.length };
const START = { people: 0, figure: 0, height: 50, build: 50, skin: 1, hair: 3, hairColor: 1, beard: 0, eyes: 0, mood: 0, paint: 0, paintColor: 0, cloth: 0, pose: 0 };
const none = () => Object.fromEntries(SLOTS.map((s) => [s, null]));
export const cleanName = (s) => String(s ?? '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);

/** Fill in and check a character. items: { SLOT: identity or null }. Throws if an item is not possible Loot. */
export function createCharacter(o = {}) {
  const c = { version: CHARACTER_VERSION, name: cleanName(o.name) };
  for (const [k, n] of Object.entries(TRAITS)) { const v = o[k] ?? START[k]; if (!Number.isInteger(v) || v < 0 || v >= n) throw new Error(`${k} must be a whole number from 0 to ${n - 1}`); c[k] = v; }
  c.items = none(); for (const [s, id] of Object.entries(o.items ?? {})) { if (!SLOTS.includes(s)) throw new Error(`${s} is not a slot`); if (id == null) continue; const d = parseIdentity(id); if (!d || d.slot !== s || !validateDescriptor(d).valid) throw new Error(`${id} is not a possible ${s} item`); c.items[s] = identity(d); }
  return c;
}
/** The eight items of an original bag, 1 to 8000. */
export const bagItems = (n) => Object.fromEntries(decodeOgBag(n).map(({ descriptor: d }) => [d.slot, identity(d)]));
/** A short, link-safe name for exactly this character. */
export function encodeCharacter(c) { const v = Object.keys(TRAITS).map((k) => c[k].toString(36)).join('-'), it = SLOTS.map((s) => (c.items[s] ? c.items[s].slice(s.length + 1) : '')).join('_'); return `1~${v}~${it}${c.name ? `~${encodeURIComponent(c.name).replace(/~/g, '%7E').replace(/'/g, '%27')}` : ''}`; }
/** The way back. null when it cannot be read. */
export function decodeCharacter(code) { try { const [v, t, it, name = ''] = String(code).split('~'); if (v !== '1') return null; const T = t.split('-'), I = it.split('_'); if (T.length !== Object.keys(TRAITS).length || I.length !== SLOTS.length) return null;
  return createCharacter({ ...Object.fromEntries(Object.keys(TRAITS).map((k, i) => [k, parseInt(T[i], 36)])), name: decodeURIComponent(name), items: Object.fromEntries(SLOTS.map((s, i) => [s, I[i] ? `${s}.${I[i]}` : null])) }); } catch { return null; } }
/** Someone new. random: () => 0..1, so a seeded stream gives the same person every time. */
export function randomCharacter(random = Math.random, { bag = 1 + Math.floor(random() * 8000), ...fixed } = {}) { const r = (n) => Math.floor(random() * n), o = {}; for (const [k, n] of Object.entries(TRAITS)) o[k] = k === 'height' || k === 'build' ? 20 + r(61) : r(n);
  o.pose = 0; const furry = o.people > 6; if (furry || random() < 0.12) o.hair = 0; if (furry || o.figure === 1 || random() < 0.45) o.beard = 0; if (random() < 0.55) o.paint = 0; return createCharacter({ ...o, items: bagItems(bag), ...fixed }); }
