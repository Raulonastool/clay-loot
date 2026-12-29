# Proposed technical architecture

The sculpting and clay-rendering foundation is the required [fournarin/claymation](https://github.com/fournarin/claymation) library on Three.js. Use its actual SDF, blend, clay piece and material APIs where applicable. Pin compatible package versions and isolate the adapter so recipes and portable exports remain independent of scene presentation. Any supplemental Three.js geometry should extend this foundation, not replace it. Review the specific demo linked in [REFERENCES.md](REFERENCES.md).

Suggested TypeScript packages/modules, adjust after reviewing Bash and the required toolkit:

```text
data/
  og-loot-catalog.json
  sources.json
  order-lore-references.json
src/
  protocol/          # canonical decoder, ABI adapters, name formatter, validation
  recipes/           # deterministic versioned descriptor -> sculpture recipe
  geometry/
    weapons/ chest/ head/ waist/ foot/ hand/ neck/ rings/
    primitives/      # original reusable sculpting functions
  modifiers/
    orders/ greatness/ name-prefixes/ name-suffixes/ masterwork/
  materials/         # clay material system, seeded surface imperfections
  scene/             # editor, turntables, lighting; NOT required to generate mesh
  export/            # GLB, PNG, JSON recipe, optional turntable clips
  gallery/           # UI only
tests/
  protocol/ coverage/ assets/ snapshots/ export/
docs/
  SOURCES.md ART-DIRECTION.md SCHEMA.md API.md CONTRIBUTING.md
```

Keep protocol, recipes, sculpture creation and presentation separately importable. No project-specific globals, renderer requirement in the decoder, wallet requirement, game/session state, platform lock-in or hidden network dependency for OG reconstruction.

Suggested descriptor:
```ts
type LootDescriptor = {
  slot: 'WEAPON'|'CHEST'|'HEAD'|'WAIST'|'FOOT'|'HAND'|'NECK'|'RING';
  baseIndex: number;           // exact index within slot
  baseName: string;
  greatness: number;          // 0..20, hidden values preserved
  orderIndex: number | null;
  namePrefixIndex: number | null;
  nameSuffixIndex: number | null;
  plusOne: boolean;
  displayName: string;
};
type Provenance = {
  collection: 'og'|'more'|'synthetic'|'genesis'|'abstract';
  chainId?: number;
  contract?: string;
  tokenId?: string;           // decimal string, no JS Number limit
  walletAddress?: string;
  rawHash?: string;
};
type SculptureRecipe = {
  schemaVersion: string;
  artVersion: string;
  identity: string;
  descriptor: LootDescriptor;
  geometryParameters: Record<string, unknown>;
  embellishments: unknown[];
  materials: unknown[];
  seed: string;
};
```

Use stable sorted/canonical JSON serialization and a specified deterministic PRNG. Derive a recipe seed from normalized active descriptor fields plus independently versioned art rules. Never depend on `Math.random()`, date/time, mutable global state, GPU-specific random or collection ownership. If providing optional bag instance wear or randomized custom palettes, use a separately labeled noncanonical variant channel. Maintain reproducibility for the original art version when releasing updates.

Suggested APIs:
- `decodeOgBag(tokenId)` -> eight descriptors and provenance
- `enumerateValidDescriptors(slot, filters)` -> structurally valid combinations
- `validateDescriptor(descriptor)` -> checks exact integer ranges, active fields, residue compatibility
- `formatLootItem(descriptor)` -> exact OG text
- `createRecipe(descriptor, artVersion)` -> versioned, deterministic recipe
- `createSculpture(recipe, options)` -> self-contained Three.js Object3D/group + metadata
- `exportGLB(sculpture)` -> portable binary
- `renderThumbnail(sculpture, cameraPreset)` -> reproducible preview for a pinned rendering configuration

Return original geometry, not just URLs. Include stable local coordinate system, consistent orientation (document Y-up and model forward conventions), relative physical dimensions, bounding boxes and optional attachment points. Keep display normalization separate from the physical dimensions. Paired gloves/boots should document whether a paired or single object is returned. A future adapter can make equipment fit KILN or arbitrary avatar rigs; there is no need for a playable avatar in this project.

Use SDF blends, lathe/extrusion/swept profiles, custom mesh generation and geometry-based sculpting where appropriate. Integrate tiny surface details with stable UVs, procedural or baked textures and predictable LOD. Support separate model, accessory geometry, material and texture caches. Share expensive geometry/materials carefully, dispose of resources when no longer referenced, and test that repeated browsing does not leak WebGL memory. Lazy-create selected items and load thumbnails in batches; never mount 73,387 scenes simultaneously.

Exports are essential, not a future promise. Produce true GLB with PBR-compatible materials, inspect round-tripped geometry in an independent loader and validate at least one sample for every slot and modifier class. Custom Three.js shaders may not carry over to GLB; bake important clay marks/material characteristics into standard textures and/or actual geometry, report fidelity differences, and keep a native Three.js recipe for the highest-fidelity version. GLBs should not depend on external assets. Optionally provide a high-quality collector version and a separate lighter mesh; profile and document actual results rather than promising unsupported FPS.

## Gallery and art exhibition

The default view is an elegant gallery of all 101 base items, grouped by equipment category. Every item has a distinctive still rendered from the actual model. Display full 3D on selection, with rotate, zoom, reset and multiple viewing angles, plus optional stop-motion turntable. No fake cards, skeleton placeholders or walls of unnecessary copy.

Required:
- Browsable base compendium with all eight categories, search and meaningful visual filters.
- Item detail with exact name, slot, base name, raw greatness, Order, name modifiers, +1 marker and source. Explain absent modifiers only where useful.
- Variant explorer that respects contract correlations. Filter by base, greatness, Order and name modifiers; constrain unavailable choices or show a clear incompatibility error. Never misrepresent abstract valid combinations as minted gear.
- Compare differences side by side with matched camera/scale/light.
- Dedicated Order feature showing its sculptural grammar expressed across multiple equipment slots.
- Bag reconstruction by any OG ID 1–8000, all eight items shown with original names and hidden greatness; optional link to Etherscan for provenance. A wallet is not required. Avoid presenting a generated ID as a minted token without a chain check.
- Shareable URL/recipe identity and one-item download as GLB plus versioned JSON metadata; optional batch export of a bag or selected set.
- No need to load the theoretical universe into memory or a DOM list. Paginated or virtualized descriptor browser. Cache useful thumbnails and use 3D viewers only when required.
- Mobile-first usable touch orbit, readable labels, fast display on ordinary devices, reduced-motion/static mode, keyboard focus, appropriate alt descriptions. Provide fallback still if 3D unavailable.

Keep interface artistically aligned with the tactile models without reproducing a different project's UI.
