// descriptor -> a versioned, serialisable recipe: every lump of clay, what it is made of and where it goes.
// The same item always gives the same recipe. Nothing here meshes or draws.
import { plan } from '../sculpt/index.js';
import { identity, parseIdentity, validateDescriptor, catalog } from '../protocol/index.js';
export const SCHEMA_VERSION = '1.0.0', ART_VERSION = '1.0.0';
const r = (v) => Math.round(v * 1e5) / 1e5;
export function createRecipe(item) {
  const d = typeof item === 'string' ? parseIdentity(item) : item, check = d ? validateDescriptor(d) : { valid: false, errors: ['cannot be parsed'] };
  if (!check.valid) throw new Error(`Not a valid Loot item: ${check.errors.join(', ')}`);
  const id = identity(d), k = plan(d);
  return { schemaVersion: SCHEMA_VERSION, artVersion: ART_VERSION, identity: id, seed: `${ART_VERSION}/${id}`, descriptor: { ...d },
    embellishments: { order: d.orderIndex == null ? null : catalog.orders[d.orderIndex], relic: d.namePrefixIndex == null ? null : catalog.namePrefixes[d.namePrefixIndex], growth: d.nameSuffixIndex == null ? null : catalog.nameSuffixes[d.nameSuffixIndex], mended: d.plusOne },
    geometryParameters: { up: 'Y', forward: '+Z', units: 'studio units; exportGLB defaults to 1 unit = 1 m', mounts: JSON.parse(JSON.stringify(k.mounts)) },
    materials: [...new Map(k.parts.map((p) => [JSON.stringify(p.clay), p.clay])).values()],
    parts: k.parts.map((p) => ({ name: p.name, clay: p.clay, seed: p.o.seed, detail: p.o.detail ?? 64, copies: p.copies.map((m) => m.elements.map(r)) })) };
}
/** Canonical JSON: keys sorted, so equal recipes are equal strings. */
export const canonical = (v) => JSON.stringify(v, (_, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1))) : x));
