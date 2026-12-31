# Clay Loot

A standalone, original generative 3D interpretation of the Loot universe, sculpted in clay using Three.js.

**Required sculpting library:** [fournarin/claymation](https://github.com/fournarin/claymation), built on Three.js. [Study the supplied demo](docs/REFERENCES.md#c-claythreejs-toolkit-and-implementation-documentation) as a visual and technical reference.

The artifacts themselves are the project. The aim is to create all 101 original Loot base items and a deterministic sculpting system that can realize every structurally valid variation of their greatness, Order and generated name. The interactive gallery and portable 3D asset library will stand on their own, outside of any game. KILN may use these artifacts later; it is not a dependency or the project brief.

## Run it

```sh
npm install
npm run build
npm start
```

To build with the generator, see [API.md](docs/API.md). Versions and credits are in [SOURCES.md](docs/SOURCES.md).

## Ready-made assets

The [`assets`](assets/README.md) folder is the canonical portable library: 404 GLB models, 454 WebP pictures and ten MP3 audio files, indexed by [manifest.json](assets/manifest.json). See the [cross-project reuse guide](docs/ASSET-REUSE.md) for pinned imports, usage examples, verification and provenance. Exact item variations can also be generated through the API.

## Start here

- [AGENTS.md](AGENTS.md) — start here if you are Bash or another implementation agent.
- [Creative vision](docs/VISION.md) — purpose and scope.
- [Loot: An Inheritance of Ages](docs/LORE.md) — foundational museum-style interpretive essay.
- [The Sixteen Orders: On the Nature of Balance](docs/LORE-ORDERS.md) — Mordecai's companion essay on the sixteen affinities, Light and Dark, and the Calamity.
- [Why they are called bags](docs/LORE-BAGS.md) — Mordecai’s collected writings on the mystery of the bags.
- [Clay Loot and the wider Lootverse](docs/LOOTVERSE-CONTINUITY.md) — canon layers, inherited histories, Realms, Banners, neighboring interpretations, and our branch's place in the world.
- [Clay Banners](docs/BANNERS.md) — everyone who is not an adventurer: 75 symbols, cloth, trades and 25,000 records to build a society from.
- [The Painter](docs/PAINTER.md) — Lohmen Dreisler, his tools and a camp: the first worked example of a life outside the inventory.
- [Lore development notes](docs/LORE-NOTES.md) — optional mythology, established sources, progression interpretation, and future trailer direction.
- [Source references](docs/REFERENCES.md) — original Loot contracts, M3taloot, HyperLoot, Hall of Saints, Loot Survivor, community lore, and the Three.js clay toolkit.
- [Loot protocol](docs/LOOT-PROTOCOL.md) — canonical item generation, mathematically valid combinations, and contract validation.
- [Art direction](docs/ART-DIRECTION.md) — tactile clay, original silhouettes, Order and name motifs.
- [Architecture](docs/ARCHITECTURE.md) — standalone generator, gallery, GLB exports, portability.
- [Roadmap and acceptance checks](docs/ROADMAP.md) — milestones, tests and quality gates.

## Data and verification

- [OG Loot catalog](data/og-loot-catalog.json) — ordered arrays from the original Loot contract source mirror, with primary contract provenance.
- [Coverage reference](data/coverage-reference.json) — independently derived residue-space totals and nominal OG ID coverage.
- [OG fixtures](data/og-validation-fixtures.json) — deterministic known-answer vectors including bag #1000 and greatness thresholds.
- [Verification script](scripts/verify_og.py) — offline, read-only generation and completeness check.
- [Data notes](data/README.md) — provenance, meaning, reproduction and limitations.

```sh
python3 scripts/verify_og.py
```

The script uses an Ethereum Keccak-256 implementation exposed by OpenSSL through Python's hashlib, if available. Otherwise install PyCryptodome in an isolated environment (`python -m pip install pycryptodome`). It does not require an RPC, wallet, API key, or transaction.

## Scope in numbers

| Target | Count |
|---|---:|
| Base equipment types | 101 |
| Equipment slots | 8 |
| Orders | 16 |
| Name prefix motifs | 69 |
| Name suffix motifs | 18 |
| Distinct structurally valid descriptors (including raw greatness) | 73,387 |
| Distinct descriptors observed for nominal OG IDs 1–8000 | 8,408 |

The original contract uses the same hash for each trait of one item. These are valid residue combinations, not independent Cartesian combinations or claims about the current minted supply. What has been checked, and how, is recorded in `data/coverage-report.json`.

## Creative precedent

Learn from M3taloot, HyperLoot, Hall of Saints, Loot Survivor and the broader Loot community, but sculpt a distinct visual identity. Do not import another project's models and reskin them. See the linked reference and art direction documents.

The original artwork, code and writing are free for anyone to use for anything, under [CC0 1.0](LICENSE). [NOTICE.md](NOTICE.md) lists the few things that keep other terms, which for now include the score and sound effects. New work follows the [CC0-first rules](CONTRIBUTING.md).

## The Lootverse

`#/` is the hills: everyone who has joined, and a shape for each people nobody has found yet. One Bash account has one inhabitant. `server/people.mjs` keeps the register (SQLite and pictures in `var/`, or `LOOTVERSE_DIR`) and checks every visitor with Bash's own verifier; accounts in `KEEPERS` may remove anyone. It needs Node 22.13 or later. Back up `var/`: it is the only copy. The rest of the collection still runs on any static host. `scripts/land.mjs` sculpts the hills and `scripts/folk.mjs` the shapes.

## Worlds

`src/world/cold-kiln.js` is a world as plain data. `src/world/sim.js` plays it with no renderer (`createSim(world, kit)`, then `step(dt, input)`), `src/world/kit.js` turns someone's Loot into how they fight, and `src/world/scene.js` draws it. `node scripts/world.mjs` sculpts the scenery and creatures into `public/world/pieces.bin`. `tests/world.test.js` finishes the whole world with four different weapons.
