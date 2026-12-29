import { carve, plan } from '../sculpt/index.js';
import { carvePart } from '../sculpt/sculptor.js';
import { parseIdentity, decodeOgSlot, identity } from '../protocol/index.js';
import { carveBody } from '../character/body.js';
let bags = {};
self.onmessage = ({ data: { job, id, detail, find, body, group } }) => {
  try {
    if (find) { const slot = id.split('.')[0]; if (!bags[slot]) { bags[slot] = new Map(); for (let i = 1; i <= 8000; i++) { const k = identity(decodeOgSlot(slot, i).descriptor); bags[slot].has(k) ? bags[slot].get(k).push(i) : bags[slot].set(k, [i]); } } return self.postMessage({ job, out: bags[slot].get(id) ?? [] }); }
    const out = body ? carveBody(body, detail, [group]) : carve(parseIdentity(id), detail); self.postMessage({ job, out }, out.flatMap((p) => [p.position.buffer, p.normal.buffer, p.color.buffer, p.index.buffer]));
  } catch (e) { self.postMessage({ job, error: String(e?.message ?? e) }); }
};
