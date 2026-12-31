# The Painter: Lohmen Dreisler

![Lohmen paints the Banner of Fire Horse Fire](painter/camp.jpg)

The first of the people outside the inventory. Lohmen is an illuminator, riding the realms to paint all twenty-five thousand Banners into a tome of census. He comes from [The Painter](https://www.royalroad.com/fiction/53305/the-painter-a-fantasy-psych-thriller-and-epic) by Caygeon. This is the moment in [chapter 13](https://www.lootforadventurers.com/lore/the-painter) when he sits cross-legged before the Banner of Fire Horse Fire.

## What is here

Models are in `assets/models/painter/`, listed under `painter` in the manifest.

- **Lohmen**, on the shared skeleton with the usual six movements, brush in hand. `lohmen-painting` is him at work with the open tome.
- **An illuminator's kit:** two brushes, four paint pots, a palette, the tome open and closed, a pack and saddlebags. They suit any painter, scribe, bookbinder or traveller.
- **The camp:** a horse, hitching rail, yurt, standard and Banner No. 31.

```js
import { assembleLohmen, carveLohmen, sit, carveThing, build, camp } from 'clay-loot/painter';
const man = assembleLohmen(carveLohmen(0.6)); sit(man); // or poseAt(man, t, 'Walk')
scene.add(man, build(carveThing('Horse')));
```

To make another trade, copy `src/painter/`: one file for the person, one for their things.

## What the story says, and what we chose

| From the text | Ours |
|---|---|
| Tall and sinewy, a mess of dark hair, a patchy beard, broody (ch. 1) | Face, skin and eye colour, hair shape |
| Simple clothes with haphazard splashes of paint (ch. 1) | Linen tunic, colours, where the paint fell |
| Smoke, sky, moss and lapis paints (ch. 2) | The exact shades; that they splashed his clothes |
| A cloak, hood and boots (later chapters); he still wears his wedding ring (ch. 17) | Short green cloak, brass clasp, the finger |
| A camp of yurts, posts with short pieces lashed across, a thick standard in the ground, his horse tied up (ch. 13) | All designs, and the distance between them |

- The chapter calls this his thirty-first painting. Banner No. 31 is Fire, Horse, Fire on gold, so we used it. No. 23084 has the same symbols on blue. The text does not name a colour.
- He has no scar: the cut to his cheek comes in chapter 17.
- The horse is not labelled Tolo, because he has a new mount by chapter 11.
- Chapters on Royal Road were read only as search excerpts, not in full.

## The two Lohmens

Lohmen is also the name used by the anonymous artist of the Painted Banners. **This is the character, not a likeness of the artist.** Do not present it as one.
