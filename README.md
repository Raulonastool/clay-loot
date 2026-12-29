# Clay Loot

A standalone, original generative 3D interpretation of the Loot universe, sculpted in clay using Three.js.

**Required sculpting library:** [fournarin/claymation](https://github.com/fournarin/claymation), built on Three.js. [Study the supplied demo](docs/REFERENCES.md#c-claythreejs-toolkit-and-implementation-documentation) as a visual and technical reference.

The artifacts themselves are the project. The aim is to create all 101 original Loot base items and a deterministic sculpting system that can realize every structurally valid variation of their greatness, Order and generated name. The interactive gallery and portable 3D asset library will stand on their own, outside of any game. KILN may use these artifacts later; it is not a dependency or the project brief.

## Start here

- [AGENTS.md](AGENTS.md) — start here if you are Bash or another implementation agent.
- [Creative vision](docs/VISION.md) — purpose and scope.
- [Loot: An Inheritance of Ages](docs/LORE.md) — foundational museum-style interpretive essay.
- [The Sixteen Orders: On the Nature of Balance](docs/LORE-ORDERS.md) — Mordecai's companion essay on the sixteen affinities, Light and Dark, and the Calamity.
- [On Bags and the Things We Carry](docs/LORE-BAGS.md) — Mordecai's inquiry into what the Bags were, what they preserved, and why the tablets bear their name.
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

The original contract uses the same hash for each trait of one item. These are valid residue combinations, not independent Cartesian combinations or claims about the current minted supply. This repository begins as a specification and verification foundation; no production sculptures, renderer, or playable game have been created yet.

## Creative precedent

Learn from M3taloot, HyperLoot, Hall of Saints, Loot Survivor and the broader Loot community, but sculpt a distinct visual identity. Do not import another project's models and reskin them. See the linked reference and art direction documents.

No license has been selected for the new artwork or code yet. Original Loot data and community references retain their own terms. Any future open-source or CC0 release requires a deliberate decision and appropriate third-party attribution.
