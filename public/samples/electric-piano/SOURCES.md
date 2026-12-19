# The electric piano's samples

- **Set:** Wurlitzer EP200 Electric Piano v1.1 (16 May 1999) by Greg Sullivan, from "Greg Sullivan's E-Pianos"
  (mapped to SFZ v2 with FLAC by kinwie).
- **Source:** `piano-data/example-data/research/_shared/open-licensed-resources/sounds/Greg-Sullivan-E-Pianos/`
  (its `README.md` and `LICENSE`); Greg Sullivan's page, http://www.sullivang.net/.
- **Licence:** Creative Commons Attribution 3.0 Unported (CC BY 3.0), https://creativecommons.org/licenses/by/3.0/.
- **Credit** (About › Acknowledgements): "Wurlitzer EP200 · Greg Sullivan · CC BY 3.0".
- **Files used:** the `mp` (velocity 38–65) and `f` (66–89) groups of `Wurlitzer EP200.sfz`, each region's
  sample at its `pitch_keycenter` (A1 to G#6, 12 roots a layer, the set's own sampling); each region's `volume` (dB)
  and `tune` (cents, `tune` in `manifest.json`) kept.
- **Changes:** mono, cut to 3 s with a 60 ms fade, one gain for the set (the loudest file at -1 dBFS),
  AAC-LC 96 kb/s, 44.1 kHz. 24 files, 0.59 MB.
- **Command:** `node scripts/samples/electric-piano.mjs <Wurlitzer EP200 folder>` (ffmpeg).
