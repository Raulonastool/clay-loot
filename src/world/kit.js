// What someone's Loot does for them in a world. Plain rules, no renderer.
import { SLOTS, catalog, parseIdentity } from '../protocol/index.js';
const HEAVY = /Warhammer|Maul|Mace|Club/, WAND = /Wand/, BOOK = /Grimoire|Chronicle|Tome|Book/, PLATE = /Helm|Plate|Chestplate|Mail|Greaves|Gauntlets|Heavy|War |Chain|Plated|Mesh|Dragon|Demon/, LIGHT = /Silk|Linen|Cloth|Robe|Slippers|Shoes|Sash|Hood|Wool|Divine|^Gloves|^Shirt|^Cap/;
export const STYLES = {
  hands: { says: 'Your bare hands. Quick, but close.', hit: 1, reach: 1.45, arc: 1.2, wind: 0.08, rest: 0.2, push: 4 },
  blade: { says: 'A blade. Fast, wide cuts.', hit: 1.8, reach: 2.0, arc: 1.3, wind: 0.1, rest: 0.2, push: 4 },
  heavy: { says: 'A heavy weapon. Slow, but it sends things flying.', hit: 3.4, reach: 2.1, arc: 1.1, wind: 0.26, rest: 0.34, push: 9 },
  staff: { says: 'A staff. It sweeps all the way around you.', hit: 1.6, reach: 2.4, arc: Math.PI, wind: 0.14, rest: 0.3, push: 6 },
  wand: { says: 'A wand. It strikes from far away.', hit: 1.6, reach: 10, bolt: 13, wind: 0.14, rest: 0.3, push: 3 },
  book: { says: 'A book. Its words burst out all around you.', hit: 2.3, reach: 3, arc: Math.PI, burst: true, wind: 0.28, rest: 0.36, push: 7 },
};
/** Their style, strength, hearts and speed, from the items they wear. */
export function kitOf(c) { const L = SLOTS.map((s) => c.items[s] && parseIdentity(c.items[s])).filter(Boolean), w = L.find((d) => d.slot === 'WEAPON'), n = w ? catalog.baseItems.WEAPON[w.baseIndex] : '', style = !w ? 'hands' : HEAVY.test(n) ? 'heavy' : n === 'Quarterstaff' ? 'staff' : WAND.test(n) ? 'wand' : BOOK.test(n) ? 'book' : 'blade';
  const worn = L.filter((d) => ['CHEST', 'HEAD', 'WAIST', 'FOOT', 'HAND'].includes(d.slot)).map((d) => d.baseName), plate = worn.filter((x) => PLATE.test(x)).length, light = worn.filter((x) => !PLATE.test(x) && LIGHT.test(x)).length;
  return { style, ...STYLES[style], weapon: w?.displayName ?? null, power: STYLES[style].hit * (1 + (w?.greatness ?? 0) / 50), hearts: 5 + Math.ceil(plate / 2), speed: 5.1 + light * 0.16 }; }
