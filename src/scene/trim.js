/** Cut a square RGBA picture made by whole.js down to the person. Sizes come back in world units. For Node: pass sharp. */
import { SPAN, FOOT } from './span.js';
export async function trimWhole(sharp, input, max = 640) {
  const { data, info } = await sharp(input, { limitInputPixels: 5e6 }).ensureAlpha().raw().toBuffer({ resolveWithObject: true }), { width: W, height: H } = info; if (W !== H || W < 300) throw new Error('Not a full picture');
  let x0 = W, x1 = -1, y0 = H, y1 = -1; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (data[(y * W + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const w = x1 - x0 + 1, h = y1 - y0 + 1; if (w < W * 0.05 || h < H * 0.15) throw new Error('Nobody in the picture'); const u = SPAN / W, r = (v) => Math.round(v * 1000) / 1000;
  const file = await sharp(data, { raw: { width: W, height: H, channels: 4 } }).extract({ left: x0, top: y0, width: w, height: h }).resize({ height: max, withoutEnlargement: true }).webp({ quality: 88, alphaQuality: 92 }).toBuffer();
  return { file, w: r(w * u), h: r(h * u), dx: r(((x0 + x1 + 1) / 2 - W / 2) * u), sink: r(FOOT - (H - 1 - y1) * u) };
}
