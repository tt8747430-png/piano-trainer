---
name: choir-scores
description: Builds and checks the choir's MuseScore scores so each prints exactly like its sheet, with a learnable part per voice (SATB or TTBB). Covers writing a song in from its PDF, the choir book or a photo; the house template; `match.txt`; and the choir builder. Use for any work on the songs in piano-data/example-data/scores/hymns/choir/musescore, and whenever the owner says a song, a part, a word, a slur or the layout "is wrong" or "not like the original".
---

# Making the choir's scores

> **The builder is archived.** `piano-data/scripts/choir` was moved to `piano-data/archive/scripts/choir` on
> 2026-12-17. Ask the owner to restore it to `piano-data/scripts/choir` before choir work; every command below
> assumes that home.

Each song becomes one MuseScore file that prints exactly as the choir's sheet: its staves, line by line
(two, or three where a solo takes a staff), its lines and pages, its notes, stems (one head with both stems where the
sheet prints both), words, slants, marks, texts, bar numbers and voice names, with no deviation. It holds a part per
voice that a singer can learn from, and plays on piano. Check it by opening it in MuseScore Studio beside the printed sheet: every bar, every word, every part.

Read before the first song of a session, in full: this file, [the requirements](references/requirements.md),
[SATB practice](references/satb-practice.md), and the songs' `MATCHING.md` (the order of the work and every mistake
made so far). Writing a song from a PDF or image: also [from the sheet](references/from-the-sheet.md). The tool is
`python3 piano-data/scripts/choir` (`README.md` beside it); the `match.txt` format is in
`piano-data/scripts/choir/spec.py`.

## The order, one song at a time, in number order

1. **Read the sheet** (the song's PDF) and the same song in the choir book (`Caiet de cor scanat 1-45.pdf`,
   `46-100.pdf`); open the book's page before naming it in `match.txt`.
2. **Write or correct `match.txt`** with only what the sheet has and the files lack: words for every voice and
   verse, notes of any voice missing (every voice, with `key:` and `time:`, for a song that is only a PDF), line
   and page breaks, marks, slurs, ties, texts. What every song shares is the template's, never a line here.
3. **Build** (`python3 piano-data/scripts/choir build <n>`) and **compare system by system**
   (`python3 piano-data/scripts/choir compare <n>`), each system voice by voice: notes, rhythm, words under the right notes,
   slurs, ties, lines, dynamics, fermatas, repeats, texts, clefs, key, time, title and credits.
4. **Check the parts**: `python3 piano-data/scripts/choir parts <n>`, then export them and read each against the sheet, its
   words above all; then let MuseScore open and save the file and confirm each part still maps to its own voice
   (`MATCHING.md`, the last mistake).
5. **Fix, rebuild, look again** at everything changed, until a full pass finds nothing.
6. **Only then** remove the song's old MuseScore files, regenerate `INDEX.md`, commit (one song, one commit) and
   push the song in the `piano-data` repository (`git -C piano-data`) and a builder change in this one, and go straight on to the next song. A song is never left half done; difficulty is no reason to skip.
7. **Go straight on to the next song**. Work the songs as a loop under the `work-loop` skill. A pushed song, a batch of songs or a builder fix is
   not an ending; a question gets one line and the next tool call follows; a known fault is the next item.
   When the mixed choir is done, the men's choir follows, then a second pass from song 1.

## Rules that sent work back

- **The sheet wins** over the choir's MuseScore files: a voice, word, slur, tie or mark the sheet has and a file
  lacks is written in; one the file has and the sheet lacks goes.
- **Measure, never guess** a pitch from a small view: `python3 piano-data/scripts/choir heads`, enlarged crops, the harmony as
  a check. Read each voice through the whole song before writing it.
- **Words under the voice they fit**: on a staff of two voices, the words belong to the voice whose rhythm they
  fit; a part sings the words of the voice it moves with, a word whole from one voice.
- **Slurs as printed**: a voice's own held syllables are slurred; any other slur comes from the sheet (`slur:`);
  none is guessed.
- **The builder, never a hand edit**: what the sheet prints is reached through the song's `match.txt` and the
  builder, never one song's file edited by hand. The template (`template/house.mss`, `spec.read`'s defaults) is only
  where a song starts; wherever its sheet prints otherwise (sizes, fonts, slants, staves, stems, numbers, what the
  template hides), the sheet wins, and what the builder cannot yet print is built as a key, never left out.
- **Each song on its own**: a rule the builder gains for one song is a key in that
  song's `match.txt`, off for every other song, so no other song's output changes; only the song in hand is built
  (`python3 piano-data/scripts/choir build <song>`), never the whole collection, and no other song's files are touched. Another
  song that needs the same rule turns the key on in its own turn.
- **Each part is the score's**: its lines and pages, title, marks, tempo and words come from the finished score,
  and it opens in MuseScore with one instrument showing only its voice.
- **Every mistake becomes a check**: a new kind of mistake is written into `MATCHING.md` the same turn, with the
  song and bar it was found in.
- **Done is verified**: a song is reported finished only after the compare images, the parts check and the
  re-save check were read, never on the build's word.
