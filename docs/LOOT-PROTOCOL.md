# Contract-derived data model

### The complete base catalog

Exactly 101 original base item names across 8 slots. Read their ordered arrays straight from the verified contract, not a guessed list and not an alphabetical list. Create machine-readable `og-loot-catalog.json` with the exact spelling, punctuation, order and index of each entry. Include arrays for the 16 item suffixes (Orders), 69 name prefixes and 18 name suffixes.

| Slot | Prefix to hash | Original array | Count |
|---|---|---|---:|
| Weapon | WEAPON | weapons | 18 |
| Chest | CHEST | chestArmor | 15 |
| Head | HEAD | headArmor | 15 |
| Waist | WAIST | waistArmor | 15 |
| Foot | FOOT | footArmor | 15 |
| Hand | HAND | handArmor | 15 |
| Neck | NECK | necklaces | 3 |
| Ring | RING | rings | 5 |
| Total | | | 101 |

Each array position is an identifier, not automatically a power ranking. The contract contains no explicit attack stats, class, tier assignment, element, palette, physical material or lore. Loot Survivor's T1–T5 mapping and evolution are derivative game mechanics. If helpful, include its tier taxonomy as an OPTIONAL labeled crosswalk based on its own published implementation. Do not make it part of OG generation, and do not assume that array order is tier.

### Exact OG algorithm

One deterministic hash per slot per token ID. For each slot, concatenate the uppercase prefix above and the token ID's ordinary ASCII decimal representation (no padding, no separator). Hash the UTF-8 bytes with Ethereum Keccak-256. Interpret the result as an unsigned 256-bit integer, using BigInt.

Let r be this integer and N the slot array length:

- Base index = r mod N.
- Greatness = r mod 21, so it is an integer from 0 through 20.
- If greatness >= 15, the attached Order index = r mod 16.
- If greatness >= 19, the generated name contains a prefix at r mod 69 and a name suffix at r mod 18.
- Greatness 20 additionally receives the literal +1 marker. Greatness 19 receives a name but no +1.
- Inactive modifiers are absent/null, not empty invented names. All rolls share the SAME hash. Do not independently randomize them.

The original onchain display uses four bands:
| Values | Onchain text treatment | Proposed artwork interpretation |
|---|---|---|
| 0–14 | Base item only | Fine gradations of condition/detail; retain ordinary identity |
| 15–18 | Base plus an Order suffix | Clearly legible Order tradition integrated into the sculpture |
| 19 | Name plus base plus Order suffix | Distinct named relic, decorative structure |
| 20 | Named item plus Order suffix and +1 | Additional masterwork detail, not simply a glow |

Even when two items display identical text, their raw greatness may differ. Preserve that hidden data in our recipe; make every reachable numeral visibly meaningful through small deterministic craft choices. If two sources resolve to the same meaningful descriptor, they should render the same canonical item unless an explicitly separate custom style/instance setting is selected. Treat the raw hash and provenance as data, not an automatic seed for a unique physical identity per bag.

Suggested small TypeScript equivalent (original implementation specification, not a dependency):
```ts
import { keccak256, toHex } from 'viem';

function decodeOgSlot(slot: string, tokenId: bigint, catalog: Catalog) {
  const entries = catalog.baseItems[slot]; // keys are validated uppercase slot prefixes
  const hash = keccak256(toHex(slot + tokenId.toString(10)));
  const r = BigInt(hash);
  const index = (n: number) => Number(r % BigInt(n));
  const baseIndex = index(entries.length);
  const greatness = index(21);
  const orderIndex = greatness >= 15 ? index(catalog.orders.length) : null;
  const namePrefixIndex = greatness >= 19 ? index(catalog.namePrefixes.length) : null;
  const nameSuffixIndex = greatness >= 19 ? index(catalog.nameSuffixes.length) : null;
  return { slot, hash, baseIndex, greatness, orderIndex,
           namePrefixIndex, nameSuffixIndex, plusOne: greatness === 20 };
}
```
Keep the full hash in provenance when pertinent; never convert it to a JS Number. Ensure the exact original text formatting matches all eight contract getters. A name is of the form quoted prefix + space + name suffix, followed by the base item, then the item suffix, then an optional +1. Do not parse greatness 0–14 or 15–18 from the text alone; it is not exposed at that resolution. Avoid SHA3-256, hexadecimal token IDs, hashes of padded ABI integers, salts, or smart-contract writes.

