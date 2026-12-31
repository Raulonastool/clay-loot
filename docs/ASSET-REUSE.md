# Building with Clay Loot

Clay Loot is a collection of reusable artifacts and a deterministic sculpting system, independent of any one game. A game, film, virtual museum, or another Loot experience can use the same artifacts without taking on the gallery or its server.

## Choose the right layer

| Need | Use |
|---|---|
| A ready-to-import 3D object | `assets/models/` |
| A portrait, inventory icon or backdrop | `assets/pictures/` |
| Audio from the production | `assets/sounds/` (see credits and terms below) |
| Exact Loot item, Order, greatness or named variation | [Generator API](API.md), `src/protocol/`, `src/recipe/`, `src/sculpt/` |
| A character built from a bag | [Character API](API.md#characters) |
| Society: Houses, trades, heraldry | [Banners guide](BANNERS.md), `src/banners/`, `assets/models/banners/` |
| World simulation, scenery and gameplay reference | `src/world/`, `assets/models/world/` |
| Lore, visual language and source references | [Vision](VISION.md), [Art direction](ART-DIRECTION.md), [Lore](LORE.md), [Orders](LORE-ORDERS.md), [Bags](LORE-BAGS.md), [Lootverse continuity](LOOTVERSE-CONTINUITY.md) |

## Portable asset catalog

[assets/README.md](../assets/README.md) describes the exports; [manifest.json](../assets/manifest.json) is the machine-readable index. Its six groups are `items`, `marks`, `folk`, `world`, `banners` and `painter`. Keys and file paths are relative to the assets directory. Each entry names the model, gives its file path, size, triangle count and byte size, and includes a matching picture and Loot identity where applicable.

| Exported GLB category | Count |
|---|---:|
| Base items (across all eight slots) | 101 |
| Order crests | 16 |
| Prefix motifs | 69 |
| Suffix motifs | 18 |
| Folk and example adventurer | 16 |
| World pieces | 31 |
| Banners: symbols, cloth, trades and hill | 135 |
| Painter: Lohmen, his tools and camp | 18 |
| **Total** | **404** |

Also included: 454 WebP pictures and ten MP3 audio files. These are actual portable exports, not pointers to the Bash application. Each base item is exported at one greatness; the 73,387 structurally valid descriptors are the generator's scope, not 73,387 separately exported models. Use the generator for a specific variation and pin both its identity and the generator revision.

## Import only what a project needs

Fetch only the asset library and its documentation:

```sh
git clone --filter=blob:none --sparse https://github.com/Raulonastool/clay-loot.git clay-loot-source
git -C clay-loot-source sparse-checkout set assets docs
git -C clay-loot-source rev-parse HEAD
(cd clay-loot-source/assets && sha256sum -c --quiet checksums.sha256)
```

Record the returned commit SHA in the consuming project. Copy the necessary files into that project's own asset directory, retaining their relative paths and provenance. Include [the portable CC0 dedication](../assets/LICENSE) and [asset notice](../assets/NOTICE.md); omit `sounds/score.mp3` and `sounds/effects/` for a CC0-only pack. To reproduce an older import, check out the recorded commit before copying. The canonical catalog stays here; game-specific collision meshes, materials, scaling and other adaptations belong in the consuming project. Do not make a second canonical catalog unless it is deliberately a fork.

For Three.js, copy the model and its manifest into a directory served by your app. For example, with that directory at `/clay-loot/`:

```js
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const base = '/clay-loot/';
const manifest = await fetch(base + 'manifest.json').then(r => r.json());
const entry = manifest.items['items/weapon/katana'];
const { scene: katana } = await new GLTFLoader().loadAsync(base + entry.file);
scene.add(katana);
```

The GLBs are conventional glTF 2.0, with vertex colors, separate finishes, Y up and +Z forward. Use vertex colors rather than replacing them with flat white materials. Folk share a skeleton and have six animation clips: Stand, Walk, Guard, Raise, Wave, Bow. The exported geometry and materials carry the sculpted form, but the interactive clay shader's fingerprints and stop-motion wobble are not baked into GLB. Reuse or adapt the original rendering code for those effects. Check scale, pivots, attachment points, animation and rendering in the destination engine.

## Reuse the generator instead of exporting everything

Clone the full repository at a pinned revision, install its locked dependencies with `npm ci`, and consult [API.md](API.md). The package is currently private and is not a published npm package; a consuming JavaScript project can use a local checkout as a dependency. The protocol and recipe layers do not need a renderer. Sculpting and export use the required Three.js/claymation implementation. Use `npm test` and `npm run build` in a suitable Node environment; the optional shared-world service requires Node 22.13 or later.

## Preservation and verification

The initial import uses the owner-reviewed Bash export, plus the existing repository's current lore. The separate asset ZIP contained the same 630 files as the full export's asset directory, byte for byte; Git stores the actual files once in the portable catalog. The checksum index covers every file in `assets/` except itself. Update checksums and the manifest together when regenerating exports. Verification on import covered file hashes, manifest paths and byte counts, GLB headers and JSON versions, and the independent OG protocol script. The Bash coverage report records sampled mesh tests, not exhaustive geometry validation. The JavaScript test/build could not be rerun during import because the dependency cache was incomplete.

The gallery's app-specific public bundles are under `public/`; production sources, narration, score and subtitle sources are under `film/`. The final rendered wide/vertical trailer videos were not included in the supplied archives. Add the approved videos separately rather than substituting unfinished footage.

## Rights and provenance

See [SOURCES.md](SOURCES.md) and [assets/README.md](../assets/README.md) for credits. The original art and code are dedicated under [CC0 1.0](../LICENSE), to the extent contributors hold rights. [NOTICE.md](../NOTICE.md) identifies third-party terms and excluded audio. The [rights audit](RIGHTS-AUDIT.md) records the source checks, and [audio provenance](AUDIO-PROVENANCE.md) records which recordings are cleared. Check the original terms for third-party dependencies before redistributing them. Keep a record of each asset's origin and any downstream modifications.
