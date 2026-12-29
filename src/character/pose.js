// How a character stands and moves. A pose is bone -> [x, y, z] turns; every bone rests square to the world, so the
// numbers mean the same thing on every body. move(name, t) runs in seconds and loops.
import { isBook } from './fit.js';
import { POSES } from './index.js';
const { sin, cos, PI } = Math;
export const LENGTH = { Stand: 4, Walk: 1, Guard: 2, Raise: 4, Wave: 2, Bow: 4 };
export function move(c, t = 0, name = POSES[c.pose]) {
  const L = LENGTH[name], a = (t / L) * 2 * PI, s = sin(a), armed = !!c.items.WEAPON, book = isBook(c.items.WEAPON), staff = c.items.WEAPON?.startsWith('WEAPON.1.');
  const P = { hips: [0, 0, 0], spine: [0.01 * s, 0, 0], chest: [0.015 * s, 0, 0], neck: [0, 0, 0], head: [-0.015 * s, 0, 0.012 * sin(a)], armUL: [0.02, 0, -0.2 - 0.012 * s], armLL: [-0.22, 0, 0], handL: [-0.05, 0, 0], armUR: [0.02, 0, 0.2 + 0.012 * s], armLR: [-0.22, 0, 0], handR: [-0.05, 0, 0], legUL: [0, 0, 0.0], legUR: [0, 0, 0], legLL: [0, 0, 0], legLR: [0, 0, 0], footL: [0, 0, 0], footR: [0, 0, 0], root: [0, 0, 0] };
  if (armed) { P.armUR = [0.1, 0, 0.02 + 0.012 * s]; P.armLR = [-1.35 + 0.015 * s, 0, 0]; P.handR = [0.1, 0, 0.16]; if (staff) { P.armUR = [-0.2, 0, -0.12]; P.armLR = [-1.2, 0, 0]; P.handR = [0, 0, 0.14]; } } 
  if (book) { P.armUR = [-0.1, 0, 0.12]; P.armLR = [-1.32 + 0.015 * s, 0, 0]; P.handR = [0, 0, 1.4]; P.head = [0.06, -0.1, 0]; }
  if (name === 'Walk') { const k = /^CHEST\.[0-3]\./.test(c.items.CHEST ?? '') ? 0.24 : 0.52; P.legUL = [-k * s, 0, 0]; P.legUR = [k * s, 0, 0]; P.legLL = [0.1 + k * Math.max(0, cos(a)), 0, 0]; P.legLR = [0.1 + k * Math.max(0, -cos(a)), 0, 0]; P.footL = [0.12 * s, 0, 0]; P.footR = [-0.12 * s, 0, 0]; P.armUL[0] = 0.5 * s; P.armLL[0] = -0.4; if (!armed) { P.armUR[0] = -0.5 * s; P.armLR[0] = -0.4; } else P.armUR[0] -= 0.12 * s; P.chest = [0.05, 0.08 * s, 0]; P.head = [-0.03, -0.06 * s, 0.03 * s]; P.hips = [0, -0.07 * s, 0]; P.root = [0, -0.05 + 0.035 * cos(2 * a), 0]; }
  if (name === 'Guard') { P.legUL = [-0.34, 0, 0.1]; P.legLL = [0.36, 0, 0]; P.legUR = [0.22, 0, -0.12]; P.legLR = [0.2, 0, 0]; P.footR = [-0.4, 0, 0]; P.root = [0, -0.075 - 0.01 * s, 0]; P.hips = [0, -0.35, 0]; P.head = [0.02, 0.28, 0]; P.armUL = [-0.65, 0, -0.1]; P.armLL = [-1.15, 0, -0.35]; if (!armed) { P.armUR = [-0.45, 0, 0.12]; P.armLR = [-1.5, 0, 0.3]; } else if (!book) { P.armUR = [-0.35, 0, -0.1]; P.armLR = [-1.15, 0, 0]; P.handR = [0.42, 0, 0.3 + 0.03 * s]; } }
  if (name === 'Raise') { P.armUR = [-2.55 + 0.03 * s, 0, -0.18]; P.armLR = [-0.25, 0, 0]; P.handR = armed && !book ? [1.15, 0, 0.1] : [0, 0, 0]; if (book) { P.armUR = [-1.5, 0, -0.1]; P.armLR = [-0.75, 0, 0]; P.handR = [0.75, 0, 1.4]; } P.head = [-0.2, -0.12, 0]; P.chest = [-0.07, 0, 0.04]; P.armUL = [0.12, 0, 0.0]; P.armLL = [-0.35, 0, 0]; }
  if (name === 'Wave') { P.armUL = [-0.25, 0, 1.75]; P.armLL = [-0.2, 0, 0.75 + 0.3 * sin(2 * a)]; P.handL = [0, -1.3, 0.12 * sin(2 * a)]; P.head = [0, 0.06, 0.09]; P.chest = [0, 0, -0.03]; }
  if (name === 'Bow') { const b = 0.5 - 0.5 * cos(a), e = Math.min(1, b * 1.5); P.spine = [0.4 * e, 0, 0]; P.chest = [0.3 * e, 0, 0]; P.head = [0.2 * e, 0, 0]; P.armUL = [-0.55 * e, 0, -0.2 - 0.28 * e]; P.armLL = [-0.25 - 1.2 * e, 0, -0.75 * e]; if (armed) { P.armUR = [0.25, 0, -0.25 * e]; P.armLR[0] += 0.2 * e; } else P.armUR = [0.35 * e, 0, 0.2 - 0.45 * e]; }
  return P;
}
