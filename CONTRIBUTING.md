# Adding to the commons

Clay Loot is CC0 first. Everything original made for it, including Clay Banners, characters, environments, films, sound, code and lore, is dedicated to the public domain under [CC0 1.0](LICENSE) unless [NOTICE.md](NOTICE.md) names an exception. By contributing, you confirm that you may dedicate your work and that you do.

1. **Choose sources that allow it.** Make it yourself, or use CC0 and public domain material. Read a service's output terms *before* generating with it. "Commercial use allowed" is not enough: the terms must also allow anyone to redistribute the file alone, in a collection, in films and in games.
2. **Record where it came from.** For generated work: model, provider, date, prompt, inputs and terms. For found work: author, link and licence. Sound goes in `film/audio/provenance.json`; everything else in [docs/SOURCES.md](docs/SOURCES.md).
3. **Keep other people's licences.** MIT, OFL and similar work keeps its notice and is never relabelled CC0. Avoid non-commercial, no-derivatives and share-alike material in the asset library.
4. **Say when something is not clear.** List it in NOTICE.md as an exception and do not ship it as CC0. A film or world is only CC0 as a whole when every part of it is.
5. **Respect people.** Characters and words that visitors create in the Lootverse belong to them. Never add them to the repository without their permission. Do not imitate a living artist, a real person's voice or another project's models.
6. **Check it.** Regenerate `assets/manifest.json` and `assets/checksums.sha256` together, then run `npm test`.
