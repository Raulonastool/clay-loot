// The film stage: claymation's clay under a macro lens, drawn headless, one stop-motion frame at a time.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import v8 from 'node:v8'; import crypto from 'node:crypto';
globalThis.self = globalThis;
export const THREE = await import('three'); export const kit = await import('claymation/kit');
const { default: createGL } = await import('gl');
export const HERE = path.dirname(fileURLToPath(import.meta.url)), CACHE = path.join(HERE, '.cache');
import { quick } from './quick.mjs';
export const FPS = 12;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, mix3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
/** 0..1 between two times, eased. */
export const ramp = (a, b, t) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
export const keys = (list, t) => { if (t <= list[0][0]) return list[0][1]; for (let i = 1; i < list.length; i++) if (t < list[i][0]) { const u = ramp(list[i - 1][0], list[i][0], t), a = list[i - 1][1], b = list[i][1]; return Array.isArray(a) ? mix3(a, b, u) : lerp(a, b, u); } return list[list.length - 1][1]; };
export function rng(seed) { let s = seed * 7919 + 13; return () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; }; }
export const flick = (f, seed = 0) => 1 + 0.09 * Math.sin(f * 1.7 + seed) + 0.07 * Math.sin(f * 2.9 + seed * 3.1) + 0.05 * Math.sin(f * 5.3 + seed * 1.3);

// ---- a cache, so each piece is only ever sculpted once
export function cached(key, make) { const file = path.join(CACHE, crypto.createHash('md5').update(key).digest('hex')); if (fs.existsSync(file)) return v8.deserialize(fs.readFileSync(file)); const v = make(); fs.writeFileSync(file, v8.serialize(v)); return v; }

