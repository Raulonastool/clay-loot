# Clay Loot: Lore development notes

**Status:** Optional, evolving Clay Loot interpretation. The approved foundational text is [Loot: An Inheritance of Ages](LORE.md). Treat that essay as an in-world museum interpretation, not infallible narration. Preserve its text separately from implementation notes, future edits, and adaptations.

## Existing foundations

Use [Loot.foundation](https://loot.foundation/) and its [Lore Development Kit](https://docs.loot.foundation/create-and-build-in-the-lootverse/the-lore-development-kit-for-the-lootverse) as the primary shared worldbuilding framework. Respect the open, composable character of the existing Lootverse; this project does not seek to rewrite the underlying history of all other Loot projects. Consult:

- [Canonical principles derived from the Loot contract](https://docs.loot.foundation/canonical-principles/loot).
- [The Lootverse meta-timeline](https://docs.loot.foundation/ldk-1.0/timeline): Before Genesis, Genesis Era, Age of Exploration, the Mist, and Age of Adventure. The new mythology may intersect these eras without assigning an unsupported definitive date or replacing the Mist.
- [Loot (for Adventurers)](https://www.lootforadventurers.com/) and Dom Hofmann's account of Deriving in *Bags*, which links equipment and the preservation of experiences and aspects of an adventurer's life.
- [The Sixteen Orders](https://www.lootforadventurers.com/lore/orders), the community anthology's guide to their themes.
- [Loot Survivor](https://docs.provable.games/lootsurvivor) and its [item name modifier reference](https://docs.provable.games/lootsurvivor/loot/prefixes), an important precedent for the evolution of item Greatness through experience.

## Proposed additions

- **The black tablets:** The familiar eight lines of white-on-black Loot metadata can be interpreted as white inscriptions in black fired clay. They preserve adventurers' possessions, their accrued Greatness, and their essential identities rather than prescribing a specific physical appearance. No exclusive or canonical model is imposed on other projects.
- **An unfinished adventure:** Every tablet is a snapshot at the time of inscription. A humble item can acquire Greatness just as a magnificent item can. Base item quality and accumulated Greatness are different concepts; a legendary Shirt is still a Shirt.
- **The balance of the Sixteen:** Light and Dark are complementary, not synonyms for moral goodness and evil. A virtue pursued without other virtues can prove destructive. One proposed scholarly reading pairs the eight Light Orders with the eight Dark Orders by their positions in the contract; this is an optional interpretation, not encoded canon.
- **The calamity:** Some scholars speak of a cosmic failure of memory (working name: the Unwriting). Others describe a war or a struggle for Greatness. What happened, who caused it, whether it was a single event, and whether history repeats across eras or worlds remain intentionally unresolved. Avoid making any Order innately evil or identifying a culprit without further development. The possible recurrence leaves room for other universes and traditions.
- **The Second Firing:** Clay artisans restore physical expression to an artifact's preserved identity. Different restorations can be legitimate. Existing Loot art projects can be understood as alternative interpretations without binding them to this mythology. The restored thing might continue the adventure that was interrupted.
- **The names not yet earned:** The absence of a particular generated name from OG inscriptions is not evidence of malicious erasure or a forbidden vocabulary. It can be interpreted as potential that was not realized at inscription time.

## Keep protocol truth and mythology separate

The original Ethereum contract fixes each item's raw greatness and derives the displayed name from the same deterministic hash. It cannot level up its own gear. See [Loot protocol](LOOT-PROTOCOL.md) for the exact modifier gates (15, 19 and 20), and the verified static OG descriptor coverage. The original array counts and mathematical correlations are factual; none prove a hidden creator intent.

Loot Survivor implements its own item progression, providing a useful precedent. Do not assume its particular implementation or stats are universal Loot rules.

As an optional future extension, Clay Loot can distinguish the **Inscribed** state (exact contract-derived OG appearance) from an explicitly labeled **Awakened** projection (an item whose greatness changes independently of the original frozen roll). If a projection preserves the latent base index and all modifier residues of a single hash while allowing greatness to vary from 0 to 20, the hypothetical descriptor space includes the previously inaccessible name words. For each slot with base array length N, the count under that proposed model is 15 × N + 4 × lcm(N, 16) + 2 × lcm(N, 16, 69, 18), summed over the eight equipment slots to yield 219,371. This is an optional model, not exact OG behavior, a verified Loot Survivor algorithm, or an expanded implementation commitment. Maintain the 73,387 static structural descriptor count as the OG validation checkpoint. Other progression rules may produce different valid counts. Do not label projected item states as actual OG inscriptions.

Clay Loot remains an art and asset system; it need not implement combat, XP, inventory management, or any game. A consuming project may implement progression independently.

## Writing and presentation direction

Use the foundational essay as the voice and literary benchmark: lucid, beautiful, intellectually generous museum prose. Explain complex ideas with concrete examples and economical language. Allow the reader to make connections instead of presenting pages of invented rules. Prefer evidence and qualified hypotheses in the curator's voice over omniscient explanations.

Potential future museum texts:
- Deriving and the making of the tablets.
- Greatness and the names of artifacts.
- The Sixteen Orders and their complementary virtues.
- The calamity and the apparent recurrence of history.
- The art of the Second Firing.

Within the gallery, use restrained inscriptions and optional exhibit texts. Let artifacts and material details carry most of the story; do not require visitors to read exposition to browse or export sculptures.

## Future trailer

The essay may be adapted into narration for a Clay Loot project trailer. Retain the essay as the source text; develop a separate script, storyboard and shot plan when requested. One possible visual arc: the black inscribed tablet and its eight lines; everyday and extraordinary possessions; hints of the lost ages and the balance between the Orders; a clay sculptor restoring an artifact; and the quiet revelation of a collection of recovered objects. The emphasis should be on the art, the lives it records, and the future it makes possible, not a trailer for a game. No script, specific runtime, voice, soundtrack, or trailer production is committed at this stage.
