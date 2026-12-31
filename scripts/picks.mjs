// Which real, valid item stands for each base, Order and name on the walls. Worked out once, here, so no visitor has to:
//   node scripts/picks.mjs   ->   src/gallery/picks.json
import fs from 'node:fs';
import { SLOTS, catalog, identity, enumerateValidDescriptors } from '../src/protocol/index.js'; import { baseId, orderId } from '../src/gallery/picks.js'; import { ORDERS } from '../src/sculpt/motifs.js';
const named = (kind, i) => { for (let n = 0; n < 8; n++) { const slot = SLOTS[(i * 5 + 1 + n) % 8]; for (const f of [{ greatness: 19 + (i % 2) }, {}]) { const L = [...enumerateValidDescriptors(slot, { ...f, [kind]: i })].filter((d) => d[kind] === i); if (L.length) return identity(L[(i * 101) % L.length]); } } return null; /* the contract knows the word but its arithmetic never reaches it: a third of them */ };
export const picks = () => ({ bases: Object.fromEntries(SLOTS.map((s) => [s, catalog.baseItems[s].map((_, i) => baseId(s, i))])), orders: ORDERS.map((_, o) => Object.fromEntries(SLOTS.map((s) => [s, orderId(s, o)]))), prefixes: catalog.namePrefixes.map((_, i) => named('namePrefixIndex', i)), suffixes: catalog.nameSuffixes.map((_, i) => named('nameSuffixIndex', i)), rhythms: ORDERS.map((o) => o.rhythm) });
if (process.argv[1]?.endsWith('picks.mjs')) fs.writeFileSync('src/gallery/picks.json', JSON.stringify(picks()));
