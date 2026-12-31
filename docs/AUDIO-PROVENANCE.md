# Where the sound came from, and who may use it

Checked 2026-12-31 against the terms published that day. This is a record of evidence, not legal advice. Exact prompts, settings, times, generation numbers and file hashes are in [`film/audio/provenance.json`](../film/audio/provenance.json). `tests/rights.test.js` fails if a recording is added or changed without a record there.

| Recording | Made with | Date (UTC) | CC0? |
|---|---|---|---|
| Mordecai's narration | Google `gemini-3.8-flash-lite-tts`, stock voice Algenib | 2026-12-29 | **Yes.** Our rights are dedicated |
| Score | ElevenLabs `music/v2.5` | 2026-12-29 | **No.** Replace |
| Eight effects: brush, crack, flame, kiln, knead, scratch, walk, wind | ElevenLabs `sound-effects/v3` | 2026-12-29 | **No.** Replace |

All were generated through fal.ai on Bash's account, from text only. No recording, song, artist name or cloned voice was supplied.

## Narration: cleared

- Google "won't claim ownership" of generated content ([Gemini API terms](https://ai.google.dev/gemini-api/terms), effective 2026-03-23). Its Cloud terms say the same of generated output. We found no limit on redistribution or commercial use in either.
- fal marks the model for commercial use. Its [terms](https://fal.ai/legal/terms-of-service) (2026-09-08) claim no ownership of output.
- The words are Clay Loot's own.

**Dedication.** Clay Loot's contributors dedicate whatever rights they hold in the narration script and in the recordings `film/audio/take2.wav` and `assets/sounds/mordecai-narration.mp3` to the public domain under [CC0 1.0](../LICENSE).

What this does not do: Google may produce similar output for others, and the voice itself is Google's. Google and fal also bar their customers from using output to build competing AI models. That is a term between them and their customers, not a condition we place on you.

## Score: not cleared

[ElevenLabs' Music Terms](https://elevenlabs.io/music-terms) (2026-10-09) conflict with CC0:

- Section 4.2 bars putting output in a "Music Library", defined as any collection made available for others to use, license, download or include in their content, paid or not. An open asset library is that.
- Exhibit A excludes film, TV, radio and larger commercial games on every listed plan except the top enterprise one.

fal's model page says output may be used in commercial projects, but does not say these limits are lifted. We have not seen fal's agreement with ElevenLabs. Written permission from ElevenLabs covering CC0 release would change this result.

## Effects: not cleared

[ElevenLabs' sound effects terms](https://elevenlabs.io/sound-effects-terms), Exhibit 4 section 2 (2026-12-18), allow effects inside a film or game. They forbid distributing or sublicensing them alone, as isolated files, or in any collection of sounds.

That exhibit is written for ElevenLabs' own product. We used the same kind of model through fal's API, and neither [ElevenLabs' API terms](https://elevenlabs.io/elevenapi-terms) nor fal's page says whether it reaches us. Nothing we found gives the open redistribution right CC0 needs, so we treat the effects as not cleared. Written permission would change this.

## What this means for films and worlds

A film or world containing the score or effects is not CC0 as a whole. Its pictures, words and narration are. Release a CC0 version only after the sound is replaced.

## Replacements

First choice for both: **make them in code**, as the app's interface sounds already are. Notes, instruments and noise are then our own work, repeatable from source, with no outside terms.

If a real recording is better, these Freesound pages were each marked CC0 on 2026-12-31. They have been checked for licence, not listened to. Save the page and licence when downloading.

| Needed | Candidate |
|---|---|
| Brush | [Sweeping floor with broom or brush](https://freesound.org/people/misperpodcast/sounds/733572/) |
| Crack | [breaking_concrete](https://freesound.org/people/zatar/sounds/755522/), with [stone_rock_mono_falling](https://freesound.org/people/EricsSoundschmiede/sounds/668606/) |
| Flame | [Candle & oil lamps](https://freesound.org/people/Vrymaa/sounds/734665/) |
| Kiln | [Fire Crackle with Roaring Chimney](https://freesound.org/people/TheWoodlandNomad/sounds/363091/) |
| Knead | [Kneading dough in metal pot](https://freesound.org/people/jb_stems/sounds/612769/) |
| Scratch | [writing_pencil_2](https://freesound.org/people/rui_aires/sounds/365891/) |
| Walk | [Footsteps through a wood](https://freesound.org/people/serenaredferne/sounds/819934/) |
| Wind | [Wind Howling, Synthesized](https://freesound.org/people/Qvantor/sounds/877970/) |
| Score | [Dark Strings Music 01](https://freesound.org/people/Magmi.Soundtracks/sounds/448216/) and [02](https://freesound.org/people/Magmi.Soundtracks/sounds/507741/), as a stopgap; neither was written for this film |

[Kenney's](https://kenney.nl/support) RPG Audio and Impact Sounds packs are also CC0. For generated music, [ACE-Step 1.5](https://github.com/ace-step/ACE-Step-1.5) has MIT-licensed code and weights, so it has no output limits like those above; its authors still ask users to check that results are original.
