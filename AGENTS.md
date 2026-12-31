# Instructions for Bash and future contributors

## Mission

Make extraordinary, original, tactile 3D clay sculptures of the complete Loot item catalog and its valid variations. This is an art and reusable asset library, not a game or a KILN feature. KILN can integrate a later release.

## Required reading

Read the entire [vision](docs/VISION.md), [references](docs/REFERENCES.md), [protocol](docs/LOOT-PROTOCOL.md), [art direction](docs/ART-DIRECTION.md), [architecture](docs/ARCHITECTURE.md), and [roadmap](docs/ROADMAP.md) before writing production code. Read the actual contracts, lore, and upstream claymation toolkit documentation linked in the references. **Use [fournarin/claymation](https://github.com/fournarin/claymation) as the required sculpting library.** It is not an optional example or interchangeable suggestion. Inspect the specific project-reference demo in `docs/REFERENCES.md`, the agent skill, and the upstream docs; use the library's actual pinned APIs, not assumed APIs. Do not replace it with a custom or alternative sculpting stack without explicit project-owner approval. The source of truth for Loot is the deployed original contract, not a derivative game or arbitrary fan interpretation.

Read [Loot: An Inheritance of Ages](docs/LORE.md), the approved foundational essay, [The Sixteen Orders: On the Nature of Balance](docs/LORE-ORDERS.md), [On Bags and the Things We Carry](docs/LORE-BAGS.md), and the accompanying [lore development notes](docs/LORE-NOTES.md). Use Loot.foundation's Lore Development Kit as the shared worldbuilding foundation. The Clay Loot interpretation is optional canon: honor the established lore, preserve ambiguity about the calamity, and use Mordecai's restrained museum-curator voice when writing exhibit text. Mordecai is the name under which the essays are presented; his identity is deliberately unresolved. Light and Dark are complementary affinities, not moral factions or gender assignments. Any Order can have constructive and destructive expressions. Do not invent definitive biographies, pairings, perpetrators, dates or mandatory Order morality. Do not establish a universal shape, material, magical capacity or origin for every Bag. The Bag, its possessions and the clay tablet need not be identical. Do not present a ninth equipment slot, hidden recoverable memories or a specific preservation ritual as contract facts. Do not rewrite the essays or turn the gallery into a game. Distinguish the exact inscribed OG item state from any speculative future greatness progression.

Read [Clay Loot and the wider Lootverse](docs/LOOTVERSE-CONTINUITY.md) before expanding lore, characters, the hills, worlds, exhibits or films. It is our selective reference to the shared Lootverse World Bible. Treat canon layers as proximity, not authority over other creators. Honor the original contract, attribute inherited traditions (especially Realms/BibliothecaDAO, the LDK and Banners), and distinguish local artistic choices and mechanics from shared lore. Keep historical and theological connections open where the sources are uncertain.

## Working agreement

- Begin with the protocol decoder, catalog and validity enumerator. Run `python3 scripts/verify_og.py` against the checked-in reference data. Preserve the contract's exact ordering, spelling and arithmetic, including hidden raw greatness and correlated trait residues. Verify live read-only getters when accessible; distinguish live verification from mirror-based results.
- Design a compelling, cohesive claymation style study across all eight equipment slots before scaling. Show a representative collection of ordinary artifacts, Orders, named relics and +1. Review actual rendered geometry from several angles.
- Author unique base silhouettes for every one of the **101** items. Shared geometry primitives are fine. A single mesh recolored 101 ways is not. Create explicitly documented original treatments for all 16 Orders, 69 name prefixes, 18 name suffixes, all reachable greatness values and the +1 marker.
- Build a deterministic, versioned, composable sculpture generator separate from any viewer or game. Return actual Three.js objects. Never independently reroll named traits or generate impossible combinations in canonical mode.
- Build a beautiful independent artifact gallery, complete OG bag reconstruction, valid-variation browser and exportable GLB plus recipe JSON. No wallet, RPC or game state required for local OG generation.
- Use M3taloot and HyperLoot as composability and taxonomy references, not as art to re-skin. Consult published community Order lore, but label new artistic decisions as interpretations. No automatic licensing, minting, marketplace, token, combat or avatar RPG implementation.
- Keep sources pinned and documented, write automated checks, retain an explicit coverage manifest, and report coverage honestly. Do not claim exhaustive rendered validation when only descriptors or samples were tested.
- Prefer the smallest milestone that establishes artistic quality and correctness, then work toward the entire catalog. Do not abandon the project at a few demonstration assets.

## First milestone

1. Run the data verifier; validate the ordered catalog and independent OG getter fixtures.
2. Integrate the required fournarin/claymation toolkit and establish the Three.js integration, a deterministic recipe schema, and reusable sculpting primitives.
3. Render an original art study for every slot, including multiple material/family types and representative variations. Create a concise style bible with deliberate Order and name-modifier rules.
4. Report the known gaps and next work, showing actual rendered results. Establish a testable path from one descriptor to a sculpted and exportable object before expanding.

The [roadmap](docs/ROADMAP.md) contains the full acceptance criteria. Treat it as a completion checklist, not a list of optional ideas.

## CC0 first

The owner wants Clay Loot to be a genuine creative commons for the Lootverse. Follow [CONTRIBUTING.md](CONTRIBUTING.md) for all new banners, characters, environments, films, sound, code and lore. Before generating anything with an outside service, read its output terms and confirm they allow unrestricted redistribution. Do not use ElevenLabs music or sound effects for work meant to be CC0. Record sources as you go and preserve third-party licenses.

## Cross-project reuse

Treat `assets/` as the canonical portable library and [the asset reuse guide](docs/ASSET-REUSE.md) as the entry point for downstream projects. Prefer existing manifest keys and stable relative paths; record the source revision whenever copying an asset. Keep game-specific adaptations in the consuming project. When regenerating exports, update `assets/manifest.json` and `assets/checksums.sha256` together. The exported models do not bake the app's clay shader effects; consult the source for rendering parity. Do not select a new license or overwrite the collected Mordecai lore without owner direction.
