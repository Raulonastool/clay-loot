// How a sculpture is shown: how it rests, what quietly holds it up, and where the camera stands. Not part of the
// sculpture, and never exported with it.
import * as THREE from 'three';
import * as kit from 'claymation/kit';

const LONG = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]);
export const isLong = (slot, base) => slot === 'WEAPON' && LONG.has(base);
/** Puts the sculpture in its resting pose inside a holder standing on y = 0. */
export function pose(figure, { slot, baseIndex }) {
  const holder = new THREE.Group(); holder.add(figure);
  if (isLong(slot, baseIndex)) { figure.rotation.set(-0.08, 0.32, -0.6, 'ZYX'); }
  else if (slot === 'WEAPON') figure.rotation.y = -0.5;
  else if (slot === 'RING') figure.rotation.y = -0.45;
  else if (slot === 'HEAD') figure.rotation.y = { 0: -0.5, 1: -0.3, 9: -0.8 }[baseIndex] ?? 0;
  else if (slot === 'FOOT') figure.rotation.y = -0.55;
  holder.updateMatrixWorld(true);
  const box = new THREE.Box3(); figure.traverse((o) => { if (o.isMesh) { const p = o.geometry.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < p.count; i += 5) box.expandByPoint(v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld)); } });
  const c = box.getCenter(new THREE.Vector3()); figure.position.set(-c.x, -box.min.y, -c.z); holder.updateMatrixWorld(true);
  const size = box.getSize(new THREE.Vector3()); holder.userData = { size, center: new THREE.Vector3(0, size.y / 2, 0), slot };
  return holder;
}
/** Camera options for kit.frame. */
export function viewOf(holder, pad = 1.16) { const s = holder.userData.size, up = { WAIST: 0.5, FOOT: 0.42, RING: 0.2, NECK: 0.12 }[holder.userData.slot] ?? 0.24; const w = Math.hypot(s.x, s.z * 0.5) * pad;
  if (holder.userData.slot === 'RING') pad *= 1.14; return { target: [0, s.y * 0.49, 0], dir: [0, up, 1], width: w, height: (s.y + s.z * up * 0.9) * pad, fov: 24, tallFov: 26 }; }
export const LIGHT = [0xfff0dd, 2.75, [-2.6, 4.0, 3.2], 0xf3f1ff, 0xd9b496, 1.0, 0xd6e6ff, 1.5, 1.02];

/** A cut-out still: the sculpture and its shadow on nothing at all, so any wall can be put behind it. */
export function cutout(renderer, figure, d, o) { const c = cutoutScene(renderer, figure, d, o); renderer.render(c.scene, c.cam); return c.done; }
/** The same, not yet drawn, so a page can compile it in the background first. */
export function cutoutScene(renderer, figure, d, { yaw = 0, pad = 1.12, aspect = 1, view = null } = {}) {
  const scene = new THREE.Scene(), holder = pose(figure, d); holder.rotation.y = yaw; scene.add(holder);
  const s = holder.userData.size, span = Math.max(s.x, s.y, s.z), set = kit.claySet(scene, { backdrop: 0xffffff, size: span * 2.6, light: LIGHT, shadowSize: span * 1.1, lampSize: 0.1 });
  kit.setupRenderer(renderer, set); renderer.setClearColor(0, 0); scene.background = null;
  set.backdrop.material.dispose(); set.backdrop.geometry.dispose(); set.backdrop.geometry = new THREE.PlaneGeometry(span * 9, span * 9).rotateX(-Math.PI / 2); set.backdrop.material = new THREE.ShadowMaterial({ color: 0x2b2030, opacity: 0.3 });
  const cam = new THREE.PerspectiveCamera(24, aspect, 0.1, 80); kit.frame(cam, aspect, { ...viewOf(holder, pad), ...view });
  const done = () => { figure.removeFromParent(); set.root.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); }); set.key.shadow.map?.dispose(); };
  return { scene, cam, done };
}
