// A sculpture -> one self-contained .glb, in standard PBR materials, with its Loot identity in asset.extras.
import * as THREE from 'three';
import { toGLB } from 'claymation/export';
import { ART_VERSION } from '../recipe/index.js';
import { identity } from '../protocol/index.js';
export async function exportGLB(figure, { scale = 1 } = {}) {
  const { descriptor: d } = figure.userData, scene = new THREE.Scene(), body = new THREE.Group(); body.name = d?.displayName ?? 'Clay Loot';
  for (const m of figure.children) { const c = new THREE.Mesh(m.geometry, m.material); c.name = m.name; body.add(c); } scene.add(body);
  return stampExtras(await toGLB(scene, { scale, name: 'clay-loot' }), d && { clayLoot: { artVersion: ART_VERSION, identity: identity(d), descriptor: d } });
}
function stampExtras(glb, extras) {
  if (!extras) return glb; const v = new DataView(glb), n = v.getUint32(12, true), json = JSON.parse(new TextDecoder().decode(new Uint8Array(glb, 20, n))); json.asset.extras = extras;
  let t = new TextEncoder().encode(JSON.stringify(json)); const pad = (4 - (t.length % 4)) % 4, rest = new Uint8Array(glb, 20 + n), L = t.length + pad, out = new Uint8Array(20 + L + rest.length), o = new DataView(out.buffer);
  out.fill(32, 20, 20 + L); out.set(t, 20); out.set(rest, 20 + L); o.setUint32(0, 0x46546c67, true); o.setUint32(4, 2, true); o.setUint32(8, out.length, true); o.setUint32(12, L, true); o.setUint32(16, 0x4e4f534a, true); return out.buffer;
}
