// The finished person: one skeleton, every piece of clay skinned to it, ready to pose, animate or export.
import * as THREE from 'three';
import { materialFor } from '../sculpt/figure.js';
import { BONES, PARENT, dressUp, shapeOf, shapeUp } from './fit.js';
import { move, LENGTH } from './pose.js';
/** body: carveBody() pieces. gear: { SLOT: carve() pieces }. From here or a worker. */
export function assembleCharacter(c, body, gear = {}, options = {}) {
  const shape = shapeOf(c), pieces = shapeUp(dressUp(c, body, gear), shape), root = new THREE.Group(), bones = {}; root.name = c.name || 'clay-loot-character';
  for (const n of BONES) { const b = new THREE.Bone(), p = PARENT[n], o = p ? shape.J[p] : [0, 0, 0]; b.name = n; b.position.set(...shape.J[n].map((v, i) => v - o[i])); bones[n] = b; (p ? bones[p] : root).add(b); }
  root.updateMatrixWorld(true); const skeleton = new THREE.Skeleton(BONES.map((n) => bones[n])), shared = new Map();
  for (const p of pieces) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p.position, 3)); g.setAttribute('color', new THREE.BufferAttribute(p.color, 3)); g.setAttribute('skinIndex', new THREE.BufferAttribute(p.bones, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(p.weights, 4)); let index = p.index; if (mirrored(p)) { index = index.slice(); for (let i = 0; i < index.length; i += 3) { const t = index[i + 1]; index[i + 1] = index[i + 2]; index[i + 2] = t; } } g.setIndex(new THREE.BufferAttribute(index, 1)); g.computeVertexNormals();
    const key = JSON.stringify([p.slot, p.clay, p.painted, p.material, p.ornament, p.ornament ? 0 : p.seed]); let m = shared.get(key); if (!m) { const { glow, ...rest } = p.material ?? {}; m = materialFor({ ...p, material: rest }, options); if (glow) { m.emissive = new THREE.Color(p.clay.color); m.emissiveIntensity = 0.9 * glow; } shared.set(key, m); }
    const mesh = new THREE.SkinnedMesh(g, m); mesh.name = `${p.slot ? p.slot.toLowerCase() : 'body'}/${p.name}`; mesh.userData = { slot: p.slot, group: p.group ?? null }; mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; root.add(mesh); mesh.bind(skeleton, new THREE.Matrix4()); }
  let top = 0; for (const p of pieces) if (p.slot === 'HEAD' || p.group === 'head') for (let i = 1; i < p.position.length; i += 3) top = Math.max(top, p.position[i]);
  root.scale.setScalar(shape.H); root.userData = { character: c, bones, hips: shape.J.hips.slice(), tall: (shape.J.head[1] + 0.95 * shape.M.head[0]) * shape.H, top: top * shape.H, wide: (shape.J.handL[0] + 0.3) * shape.H };
  poseAt(root, 0); return root;
}
// some placements turn a piece inside out; its volume says so
function mirrored({ position: P, index: I }) { let v = 0; for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3; v += P[a] * (P[b + 1] * P[c + 2] - P[b + 2] * P[c + 1]) + P[a + 1] * (P[b + 2] * P[c] - P[b] * P[c + 2]) + P[a + 2] * (P[b] * P[c + 1] - P[b + 1] * P[c]); } return v < 0; }
export function poseAt(root, t, name) { const { character: c, bones, hips } = root.userData, P = move(c, t, name); for (const n of BONES) bones[n].rotation.set(...P[n]); bones.hips.position.set(hips[0] + P.root[0], hips[1] + P.root[1], hips[2] + P.root[2]); root.updateMatrixWorld(true); }
/** Every movement as a three.js clip, held on twelves like stop motion. */
export function clips(root) { const { character: c, hips } = root.userData, e = new THREE.Euler(), q = new THREE.Quaternion(); return Object.entries(LENGTH).map(([name, L]) => { const n = L * 12, T = Array.from({ length: n + 1 }, (_, i) => i / 12), F = T.map((t) => move(c, t % L, name)); const tracks = BONES.map((b) => new THREE.QuaternionKeyframeTrack(`${b}.quaternion`, T, F.flatMap((p) => q.setFromEuler(e.set(...p[b])).toArray()), THREE.InterpolateDiscrete)); tracks.push(new THREE.VectorKeyframeTrack('hips.position', T, F.flatMap((p) => p.root.map((v, i) => v + hips[i])), THREE.InterpolateDiscrete)); return new THREE.AnimationClip(name, L, tracks); }); }
/** The current pose as plain, unskinned geometry: for printing, stills, or renderers without skeletons. */
export function freeze(root) { root.updateMatrixWorld(true); const out = new THREE.Group(), v = new THREE.Vector3(); out.name = root.name; out.scale.copy(root.scale); out.userData = root.userData;
  for (const m of root.children) if (m.isSkinnedMesh) { m.skeleton.update(); const g = new THREE.BufferGeometry(), P = m.geometry.attributes.position, p = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); m.applyBoneTransform(i, v); v.toArray(p, i * 3); } g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', m.geometry.attributes.color); g.setIndex(m.geometry.index); g.computeVertexNormals(); const c = new THREE.Mesh(g, m.material); c.name = m.name; c.castShadow = c.receiveShadow = true; out.add(c); }
  return out; }
