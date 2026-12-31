# Where the sound came from, and who may use it

Checked 2026-12-31 against the terms published that day. This is a record of evidence, not legal advice. Exact prompts, settings, times, generation numbers and file hashes are in [`film/audio/provenance.json`](../film/audio/provenance.json). `tests/rights.test.js` fails if a recording is added or changed without a record there.

| Recording | Made with | Date (UTC) | CC0? |
|---|---|---|---|
| Mordecai's narration | Google `gemini-3.8-flash-lite-tts`, stock voice Algenib | 2026-12-29 | **Yes.** Our rights are dedicated |
| Score | Clay Loot's own code, [`film/sound/score.mjs`](../film/sound/score.mjs) | 2026-12-31 | **Yes** |
| Eight effects: brush, crack, flame, kiln, knead, scratch, walk, wind | Clay Loot's own code, [`film/sound/effects.mjs`](../film/sound/effects.mjs) | 2026-12-31 | **Yes** |

The narration was generated through fal.ai on Bash's account, from text only. No recording, song, artist name or cloned voice was supplied.

## Narration: cleared

- Google "won't claim ownership" of generated content ([Gemini API terms](https://ai.google.dev/gemini-api/terms), effective 2026-03-23). Its Cloud terms say the same of generated output. We found no limit on redistribution or commercial use in either.
- fal marks the model for commercial use. Its [terms](https://fal.ai/legal/terms-of-service) (2026-09-08) claim no ownership of output.
- The words are Clay Loot's own.

**Dedication.** Clay Loot's contributors dedicate whatever rights they hold in the narration script and in the recordings `film/audio/take2.wav` and `assets/sounds/mordecai-narration.mp3` to the public domain under [CC0 1.0](../LICENSE).

What this does not do: Google may produce similar output for others, and the voice itself is Google's. Google and fal also bar their customers from using output to build competing AI models. That is a term between them and their customers, not a condition we place on you.

## Score and effects: made in code

The tune, the instruments and every effect are worked out by arithmetic in [`film/sound/`](../film/sound/). No samples, recordings, outside services or generated audio go into them, so no outside terms apply. Run the two scripts to make them again.

**Dedication.** Clay Loot's contributors dedicate whatever rights they hold in the score, the eight effects, their smaller copies in `public/world/`, and the code that makes them to the public domain under [CC0 1.0](../LICENSE).

## What was replaced

Until 2026-12-31 the score and effects were made with ElevenLabs (`music/v2.5` and `sound-effects/v3`). Those files are **not** covered by CC0. Its [Music Terms](https://elevenlabs.io/music-terms) (section 4.2) bar open music libraries, and its [sound effects terms](https://elevenlabs.io/sound-effects-terms) (Exhibit 4 section 2) bar sharing effects as separate files. We never established whether those terms reach use through fal, and nothing we found gave the redistribution right CC0 needs.

The old files remain in this repository's history, at commit `9434bf0` and earlier, and in copies of the film and asset packs made before the change. Use the current files instead.

## Adding a sound

Make it in code where you can. If a real recording is better, use one its maker marked CC0, and save the page and licence when you download it. Add an entry to `film/audio/provenance.json` either way.
