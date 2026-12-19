# The organ's samples

- **Set:** MS Basic, MuseScore's General MIDI SoundFont (`MS Basic.sf3`, after MuseScore_General and FluidR3Mono),
  its Percussive Organ (GM program 18, bank 0 preset 17), a Hammond B3 recorded with percussion.
- **Source:** `piano-data/example-data/research/_shared/open-licensed-resources/sounds/MS-Basic-GM/` (`MS Basic.sf3`
  and `MS Basic_License.md` beside it).
- **Licence:** MIT. Copyright (c) 2000-2002, 2008 Frank Wen (FluidR3); mono conversion (FluidR3Mono) Copyright (c)
  2014-17 Michael Cowgill; adaptation for MuseScore_General Copyright (c) 2018-19 S. Christian Collins. The notices
  are kept with the set, as the licence asks.
- **Credit** (About › Acknowledgements): "MuseScore General (MS Basic) · Frank Wen (FluidR3), Michael Cowgill,
  S. Christian Collins · MIT".
- **Files used:** every zone of the preset's instrument, 20 roots from D#2 to G7, at its root key and pitch correction.
- **Changes:** each Ogg sample decoded, then one more pass of its sustain loop appended so the loop crosses the file
  cleanly; the loop's start and end (seconds) are `loop` in `manifest.json`, and the sampler repeats it while a
  note is held. Mono, no fade, one gain for the set (the loudest file at -1 dBFS), AAC-LC 96 kb/s, 44.1 kHz. 0.98 MB.
- **Command:** `node scripts/samples/organ.mjs <MS Basic.sf3>` (builds both organs; ffmpeg).
