# What a finished choir score must be

## The source

- The songs come from the choir's MuseScore folder, with no audio files (no mp3, no recordings).
- Read a song from its own folder and PDF; the choir book (all songs together, split in two PDFs) is a cross-check.
- `musescore/INDEX.md` lists every song and what it has (MuseScore file, PDF, parts); regenerate it after each song.

## The score

- It looks exactly like the original sheet: layout, line and page breaks, spacing, font sizes, bar numbers and voice
  names. Every song is checked against its own sheet, never against a house look shared across songs.
- Inside, each voice is assigned correctly: Soprano, Alto, Tenor and Bass (or Tenor 1, Tenor 2, Baritone and Bass)
  each in its own voice and part, with the right words under the right notes. Playback is piano, not choir sound.
- Words are complete: every voice, every verse, taken from the PDF and the book where the existing MuseScore file
  lacks them.
- Where one notehead is sung by two voices, it carries both stems, up and down.
- The house template (`template/house.mss`) is only where a song starts. Wherever the sheet differs, the sheet wins.

## The parts

- Each part keeps the score's lines and pages, title, marks, tempo and words.
- Each part opens in MuseScore with one instrument showing only its own voice: its own notes and its own words, also
  where the men echo the sopranos. No second, unnamed instrument holds another voice's staff.

## How the work runs

- One shared builder and one template. No per-song hand adjustments, no duplicate builders.
- Every song is built on its own. A change for one song never changes another song's output.
- Songs go one by one in number order. A song is finished (built, compared, parts checked, old files removed,
  committed) before the next starts, whatever its difficulty.
- Every new kind of mistake becomes a check in `MATCHING.md` the same turn, with the song and bar it was found in.

## Mistakes to check for (each a check in `MATCHING.md`)

- Words placed under the wrong voice's rhythm (the men's words belong to the basses' rhythm where they move together).
- Slurs guessed from another voice's words instead of read from the sheet.
- A held syllable over a slurred group (a triplet's second syllable belongs to its third note).
- A part with another voice's notes or words.
- A part showing a second instrument with another voice's staff.
