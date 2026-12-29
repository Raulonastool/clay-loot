// How Loot is worn. Every item keeps its own sculpture: here it is only placed, sized by measuring what lies under
// it, and told which bones to follow. Plain arrays in, plain arrays out.
import { JOINTS, HEAD_AT, HEAD_SIZE, HAND_SIZE } from './body.js';
import { PEOPLES } from './index.js';
import { parseIdentity } from '../protocol/index.js';
const { max, min, abs, hypot, sin, cos, sqrt } = Math, clamp = (v, a = 0, b = 1) => min(b, max(a, v)), ss = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const BONES = ['hips', 'spine', 'chest', 'neck', 'head', 'armUL', 'armLL', 'handL', 'armUR', 'armLR', 'handR', 'legUL', 'legLL', 'footL', 'legUR', 'legLR', 'footR'], B = Object.fromEntries(BONES.map((n, i) => [n, i]));
export const PARENT = { hips: null, spine: 'hips', chest: 'spine', neck: 'chest', head: 'neck', armUL: 'chest', armLL: 'armUL', handL: 'armLL', armUR: 'chest', armLR: 'armUR', handR: 'armLR', legUL: 'hips', legLL: 'legUL', footL: 'legLL', legUR: 'hips', legLR: 'legUR', footR: 'legLR' };
export const REST = Object.fromEntries(BONES.map((n) => { const j = JOINTS[n] ?? JOINTS[n.slice(0, -1) + 'L']; return [n, n.endsWith('R') ? [-j[0], j[1], j[2]] : j.slice()]; }));
const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a) => { const l = hypot(...a) || 1; return a.map((v) => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// ---- which bones a point follows: fills [bone, weight] pairs
const along = (y) => (y > 1.24 ? [[B.chest, ss(1.28, 1.62, y)], [B.spine, 1 - ss(1.28, 1.62, y)]] : [[B.spine, ss(1.0, 1.24, y)], [B.hips, 1 - ss(1.0, 1.24, y)]]);
const torsoW = (p) => { if (p[1] > 0.98) return along(p[1]); const k = 0.72 * ss(0.98, 0.45, p[1]), l = ss(-0.2, 0.2, p[0]); return [[B.hips, 1 - k], [B.legUL, k * l], [B.legUR, k * (1 - l)]]; };
const legW = (p) => { const s = p[0] > 0 ? 'L' : 'R', y = p[1], h = ss(0.86, 1.04, y) * 0.9 + ss(0.12, 0, abs(p[0])) * ss(0.7, 0.9, y) * 0.1; if (y > 0.58) { const k = ss(0.68, 0.5, y); return [[B.hips, h], [B['legU' + s], (1 - h) * (1 - k)], [B['legL' + s], (1 - h) * k]]; } const k = ss(0.68, 0.5, y), f = ss(0.24, 0.14, y); return [[B['legU' + s], 1 - k], [B['legL' + s], k * (1 - f)], [B['foot' + s], k * f]]; };
const armW = (p) => { const s = p[0] > 0 ? 'L' : 'R', a = REST['armU' + s], b = REST['armL' + s], c = REST['hand' + s], u = unit(sub(c, a)), t = dot(sub(p, a), u), e = dot(sub(b, a), u), l = dot(sub(c, a), u), k = ss(e - 0.09, e + 0.09, t), h = 0.5 * ss(l - 0.05, l + 0.06, t), q = 0.6 * ss(0.05, -0.12, t); return [[B.chest, q], [B['armU' + s], (1 - q) * (1 - k)], [B['armL' + s], (1 - q) * k * (1 - h)], [B['hand' + s], (1 - q) * k * h]]; };
/** Under a sleeve the upper arm is drawn in towards its bone, and the shoulder tucked away. */
const slim = (p) => { const s = p[0] > 0 ? 'L' : 'R', a = REST['armU' + s], u = unit(sub(REST['hand' + s], a)), t = dot(sub(p, a), u), k = 0.5 + 0.35 * ss(0.3, 0.62, t), o = a.map((v, i) => v + u[i] * t), tuck = 0.07 * ss(0.2, -0.05, t); return p.map((v, i) => o[i] + (v - o[i]) * k - (i === 1 ? tuck : 0)); };
const only = (n) => () => [[B[n], 1]], handW = (p) => [[p[0] > 0 ? B.handL : B.handR, 1]], shinW = (p) => { const s = p[0] > 0 ? 'L' : 'R', f = ss(0.3, 0.16, p[1]); return [[B['legL' + s], 1 - f], [B['foot' + s], f]]; };

// ---- the hand frame: fingers down the arm, back outwards, thumb forward. grip curls the fingers round a haft.
const frame = (s) => { const w = REST['hand' + s], y = unit(sub(w, REST['armL' + s])), o = unit(sub([s === 'L' ? 1 : -1, 0, 0], y.map((v) => v * (s === 'L' ? y[0] : -y[0])))), x = cross(y, o); return { w, x, y, z: o }; };
const HAND = { L: frame('L'), R: frame('R') };
const onHand = (s, [x, y, z], size = HAND_SIZE) => { const H = HAND[s]; return [0, 1, 2].map((a) => H.w[a] + size * (H.x[a] * x + H.y[a] * (y - 0.36) + H.z[a] * z)); };
const GR = 0.15, GY = 0.68;
const grip = ([x, y, z]) => { if (y <= GY) return [x, y, z]; const t = min((y - GY) / GR, 3.5), r = GR + z - 0.01; return [x, GY + r * sin(t), -GR + r * cos(t)]; };
const handAt = (gripped, size) => (p) => { const s = p[0] < 0 ? 'L' : 'R', c = s === 'L' ? -0.4 : 0.4; let q = [p[0] - c, p[1], p[2]]; if (gripped && s === 'R') q = grip(q); else if (q[1] > 0.7) { const t = q[1] - 0.7; q = [q[0], q[1] - t * t * 0.12, q[2] - t * t * 0.5]; } return onHand(s, q, size); };

/** Where a weapon is held, how large it is made, and whether it is a book. */
export const HELD = [[0.42, 0.7], [1.3, 0.95], [0.38, 0.72], [0.38, 0.68], [0.38, 0.72], [0.36, 0.72], [0.42, 0.7], [0.36, 0.7, 0.05], [0.46, 0.72], [0.36, 0.72], [0.45, 0.66], [0.45, 0.68], [0.32, 0.66], [0.32, 0.66], [0, 0.36], [0, 0.34], [0, 0.34], [0, 0.4]];
export const isBook = (id) => { const d = id && parseIdentity(id); return !!d && d.baseIndex > 13; };
// headgear: size [across, up], height, and what it covers. full: closed over the face.
const HATS = [[1, 1, 0.02, 'ears hair mane'], [0.98, 1, 0.04, 'ears hair'], [1, 1, 0.02, 'all'], [1, 1, 0.0, 'all'], [0.84, 0.72, 0.6, 'hair'], [0.7, 0.7, 0.76, ''], [0.7, 0.8, 0.76, ''], [0.82, 0.7, 0.58, 'hair'], [0.86, 0.74, 0.55, 'hair'], [0.82, 0.8, 0.68, 'hair'], [0.7, 0.72, 0.76, ''], [1, 1, -0.15, 'ears hair mane'], [1, 1, -0.15, 'ears hair mane'], [1, 1, -0.15, 'ears hair mane'], [1, 1, -0.15, 'ears hair mane']];
const TOP = [1.71, 1.62, 1.58, 1.58, 1.18, 1.38, 1.42, 1.42, 1.4, 1.34, 1.38, 1.38, 1.4, 1.42, 1.4];
const inHead = ([x, y, z]) => [HEAD_AT[0] + x * HEAD_SIZE, HEAD_AT[1] + y * HEAD_SIZE, HEAD_AT[2] + z * HEAD_SIZE];

/** The pieces of the body that show, given what is worn. */
export function hides(c) { const it = c.items, base = (s) => (it[s] ? parseIdentity(it[s]).baseIndex : -1), hat = it.HEAD ? HATS[base('HEAD')][3] : '', closed = hat === 'all';
  return ({ group, name }) => { if (group === 'hands') return !!it.HAND; if (group === 'feet') return !!it.FOOT; if (group === 'torso') return name.startsWith('bare') ? !!it.CHEST : name === 'under' ? !it.CHEST : false;
    if (name === 'capped') return !/^hair/.test(hat); if (group === 'head' && hat) { if (closed) return !/^(eyes|irises|pupils|horns)/.test(name); return hat.split(' ').some((h) => name.startsWith(h)); } return false; }; }

/** Move pieces into the body's own space. map: point -> point; weigh: point -> bones. */
function lay(pieces, map, weigh, tag) { return pieces.map((p) => { const n = p.position.length / 3, position = new Float32Array(p.position.length), bones = new Uint8Array(n * 4), weights = new Float32Array(n * 4), m = typeof map === 'function' && map.length === 2 ? (q) => map(q, p) : map;
  for (let i = 0; i < n; i++) { const q = m([p.position[i * 3], p.position[i * 3 + 1], p.position[i * 3 + 2]]); position.set(q, i * 3); let t = 0; const W = weigh(q, p); for (const w of W) t += w[1]; W.forEach(([b, w], j) => { bones[i * 4 + j] = b; weights[i * 4 + j] = w / t; }); }
  return { ...p, position, bones, weights, ...tag }; }); }
/** How far something already placed reaches: across and to the front at a height, from its own geometry. */
function reach(list, y0, y1, wide = 9) { let x = 0, f = -9, b = 9; for (const { position: p } of list) for (let i = 0; i < p.length; i += 3) if (p[i + 1] > y0 && p[i + 1] < y1 && abs(p[i]) < wide) { x = max(x, abs(p[i])); f = max(f, p[i + 2]); b = min(b, p[i + 2]); } return { x, front: f, back: b }; }

/** body: pieces from carveBody. gear: { SLOT: pieces }. Returns every piece in rest space, weighted, tagged with its slot. */
export function dressUp(c, body, gear) {
  const hidden = hides(c), out = [], held = !!(gear.WEAPON && c.items.WEAPON), book = isBook(c.items.WEAPON), d = (s) => parseIdentity(c.items[s]), on = [];
  const G = { head: [inHead, only('head')], torso: [(p) => p, (p, q) => (q.name === 'neck' ? [[B.neck, ss(2.02, 2.16, p[1])], [B.chest, 1 - ss(2.02, 2.16, p[1])]] : torsoW(p))], arms: [c.items.CHEST ? slim : (p) => p, armW], legs: [(p) => p, legW], hands: [handAt(held && !book), handW], feet: [(p) => p, shinW], tail: [(p) => p, only('hips')], wings: [(p) => p, only('chest')] };
  for (const p of body) if (!hidden(p)) { const q = lay([p], ...G[p.group], { slot: null, group: p.group })[0]; out.push(q); if (p.group === 'torso' && p.name !== 'neck') on.push(q); }
  if (gear.CHEST) { const b = d('CHEST').baseIndex, robe = b < 4, top = TOP[b], w = b === 4 ? 0.92 : 0.86, k = robe ? 0.86 : (2.1 - 0.84) / top, bend = robe ? 0.95 : 0, low = robe ? (2.1 - (top - bend) * k - (b ? 0.24 : 0.1)) / bend : 0;
    const Y = (y) => (y > bend ? 2.1 - (top - y) * k : 2.1 - (top - bend) * k - (bend - y) * low), arm = /^(sleeves|wings|cuffs|rolls)/, isArm = (n) => arm.test(n) && !(b === 10 && n === 'wings');
    // the sleeves are turned onto the arms: find the line each pair was cut on
    let S = null; const cut = gear.CHEST.filter((p) => isArm(p.name) && !/cuffs|rolls/.test(p.name)); if (cut.length) { const P = [], c0 = [0, 0, 0], c1 = [0, 0, 0]; let far = -9, n0 = 0, n1 = 0; for (const p of cut) for (let i = 0; i < p.position.length; i += 9) if (p.position[i] > 0) { P.push([p.position[i] * w, Y(p.position[i + 1]), p.position[i + 2] * w]); far = max(far, P[P.length - 1][0] - P[P.length - 1][1]); } const nearest = P.reduce((m, q) => min(m, q[0] - q[1]), 9);
      for (const q of P) { const t = (q[0] - q[1] - nearest) / (far - nearest); if (t < 0.22) { n0++; q.forEach((v, a) => { c0[a] += v; }); } if (t > 0.84) { n1++; q.forEach((v, a) => { c1[a] += v; }); } } const a = c0.map((v) => v / n0), e = c1.map((v) => v / n1), A = [0.29, 1.97, 0], Z = REST.handL, u = unit(sub(e, a)), v = unit(sub(Z, A)); S = { a, u, A, v, k: hypot(...sub(Z, A)) * (b === 0 ? 0.98 : b === 1 ? 0.95 : 0.9) / hypot(...sub(e, a)), ang: Math.atan2(v[1], v[0]) - Math.atan2(u[1], u[0]) }; }
    const swing = (q) => { const s = q[0] < 0 ? -1 : 1, x = q[0] * s - S.a[0], y = q[1] - S.a[1], co = cos(S.ang), si = sin(S.ang), X = x * co - y * si, Yy = x * si + y * co, z = q[2] - S.a[2], t = X * S.v[0] + Yy * S.v[1], g = t * (S.k - 1); return [s * (S.A[0] + X + S.v[0] * g), S.A[1] + Yy + S.v[1] * g, z + S.A[2] + S.v[2] * max(0, t) * 0.6]; };
    const onArm = (q, p) => S && (isArm(p.name) || (p.ornament || /tally|seal|blossom/.test(p.name)) && abs(q[0]) > 0.5 && q[1] > 1.1);
    const map = (r, p) => { const q = [r[0] * w, Y(r[1]), r[2] * w]; return onArm(q, p) ? swing(q) : q; };
    const wear = lay(gear.CHEST, map, (q, p) => (S && (isArm(p.name) || p.ornament && abs(q[0]) > 0.52 && q[1] > 1.0) ? armW(q) : /^(pauldrons|caps)/.test(p.name) ? [[B.chest, 0.6], [q[0] > 0 ? B.armUL : B.armUR, 0.4]] : torsoW(q)), { slot: 'CHEST' }); out.push(...wear); on.push(...wear.filter((p) => !isArm(p.name) && !p.ornament && !/^(pauldrons|caps|horns|halo|spines)/.test(p.name))); }
  if (gear.WAIST) { const y = 1.03, m = reach(on, y, y + 0.2), kx = clamp((m.x - 0.02) / 0.625, 0.45, 0.86), kz = clamp((max(m.front, -m.back) - 0.02) / 0.475, 0.45, 0.95); const lower = (p) => (p[2] > 0.56 ? [p[0], p[1] - (p[2] - 0.56) * 1.25, 0.56 + (p[2] - 0.56) * 0.24] : p); // ends that lay forward on a table now hang
    out.push(...lay(gear.WAIST, (p) => { const q = lower(p); return [q[0] * kx, y + q[1] * 0.62, q[2] * kz]; }, () => [[B.hips, 0.7], [B.spine, 0.3]], { slot: 'WAIST' })); }
  if (gear.FOOT) out.push(...lay(gear.FOOT, (p) => [p[0] * 0.8 + (p[0] > 0 ? 0.01 : -0.01), p[1] * 0.78, p[2] * 0.8 + 0.02], shinW, { slot: 'FOOT' }));
  if (gear.HAND) out.push(...lay(gear.HAND, handAt(held && !book), handW, { slot: 'HAND' }));
  if (gear.HEAD) { const b = d('HEAD').baseIndex, [kx, ky, y0] = HATS[b], spore = PEOPLES[c.people].id === 'sporefolk' && !HATS[b][3], up = y0 + (spore ? 0.36 : 0); const wear = lay(gear.HEAD, ([x, y, z]) => inHead([x * kx, y * ky + up, z * kx - 0.02]), only('head'), { slot: 'HEAD' }); out.push(...wear); on.push(...wear.filter((p) => b > 10 && p.name === 'hood')); }
  if (gear.NECK) { const b = d('NECK').baseIndex, s = 0.42, y0 = [0.62, 0.7, 0.78][b], Yd = 1.66, m = reach(on, Yd - y0 * s, Yd + 0.02, 0.16), z0 = max(m.front, 0.2) + 0.03, long = (1.68 - y0) * s, tilt = Math.asin(clamp((z0 + 0.2) / long, 0, 0.97)), hood = gear.HEAD && d('HEAD').baseIndex > 10, st = sin(tilt), ct = max(cos(tilt), 0.62);
    out.push(...lay(gear.NECK, ([x, y, z]) => { const t = max(0, y - y0) * s, r = ss(0, 0.12, t); return [x * s * (hood ? 1.15 : 1), Yd + min(0, y - y0) * s + t * (ct + (1 - r) * (1 - ct) * 0.4), z0 + z * s * 0.8 - t * (z0 + 0.2) / long]; }, only('chest'), { slot: 'NECK' })); }
  if (gear.RING) { const s = gear.HAND ? 0.2 : 0.165; out.push(...lay(gear.RING, ([x, y, z]) => onHand('L', [x * s - 0.05, 0.86 - z * s, y * s + 0.005]), only('handL'), { slot: 'RING' })); }
  if (gear.WEAPON) { const b = d('WEAPON').baseIndex, [y0, s, x0 = 0] = HELD[b], k = s / HAND_SIZE; // a haft lies across the palm, business end past the thumb; a book stands on it
    out.push(...lay(gear.WEAPON, book ? ([x, y, z]) => onHand('R', [x * k + 0.0, 0.62 + z * k, -0.1 - y * k]) : ([x, y, z]) => onHand('R', [-(y - y0) * k, GY + 0.01 - (x - x0) * k * 0 + z * k, -GR + 0.0 + (x - x0) * k]), only('handR'), { slot: 'WEAPON' })); }
  return out;
}

/** The body's proportions as one matrix per bone (row-major 3x3 and where its joint moves to). */
export function shapeOf(c) {
  const p = { height: 1, girth: 1, head: 1, leg: 1, arm: 1, hand: 1, foot: 1, ...PEOPLES[c.people].shape }, w = [0, 1, 0.5][c.figure], g = p.girth * (0.82 + 0.36 * c.build / 100), H = p.height * (1 - 0.03 * w) * (0.86 + 0.28 * c.height / 100), limb = 1 + (g - 1) * 0.8, J = {}, M = {};
  p.head *= 1.26; p.hand *= 1.3; p.foot *= 1.22; p.leg *= 0.84; p.arm *= 0.93; // the storybook proportions clay likes
  const lift = REST.hips[1] * p.leg, diag = (x, y, z) => [x, 0, 0, 0, y, 0, 0, 0, z], chestX = g * (1 - 0.07 * w), depth = 1 + (g - 1) * 0.9;
  for (const n of BONES) { const r = REST[n], side = n.endsWith('R') ? -1 : 1; let j, m;
    if (n === 'hips') { j = [0, lift, 0]; m = diag(g * (1 + 0.03 * w), 1, depth); } else if (n === 'spine') { j = [0, lift + r[1] - REST.hips[1], 0]; m = diag(g * (1 - 0.13 * w), 1, depth * (1 - 0.06 * w)); } else if (n === 'chest') { j = [0, lift + r[1] - REST.hips[1], 0]; m = diag(chestX, 1, depth); }
    else if (n === 'neck') { j = [0, lift + r[1] - REST.hips[1], 0]; m = diag(limb * (1 - 0.06 * w), 1, limb); } else if (n === 'head') { j = [0, lift + r[1] - REST.hips[1], 0]; m = diag(p.head, p.head, p.head); }
    else if (n.startsWith('arm') || n.startsWith('hand')) { const s = side < 0 ? 'R' : 'L', a = REST['armU' + s], up = [a[0] * chestX, a[1] - REST.hips[1] + lift, 0], u = n.startsWith('hand') ? null : unit(sub(REST[(n.startsWith('armU') ? 'armL' : 'hand') + s], r)); j = up.map((v, i) => v + (r[i] - a[i]) * p.arm); if (u) { m = []; for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) m.push((i === k ? limb : 0) + (p.arm - limb) * u[i] * u[k]); } else m = diag(p.hand, p.hand, p.hand); }
    else { const x = r[0] * g; j = [x, r[1] * p.leg, r[2]]; m = n.startsWith('foot') ? diag(p.foot, r[1] * p.leg / r[1], p.foot) : diag(limb, p.leg, limb); }
    J[n] = j; M[n] = m; }
  for (const n of ['neck', 'head']) J[n][1] -= n === 'head' ? 0.1 : 0.05; return { J, M, H };
}
/** Give placed pieces those proportions. */
export function shapeUp(pieces, shape) { const L = BONES.map((n) => { const m = shape.M[n], r = REST[n], j = shape.J[n]; return [...m, ...[0, 1, 2].map((a) => j[a] - (m[a * 3] * r[0] + m[a * 3 + 1] * r[1] + m[a * 3 + 2] * r[2]))]; });
  for (const p of pieces) { const P = p.position; for (let i = 0, v = 0; i < P.length; i += 3, v += 4) { const x = P[i], y = P[i + 1], z = P[i + 2]; let X = 0, Y = 0, Z = 0; for (let j = 0; j < 4; j++) { const w = p.weights[v + j]; if (!w) continue; const m = L[p.bones[v + j]]; X += w * (m[0] * x + m[1] * y + m[2] * z + m[9]); Y += w * (m[3] * x + m[4] * y + m[5] * z + m[10]); Z += w * (m[6] * x + m[7] * y + m[8] * z + m[11]); } P[i] = X; P[i + 1] = Y; P[i + 2] = Z; } }
  return pieces; }
