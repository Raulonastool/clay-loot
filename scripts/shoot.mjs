// Contact sheets from the real geometry, rendered headless with claymation's own set, light and clay.
//   node scripts/shoot.mjs out.jpg [--size 300] [--cols 6] [--detail 0.7] [--turn 0] id id ...
// An id is SLOT.base.greatness[.order[.prefix.suffix]], or SLOT for a whole slot.
import fs from 'node:fs'; import sharp from 'sharp';
globalThis.self = globalThis;
const THREE = await import('three'), { default: createGL } = await import('gl'), kit = await import('claymation/kit');
const { sculpt } = await import('../src/sculpt/index.js'), { pose, viewOf, LIGHT } = await import('../src/scene/present.js');
const { SLOTS, catalog } = await import('../src/protocol/index.js');
const a = process.argv.slice(2), out = a.shift(), opt = (n, d) => { const i = a.indexOf('--' + n); if (i < 0) return d; const v = a[i + 1]; a.splice(i, 2); return isNaN(v) ? v : +v; };
const S = opt('size', 300), cols = opt('cols', 6), detail = opt('detail', 0.7), yaw = opt('turn', 0), paper = parseInt(opt('paper', 'c9cdb9'), 16), hand = opt('hand', 0), top = opt('top', 0), zoom = opt('zoom', 1), tx = opt('tx', 0), ty = opt('ty', 0);
const ids = a.flatMap((x) => (SLOTS.includes(x) ? catalog.baseItems[x].map((_, i) => `${x}.${i}.10`) : [x]));
const ss = 2, R = S * ss, gl = createGL(R, R, { preserveDrawingBuffer: true, antialias: false });
const canvas = { width: R, height: R, style: {}, addEventListener() {}, removeEventListener() {}, getContext: () => gl };
const renderer = new THREE.WebGLRenderer({ canvas, context: gl }); renderer.setSize(R, R, false);
const tiles = [];
for (const [n, id] of ids.entries()) {
  const t0 = Date.now(); let fig; try { fig = sculpt(id, { detail, hand, loose: true }); } catch (e) { console.log(id, 'FAILED', e.stack.split('\n').slice(0, 3).join(' ')); continue; }
  const t1 = Date.now(), scene = new THREE.Scene(), holder = pose(fig, fig.userData.descriptor); holder.rotation.y = yaw; scene.add(holder);
  const s = holder.userData.size, span = Math.max(s.x, s.y, s.z), set = kit.claySet(scene, { backdrop: paper, size: span * 2.6, light: LIGHT, shadowSize: span * 1.1, lampSize: 0.1 });
  kit.setupRenderer(renderer, set); const cam = new THREE.PerspectiveCamera(24, 1, 0.25, 80), v = viewOf(holder, 1.16 / zoom); v.target[0] += tx; v.target[1] += ty; if (top) v.dir[1] = top; kit.frame(cam, 1, v); renderer.render(scene, cam);
  const px = Buffer.alloc(R * R * 4); gl.readPixels(0, 0, R, R, gl.RGBA, gl.UNSIGNED_BYTE, px);
  let tri = 0; fig.traverse((o) => { if (o.isMesh) tri += o.geometry.index.count / 3; o.geometry?.dispose(); o.material?.dispose?.(); }); set.root.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); }); set.key.shadow.map?.dispose();
  tiles.push({ input: await sharp(px, { raw: { width: R, height: R, channels: 4 } }).flip().removeAlpha().resize(S, S).png().toBuffer(), left: (n % cols) * S, top: Math.floor(n / cols) * S });
  console.log(id, fig.userData.descriptor?.displayName ?? '', `${t1 - t0}ms sculpt, ${Date.now() - t1}ms draw, ${(tri / 1000) | 0}k tris`);
}
const rows = Math.ceil(ids.length / cols); fs.mkdirSync('/tmp/shots', { recursive: true });
await sharp({ create: { width: S * Math.min(cols, ids.length), height: S * rows, channels: 3, background: '#888' } }).composite(tiles).jpeg({ quality: 88 }).toFile(out);