const QUAD = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const pass = (uniforms, fragmentShader) => new THREE.ShaderMaterial({ uniforms: Object.fromEntries(Object.entries(uniforms).map(([k, value]) => [k, { value }])), vertexShader: QUAD, fragmentShader, depthTest: false, depthWrite: false, toneMapped: false });
export class Film {
  constructor(W, H) { this.W = W; this.H = H; const gl = (this.gl = createGL(W, H, { preserveDrawingBuffer: true, antialias: false })); const source = gl.shaderSource.bind(gl); gl.shaderSource = (h, s) => source(h, this.slow || process.env.SLOW ? s : quick(s));
    const canvas = { width: W, height: H, style: {}, addEventListener() {}, removeEventListener() {}, getContext: () => gl };
    const r = (this.r = new THREE.WebGLRenderer({ canvas, context: gl })); r.setSize(W, H, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.info.autoReset = true;
    const opt = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
    this.rt = new THREE.WebGLRenderTarget(W, H, { ...opt, depthBuffer: true }); this.rt.depthTexture = new THREE.DepthTexture(W, H, THREE.UnsignedIntType);
    this.b1 = new THREE.WebGLRenderTarget(W >> 3, H >> 3, opt); this.b2 = new THREE.WebGLRenderTarget(W >> 3, H >> 3, opt); this.mid = new THREE.WebGLRenderTarget(W, H, { ...opt, type: THREE.UnsignedByteType });
    this.half = new THREE.WebGLRenderTarget(W >> 1, H >> 1, opt);
    this.bright = pass({ t: null, dir: new THREE.Vector2(), first: 1 }, `uniform sampler2D t; uniform vec2 dir; uniform float first; varying vec2 vUv; void main(){ vec3 s = vec3(0.0); float n = 0.0; for (int i = -9; i <= 9; i++) { float x = float(i), w = exp(-x * x / 32.0); vec3 c = min(texture2D(t, vUv + dir * x).rgb, vec3(12.0)); if (first > 0.5) { float m = max(c.r, max(c.g, c.b)); c *= max(m - 0.95, 0.0) / max(m, 0.001); c = mix(vec3(dot(c, vec3(0.4, 0.5, 0.1))), c, 0.75) * vec3(1.0, 0.86, 0.66); } s += c * w; n += w; } gl_FragColor = vec4(s / n, 1.0); }`);
    this.lens = pass({ t: this.rt.texture, d: this.rt.depthTexture, px: new THREE.Vector2(1 / W, 1 / H), near: 0.1, far: 80, zf: 5, ap: 40, mx: 14 }, `
      uniform sampler2D t, d; uniform vec2 px; uniform float near, far, zf, ap, mx; varying vec2 vUv;
      float z(vec2 u){ float k = texture2D(d, u).x * 2.0 - 1.0; return 2.0 * near * far / (far + near - k * (far - near)); }
      float coc(float v){ return min(abs(v - zf) / v * ap, mx); }
      void main(){ float zc = z(vUv), c = coc(zc); vec3 s = texture2D(t, vUv).rgb; float n = 1.0, wide = 0.0;
        float a0 = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2831;
        for (int i = 0; i < 26; i++) { float k = sqrt((float(i) + 0.5) / 26.0) * mx, a = a0 + float(i) * 2.39996; if (k > mx) break; vec2 u = vUv + vec2(cos(a), sin(a)) * k * px; float zs = z(u), cs = coc(zs); if (zs > zc) cs = min(cs, c * 1.5); float w = smoothstep(k - 1.2, k + 0.6, cs); w *= 1.0 / max(1.0, cs * cs * 0.05); s += min(texture2D(t, u).rgb, vec3(6.0)) * w; n += w; wide += w * cs; }
        gl_FragColor = vec4(s / n, max(c, wide / n)); }`);
    this.grade = pass({ t: this.rt.texture, h: this.half.texture, b: this.b1.texture, exposure: 1, bloom: 0.5, sat: 1, tint: new THREE.Vector3(1, 1, 1) }, `
      uniform sampler2D t, h, b; uniform float exposure, bloom, sat; uniform vec3 tint; varying vec2 vUv;
      vec3 tone(vec3 c){ float S = 0.7, D = 0.06; c = mix(vec3(dot(c, vec3(0.3, 0.59, 0.11))), c, 0.86); float p = max(c.r, max(c.g, c.b)); if (p < S) return c; float q = 1.0 - S, n = 1.0 - q * q / (p + q - S); c *= n / p; float g = 1.0 - 1.0 / (D * (p - n) + 1.0); return mix(c, vec3(n), g); }
      void main(){ vec4 q = texture2D(h, vUv); vec3 col = mix(texture2D(t, vUv).rgb, q.rgb, smoothstep(0.6, 2.4, q.a)) + texture2D(b, vUv).rgb * bloom; col = tone(col * exposure * tint); float l = dot(col, vec3(0.3, 0.59, 0.11)); col = mix(vec3(l), col, sat); col = clamp(col, 0.0, 1.0);
        gl_FragColor = vec4(mix(col * 12.92, 1.055 * pow(col, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, col)), 1.0); }`);
    this.finish = pass({ t: this.mid.texture, px: new THREE.Vector2(1 / W, 1 / H), seed: 0, fade: 1, vig: 0.42, grain: 0.035 }, `
      uniform sampler2D t; uniform vec2 px; uniform float seed, fade, vig, grain; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + seed) * 43758.5453); } float L(vec3 c){ return dot(c, vec3(0.299, 0.587, 0.114)); }
      void main(){ vec3 m = texture2D(t, vUv).rgb; float a = L(texture2D(t, vUv + px * vec2(-0.5)).rgb), b = L(texture2D(t, vUv + px * vec2(0.5, -0.5)).rgb), c = L(texture2D(t, vUv + px * vec2(-0.5, 0.5)).rgb), d = L(texture2D(t, vUv + px * vec2(0.5)).rgb), l = L(m), lo = min(l, min(min(a, b), min(c, d))), hi = max(l, max(max(a, b), max(c, d)));
        if (hi - lo > max(0.03, hi * 0.09)) { vec2 q = vec2((c + d) - (a + b), (a + c) - (b + d)); q = clamp(q / (min(abs(q.x), abs(q.y)) + max((a + b + c + d) * 0.03, 0.008)), -5.0, 5.0) * px; vec3 n = 0.5 * (texture2D(t, vUv - q * 0.1667).rgb + texture2D(t, vUv + q * 0.1667).rgb), f = 0.5 * n + 0.25 * (texture2D(t, vUv - q * 0.5).rgb + texture2D(t, vUv + q * 0.5).rgb); float e = L(f); m = e < lo || e > hi ? n : f; }
        vec2 q = vUv - 0.5; m *= 1.0 - vig * smoothstep(0.12, 0.62, dot(q, q) * 1.6); vec2 g = floor(gl_FragCoord.xy / (1.0 / px.y > 900.0 ? 1.5 : 1.0)); m += (h(g) - 0.5) * grain * (0.35 + 0.65 * smoothstep(0.0, 0.25, L(m))) ; gl_FragColor = vec4(m * fade, 1.0); }`);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.qs = new THREE.Scene(); this.qs.add(this.quad); this.qs.matrixWorldAutoUpdate = true; this.quad.frustumCulled = false; this.qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.px = Buffer.alloc(W * H * 4); this.cam = new THREE.PerspectiveCamera(28, W / H, 0.2, 60); }
  draw(m, to) { this.quad.material = m; this.r.setRenderTarget(to); this.r.render(this.qs, this.qc); }
  /** one frame. look: { at, dir, w, h, fov, tall, focus, ap, exposure, fade, tint, sat, bloom, vig } */
  shoot(scene, look, f) { const { cam, r, W, H } = this, tall = W < H, k = { ...look, ...(tall ? look.tall : null) }; k.focus ??= k.at;
    let near = 0; if (tall && scene.fog) near = kit.frame(cam, 16 / 9, { target: look.at, dir: look.dir ?? [0, 0.2, 1], width: look.w ?? 4, height: look.h ?? 2.2, fov: look.fov ?? 26, tallFov: 30 });
    const dist = kit.frame(cam, W / H, { target: k.at, dir: k.dir ?? [0, 0.2, 1], width: k.w ?? 4, height: k.h ?? 2.2, fov: k.fov ?? 26, tallFov: k.fov ?? 30 }); if (near) { const g = scene.fog, o = (scene.userData.fog ??= [g.near, g.far]), more = Math.max(0, dist - near); g.near = o[0] + more; g.far = o[1] + more; } // a tall frame stands further back; the air should not thicken for it
    cam.near = Math.max(0.05, dist * 0.04); cam.far = Math.max(60, dist * 6); if (k.roll) cam.rotateZ(k.roll); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const zf = Array.isArray(k.focus) ? -new THREE.Vector3(...k.focus).applyMatrix4(cam.matrixWorldInverse).z : k.focus, s = H / 1080 * (tall ? 0.62 : 1);
    Object.entries({ near: cam.near, far: cam.far, zf, ap: (k.ap ?? 46) * s, mx: 15 * s }).forEach(([n, v]) => (this.lens.uniforms[n].value = v)); Object.entries({ exposure: k.exposure ?? 1, bloom: k.bloom ?? 0.5, sat: k.sat ?? 1 }).forEach(([n, v]) => (this.grade.uniforms[n].value = v)); this.grade.uniforms.tint.value.set(...(k.tint ?? [1, 1, 1]));
    const res = k.res ?? (tall ? 0.7 : 0.82), w = Math.round(W * res), h = Math.round(H * res); if (this.rt.width !== w) { this.rt.setSize(w, h); this.rt.depthTexture.image.width = w; this.rt.depthTexture.image.height = h; this.rt.depthTexture.needsUpdate = true; }
    kit.boil(Math.floor(f / 2)); r.toneMapping = THREE.NoToneMapping; r.setRenderTarget(this.rt); r.render(scene, cam);
    const u = this.bright.uniforms; u.t.value = this.rt.texture; u.first.value = 1; u.dir.value.set(8 / W, 0); this.draw(this.bright, this.b2); u.t.value = this.b2.texture; u.first.value = 0; u.dir.value.set(0, 8 / H); this.draw(this.bright, this.b1);
    this.draw(this.lens, this.half); this.draw(this.grade, this.mid); const q = this.finish.uniforms; q.seed.value = f % 97; q.fade.value = k.fade ?? 1; q.vig.value = k.vig ?? 0.34; this.draw(this.finish, null);
    this.gl.readPixels(0, 0, W, H, this.gl.RGBA, this.gl.UNSIGNED_BYTE, this.px); return this.px; }
}
