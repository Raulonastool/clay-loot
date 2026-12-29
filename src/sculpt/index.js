// descriptor -> recipe -> carved pieces -> a Three.js group.
import { parseIdentity, identity, fromResidue, catalog, validateDescriptor } from '../protocol/index.js';
import { Sculptor, carvePart } from './sculptor.js';
import { assemble } from './figure.js';
import { WEAPON } from './bases/weapons.js';
import { CHEST } from './bases/chests.js';
import { HEAD } from './bases/heads.js';
import { WAIST } from './bases/belts.js';
import { FOOT, HAND } from './bases/pairs.js';
import { NECK, RING } from './bases/jewels.js';
import { dress } from './dress.js';
import { ORDERS } from './motifs.js';
export { ORDERS, RELICS, GROWTHS } from './motifs.js';
export const BASES = { WEAPON, CHEST, HEAD, WAIST, FOOT, HAND, NECK, RING };
export { assemble, dispose } from './figure.js';

export function plan(d) {
  const o = d.orderIndex == null ? null : ORDERS[d.orderIndex];
  const k = new Sculptor({ greatness: d.greatness, seed: identity(d), trim: o?.trim, trim2: o?.trim2 });
  BASES[d.slot][d.baseIndex](k); dress(k, d); return k;
}
export const carve = (d, detail = 1) => plan(d).parts.map((p) => carvePart(p, detail));
export function sculpt(id, { detail = 1, hand = 0, loose = false } = {}) {
  let d = typeof id === 'string' ? parseIdentity(id) : id;
  if (!d && loose) { const [slot, b, g, o, p, s] = id.split('.').map((v, i) => (i ? +v : v)); d = { slot, baseIndex: b, greatness: g, orderIndex: o ?? null, namePrefixIndex: p ?? null, nameSuffixIndex: s ?? null, plusOne: g === 20, displayName: id }; }
  if (!d) throw new Error(`${id} is not a valid Loot item`);
  return assemble(carve(d, detail), { name: d.displayName, descriptor: d }, { hand });
}
