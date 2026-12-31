# Clay Loot assets

Ready-made files from Clay Loot, for other projects and experiments. Copy this whole folder or take single files; nothing here depends on the rest of the repository. For a CC0-only visual asset pack, copy the models, pictures, manifest, [LICENSE](LICENSE) and [NOTICE.md](NOTICE.md), and `sounds/mordecai-narration.mp3`, but leave out `sounds/score.mp3` and `sounds/effects/`.

| Folder | What is in it |
|---|---|
| `models/items/` | All 101 original Loot items, by slot |
| `models/marks/` | The 16 Order crests, 69 first-name figures and 18 last-name growths |
| `models/folk/` | The 15 kinds of folk, rigged and animated, and one adventurer dressed in Loot bag 1307 |
| `models/world/` | Trees, rocks, ruins, houses, the kiln, the giant relics and the creatures of The Cold Kiln |
| `models/banners/` | The 75 Banners symbols, cloth and hems, 12 whole Banners matched to trades, and the hill they stand on. See [BANNERS.md](../docs/BANNERS.md) |
| `models/painter/` | Lohmen Dreisler, his painting tools, horse and camp. See [PAINTER.md](../docs/PAINTER.md) |
| `pictures/` | See-through WebP pictures of the items, marks, Orders, folk and Banners, and five hills that repeat sideways |
| `sounds/` | The film's score, Mordecai's narration and sound effects, as MP3 |
| `manifest.json` | Every model, with its name, Loot identity, size, triangle count and matching picture |

## Using the models

- They are ordinary `.glb` files (glTF 2.0) with no extensions. Blender, Unity (with a glTF importer), Unreal, Godot and Three.js read them.
- Colour is stored on the points of the model (vertex colours), not in image textures. If a model looks white, turn vertex colours on in its material. In Blender, use a Color Attribute node.
- Each finish is its own mesh and material, so metal, cloth or gems can be changed separately.
- The folk stand about 1.7 metres tall on average and share one skeleton. Their animations are Stand, Walk, Guard, Raise, Wave and Bow.
- Fingerprints and the stop-motion wobble are drawn by a shader in the app. They are not in these files.

## Making more

These are the 101 base items, each at one greatness. The code makes every valid variation, all 73,387 of them.

```sh
npm install
node scripts/assets.mjs            # makes whatever is missing from this folder
node scripts/assets.mjs items --force   # makes the items again
node scripts/banners.mjs         # makes missing banner files and updates the checksums
```

In the gallery, open any item and choose **3D model** to download that exact variation. To make them in code, see [docs/API.md](../docs/API.md).

## Credits and licence

- Sculpted with [fournarin/claymation](https://github.com/fournarin/claymation) (MIT). Inspired by Loot (for Adventurers), by Dom Hofmann.
- Banners and Text Banners are by Caygeon, and Painted Banners by Lohmen. The clay versions are new sculpts.
- The narration was made with a Google Gemini voice and is CC0 as far as our rights go. The score and effects were made with ElevenLabs and are **not** CC0. See [where the sound came from](../docs/AUDIO-PROVENANCE.md).
- The models, pictures and code are free for anyone to use for anything, under [CC0 1.0](LICENSE) to the extent the contributors hold rights. [NOTICE.md](NOTICE.md) travels with this library and identifies the exclusions.
