// A whole person on nothing at all, always at the same scale, so that a giant and a goblin stand true beside each other.
import * as THREE from 'three';
import * as kit from 'claymation/kit';
import { LIGHT } from './present.js';
/** The picture covers SPAN x SPAN world units with the ground FOOT units above its lower edge. */
export { SPAN, FOOT } from './span.js'; import { SPAN, FOOT } from './span.js';
export function wholeScene(renderer, figure, { yaw = 0.22 } = {}) {
  const scene = new THREE.Scene(), set = kit.claySet(scene, { backdrop: 0xffffff, size: 11, light: LIGHT, shadowSize: 3.7, lampSize: 0.09 }), was = figure.parent, turn = figure.rotation.y; scene.add(figure); figure.rotation.y = yaw; set.backdrop.visible = false; kit.setupRenderer(renderer, set); renderer.setClearColor(0, 0); scene.background = null;
  const cam = new THREE.OrthographicCamera(-SPAN / 2, SPAN / 2, SPAN - FOOT, -FOOT, 0.1, 60), a = 0.12; cam.position.set(0, Math.sin(a) * 20, Math.cos(a) * 20); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(true);
  return { scene, cam, done() { figure.rotation.y = turn; if (was) was.add(figure); else figure.removeFromParent(); set.root.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); }); set.key.shadow.map?.dispose(); } };
}
