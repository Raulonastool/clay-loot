# Clay Banners: everyone else in the realm

Loot tells us what adventurers carried. Banners asks who else was there. Its [whitepaper](https://docs.google.com/document/d/17usMEoU4lbzDteXWC2iHM0JHEwEwg6qSHQY15EUKZDM/edit) calls it the society and politics layer: "If there are hunters, there must also be farmers."

This is the same world in the same clay. Merchants, blacksmiths, cooks, bookbinders, priests and caretakers can have a home, a House and a mark of their own. The parts here are for building that society.

![Twelve trade Banners and some of the symbols](banners-trades.jpg)

## What is here

| Part | Count | Ready-made | Code |
|---|---:|---|---|
| Symbols: 15 mythicals, 20 animals, 20 weapons, 20 items | 75 | `assets/models/banners/elements/`, with pictures | `src/banners/elements.js` |
| Cloth fields, divisions, hems and the crossbar | 37 | `assets/models/banners/cloth/` | `src/banners/cloth.js` |
| Whole Banners matched to a trade | 12 | `assets/models/banners/trades/`, with pictures | `src/banners/trades.js` |
| Pole, rocks, grass, clouds, thrown clay | 11 | `assets/models/banners/hill/` | `src/banners/hill.js` |
| Text Banner records | 25,000 | `data/banner-records.json` | `src/banners/records.js` |

Cloth and hill parts are uncoloured, so any project can tint them. `assets/manifest.json` lists every model under `banners`.

A symbol is not only for a banner. An anvil can hang over a smithy, a fruit seller can stamp berries on a crate, and a House can carve its owl on a door.

## Make one in code

```js
import { openRecords, sculptBanner, houseOf, carve } from 'clay-loot/banners';

const records = openRecords(await (await fetch('/banner-records.json')).json());
const record = records.find(14823);         // Warhammer, Chains, Anvil
scene.add(sculptBanner(record));            // THREE.Group, top edge at y = 0, facing +Z
houseOf(record);                            // 'Anvil / Chains / Warhammer'

// A new design, not attributed to any record:
sculptBanner({ number: 'smithy', elements: ['Anvil', 'Fire', 'Fire'], color: 'Black/Red', finish: 'Double Point Hem', style: 'Pattern', division: 'flaming chief' });

carve('elements', 'Anvil');                 // the parts of one symbol
```

`Object.keys(EDGES)` lists the divisions, `HEMS` the hems and `COLORS` the cloth colours. In Node, set `globalThis.self = globalThis` first. `node scripts/banners.mjs` makes any missing files, then rewrites the checksums.

## Rules for building on it

- A real Banner keeps its number, its three symbols and their order. New heraldry is welcome when it is labelled as new.
- Three matching symbols in any order make a House, counting repeats. The same three in the same order make twins.
- House, Order and trade are separate. A shared symbol does not prove an alliance.
- **The trades are our reading.** The Banner numbers and symbols are real; no source says No. 14823 belonged to a blacksmith. Add more in `src/banners/trades.js`.
- The contract spells one symbol "Guantlets". Code and records keep that spelling; file names and labels say "Gauntlets".

## Sources and limits

- Records: Text Banners on Polygon, `0x9ab8e4410fbFb5C47AB6Bb1aeeD64f98191738cB`. The table holds all 25,000; 5,775 were minted. "Gree" and "WGold" are read as green and gold.
- Records say only Solid or Pattern. The divisions were counted by eye from Painted Banners, and all but five Banners draw theirs from the Banner number.
- Each symbol has one sculpt. Whether the paintings show variants of a symbol was not checked. Placement on the cloth is our own rule.
- The honorary Painted Banners are left out.
- Banners and Text Banners are by Caygeon; Painted Banners are by Lohmen (Ethereum `0x527a4206ac04c2017295cf32f1fc2f9e034a7c40`). They inspired these sculpts; no painting is included. The whitepaper says the Banners, Painted Banners, art and metadata are CC0.
- The clay versions and code here are [CC0 1.0](../LICENSE). [NOTICE.md](../NOTICE.md) lists the few things that keep other terms.
