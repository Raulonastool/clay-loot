// The same clay noise and fingerprints with less arithmetic. claymation's hash multiplies three numbers that each depend
// on one axis only, so neighbouring corners can share them. The picture is the same.
const ax = (v, o) => `fract((${v}) * 0.3183099 + ${o}) * 17.0`;
const NOISE = `float clayNoise(vec3 x){
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  vec3 a = fract(i * 0.3183099 + vec3(0.71, 0.113, 0.419)) * 17.0, b = fract((i + 1.0) * 0.3183099 + vec3(0.71, 0.113, 0.419)) * 17.0;
  vec4 xy = vec4(a.x * a.y, b.x * a.y, a.x * b.y, b.x * b.y), s = vec4(a.x + a.y, b.x + a.y, a.x + b.y, b.x + b.y);
  vec4 p = fract(xy * a.z * (s + a.z)), q = fract(xy * b.z * (s + b.z)), m = mix(p, q, f.z); vec2 n = mix(m.xy, m.zw, f.y); return mix(n.x, n.y, f.x) * 2.0 - 1.0;
}`;
const N = ['a', 'b', 'c'], O = ['0.0', '31.7', '57.3'];
const PRE = O.map((o, n) => N.map((k, q) => `vec3 ${k}${n} = fract((c + ${(q - 1).toFixed(1)} + ${o}) * 0.3183099 + vec3(0.71, 0.113, 0.419)) * 17.0;`).join(' ')).join('\n');
const LOOP = [0, 1, 2].flatMap((k) => [0, 1, 2].flatMap((j) => { const h = [0, 1, 2].map((n) => `vec2 u${n} = vec2(${N[j]}${n}.y * ${N[k]}${n}.z, ${N[j]}${n}.y + ${N[k]}${n}.z);`).join(' '); return `{ ${h} ${[0, 1, 2].map((i) => `{ vec3 g = vec3(${i - 1}.0, ${j - 1}.0, ${k - 1}.0), d = g + fract(vec3(${[0, 1, 2].map((n) => `${N[i]}${n}.x * u${n}.x * (${N[i]}${n}.x + u${n}.y)`).join(', ')})) - f; float l = dot(d, d); if (l < best) { best = l; bestCell = c + g; bestD = d; } }`).join(' ')} }`; })).join('\n');
export function quick(src) { if (!src.includes('float clayNoise(vec3 x){')) return src; const i = src.indexOf('float clayNoise(vec3 x){'), j = src.indexOf('float clayFbm'); src = src.slice(0, i) + NOISE + '\n' + src.slice(j);
  const a = src.indexOf('  for (int k = -1; k <= 1; k++) for (int j = -1'), b = src.indexOf('  float present = step(0.62'); if (a < 0) return src;
  return src.slice(0, a) + PRE + '\n' + LOOP + '\n  best = sqrt(best); if (best > 0.42) return 0.0;\n' + src.slice(b).replace(/float present = step\(0\.62, clayHash\(bestCell \+ 11\.3\)\);/, 'float present = step(0.62, clayHash(bestCell + 11.3)); if (present < 0.5) return 0.0;'); }
