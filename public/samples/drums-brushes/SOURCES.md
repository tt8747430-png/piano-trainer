# The brushes kit's samples

- **Set:** the Brush kit of FluidR3 GM (bank 128, program 40) by Frank Wen, as Chordio exported it per note.
- **Source:** `piano-data/example-data/research/chordio/export/GM Drum Kits/Brush/` and the licence file beside the
  kits, `FluidR3 License (MIT).txt`; the GM note map in `research/chordio/data/gm_drum_kit_maps.json`.
- **Licence:** MIT, Copyright (c) 2000-2002, 2008 Frank Wen.
- **Credit** (About › Acknowledgements): "FluidR3 GM · Frank Wen · MIT".
- **Files used** (the kit's General MIDI notes): kick `Std Kick 7` (36), snare `Brush Snr 1` (38), rim `Rim Tap`
  (37), hatClosed `Hi-Hat Closed` (42), hatOpen `Hi-Hat Half-Open` (46), hatPedal `Hi-Hat Foot` (44), ride `Ride1`
  (51), rideBell `BellRide` (53), crash `Crsh 1` (49), tomHigh `Hi Studio` (50), tomMid `Md Studio` (47), tomFloor
  `Flr Studio` (43). One velocity layer, as the kit has one.
- **Changes:** mono, each stroke cut to its length (0.6 s a closed hat to 3.5 s the crash) with a 60 ms fade, one
  gain for the kit (the loudest file at -1 dBFS; the kit's own attenuation is already in the files), AAC-LC
  128 kb/s, 44.1 kHz. 12 files, 0.27 MB.
- **Command:** `node scripts/samples/brushes.mjs <GM Drum Kits/Brush folder>` (ffmpeg).
