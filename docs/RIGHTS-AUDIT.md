# Rights and inventory audit — 2026-12-31

Audited default branch revision `b714930aa734aa307d7e8c3307f4971b7c111c79` (before this documentation update). This records evidence of the stated dedication and known exclusions, not a legal guarantee of ownership or non-infringement.

## Inventory

The GitHub file tree and asset manifest agree on all 404 GLB paths and declared byte sizes, with all referenced preview paths present. The checksum index listed all 870 other files then in `assets/`; this was a path-coverage check, not a new hash of the binary files. The tree contains 454 WebP pictures and 10 MP3s. No rendered MP4 trailers were committed at the audited revision.

| Manifest group | Models |
|---|---:|
| Items | 101 |
| Marks | 103 |
| Folk | 16 |
| World | 31 |
| Banners | 135 |
| Painter | 18 |
| Total | 404 |

Clay Banners is merged into main by PR #1. The 135 GLBs comprise 75 elements, 37 cloth parts, 12 trade banners and 11 hill parts. There are 87 Banner WebPs and 25,000 checked-in rows in the Text Banners dataset, with a vocabulary of 75 elements. `tests/banners.test.js` defines record coverage, file and size checks, trade cross-checks, and sculpting tests. The tests were inspected, not executed.

## Rights evidence

| Material | Evidence / status |
|---|---|
| Original Clay Loot code and original contributions in GLBs, pictures, writing and metadata | Root LICENSE contains CC0 1.0 Universal, recognized by GitHub; package.json uses `CC0-1.0`; original CC0 declaration in commit `4d9d21178c6a776a3689bbfce52d4bf6d5c8fe33`. |
| OG Loot traits | [Official project FAQ](https://www.lootproject.com/faq) confirms unrestricted use of Loot. |
| Original Banners and Painted Banners art and metadata | Directly read the [official Banners whitepaper](https://docs.google.com/document/d/17usMEoU4lbzDteXWC2iHM0JHEwEwg6qSHQY15EUKZDM/edit); its express CC0 statement covers these materials. |
| Lore references and Painter | The [Loot anthology](https://www.lootforadventurers.com/) declares its published content public domain, including [The Painter excerpt](https://www.lootforadventurers.com/lore/the-painter). Do not infer that the entire standalone novel or unrelated third-party works are CC0. |
| Software dependencies | package-lock.json documents MIT, Apache-2.0, ISC, BSD, OFL and LGPL (including mixed-license packages). These are not converted to CC0. The shipped EB Garamond font carries its OFL notice; ensure generated distributions also carry notices for any copied font files. |
| Audio | Not CC0-cleared. Exact fal model IDs and Gemini service/voice details and applicable output terms are not recorded in the audited repository. [fal FAQ](https://fal.ai/docs/documentation/model-apis/faq); [Gemini terms](https://ai.google.dev/gemini-api/terms). `public/world/wind.mp3` is byte-identical by Git blob ID to the excluded wind effect; `public/world/score.mp3` has a distinct blob and is likewise unverified. |

## Completion gates

1. Preserve the root and portable CC0 notices on future original contributions; confirm each human contributor has authority to dedicate their contribution. Record new sources and exceptions.
2. Keep the portable library's audio excluded from CC0-only distributions until source/model terms and any third-party input rights are established and the owner applies CC0 where appropriate.
3. Keep upstream licenses and attribution notices with any redistributed dependencies and font files. Do not relicense third-party software or fonts.
4. For films, track the rights to the soundtrack, narration and effects separately from the original visuals; do not label the composite CC0 until all necessary rights are established.
5. Whenever exporting new assets, regenerate the manifest and checksum index together, validate binary hashes, and rerun the test suite.