The read-only getter ABI consists of eight public view methods, each taking `uint256 tokenId` and returning `string`: `getWeapon`, `getChest`, `getHead`, `getWaist`, `getFoot`, `getHand`, `getNeck`, `getRing`. `tokenURI(uint256)` returns a base64 JSON data URI with embedded SVG text. There is no need to mint, connect a wallet or use a paid metadata API to generate the item set locally. If reporting actual token existence, check the deployed contract separately.

### The sixteen Orders

The original contract terms are item suffixes; the Genesis Project and wider community interpret them as Orders. The source array, zero-indexed, is:

0 Power, 1 Giants, 2 Titans, 3 Skill, 4 Perfection, 5 Brilliance, 6 Enlightenment, 7 Protection, 8 Anger, 9 Rage, 10 Fury, 11 Vitriol, 12 the Fox, 13 Detection, 14 Reflection, 15 the Twins.

The printed name includes the preceding "of". The two name modifiers of great named items are separate from the Order suffix; e.g. a name beginning with Gloom does not itself define the Order. A bag can contain items of different Orders, or items with no Order. A dominant bag Order may be a community convention, but it must never overwrite item-level data or be presented as OG contract output.

Read the anthology's Order field guide and other accessible community lore. Use familiar motifs or underlying themes as inspiration. Distinguish cited lore from our newly invented visual choices. Loot's decentralized lore is deliberately open-ended; do not claim a single authoritative canon of colors, symbols, physical forms, or mythology.

## What "every variation" actually means

**Critical engineering detail: base index, greatness, Order, name prefix and name suffix all come from the same r. They are correlated residues, not independent factors.** The naive 101 × 21 × 16 × 69 × 18 product vastly overcounts and also applies modifiers where the contract forbids them.

There are two distinct scope metrics:

1. All original nominal bag IDs: 8,000 × 8 = 64,000 item positions. Some share the same descriptor. Compute locally and make every position reconstructable. Do not assume mint status.
2. Full algorithmic descriptor universe: enumerate possible residue classes for each slot. This is the finite set of structurally valid combinations of the visible and hidden attributes, independent of whether a particular OG bag displays it. An actual item identity from a token or wallet still needs a real preimage.

For each N, enumerate r from 0 through L-1, where L = lcm(N,21,16,69,18). Apply the exact modifier gates. Deduplicate active descriptor tuples. The lcm reduction is valid because every trait is expressed as a remainder of the same r. Individual residue classes do not prove the existence of a real token ID realizing them. Label abstract previews as algorithmically valid and show an actual source ID only when one is observed. Provide an explicitly labeled noncanonical sandbox only if useful; never silently generate impossible combinations.

These are **independently computed reference totals**, derived from the OG contract's array lengths and rules, with actual OG-range counts computed using Ethereum Keccak-256 locally. They are acceptance checkpoints for the data layer, not counts of existing minted assets.

