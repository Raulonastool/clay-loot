// The OG Loot protocol: exact decoding, naming, validity and enumeration. No renderer, wallet or network.
import { keccak_256 } from '@noble/hashes/sha3';
import { utf8ToBytes, bytesToHex } from '@noble/hashes/utils';
import catalog from '../../data/og-loot-catalog.json' with { type: 'json' };

export { catalog };
export const CONTRACT = catalog.source.contract;
export const SLOTS = ['WEAPON', 'CHEST', 'HEAD', 'WAIST', 'FOOT', 'HAND', 'NECK', 'RING'];
const M = { greatness: 21, order: 16, namePrefix: 69, nameSuffix: 18 };
const gcd = (a, b) => (b ? gcd(b, a % b) : a), lcm = (a, b) => (a / gcd(a, b)) * b;
export const period = (slot) => [catalog.baseItems[slot].length, 21, 16, 69, 18].reduce(lcm);

/** Traits carried by a residue r (a BigInt hash or a Number residue class). */
export function fromResidue(slot, r) {
  const m = typeof r === 'bigint' ? (n) => Number(r % BigInt(n)) : (n) => r % n;
  const baseIndex = m(catalog.baseItems[slot].length), greatness = m(M.greatness);
  return finish({
    slot, baseIndex, greatness,
    orderIndex: greatness >= 15 ? m(M.order) : null,
    namePrefixIndex: greatness >= 19 ? m(M.namePrefix) : null,
    nameSuffixIndex: greatness >= 19 ? m(M.nameSuffix) : null,
  });
}
function finish(d) {
  const out = { slot: d.slot, baseIndex: d.baseIndex, baseName: catalog.baseItems[d.slot][d.baseIndex], greatness: d.greatness,
    orderIndex: d.orderIndex ?? null, namePrefixIndex: d.namePrefixIndex ?? null, nameSuffixIndex: d.nameSuffixIndex ?? null, plusOne: d.greatness === 20 };
  out.displayName = formatLootItem(out);
  return out;
}

/** The exact string the contract getter returns. */
export function formatLootItem(d) {
  let s = catalog.baseItems[d.slot][d.baseIndex];
  if (d.orderIndex != null) s += ' ' + catalog.orders[d.orderIndex];
  if (d.namePrefixIndex != null) s = `"${catalog.namePrefixes[d.namePrefixIndex]} ${catalog.nameSuffixes[d.nameSuffixIndex]}" ${s}`;
  return d.greatness === 20 ? s + ' +1' : s;
}

export function hashSlot(slot, tokenId) {
  if (!SLOTS.includes(slot)) throw new RangeError(`Unknown slot ${slot}`);
  const id = BigInt(tokenId);
  if (id < 0n) throw new RangeError('Token ID must not be negative');
  return '0x' + bytesToHex(keccak_256(utf8ToBytes(slot + id.toString(10))));
}
export function decodeOgSlot(slot, tokenId) {
  const rawHash = hashSlot(slot, tokenId);
  return { descriptor: fromResidue(slot, BigInt(rawHash)),
    provenance: { collection: 'og', chainId: 1, contract: CONTRACT, tokenId: BigInt(tokenId).toString(), rawHash } };
}
/** Eight items of OG bag 1–8000. A decoded ID is not proof the bag was minted. */
export function decodeOgBag(tokenId) {
  const id = BigInt(tokenId);
  if (id < 1n || id > 8000n) throw new RangeError('OG bag IDs run from 1 to 8000');
  return SLOTS.map((s) => decodeOgSlot(s, id));
}

