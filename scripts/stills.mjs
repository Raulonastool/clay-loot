// Every still in the gallery, rendered from the real geometry: 101 bases, 103 motifs, 16 Orders across 8 slots.
//   node scripts/stills.mjs [bases|motifs|orders] [--force] [--2x]     (--2x: twice the size, for sharp screens, into stills/2x)
import fs from 'node:fs'; import sharp from 'sharp'; globalThis.self = globalThis;
const THREE = await import('three'), { default: createGL } = await import('gl');
const { sculpt, assemble, dispose, ORDERS, RELICS, GROWTHS } = await import('../src/sculpt/index.js'), { Sculptor, carvePart } = await import('../src/sculpt/sculptor.js');
const { cutout } = await import('../src/scene/present.js'), { SLOTS, catalog, identity } = await import('../src/protocol/index.js'), { baseId, orderId } = await import('../src/gallery/picks.js');
const twice = process.argv.includes('--2x') ? 2 : 1, R = 800 * twice, gl = createGL(R, R, { preserveDrawingBuffer: true, antialias: false, alpha: true, premultipliedAlpha: true });
const canvas = { width: R, height: R, style: {}, addEventListener() {}, removeEventListener() {}, getContext: () => gl }, renderer = new THREE.WebGLRenderer({ canvas, context: gl, alpha: true }); renderer.setSize(R, R, false);
const out = twice > 1 ? 'public/stills/2x' : 'public/stills', only = process.argv[2]?.startsWith('--') ? null : process.argv[2], force = process.argv.includes('--force'); fs.mkdirSync(out, { recursive: true });
async function shoot(file, make, d, size, o) {
  const path = `${out}/${file}.webp`; if (!force && fs.existsSync(path)) return; const fig = make(), done = cutout(renderer, fig, d, o), px = Buffer.alloc(R * R * 4); gl.readPixels(0, 0, R, R, gl.RGBA, gl.UNSIGNED_BYTE, px); done(); dispose(fig);
  size *= twice; const k = R / size, b = Buffer.alloc(size * size * 4); // box filter in premultiplied colour, then undo the premultiplication
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const s = [0, 0, 0, 0]; for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) { const p = ((R - 1 - (y * k + j)) * R + x * k + i) * 4; for (let c = 0; c < 4; c++) s[c] += px[p + c]; } const at = (y * size + x) * 4, A = s[3] / (k * k); for (let c = 0; c < 3; c++) b[at + c] = A ? Math.min(255, s[c] / (k * k) * 255 / A) : 0; b[at + 3] = A; }
  await sharp(b, { raw: { width: size, height: size, channels: 4 } }).webp({ quality: twice > 1 ? 80 : 86, alphaQuality: 90, effort: 6 }).toFile(path); console.log(path);
}
const motif = (m, tall) => () => { const k = new Sculptor({ greatness: 16, seed: 'motif' }); k.stamp('m', m, { at: [0, tall ? 0 : 1, 0], q: [0, 0, 0, 1] }, 1, { detail: 44, tall }); return assemble(k.parts.map((p) => carvePart(p, 1))); };
const M = { slot: 'MOTIF', baseIndex: 0 };
if (!only || only === 'bases') for (const s of SLOTS) for (let i = 0; i < catalog.baseItems[s].length; i++) await shoot(`${s}.${i}`, () => sculpt(baseId(s, i), { detail: twice > 1 ? 1 : 0.8 }), { slot: s, baseIndex: i }, 400);
if (!only || only === 'motifs') { for (const [i, o] of ORDERS.entries()) await shoot(`order-${i}`, motif(o.crest(), false), M, 200, { pad: 1.05, view: { dir: [0.1, 0.12, 1] } }); for (const [i, p] of catalog.namePrefixes.entries()) await shoot(`prefix-${i}`, motif(RELICS[p](), true), M, 200, { pad: 1.05 }); for (const [i, p] of catalog.nameSuffixes.entries()) await shoot(`suffix-${i}`, motif(GROWTHS[p](), true), M, 200, { pad: 1.05 }); }
if (!only || only === 'orders') for (let o = 0; o < 16; o++) for (const s of SLOTS) { const id = orderId(s, o); await shoot(`order-${o}-${s}`, () => sculpt(id, { detail: twice > 1 ? 1 : 0.7 }), { slot: s, baseIndex: +id.split('.')[1] }, 400); }
