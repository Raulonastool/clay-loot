// Moving between real items: every variation of a base, and the closest valid one when a single trait changes.
import { enumerateValidDescriptors } from './index.js';
const memo = new Map(), KEYS = ['greatness', 'orderIndex', 'namePrefixIndex', 'nameSuffixIndex'], W = { greatness: 1, orderIndex: 40, namePrefixIndex: 30, nameSuffixIndex: 20 };
export const variants = (d) => { const k = `${d.slot}.${d.baseIndex}`; if (!memo.has(k)) memo.set(k, [...enumerateValidDescriptors(d.slot, { baseIndex: d.baseIndex })]); return memo.get(k); };
/** The valid item closest to d once one trait is changed. The remainders are tied together, so others may have to move. */
export function change(d, key, v) { const L = variants(d).filter((x) => x[key] === v), cost = (x) => KEYS.reduce((c, k) => c + (k === key ? 0 : k === 'greatness' ? Math.abs(x[k] - d[k]) : x[k] !== d[k] ? W[k] : 0), 0); return L.reduce((a, b) => (cost(b) < cost(a) ? b : a), L[0]); }
/** The same traits, as nearly as they can be had, on another base. */
export function rebase(d, baseIndex) { const L = variants({ slot: d.slot, baseIndex }), cost = (x) => KEYS.reduce((c, k) => c + (k === 'greatness' ? Math.abs(x[k] - (d[k] ?? 12)) * 3 : x[k] !== (d[k] ?? null) ? 10 : 0), 0); return L.reduce((a, x) => (cost(x) < cost(a) ? x : a)); }
