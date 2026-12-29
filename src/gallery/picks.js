// Which real, valid descriptor stands for a base on the wall, or for an Order in a slot.
import { catalog, enumerateValidDescriptors, identity } from '../protocol/index.js';
const near = (list, g) => list.reduce((a, b) => (Math.abs(b.greatness - g) < Math.abs(a.greatness - g) ? b : a));
export const baseId = (slot, baseIndex) => identity(near([...enumerateValidDescriptors(slot, { baseIndex })].filter((d) => d.greatness < 15), 12.4));
export function orderId(slot, orderIndex) { const list = [15, 16, 17, 18].flatMap((greatness) => [...enumerateValidDescriptors(slot, { greatness, orderIndex })]), n = catalog.baseItems[slot].length, want = (orderIndex * 7 + slot.length * 3) % n; return identity(list.reduce((a, b) => (Math.abs(b.baseIndex - want) < Math.abs(a.baseIndex - want) ? b : a))); }
