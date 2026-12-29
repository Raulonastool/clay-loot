// Carved pieces -> real Three.js objects, in claymation's clay.
import * as THREE from 'three';
import * as kit from 'claymation/kit';
import { FINISH } from './clays.js';

export function materialFor(p, { hand = 0, boil = 0.0022 } = {}) {
  if (p.clay.finish === 'bead') { const m = kit.bead(p.clay.color, { gloss: 0.75 }); m.vertexColors = true; return m; }
  return kit.clay(p.painted ? 0xffffff : p.clay.color, { ...FINISH[p.clay.finish], scale: p.ornament ? 7 : 4.6, prints: 0.55, offset: p.seed * 1.37, ...p.material, hand, boil, vertexColors: true });
}
/** Build the group. `pieces` come from carve() here or in a worker. */
export function assemble(pieces, meta = {}, options = {}) {
  const group = new THREE.Group(); group.name = meta.name ?? 'clay-loot'; const shared = new Map();
  for (const p of pieces) { const g = new THREE.BufferGeometry();
    for (const k of ['position', 'normal', 'color']) g.setAttribute(k, new THREE.BufferAttribute(p[k], 3)); g.setIndex(new THREE.BufferAttribute(p.index, 1)); g.computeBoundingSphere(); g.computeBoundingBox();
    const key = JSON.stringify([p.clay, p.painted, p.material, p.ornament, p.ornament ? 0 : p.seed]); let m = shared.get(key); if (!m) shared.set(key, (m = materialFor(p, options)));
    const mesh = new THREE.Mesh(g, m); mesh.name = p.name; mesh.castShadow = mesh.receiveShadow = true; group.add(mesh); }
  const box = new THREE.Box3().setFromObject(group); group.userData = { ...meta, bounds: { min: box.min.toArray(), max: box.max.toArray() } };
  return group;
}
export function dispose(group) { group.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); }); group.removeFromParent(); }
