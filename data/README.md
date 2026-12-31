# OG Loot data

`banner-records.json` is separate: the 25,000 Text Banners records, described in [BANNERS.md](../docs/BANNERS.md).

The catalog is transcribed from the ordered arrays in the Loot contract source mirror, linked with the deployed Ethereum contract in the JSON provenance. The original contract is authoritative. The eight canonical getter names, hash keys, index ordering and active modifiers are described in [the protocol document](../docs/LOOT-PROTOCOL.md).

`coverage-reference.json` contains computed counts for two spaces: every possible residue class under the contract's modular arithmetic and the 64,000 item positions generated from nominal original token IDs 1–8000. This says nothing about mint status or ownership. `og-validation-fixtures.json` records local deterministic decode results for selected IDs, including cases near the four text bands.

Run `python3 scripts/verify_og.py` from the repository root. The script checks catalog structure, expected fixture values and coverage. It uses Ethereum Keccak-256, not NIST SHA3-256, and asserts known digests. Where available it uses the Python/OpenSSL implementation; otherwise use PyCryptodome (install in a virtual environment). One publicly documented example (#1000) in the Loot.js README provides an independent text comparison. No live Ethereum RPC query was performed for these fixtures. Confirm exact arrays and selected getters against the deployed contract before adopting the data layer in production.

The dataset excludes game-specific stats, tiers, arbitrary palettes and assumptions about the dominant Order of a bag. Ordered source arrays are facts used for data interoperability; new artwork is independently authored.
