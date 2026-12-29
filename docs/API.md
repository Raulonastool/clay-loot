# Using Clay Loot in your own project

```js
import { decodeOgBag } from 'clay-loot/protocol';        // no renderer, wallet or network
import { createRecipe, canonical } from 'clay-loot/recipe'; // plain JSON
import { sculpt, dispose } from 'clay-loot/sculpt';      // THREE.Group
import { exportGLB } from 'clay-loot/export';            // ArrayBuffer

const [{ descriptor }] = decodeOgBag(1000);
const recipe = createRecipe(descriptor);
const figure = sculpt(recipe.identity, { detail: 1 });
scene.add(figure);
const glb = await exportGLB(figure);
dispose(figure);
```

In Node, set `globalThis.self = globalThis` before importing `sculpt` or `export`.

**Identity.** `SLOT.base.greatness[.order[.prefix.suffix]]`, for example `WEAPON.2.20.12.17.2`. `parseIdentity` returns `null` for a combination the contract could never produce.

**Determinism.** Every seed comes from the identity. There is no clock or random source. `ART_VERSION` changes when the sculpture of an existing item changes.

**Orientation.** Y is up and +Z faces the viewer. `figure.userData.bounds` holds the box. Boots and gloves are returned as pairs.

**Detail.** `detail` scales mesh resolution: about 0.3 for a sketch, 0.6 for a thumbnail, 1 for the finished piece. Sculpting is best done in a worker: call `carve(descriptor, detail)` there and pass the result to `assemble`.

**What a GLB loses.** Sculpted form, lumps, dents, shading and finish survive as geometry, vertex colours and PBR values. Fingerprints and the stop-motion shimmer are drawn by the clay shader and do not.

## How a variation is built

1. `sculpt/bases/` sculpts one of 101 base items and marks mounts on it: emblem, band, relic, flank, run, seam, tally and seal.
2. `sculpt/motifs.js` holds the ornament: 16 crests and borders, 69 relics, 18 growths.
3. `sculpt/dress.js` sets ornament on mounts. Greatness makes the handwork truer and is counted in bars (five) and dots (one). An Order brings its crest, border and trim clay. The first name stands on the piece as a figure, the last name grows from its sides. +1 is a gold mend and a maker's seal.

To add an ornament, edit `motifs.js`. To add a base, write one function that calls `k.add` and sets `k.mounts`.

## Commands

| Command | Does |
|---|---|
| `npm run build` then `npm start` | Gallery on port 4173 |
| `npm test` | Decoder, recipe, mesh and GLB checks |
| `npm run coverage` | Meshes a sample touching every trait. Add `-- --all` to build every recipe. |
| `npm run stills` | Renders the gallery pictures |
| `npm run shoot -- out.jpg WEAPON` | A contact sheet |

## Characters

A character is plain data: a people, a body, a face, a pose and up to eight valid items. No renderer is needed to make, check or share one.

```js
import { createCharacter, randomCharacter, bagItems, encodeCharacter, decodeCharacter } from 'clay-loot/character';
const c = createCharacter({ people: 8, name: 'Rook', items: bagItems(1307) }); // throws on Loot the contract cannot make
decodeCharacter(encodeCharacter(c)); // the same character, from a short link-safe code
```

To see one, carve the pieces and assemble them. The result is one skeleton with every piece skinned to it.

```js
import { carveBody } from 'clay-loot/character/body';
import { assembleCharacter, poseAt, clips, freeze } from 'clay-loot/character/figure';
import { exportCharacterGLB, characterRecipe } from 'clay-loot/character/export';
const gear = Object.fromEntries(Object.entries(c.items).filter(([, id]) => id).map(([s, id]) => [s, carve(parseIdentity(id), 0.6)]));
const figure = assembleCharacter(c, carveBody(c, 0.6), gear);
poseAt(figure, seconds, 'Walk');          // Stand, Walk, Guard, Raise, Wave, Bow
await exportCharacterGLB(figure);         // rigged, six animations, one mesh per slot, character in extras
```

`clay-loot/variants` has `variants`, `change` and `rebase` for moving between valid items. New peoples go at the end of `PEOPLES` (so old codes keep their meaning) with a head in `src/character/body.js`. `npm run people -- out.jpg '{"people":3,"bag":1307}'` draws contact sheets; `node scripts/portraits.mjs` remakes the portraits.