// Validity: all traits are remainders of one number, so every pair must agree modulo the gcd of its moduli.
const residues = (d) => [[catalog.baseItems[d.slot].length, d.baseIndex], [21, d.greatness], [16, d.orderIndex], [69, d.namePrefixIndex], [18, d.nameSuffixIndex]].filter(([, v]) => v != null);
export function validateDescriptor(d) {
  const errors = [];
  if (!SLOTS.includes(d?.slot)) return { valid: false, errors: ['unknown slot'] };
  const int = (v, n, name) => { if (!Number.isInteger(v) || v < 0 || v >= n) errors.push(`${name} out of range`); };
  int(d.baseIndex, catalog.baseItems[d.slot].length, 'baseIndex'); int(d.greatness, 21, 'greatness');
  const gate = (v, on, n, name) => { if (on) int(v, n, name); else if (v != null) errors.push(`${name} is not active at greatness ${d.greatness}`); };
  gate(d.orderIndex, d.greatness >= 15, 16, 'orderIndex');
  gate(d.namePrefixIndex, d.greatness >= 19, 69, 'namePrefixIndex');
  gate(d.nameSuffixIndex, d.greatness >= 19, 18, 'nameSuffixIndex');
  if (!errors.length) {
    const rs = residues(d);
    for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) {
      const g = gcd(rs[i][0], rs[j][0]);
      if (rs[i][1] % g !== rs[j][1] % g) errors.push(`remainders mod ${rs[i][0]} and mod ${rs[j][0]} disagree`);
    }
  }
  return { valid: errors.length === 0, errors };
}

/** Stable identity of what a descriptor means, and the inverse. e.g. WEAPON.5.20.15.29.5 */
export const identity = (d) => [d.slot, d.baseIndex, d.greatness, d.orderIndex, d.namePrefixIndex, d.nameSuffixIndex].filter((v) => v != null).join('.');
export function parseIdentity(id) {
  const [slot, ...n] = String(id).split('.'), v = n.map(Number);
  if (!SLOTS.includes(slot) || v.length < 2 || v.some((x) => !Number.isInteger(x))) return null;
  const d = { slot, baseIndex: v[0], greatness: v[1], orderIndex: v[2] ?? null, namePrefixIndex: v[3] ?? null, nameSuffixIndex: v[4] ?? null };
  return validateDescriptor(d).valid ? finish(d) : null;
}

/** Every distinct structurally valid descriptor of a slot that matches the filters, lazily. */
export function* enumerateValidDescriptors(slot, f = {}) {
  const N = catalog.baseItems[slot].length, ok = (want, v) => want == null || want === v;
  // Each trait is checked against the ones already chosen, so an impossible pair is never carried any deeper.
  const agree = (n, m) => { const g = gcd(n, m); return g === 1 ? () => true : (a, b) => a % g === b % g; };
  const bg = agree(N, 21), bo = agree(N, 16), go = agree(21, 16), bp = agree(N, 69), gp = agree(21, 69), op = agree(16, 69), bs = agree(N, 18), gs = agree(21, 18), os = agree(16, 18), ps = agree(69, 18);
  for (let b = 0; b < N; b++) if (ok(f.baseIndex, b)) for (let g = 0; g < 21; g++) if (ok(f.greatness, g) && bg(b, g)) {
    const named = g >= 19;
    if (g < 15) { if (ok(f.orderIndex, null) && ok(f.namePrefixIndex, null) && ok(f.nameSuffixIndex, null)) yield finish({ slot, baseIndex: b, greatness: g }); continue; }
    for (let o = 0; o < 16; o++) { if (!ok(f.orderIndex, o) || !bo(b, o) || !go(g, o)) continue;
      if (!named) { if (ok(f.namePrefixIndex, null) && ok(f.nameSuffixIndex, null)) yield finish({ slot, baseIndex: b, greatness: g, orderIndex: o }); continue; }
      for (let p = 0; p < 69; p++) { if (!ok(f.namePrefixIndex, p) || !bp(b, p) || !gp(g, p) || !op(o, p)) continue;
        for (let s = 0; s < 18; s++) if (ok(f.nameSuffixIndex, s) && bs(b, s) && gs(g, s) && os(o, s) && ps(p, s)) yield finish({ slot, baseIndex: b, greatness: g, orderIndex: o, namePrefixIndex: p, nameSuffixIndex: s });
      } }
  }
}
/** Which values of one trait remain possible, given the others that are fixed. */
export function compatible(slot, trait, fixed) {
  const out = new Set(); for (const d of enumerateValidDescriptors(slot, { ...fixed, [trait]: undefined })) out.add(d[trait]); return [...out].sort((a, b) => a - b);
}
