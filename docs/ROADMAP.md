# Verification and completion criteria

Data layer:
1. Compare all ordered array values against the contract source. Exactly 101 base entries, 16 Orders, 69 name prefixes, 18 name suffixes. Keep raw values intact and use stable index IDs.
2. Verify local OG formula using contract read calls or pinned independent data; make literal string comparisons for the eight getters across representative IDs. Include ID extremes, exact threshold values (14/15, 18/19/20), apostrophes and quoted names. If RPC unavailable, explicitly state tests were against a source mirror/dataset rather than the live deployed contract.
3. Reproduce the full table in the coverage section of LOOT-PROTOCOL.md and the bag #1000 fixture. Exhaustively generate valid descriptor keys across residue periods, all 64,000 original positions and assert no malformed/missing attributes.
4. Validate candidate descriptors using the enumerated valid set or equivalent modular consistency check. Reject incompatible combinations, even if their individual attributes fall within range.

Art and asset layer:
5. A registry test verifies every base index maps to an authored distinct sculpture (not a generic fallback). Each of the 16 Order styles, 69 prefix treatments, 18 name suffix treatments and greatness modifiers is implemented; all legal combinations resolve. Produce a coverage manifest with statuses, not claims.
6. Run deterministic recipe hash tests and validate that actual model generation (not just data generation) can construct the whole structural space. Where exhaustive actual meshing/GLB export is impractical, test all recipe construction, run a headless stratified mesh smoke suite covering every base and every modifier at least once, explicitly record sampled vs exhaustive checks, and expand automated rendering over time.
7. Check geometry for NaN, empty mesh, inverted normals where inappropriate, unintended intersections, clipping, floating components, invisible surfaces and broken bounds. Screenshot matrices for all 101 bases from several angles and representative modifier combinations. Human review pass on every base. Keep representative named items readable from multiple angles.
8. Compare allowed adjacent greatness steps for visible changes, examine grayscale contrasts to avoid color-only differentiation, and review named +1 variants for distinct craftsmanship. Keep identity stable even when complex decorative layers are enabled.
9. Validate GLB files and independently load representative exports; check dimensions, materials, textures, metadata, transforms, file sizes. Record what does not survive standard glTF. Include native recipe for reproducibility.
10. Test mobile controls, loading time, memory, model cache limits, offline OG decode, cross-browser/gallery selection and share URLs. Profile on a realistic phone/desktop where possible and document actual performance.

## Suggested delivery order

**Foundation:** review sources, confirm and pin the required fournarin/claymation integration in Bash, implement contract decoder, catalog, descriptor validation, test vectors and coverage enumerator. Establish project identity without tying it to KILN.

**Master sculpting study:** using the required claymation library, original proof-of-art across all eight slots, material varieties and representative modifiers; iterate on clay surface, visual grammar, proportions and lighting. Do not mass produce mediocre assets.

**Complete 101 base sculptures:** build category-specific authored models and shared construction primitives. Review every base. Publish a coverage contact sheet.

**Full variation system:** implement all Orders, greatness levels, prefix/suffix motifs and +1 as composable geometry/material components. Check compatibility, visual collisions and varied appearance, and validate full descriptor coverage.

**Gallery and portability:** finished independent browsing and bag decoding experience, deterministic API, GLB and recipe export, comprehensive tests and documentation. Provide a demo that works without a wallet or blockchain transaction.

For each step, report concrete progress, gaps and known issues. Prefer a finished, visually excellent next milestone over additional half-built features; do not declare all 101 base items or all variations finished until testable. The final project's acceptance requires all the coverage checks above, not just a demo with a handful of swords.

## Lore and future trailer

[The foundational museum essay](LORE.md) is approved as the project's literary reference. Develop optional exhibit texts and restrained visual storytelling in the gallery without delaying the artifact coverage milestones. Its [lore development notes](LORE-NOTES.md) reserve the essay for a future trailer adaptation; a script, storyboard, voice and production plan should be developed separately when requested. The frozen OG data model remains independently verifiable; prospective item progression is a separate, explicitly labeled extension, not a game requirement.

## Long-term composability and release

Consider releasing newly authored art under CC0 and code under an appropriate permissive license (e.g. MIT), subject to Raul's approval and a license audit. Do not assume third-party asset reuse permissions, and do not automatically publish, mint, deploy contracts or commit irrevocable licensing decisions. Preserve source credits and notices.

Future opportunities only: a reusable npm package or API, optional offline asset bundles, explicit collection adapters, avatar wearable exports, gallery embedding, and independent integration into KILN. They should not dictate the initial artistic decisions. The protocol-derived data is stable; art interpretations are versioned and independently remixable.

This work can honor the original Loot ethos by leaving an extraordinary, extensible new visual building block. Make the art first.