| Slot | Residue period L | Full distinct descriptors incl. greatness | Full distinct printed strings | Distinct descriptors in IDs 1–8000 | Distinct strings in IDs 1–8000 |
|---|---:|---:|---:|---:|---:|
| Weapon | 23,184 | 2,490 | 2,370 | 905 | 785 |
| Chest | 115,920 | 11,435 | 11,295 | 1,119 | 981 |
| Head | 115,920 | 11,435 | 11,295 | 1,164 | 1,027 |
| Waist | 115,920 | 11,435 | 11,295 | 1,117 | 978 |
| Foot | 115,920 | 11,435 | 11,295 | 1,118 | 978 |
| Hand | 115,920 | 11,435 | 11,295 | 1,139 | 1,001 |
| Neck | 23,184 | 2,287 | 2,259 | 707 | 679 |
| Ring | 115,920 | 11,435 | 11,125 | 1,139 | 830 |
| **Total** | — | **73,387** | **72,229** | **8,408** | **7,259** |

"Printed strings" merge different greatness values if their printed text would be identical; the +1 state stays distinct. Counts are per slot and summed. A theoretically valid named item will not necessarily occur in the original 8,000 IDs. A particular base item can be constrained to certain greatness or Order residues, e.g. when N shares a factor with 21 or 16. Show only compatible choices when in canonical/valid mode.

### Independent reproduction of coverage and fixtures

This short Python script reproduces the numeric checkpoints. It needs a Python/OpenSSL installation exposing `keccak-256` through hashlib, or replace only `h()` with audited Ethereum Keccak-256 (not SHA3). Canonical names must come from the separate ordered source arrays; the numeric results alone do not validate spelling.

```python
from hashlib import new
from math import lcm

SLOTS = dict(WEAPON=18, CHEST=15, HEAD=15, WAIST=15,
             FOOT=15, HAND=15, NECK=3, RING=5)

assert new('keccak-256', b'').hexdigest() == (
    'c5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470'
)

def h(slot, token_id):
    return int.from_bytes(
        new('keccak-256', f'{slot}{token_id}'.encode('utf-8')).digest(), 'big'
    )

def descriptor(r, n, printed=False):
    g = r % 21
    t = [r % n]
    if not printed:
        t.append(g)
    if g >= 15:
        t.append(r % 16)
    if g >= 19:
        t.extend([r % 69, r % 18, g == 20])
    return tuple(t)

for slot, n in SLOTS.items():
    L = lcm(n, 21, 16, 69, 18)
    vals = [h(slot, token_id) for token_id in range(1, 8001)]
    print(slot, L,
          len({descriptor(r, n) for r in range(L)}),
          len({descriptor(r, n, True) for r in range(L)}),
          len({descriptor(r, n) for r in vals}),
          len({descriptor(r, n, True) for r in vals}))
```

### Known fixture: OG bag #1000

These zero-based indices and greatness values were independently calculated from the reference implementation. The string output can also be cross-checked with the example in the Loot.js README, which is not our authoritative source.

| Slot | Base index | Greatness | Order index | Name prefix index | Name suffix index | +1 |
|---|---:|---:|---:|---:|---:|---:|
| Weapon | 5 | 20 | 15 | 29 | 5 | yes |
| Chest | 10 | 13 | — | — | — | no |
| Head | 0 | 9 | — | — | — | no |
| Waist | 5 | 17 | 15 | — | — | no |
| Foot | 9 | 12 | — | — | — | no |
| Hand | 9 | 6 | — | — | — | no |
| Neck | 1 | 16 | 1 | — | — | no |
| Ring | 3 | 0 | — | — | — | no |

The weapon should decode to "Gloom Grasp" Katana of the Twins +1. The bag itself includes two items of the Twins and one of Giants. That is a useful regression case against accidentally assigning one Order to all gear.

## Optional lore interpretation and future progression

The OG contract is immutable and fixes each item's greatness at the original hash-derived value. The [foundational lore essay](LORE.md) interprets those items as snapshots of unfinished adventures. [Lore development notes](LORE-NOTES.md) describe a separate, explicitly hypothetical progression-compatible projection that preserves latent modifier residues while letting greatness vary. It must never be conflated with the original contract, or treated as verified Loot Survivor behavior. The static OG validation counts above are unchanged; no game mechanics or expanded verification targets are imposed by this lore.
