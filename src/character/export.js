// A character -> one rigged, animated .glb (standard materials, one skeleton, one mesh per slot) or a portable recipe.
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { createRecipe } from '../recipe/index.js';
import { parseIdentity } from '../protocol/index.js';
import { encodeCharacter } from './index.js';
import { clips, poseAt } from './figure.js';
/** Everything needed to make this character again, anywhere. */
export const characterRecipe = (c) => ({ schema: 'clay-loot/character', code: encodeCharacter(c), character: c, items: Object.fromEntries(Object.entries(c.items).map(([s, id]) => [s, id && createRecipe(parseIdentity(id))])) });
const KIND = { clay: { roughness: 0.72 }, bead: { roughness: 0.14 }, glow: { roughness: 0.5 } };
/** root: from assembleCharacter. metres: how tall an average person should stand. */
export async function exportCharacterGLB(root, { metres = 1.7 } = {}) {
  const { character: c, bones } = root.userData, out = new THREE.Group(), sets = new Map(); out.name = c.name || 'Clay Loot character';
  for (const m of root.children) if (m.isSkinnedMesh) { const kind = m.material.emissiveIntensity > 0 && m.material.emissive?.getHex() ? 'glow' : m.material.roughness < 0.25 ? 'bead' : 'clay', k = `${m.userData.slot ?? 'BODY'}|${kind}|${kind === 'glow' ? m.material.color.getHexString() : ''}`; (sets.get(k) ?? sets.set(k, []).get(k)).push(m); }
  const old = root.scale.x, at = [root.parent, root.position.clone(), root.rotation.clone()]; root.removeFromParent(); root.position.set(0, 0, 0); root.rotation.set(0, 0, 0); root.scale.setScalar(1); for (const b of Object.values(bones)) b.rotation.set(0, 0, 0); bones.hips.position.set(...root.userData.hips); root.updateMatrixWorld(true);
  try { const skeleton = new THREE.Skeleton(Object.values(bones)), made = [];
    for (const [k, list] of sets) { const [slot, kind] = k.split('|'), n = list.reduce((a, m) => a + m.geometry.attributes.position.count, 0), t = list.reduce((a, m) => a + m.geometry.index.count, 0), g = new THREE.BufferGeometry(), A = { position: new Float32Array(n * 3), normal: new Float32Array(n * 3), color: new Float32Array(n * 3), skinIndex: new Uint8Array(n * 4), skinWeight: new Float32Array(n * 4) }, I = new Uint32Array(t); let v = 0, i = 0;
      for (const m of list) { const a = m.geometry.attributes, q = m.geometry.index.array, col = m.material.color, p = a.position.count; for (const s of ['position', 'normal', 'skinIndex', 'skinWeight']) A[s].set(a[s].array, v * a[s].itemSize); for (let j = 0; j < p; j++) { A.color[(v + j) * 3] = a.color.array[j * 3] * col.r; A.color[(v + j) * 3 + 1] = a.color.array[j * 3 + 1] * col.g; A.color[(v + j) * 3 + 2] = a.color.array[j * 3 + 2] * col.b; } for (let j = 0; j < q.length; j++) I[i + j] = q[j] + v; v += p; i += q.length; }
      for (const s in A) g.setAttribute(s, new THREE.BufferAttribute(A[s], s.startsWith('skin') ? 4 : 3)); g.setIndex(new THREE.BufferAttribute(I, 1)); const M = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0, ...KIND[kind] }); M.name = kind; if (kind === 'glow') { M.emissive.copy(list[0].material.color); }
      const s = new THREE.SkinnedMesh(g, M); s.name = kind === 'clay' ? slot : `${slot}_${kind}`; out.add(s); made.push(s); }
    out.add(bones.hips); out.scale.setScalar(root.userData.character && (metres / 3.0) * old); out.updateMatrixWorld(true); skeleton.calculateInverses(); made.forEach((s) => s.bind(skeleton, s.matrixWorld)); out.userData = { clayLoot: { code: encodeCharacter(c), character: c } };
    return await new GLTFExporter().parseAsync(out, { binary: true, animations: clips(root), onlyVisible: false });
  } finally { root.add(bones.hips); root.scale.setScalar(old); at[0]?.add(root); root.position.copy(at[1]); root.rotation.copy(at[2]); poseAt(root, 0); }
}
