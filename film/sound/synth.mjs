// Instruments and noises made from arithmetic alone. No samples, no outside recordings. Everything repeats exactly.
import fs from 'node:fs';
export const R = 48000, TAU = Math.PI * 2;
export const random = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const midi = (m) => 440 * 2 ** ((m - 69) / 12);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
// A filter whose pitch may move while it runs.
export class Filter { constructor() { this.a = this.b = 0; } run(x, hz, q = 0.7) { const g = Math.tan(Math.PI * Math.min(hz, R * 0.45) / R), k = 1 / q, d = 1 / (1 + g * (g + k)), v1 = d * (this.a + g * (x - this.b)), v2 = this.b + g * v1; this.a = 2 * v1 - this.a; this.b = 2 * v2 - this.b; this.low = v2; this.band = v1 * k; this.high = x - k * v1 - v2; return this; } }
// Slow wandering between -1 and 1.
export const drift = (r, hz) => { let a = r() * 2 - 1, b = r() * 2 - 1, p = r(); return () => { p += hz / R; if (p >= 1) { p -= 1; a = b; b = r() * 2 - 1; } const s = p * p * (3 - 2 * p); return a + (b - a) * s; }; };
export class Tape {
  constructor(seconds) { this.n = Math.ceil(seconds * R); this.L = new Float32Array(this.n); this.Rt = new Float32Array(this.n); this.sL = new Float32Array(this.n); this.sR = new Float32Array(this.n); }
  // fn(i, seconds) gives one sample; pan -1..1; wet is how much goes to the room
  add(at, len, gain, pan, wet, fn) { const o = Math.round(at * R), n = Math.round(len * R), a = (pan + 1) * Math.PI / 4, l = Math.cos(a) * gain, r = Math.sin(a) * gain; for (let i = 0; i < n; i++) { const j = o + i, v = fn(i, i / R); if (j < 0 || j >= this.n) continue; this.L[j] += v * l; this.Rt[j] += v * r; this.sL[j] += v * l * wet; this.sR[j] += v * r * wet; } }
  save(file, l = this.L, r = this.Rt) { const o = new Float32Array(this.n * 2); for (let i = 0; i < this.n; i++) { o[2 * i] = l[i]; o[2 * i + 1] = r[i]; } fs.writeFileSync(file, Buffer.from(o.buffer)); }
}
const T = 2048, table = (f, amp) => { const t = new Float32Array(T + 1), top = Math.min(90, Math.floor(15000 / f)); let e = 0; for (let k = 1; k <= top; k++) { const a = amp(k, k * f); if (a < 1e-5) continue; e += a * a; const ph = k * k * 1.7; for (let i = 0; i < T; i++) t[i] += a * Math.sin(TAU * k * i / T + ph); } const g = 1 / Math.sqrt(e || 1); for (let i = 0; i < T; i++) t[i] *= g; t[T] = t[0]; return t; };
const peak = (f, c, w) => 1 / (1 + ((f - c) / w) ** 2);
const BODY = {
  cello: (f) => 0.25 + 1.1 * peak(f, 110, 45) + 0.9 * peak(f, 220, 70) + 0.7 * peak(f, 420, 130) + 0.45 * peak(f, 1100, 500) + 0.12 * peak(f, 2400, 700),
  viola: (f) => 0.2 + 0.9 * peak(f, 230, 80) + 0.9 * peak(f, 480, 140) + 0.6 * peak(f, 1200, 450) + 0.25 * peak(f, 2600, 800),
  nyckel: (f) => 0.2 + 0.7 * peak(f, 300, 90) + 0.8 * peak(f, 620, 150) + 0.9 * peak(f, 1500, 500) + 0.5 * peak(f, 3000, 900),
  ooh: (f) => 0.03 + 1.2 * peak(f, 340, 90) + 0.45 * peak(f, 800, 130) + 0.05 * peak(f, 2500, 400),
  aah: (f) => 0.03 + 1.1 * peak(f, 640, 130) + 0.6 * peak(f, 1080, 150) + 0.12 * peak(f, 2650, 350),
};
// A held voice: bowed strings and singers. `many` players, each a little out of step with the others.
export function hold(tape, r, { at, len, note, gain = 0.1, pan = 0, wet = 0.4, body = 'cello', many = 1, attack = 0.5, release = 0.8, vib = 0.18, rate = 5.2, noise = 0.02, bright = 0.6, swell = 0.5, glide = 0, sung = false }) {
  const f = midi(note), B = BODY[body], dull = table(f, (k, h) => B(h) / k ** 1.7), sharp = table(f, (k, h) => B(h) / k ** (sung ? 1.05 : 0.95)), life = len + release;
  for (let p = 0; p < many; p++) {
    const w = drift(r, sung ? 3.1 : 1.7), slow = drift(r, 0.4), det = many > 1 ? (r() - 0.5) * (sung ? 0.22 : 0.13) : 0, vr = rate * (0.93 + r() * 0.14), late = many > 1 ? r() * 0.09 : 0, nf = new Filter(), va = vib * (0.7 + r() * 0.6); let ph = r(), vp = r();
    tape.add(at + late, life, gain / Math.sqrt(many), clamp(pan + (many > 1 ? (p / (many - 1) - 0.5) * 0.9 : 0), -1, 1), wet, (i, t) => {
      const env = smooth(0, attack, t) * (1 - smooth(len, life, t)) * (1 - swell + swell * Math.sin(Math.PI * clamp(t / len)) ** 0.8);
      vp += vr / R; const semi = det + va * smooth(0.25, 1.1, t) * Math.sin(TAU * vp) + w() * (sung ? 0.07 : 0.025) - glide * (1 - smooth(0, 0.18, t));
      ph += f * (1 + semi * 0.05946) / R; ph -= Math.floor(ph); const x = ph * T, j = x | 0, q = x - j, b = clamp(bright * env + slow() * 0.12);
      const a = dull[j] + (dull[j + 1] - dull[j]) * q, c = sharp[j] + (sharp[j + 1] - sharp[j]) * q;
      return env * (a + (c - a) * b + noise * nf.run(r() * 2 - 1, sung ? 1900 : 2600, 0.8).band * (0.6 + 0.4 * Math.sin(TAU * ph)));
    });
  }
}
// A string plucked, or struck with a small hammer.
export function pluck(tape, r, { at, note, gain = 0.2, pan = 0, wet = 0.35, ring = 3.5, soft = 0.5, strings = 2, point = 0.18, bend = 0, len = ring * 1.3 }) {
  for (let s = 0; s < strings; s++) {
    const f = midi(note + (s ? (s % 2 ? 0.045 : -0.05) : 0)), damp = 0.5 * soft, per = R / f - 0.5 * (damp ? damp * 2 : 0), n = Math.floor(per - 0.5), fr = per - n, ap = (1 - fr) / (1 + fr), d = new Float32Array(n), keep = 10 ** (-3 / (ring * f)); let lp = 0, mean = 0;
    for (let i = 0; i < n; i++) { lp += (r() * 2 - 1 - lp) * (1 - soft * 0.82); d[i] = lp; mean += lp; } const c = Float32Array.from(d), m = Math.max(1, Math.round(n * point)); let e = 0;
    for (let i = 0; i < n; i++) { d[i] = c[i] - c[(i + n - m) % n]; e = Math.max(e, Math.abs(d[i])); } for (let i = 0; i < n; i++) d[i] /= e;
    let j = 0, last = 0, x1 = 0, y1 = 0, dc = 0; void mean; void bend;
    tape.add(at + s * 0.004, len, gain / Math.sqrt(strings), clamp(pan + (s - 0.5) * 0.12, -1, 1), wet, (i, t) => { const v = d[j], y = (v * (1 - damp) + last * damp) * keep; last = v; const o = ap * y + x1 - ap * y1; x1 = y; y1 = o; d[j] = o; j = (j + 1) % n; dc += (v - dc) * 0.002; return (v - dc) * smooth(0, 0.0015, t) * (1 - smooth(len * 0.75, len, t)); });
  }
}
// Something solid struck: bowls, wood, bone, stone.
export function strike(tape, r, { at, hz, gain = 0.2, pan = 0, wet = 0.4, ring = 1, modes = [1, 2.71, 5.15, 8.3], amps = [1, 0.5, 0.22, 0.1], click = 0.2, beat = 0.002, soft = 0.002 }) {
  const p = modes.map((m, i) => ({ f: hz * m * (1 + (r() - 0.5) * 0.01), a: amps[i] ?? 0.1, d: ring / (1 + i * 0.9), o: r() * TAU })), len = ring * 1.6 + 0.05, nf = new Filter();
  tape.add(at, len, gain, pan, wet, (i, t) => { let v = 0; for (const m of p) { const e = Math.exp(-6.9 * t / m.d); if (e < 1e-4) continue; v += m.a * e * (Math.sin(TAU * m.f * t) + 0.6 * Math.sin(TAU * m.f * (1 + beat) * t + m.o)) * 0.6; } return v * smooth(0, soft, t) * (1 - smooth(len * 0.8, len, t)) + (t < 0.03 ? click * nf.run(r() * 2 - 1, hz * 5, 0.9).band * Math.exp(-t * 260) : 0); });
}
export function drum(tape, r, { at, gain = 0.4, hz = 66, pan = 0, wet = 0.45, slap = 0.12, ring = 0.7 }) { let ph = 0, p2 = 0; const nf = new Filter(); tape.add(at, ring * 1.7, gain, pan, wet, (i, t) => { const f = hz * (1 + 0.5 * Math.exp(-t * 28)); ph += f / R; p2 += f * 1.59 / R; const e = 1 - smooth(ring * 1.2, ring * 1.7, t); return smooth(0, 0.003, t) * e * (Math.sin(TAU * ph) * Math.exp(-5 * t / ring) + 0.35 * Math.sin(TAU * p2) * Math.exp(-9 * t / ring)) + slap * nf.run(r() * 2 - 1, 900, 0.7).band * Math.exp(-t * 55); }); }
// Air: breath, wind, rumble. `hz` and `level` may be functions of time.
export function air(tape, r, { at, len, gain = 0.1, wet = 0.3, hz = 400, q = 1, level = () => 1, kind = 'band', width = 0.8 }) { for (const side of [-1, 1]) { const f = new Filter(), g = new Filter(), h = typeof hz === 'function' ? hz : () => hz; tape.add(at, len, gain, side * width, wet, (i, t) => { const c = h(t); return g.run(f.run(r() * 2 - 1, c, q)[kind], c * 1.6, 0.6).low * level(t); }); } }
// The room: a stone chamber drawn as dying noise, high sounds dying first.
export function room(file, seconds = 3.2, seed = 5) { const r = random(seed), t = new Tape(seconds); for (const ch of [t.L, t.Rt]) { const lo = new Filter(), hi = new Filter(); let e = 0; for (let i = 0; i < t.n; i++) { const s = i / R, w = r() * 2 - 1, y = hi.run(lo.run(w, 5200 * Math.exp(-s * 1.5) + 500, 0.6).low, 130, 0.6).high; ch[i] = s < 0.018 ? 0 : y * Math.exp(-6.9 * s / seconds) * smooth(0.018, 0.06, s); e += ch[i] ** 2; } for (let i = 0; i < t.n; i++) ch[i] /= Math.sqrt(e); } t.save(file); }
