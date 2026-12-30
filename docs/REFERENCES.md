# Required reading and source hierarchy

Read the actual repositories, docs and contracts before choosing an implementation. Pin the upstream commit and package versions used; record URLs, commit SHA, contract address, chain ID and any license obligations in `SOURCES.md`. Treat primary source as stronger than secondary docs or examples.

The primary lore framework for Clay Loot is [Loot.foundation's Lore Development Kit](https://docs.loot.foundation/create-and-build-in-the-lootverse/the-lore-development-kit-for-the-lootverse). See [our approved foundational essay](LORE.md) and [lore development notes](LORE-NOTES.md) for exact lore references and the boundary between existing community principles and our optional interpretation.

[Clay Loot and the wider Lootverse](LOOTVERSE-CONTINUITY.md) is the curated continuity guide to the broader world bible and the owner's canon philosophy. It gives historical and creative context, not additional protocol rules.

### A. Loot protocol (canonical source of item generation)

| Resource | URL | Use |
|---|---|---|
| Loot project | https://www.lootproject.com/ | Original vision and ecosystem |
| Builder hub | https://www.lootproject.com/build | Contract links, developer libraries, datasets |
| FAQ | https://www.lootproject.com/faq | Collection scope and decentralization |
| Community resources | https://www.lootproject.com/resources | Ecosystem precedents |
| Original Loot, Ethereum mainnet | https://etherscan.io/address/0xff9c1b15b16263c61d017ee9f65c50e4ae0113d7#code | Deploy/source/ABI; ultimate authority |
| Read-only source mirror | https://gist.github.com/JofArnold/1227316f9a094a9b9bc17274e557a6a7 | Inspect the Loot contract's arrays, slot getters, pluck, random and tokenURI; contract starts around line 1352 in the displayed mirror |
| Loot GitHub organization | https://github.com/lootproject | Community site and tooling |
| Original dataset/statistics | https://github.com/Anish-Agnihotri/dhof-loot | Historical item occurrences and bag data; secondary verification |
| Loot.js | https://github.com/Phunk87/loot.js | OG/mLoot lookup and independently documented examples |
| Loot Components utility | https://etherscan.io/address/0x3eb43b1545a360d1d065cb7539339363dfd445f3#code | Historical helper contract; verify ABI and behavior before use |
| Solidity ABI packed encoding | https://docs.soliditylang.org/en/latest/abi-spec.html#non-standard-packed-mode | Understand exact hash preimage encoding |

OG Loot address: `0xFF9C1b15B16263C61d017ee9F65C50e4AE0113D7` on Ethereum (chain ID 1). The original collection has nominal IDs 1–8000. The original public claiming range was 1–7777, with 7778–8000 reserved for the contract owner. A deterministic preview for an ID is not a proof that it is minted or owned by someone.

Optional extensions; do not hold up the art library or OG coverage for these:

| Collection | Ethereum mainnet contract / resource | Scope |
|---|---|---|
| More Loot (mLoot) | https://etherscan.io/address/0x1dfe7Ca09e99d10835Bf73044a23B73Fc20623DF#code | Token-ID adapter, after checking collection-specific behavior |
| Synthetic Loot (sLoot) | https://etherscan.io/address/0x869Ad3Dfb0F9ACB9094BA85228008981BE6DBddE#code | Wallet-address adapter; verify exactly how address is converted/hashed |
| Genesis Loot / Adventurers | https://etherscan.io/address/0x8db687aceb92c66f013e1d614137238cc698fedb#code | Genesis-specific adapter; do not pretend the data is an OG ID |
| Genesis Mana | https://etherscan.io/address/0xf4b6040a4b1b30f1d1691699a8f3bf957b03e463#code | Community interpretation of item Orders and mana distillation |
| Genesis Project | https://genesisproject.xyz/ | Original Genesis ecosystem |
| Genesis portal | https://portal.genesisproject.xyz/ | Historical reference; availability may vary |

Note: Explorer pages were not directly retrievable during this research. These addresses are linked from Loot's site and/or corroborated by independent sources; OG generation was inspected in the readable source mirror. Before implementing collection adapters, verify deployed contract names, ABI, source and bytecode on the correct chain. The builder hub's mLoot/sLoot labels appeared swapped when following its links: trust the verified contract identity rather than the button label. If a legacy site is dead, use the official hub, contract or archived repository. Never guess missing data.

### B. Existing art, generative approaches and interoperability (reference only)

| Project | URL | What we should learn |
|---|---|---|
| **M3taloot (Jin / M3)** | https://github.com/M3-org/loot-assets | How an earlier Loot 3D collection organized equipment and portable model assets. Study the manifest, models, blend files, categories and naming. |
| M3taloot asset browser | https://m3-org.github.io/loot-assets/ | Compare existing silhouettes and ensure ours are artistically distinct. |
| M3 avatar interoperability | https://github.com/M3-org/avatar-interop | Wearable standards, attachment points, glTF/VRM interoperability. |
| M3 builder notes | https://hackmd.io/@XR/avatarbuilders | Historical design discussion about metadata and avatar interoperability. |
| **HyperLoot asset library** | https://github.com/hyperloot-nft/hyperloot-assets | CC0 asset organization for composited characters and cards. |
| HyperLoot item card project | https://hyperlootproject.com/hyperloot-card/ | Separately visualized base item types, 16 Orders, 69 name prefixes, 18 name suffixes and +1. A powerful completeness reference. |
| HyperLoot GitHub organization | https://github.com/hyperloot-nft | Additional public repos. |
| **Hall of Saints** | https://hallofsaints.xyz/ | The Hall of Saints team's precedent for interpreting deterministic equipment with a unified art direction and modular artwork. Treat the new project as its own medium. |
| Loot Survivor | https://github.com/BibliothecaDAO/loot-survivor | Historical onchain game implementation; useful for item taxonomy and data organization. |
| Loot Survivor documentation | https://docs.provable.games/lootsurvivor | Its 101 items, tier system, greatness and equipment progression; game-specific rules, not OG Loot contract truth. |
| Loot Survivor contracts | https://docs.provable.games/lootsurvivor/contracts | Starknet-specific implementation reference if relevant. |
| Provable Games | https://provable.games/ | LootHero and team; product lineage. |
| Rings (for Loot) | https://rings.market/ | Earlier dedicated 3D interpretation of the ring category. |
| Loot (for Adventurers) anthology | https://www.lootforadventurers.com/ | Community-created, public-domain lore. |
| **The Sixteen Orders** | https://www.lootforadventurers.com/lore/orders | Essential lore resource for developing Order visual grammars. |
| Loot lore hub | https://loot.foundation/ | Community lore reference. |

The purpose of these references is to understand the taxonomy, existing interpretations and composability. Do not use borrowed artwork, copy silhouettes, recreate somebody else's collection, or read their palette as a mandatory design system. HyperLoot explicitly publishes its asset repository as CC0; M3taloot promotes remixable work, but independently verify per-file license status before any reuse. Our new sculpture geometry, material textures and embellishments should be original regardless. Document any legitimate third-party code and its license separately.

### B.1. Wider Lootverse continuity (reference only)

| Resource | URL | Use |
|---|---|---|
| Realms: A History of Lost Worlds | https://realms.world/scroll/history-of-lost-worlds | The four Ages, recurring calamity, Spires, Hyperstructures, the spark and the survival of Realms. |
| Realms Frontier Aspects | https://docs.realms.party/frontier/aspects/ | Realms-specific groupings of the sixteen Orders. |
| Banners (for Adventurers) | https://www.bannersnft.com/ | Heraldic identity, Houses, twin Banners and ordinary society. |
| Banners whitepaper | https://docs.google.com/document/d/17usMEoU4lbzDteXWC2iHM0JHEwEwg6qSHQY15EUKZDM/edit | Original House and symbol system; Exodus, Great War and Mist tradition. |
| HyperLoot legacy project | https://legacy.hyperlootproject.com/ | Character/world interpretation as a reusable visual layer. |
| Loot Explorers ecosystem listing | https://www.lootproject.com/resources | A distinct character branch; full primary-source lore still to be researched. |

### C. Clay/Three.js toolkit and implementation documentation

**fournarin/claymation is the explicitly required library for this project.** Use its actual code and documented APIs for the sculpting and clay-rendering workflow; pin the dependency and record the version. It must not be treated as a loose inspiration or replaced with an alternative without explicit project-owner approval.

| Resource | URL | Use |
|---|---|---|
| Claymation repository | https://github.com/fournarin/claymation | Read README, examples, architecture, MIT license, version compatibility |
| Agent skill | https://github.com/fournarin/claymation/tree/main/skills/claymation | Agent-oriented implementation workflow, local toolkit assets |
| Toolkit docs | https://github.com/fournarin/claymation/tree/main/docs | Integration, scene design, exports |
| Live demos | https://fournarin.github.io/claymation/ | Visual calibration |
| Project-owner supplied reference scene | [Open the exact interactive claymation demo](https://fournarin.github.io/claymation/#2GAEDBKH3V6I3kKZYaqto5Q4BAwZK58RK9-JL2BFO6HBR6KlXWQJQCgOMe_nifOndfcnifhnwfioEfnoXf0orgBo-gLpRgUplgfp4gqqMgvqggvqzgqrFgbrQgMrcgMrtgar9gksMgkseghsygktFgxtZhDtshVuAhiuThuunh-u6iQvOihvhivv1jCwIjVwcjpwvj8xDkPxWkfxqkux9lAyLlUyQlnyRl7yVmOyemcyumizBmlzVmqzomrz8mr0Pmo0jme01mO1Cl71Mln1UlU1alA1dkt1hkZ1mkG1njy1mjf1hjL1ai41Qim1Aic0tia0ZiV0GiHzyh0zghgzRhMzBg5yugmyagSyHf_x0frxhfXxTfExCewwvedwceKwId6v1drvhdavOdNu6dBuncxuaceubcLukb3utbkuwbQuxa9uxapuxaWuxaCuwZvuvZbupZIufY1uSYluAYatsYRtZYOtFYNsyYLseYCsMXwr_XirzXdrkXirWXwrRYErOYXrFYnq1Y2qrZIqpZbqpZvqmaCqgaWqZapqWa9qVbQqQbfqCbnpvbwpbb7pIcLo0ceohcyoSdFoKdZoFdsoEeAoEeToDemn-e1nwe_niAyhd91Vcl2tbN3JYd11WZzxVFxtUZvZUVtJVNqVWxoZY9nBb5m1dRnZelodg9rFhlsRghqNgBn5gVmRhNk1jditldhhnhg9p5hVrlips1k1tZnRthp5sptxrRu9opwVsp2RvR8Rvd9Zup-1sl_hq1_Znh99ix6pd5z0BCXbHUnZnYXV3aXQnXnP3TnR3QHV3O3ZnQ3bHUgMJikS9hGVmgWYFf7Y8fSZ7e-aQeWaqdya3cyclAwZU9pVRlpVPBlFFJYA_FRc7VO0gB3YXw3cnw3l3loFHupVoUZiYY5yIYyAJWfiHVbiVVIhyS9jOQYmoQJnXQRoIQKo0PupAAwRYV59ZN0FY9utW9vkDP16XMVz3YFvHy2E252Cm7lzHVVtnjVwnj11HiWG3amRHUmWnPmaHJGYnF2UXEmInHVlnW1eXdVe3i1l3pF5X0WKX62UH8md352k3zGonrGpHjGmnbminVGcHRWV3QF9HX1a3n1bXp1hXtlqXxWFH42RH62Xn5maH3mbn0mcHt2X3jmNHaGCXWV13V1nnZ1d3e1YXkFW3nlW3q1Y3uVlH4Vs38l-YDF-4AV9n8lvHf1knG1jnF1gHHFenKVenSQMeeKa4dFbgcTbwbabtbYbobtbMcqaBc8Z0dNZweXZ-e5Z-fvZ0gEZngTZDgYYIgSXsf5XqfYX5eyYTdzZRc6aUcva5ctbWc1bSd4aFgdXbhQWLiOVEihU3i0U4) | Inspect this specific encoded scene as a visual and technical reference; preserve its complete URL fragment. Develop original Loot sculptures, not copies of the reference scene. |
| Technical write-up | https://discourse.threejs.org/t/claymation-kit-stop-motion-plasticine-scenes-in-three-js-built-from-sdf-shapes-open-source/98891 | SDF shapes and clay rendering approach |
| Three.js docs | https://threejs.org/docs/ | Geometry, materials, controls and rendering |
| Three.js source | https://github.com/mrdoob/three.js | Pinned source for exact APIs |
| Three.js resource cleanup | https://threejs.org/manual/pages/how-to-dispose-of-objects.html | GPU/resource cleanup for browsing thousands of assets |
| GLTFExporter | https://threejs.org/docs/pages/GLTFExporter.html | GLB generation |
| glTF specification | https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html | Portable 3D standard |
| glTF Validator | https://github.com/KhronosGroup/glTF-Validator | Validate portable exports |
| glTF Transform | https://gltf-transform.dev/ | Optional optimization and metadata pipeline |
| viem Keccak-256 | https://viem.sh/docs/utilities/keccak256 | Correct Ethereum hash |
| viem contract reads | https://viem.sh/docs/contract/readContract | Read-only onchain validation |

Toolkit README documents an agent install (if Bash supports skills):
```sh
npx skills add fournarin/claymation
```
Or standalone dependency setup for the headless-compatible line:
```sh
npm install claymation three@0.162.0
```
The published toolkit describes SDF-based geometry construction using `kit.sd`, smooth combinations through `kit.op`, mesh-like pieces via `kit.piece`, and scene framing by `kit.frame`. Study actual signatures, examples, export behavior and the installed version rather than assuming undocumented APIs. Separate the sculpt factory from the kit's demo scene runner. Use its clay look, not its example assets. The README currently states that the CLI's headless workflow needs Three.js 0.162, Node 22.20+ and FFmpeg for video; browser integrations may support later Three.js versions. Confirm the pinned environment and use browser rendering when headless native dependencies are unavailable. Do not silently upgrade the library. If Bash cannot install the coding skill, import the required library code and follow its docs directly. This is a fallback for skill installation, not permission to substitute the library.
