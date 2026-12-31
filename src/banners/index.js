// Clay Banners: 75 symbols, the cloth, and the rules that arrange them. See docs/BANNERS.md.
import * as THREE from 'three'; import * as kit from 'claymation/kit'; import { ELEMENTS } from './elements.js'; import { CLOTHS } from './cloth.js'; import { carveElement, carvePlain } from './carve.js'; import { recipe, pieces } from './recipe.js'; import { assemble } from './assemble.js'; import { finish } from './clays.js';
export { ELEMENTS } from './elements.js'; export { CLOTHS, HEMS, EDGES } from './cloth.js'; export { COLORS } from './colors.js'; export { CLAYS, finish } from './clays.js'; export { FIELDS, recipe, pieces, divisionOf } from './recipe.js'; export { WIND, assemble, blow, seat, windAt } from './assemble.js'; export { open as openRecords } from './records.js'; export { TRADES } from './trades.js';
const names = Object.keys(ELEMENTS);
/** One part of the kit as [{ name, role, geometry }]. kind is 'elements' or 'cloth'. */
export const carve = (kind, name, detail = 1) => (kind === 'elements' ? carveElement(ELEMENTS[name], { detail, seed: 10 + names.indexOf(name) * 7 }) : CLOTHS[name]().parts(detail, carvePlain));
/** A whole Banner as a THREE.Group, top edge at y = 0, facing +Z. record: { number, elements, color, finish, style } or with your own division. */
export function sculptBanner(record, { detail = 0.6 } = {}) { const b = recipe(record), got = new Map(pieces(b).map(([k, n]) => [k + n, carve(k, n, detail)])), g = new THREE.Group(); for (const p of assemble(b, (k, n) => got.get(k + n))) { const m = new THREE.Mesh(p.geometry, kit.clay(p.color, { vertexColors: true, boil: 0, ...finish(p.role) })); m.name = p.name; m.castShadow = m.receiveShadow = true; g.add(m); } g.userData = { clayBanners: b }; return g; }
/** House key: the three symbols in any order, repeats counted. */
export const houseOf = (r) => [...r.elements].sort().join(' / ');
