// The studio: one or two sculptures on paper. Dragging turns the piece on its stand, never the lamp, so the light
// always rakes across the clay. It moves on twelves, like the films it comes from.
import * as THREE from 'three';
import * as kit from 'claymation/kit';
import { assemble } from '../sculpt/figure.js';
import { pose, viewOf, cutoutScene, LIGHT } from '../scene/present.js';
import { parseIdentity } from '../protocol/index.js';
import { ask } from './pool.js';
import { PAPER } from './paper.js'; import { Crisp } from './crisp.js';
export { PAPER };
const calm = matchMedia('(prefers-reduced-motion: reduce)');
export class Stage {
  constructor(canvas, early = new Map()) { this.early = early; this.crisp = new Crisp(3.4e6); this.c = canvas; this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); this.r.debug.checkShaderErrors = false; this.spots = [this.spot(), this.spot()]; this.yaw = 0; this.pitch = 0; this.zoom = 1; this.pan = [0, 0]; this.turning = !calm.matches; this.two = false; this.on = false; this.free = { x: 0, y: 0, w: 1, h: 1 }; this.dirty = true; this.n = 0; this.last = 0; this.controls(); const tick = (t) => { requestAnimationFrame(tick); this.tick(t); }; requestAnimationFrame(tick); }
  spot() { return { scene: new THREE.Scene(), cam: new THREE.PerspectiveCamera(), id: null, fig: null, holder: null, set: null }; }
  tick(t) { if (!this.on) return; if (this.crisp.watch(t, this.held)) this.dirty = true; const beat = t - this.last > 1000 / 12;
    if (beat) { this.last = t; if (this.turning && !this.held && !calm.matches) { this.yaw += 0.022; this.dirty = true; } if (!calm.matches && ++this.n % 2 === 0) { kit.boil(this.n >> 1); this.dirty = true; }
      for (const s of this.spots) if (s.rising?.length) { s.rising.splice(0, Math.ceil(s.rising.length / 6)).forEach((m) => { m.visible = true; }); this.dirty = true; } }
    if (this.dirty) this.draw(); }
  size() { const w = this.c.clientWidth, h = this.c.clientHeight, p = this.crisp.ratio(w, h); if (this.w !== w || this.h !== h || this.p !== p) { Object.assign(this, { w, h, p }); this.r.setPixelRatio(p); this.r.setSize(w, h, false); } }
  draw() { this.dirty = false; this.size(); const { w, h } = this; if (!w || !h) return; const list = this.two ? this.spots : [this.spots[0]], F = this.free, wide = F.w >= F.h * 0.95;
    this.r.setScissorTest(true); let ref = null; for (const s of list) if (s.holder) { const v = viewOf(s.holder, 1.2); ref = ref ? { ...v, width: Math.max(ref.width, v.width), height: Math.max(ref.height, v.height), target: [0, Math.max(ref.target[1], v.target[1]), 0], dir: ref.dir } : v; }
    list.forEach((s, i) => { let cut = { x: 0, y: 0, w, h }, f = { ...F }; if (this.two) { if (wide) { const mid = F.x + F.w / 2; cut = i ? { x: mid, y: 0, w: w - mid, h } : { x: 0, y: 0, w: mid, h }; f = { x: F.x + i * F.w / 2, y: F.y, w: F.w / 2, h: F.h }; } else { const mid = F.y + F.h / 2; cut = i ? { x: 0, y: mid, w, h: h - mid } : { x: 0, y: 0, w, h: mid }; f = { x: F.x, y: F.y + i * F.h / 2, w: F.w, h: F.h / 2 }; } }
      this.r.setViewport(cut.x, h - cut.y - cut.h, cut.w, cut.h); this.r.setScissor(cut.x, h - cut.y - cut.h, cut.w, cut.h);
      if (!s.set) { this.r.setClearColor(this.wall ?? 0xe0998c, 1); this.r.clear(); return; }
      s.holder.rotation.y = this.yaw; kit.frame(s.cam, f.w / f.h, { ...ref, width: ref.width / this.zoom, height: ref.height / this.zoom, target: [this.pan[0] * ref.width, ref.target[1] + this.pan[1] * ref.height, 0], dir: [0, Math.max(0.02, ref.dir[1] + this.pitch), 1] });
      s.cam.near = 0.1; s.cam.far = 90; s.cam.setViewOffset(f.w, f.h, cut.x - f.x, cut.y - f.y, cut.w, cut.h); s.cam.updateProjectionMatrix(); kit.setupRenderer(this.r, s.set); this.r.render(s.scene, s.cam); }); }
  clear(i) { const s = this.spots[i]; this.scrap(s); s.id = null; s.fig = s.holder = s.set = null; s.scene = new THREE.Scene(); s.rising = null; this.dirty = true; }
  /** Let a piece go. Its materials wait until the next piece is gone too, so the clay shader is never compiled twice. */
  scrap(b) { if (b.fig) { const old = this.warm; this.warm = new Set(); b.fig.traverse((o) => { o.geometry?.dispose(); if (o.material) this.warm.add(o.material); }); b.fig.removeFromParent(); old?.forEach((m) => m.dispose()); } b.set?.root.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); }); b.set?.key.shadow.map?.dispose(); b.set?.key.shadow.dispose?.(); }
  build(id, pieces) { const d = parseIdentity(id), scene = new THREE.Scene(), fig = assemble(pieces, { name: d.displayName, descriptor: d }), holder = pose(fig, d); scene.add(holder); const z = holder.userData.size, span = Math.max(z.x, z.y, z.z); const set = kit.claySet(scene, { backdrop: PAPER[d.slot], size: span * 4.2, light: LIGHT, shadowSize: span * 1.15, lampSize: 0.08, pool: 0.6 }); scene.background = new THREE.Color(PAPER[d.slot]); return { id, scene, fig, holder, set }; }
  swap(i, b, rise) { const s = this.spots[i]; this.scrap(s); Object.assign(s, b, { rising: null }); if (rise && !calm.matches) { s.rising = s.fig.children.slice(1); s.rising.forEach((m) => { m.visible = false; }); } this.dirty = true; }
  put(i, id, pieces, rise) { this.swap(i, this.build(id, pieces), rise); }
  /** A quick sketch, then the finished piece, each compiled before it is shown. Later calls win. */
  async show(i, id, onState = () => {}) { const s = this.spots[i]; s.want = id; if (s.id === id && s.fine) { onState('done'); return; } onState('working'); s.fine = false; const lane = `stage${i}`, small = Math.min(innerWidth, innerHeight) < 600;
    try { for (const detail of [0.32, small ? 0.55 : 0.75]) { const had = detail === 0.32 && this.early.get(id), pieces = had || (await ask({ id, detail }, { lane, first: true })); this.early.delete(id); if (s.want !== id) return; const b = this.build(id, pieces); kit.setupRenderer(this.r, b.set); await this.r.compileAsync(b.scene, s.cam); if (s.want !== id || !this.on) { this.scrap(b); return; } const first = s.id !== id; this.swap(i, b, first && s.fresh !== false); s.fresh = false; if (first) onState('here'); } s.fine = true; onState('done'); } catch (e) { if (e.message !== 'replaced' && s.want === id) { console.error(e); onState('failed'); } } }
  controls() { const c = this.c, P = new Map(); let gap = 0; const spread = () => { const [a, b] = [...P.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    c.addEventListener('pointerdown', (e) => { c.setPointerCapture?.(e.pointerId); P.set(e.pointerId, { x: e.clientX, y: e.clientY }); this.held = true; if (P.size === 2) gap = spread(); });
    c.addEventListener('pointermove', (e) => { const p = P.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; if (P.size === 1 && !e.shiftKey && !(e.buttons & 2)) { this.yaw += dx * 0.009; this.tilt(dy * 0.006); } else { const k = P.size > 1 ? 0.5 : 1; this.pan[0] = clamp(this.pan[0] - dx * k / this.free.w / this.zoom, 0.6); this.pan[1] = clamp(this.pan[1] + dy * k / this.free.h / this.zoom, 0.6); if (P.size === 2) { const g = spread(); this.near(g / gap); gap = g; } } this.dirty = true; });
    const up = (e) => { P.delete(e.pointerId); if (!P.size) this.held = false; else if (P.size === 2) gap = spread(); }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); c.addEventListener('contextmenu', (e) => e.preventDefault()); c.addEventListener('dblclick', () => this.reset());
    c.addEventListener('wheel', (e) => { e.preventDefault(); this.near(Math.exp(-e.deltaY * 0.0014)); }, { passive: false });
    c.addEventListener('keydown', (e) => { const f = { ArrowLeft: () => { this.yaw -= 0.15; }, ArrowRight: () => { this.yaw += 0.15; }, ArrowUp: () => this.tilt(0.1), ArrowDown: () => this.tilt(-0.1), '+': () => this.near(1.15), '=': () => this.near(1.15), '-': () => this.near(1 / 1.15), 0: () => this.reset() }[e.key]; if (f) { e.preventDefault(); f(); this.dirty = true; } }); }
  tilt(v) { this.pitch = Math.min(2.2, Math.max(-0.2, this.pitch + v)); }
  near(k) { this.zoom = Math.min(6, Math.max(0.7, this.zoom * k)); this.dirty = true; }
  reset() { this.yaw = this.pitch = 0; this.zoom = 1; this.pan = [0, 0]; this.dirty = true; }
}
const clamp = (v, m) => Math.min(m, Math.max(-m, v));
let R2 = null; const made = new Map();
/** A cut-out still of any item, made here and now from its real geometry. Resolves to an object URL. */
export function still_(id, lane = 'stills') { if (!made.has(id)) { const p = ask({ id, detail: 0.6 }, { lane: null }).then((pieces) => snap(id, pieces, Math.round(Math.min(800, Math.max(400, (Math.min(innerWidth, innerHeight) < 600 ? innerWidth * 0.46 : 260) * (devicePixelRatio || 1)))))).then((b) => URL.createObjectURL(b)); p.catch(() => made.delete(id)); made.set(id, p); if (made.size > 160) { const [k, v] = made.entries().next().value; made.delete(k); v.then((u) => URL.revokeObjectURL(u), () => {}); } } return made.get(id); }
let turn = Promise.resolve(), spare = null;
/** One picture at a time: they share a canvas. */
export function snap(id, pieces, size, yaw = 0) { const job = turn.then(() => take(id, pieces, size, yaw)); turn = job.catch(() => {}); return job; }
async function take(id, pieces, size, yaw) { const d = parseIdentity(id); if (!R2) { R2 = new THREE.WebGLRenderer({ canvas: document.createElement('canvas'), antialias: true, alpha: true, preserveDrawingBuffer: true }); R2.debug.checkShaderErrors = false; }
  const fig = assemble(pieces, { descriptor: d }); R2.setPixelRatio(1); R2.setSize(size, size, false); const c = cutoutScene(R2, fig, d, { yaw });
  try { await R2.compileAsync(c.scene, c.cam); R2.render(c.scene, c.cam); return await new Promise((yes, no) => R2.domElement.toBlob((b) => (b ? yes(b) : no(new Error('No picture'))), 'image/png')); }
  finally { c.done(); const old = spare; spare = new Set(); fig.traverse((o) => { o.geometry?.dispose(); if (o.material) spare.add(o.material); }); old?.forEach((m) => m.dispose()); } }
