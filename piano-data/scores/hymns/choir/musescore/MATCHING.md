# Matching a choir song to its printed sheet

How a song's `(SATB).mscz` is made to match its PDF and the choir book, and the mistakes made on the way, so they
are not made again. Read before matching a song; add to it when a new mistake is found. The builder is
`scripts/choir` (its [README](../../../../../scripts/choir/README.md)); `scripts/choir/spec.py` says how `match.txt`
is written.

## The order, one song at a time

1. Rebuild the song (`python3 scripts/choir build 2`) and compare it with its PDF **system by system, at high
   resolution**, never page by page at a glance: `python3 scripts/choir compare 2` writes each system of the sheet
   above the same system of ours.
2. Go through each system **voice by voice**: soprano, alto, tenor, bass. For each: every note, every word under
   it, every slur, tie, hold line, dynamic, hairpin, fermata, repeat and text.
3. Check the PDF against the song's pages in the choir book (`Caiet de cor scanat`): same notes, words and marks.
4. Check the parts: `python3 scripts/choir parts <song>` lists a part's note left unsung or a slur over a new
   syllable; export them (`mscore -j` with `["out.pdf", ["part-", ".pdf"]]`) and read each part against the
   sheet, its words above all.
5. Fix, rebuild, and look again at every system changed, until a full pass finds nothing. Build only this song:
   a rule the builder gains for it is a key in its own `match.txt`, so no other song changes (owner, 2026-12-03:
   "each song is built independently not depending on others").
6. Only then remove the song's old MuseScore files, commit, and go on to the next song.

A song with only its PDF (song 3) is written in whole: every voice in `[Voice notes]` at the pitch it sounds, with
`key:` and `time:`, built from the template's empty staves. Each pitch is measured, never guessed from a small view:
`python3 scripts/choir heads <song> <page> <staff> scan` names every column of heads between the barlines, and an x
from its `ruler` names the heads at one note; the lengths, ties, slurs and the key's flats are read from the sheet
enlarged. Where the sheet prints one head for both voices of a staff, the lower writes `u:`.

## The template, and the sheet over it

Every song prints exactly as its sheet (owner, 2026-12-09: "is should be exactly like the pdf score and fix all
other instructions that tell you something else"): the template below is only where a song starts, and wherever the
sheet prints otherwise, its `match.txt` says so and the builder prints it. Entries below that kept a song apart from
its sheet ("not kept", "left out", "set upright") are faults to fix on the song's next pass.

Set once in `template/house.mss`, from engraving practice, and given to every score and each of its parts: a 6 mm
staff, words in Arial 11 pt, 15 mm margins on A4, title 20 pt, credits 10 pt, a bar number at each line's start. The
template also gives the title (the folder's name, its number in bold), hides the voice names and the tempo mark, and
flags each sung eighth. A song keeps its sheet's line and page breaks, words, marks and notes; `match.txt` says only
where its sheet differs from the template (`title:` for its punctuation, `show-tempo`, `beams`, a smaller `spatium`
to keep its pages). `template/Choir SATB.mscz` and `Choir TTBB.mscz` are the same look, empty, for writing a song
by hand.

## Mistakes made, and the check that prevents each

- **Words under the wrong voice.** On a staff of two voices, the words belong to the voice whose rhythm they fit:
  in song 1 the men's words in bars 13-16 are the basses' (lower stems, a note per syllable), not the tenors'. Before
  writing a voice's words, list its notes for those bars (`python3 scripts/choir notes <song> <staff> <voice>`) and match
  each syllable to a note; if the count or the rhythm does not fit, it is the other voice.
- **A syllable on the wrong note of a slurred group.** A slur on the sheet means one syllable over all its notes:
  write `_` for each note it is held onto (song 1, bar 4: "în" over the slurred triplet's first two notes; bar 40:
  "să" over C-D). Never hold onto a note that is already tied on (the tie holds it).
- **Slurs guessed.** A voice's own held syllables are slurred from its words. A voice that sings words printed under
  another voice or staff gets exactly the slurs the sheet prints, listed in `slur:`, never guessed from the other
  voice's syllables: its rhythm can differ (song 1, bar 13: the altos slur A♭-G only, bar 26 the men none).
- **The file differs from the sheet.** The choir's MuseScore files are not the sheet: they can lack a voice (songs
  10, 16), slurs, words, dynamics (27), or have a tie the sheet has not (song 1, bar 38 bass: `untie:`). The sheet
  wins.
- **Marks on one staff only.** A fermata over the whole choir goes on every voice (`marks: … fermata`).
- **Holds and lines.** A held syllable draws its line to the last note it holds; a voice that does not hold has no
  line (song 1, bars 52-53: the tenors' "Ier-ta" has none).
- **A hold beside a hyphen.** In `ta _ -- re` and `Doam -- _ ne` the syllable is still part of its word (a hyphen,
  not a word's end and its line): the tool looks past `_` for the hyphen (fixed in song 1, bars 52-53).
- **A slur without a line.** Where the sheet slurs a syllable's notes but prints no line after it, give the slur in
  `slur:` and no hold (song 1, bars 52-53 soprano).
- **A unison drawn twice.** Where two voices of a staff sing one note, the sheet prints one notehead: the entered
  voice writes `u:` (song 2, bar 8: alto and bass under the soprano's and tenor's B♭), never the pitch again.
- **A setting repeated in every song.** What every sheet shares belongs to the template (`template/house.mss`,
  `spec.read`'s defaults), never a line copied into each `match.txt`.
- **A source claimed and not opened.** A `match.txt` names the book's page only after the page was opened and seen
  to be the same printing (song 3: page 8).
- **A part with another voice's words.** The sheet prints the words once; a part sings the words of the voice it
  moves with, run by run. Shared note by note, song 1's tenor part had the basses' echo ("De toți") under the
  sopranos' line in bar 13. `partwords.py` now chooses by rhythm, and `parts` checks every part.
- **A syllable held in every voice.** Where both voices of a staff slur two notes, the syllable is held (`_`):
  song 1, bar 58, "cu _ -- tul", not "cu -- tul" a note early.
- **A part laid out apart from its score.** A part keeps the main score's line and page breaks.
- **A part that opens with another voice or instrument.** A part must carry its score instrument's id, its staff
  linked to the score's staff, and its voice map as MuseScore 4.7 reads it (the voice's place within its staff).
  Without them MuseScore added the whole men's staff to song 1's Bass part when it was opened. Check a part by
  letting MuseScore open and save the file (`mscore made.mscz -o check.mscz`) and reading the parts' `Tracklist`:
  the Tenor and Bass parts must come back as `sTrack` 4 and 5.
- **A staff's two voices split into chord notes.** Where a voice divides (song 7: the tenors on C♯4 and E4, the basses
  on A3 and A2), the builder once read every chord note as a voice of its own and gave the men's words to the wrong
  bars of their parts. A staff written as two voices now keeps each voice whole, its chords a voice divided
  (`C#4+E4:2.` in `[Voice notes]`), both notes in its part.
- **A line drawn after a syllable inside a word.** The sheet sometimes draws a hold line after a syllable in the middle
  of a word (song 7, bar 30: "Is-ra____ e-le"). Written `Is -- ra -- e`, the tool takes it for a hyphen and draws no
  line: where the sheet prints a line and no hyphen, the syllable is written as a word's end (`Is -- ra e -- le`).
- **Rests printed or left out.** A voice silent while its staff's other voice sings is printed with its rests where
  the sheet prints them (song 7, bars 15-16, 82-85) and left blank (`x:`) where the sheet leaves the staff blank
  (bars 95-97). Read the sheet's rests, never assume.
- **A fermata over one voice.** Where only some voices hold (song 7, bars 45 and 61), each fermata names its voice
  (`45 fermata/Soprano`), never one over every voice.
- **What the sheet prints and the builder lacked.** Song 7 needed first and second endings, two repeats, a change of
  time (6/8 and back), double barlines and divided voices; each is now a `match.txt` line (`spec.py`), never a hand
  edit.
- **A fermata in one part only.** The sheet prints a fermata once per staff (above the upper voice, below the lower);
  both voices of that staff hold. Each part now takes its staff's fermata over its own staff (song 8, bar 17; song 7,
  bars 45 and 61), never below the notes.
- **An echo's holds drawn as lines.** Where a voice sings its own words only now and then (song 9, bars 9-15: the
  basses' "Vi-no", "El să"), the notes between are passed with `*`, never held with `_`: a hold draws a line and a
  slur over notes sung to the other voices' words.
- **A short last bar filled with a rest.** After a pickup the last bar is printed short (song 9, bar 17): `bar-length:`
  leaves out the file's trailing rest.
- **A part's bars counted apart from its score's, its header over its name.** A part counts a pickup the sheet counts
  (song 9: bar 4 at the second line, as the score), and a title frame text keeps the style's alignment (song 9's
  words' author stood over the part's name).
- **A part's borrowed line over its own words.** A syllable a part takes from a voice that holds it ends its line at
  the part's own next syllable (song 9, bar 17: the altos' "cit," then their "ești fe-ri-cit!").
- **The words' author beside the title.** A file's own alignment for its credits ("left,top") put the words' author
  beside the title instead of on the line under it, level with the composer (songs 9 and 10): the house style places
  the credits, never a file.
- **A hold missing after a held word.** In song 10, bars 20, 28 and 44, "vor" is held over two notes; written without
  its `_`, every later syllable fell one note early ("ța" held over "mea"). Count the syllables of each line against
  its notes before building.
- **A part with no words at all.** A voice that never rests (song 11's altos) was one run from the first bar to the
  last, and when no voice fitted the whole run the part was left bare; the run is now tried bar by bar, then note by
  note. The parts check missed it: count each part's words against the score's (a part with none is a failure).
- **The words' author missing.** A credit added for a file that lacked one was written as a "lyricist" text, which
  MuseScore 4 drops: it is the "poet" style (song 11).
- **A dashed tie's syllable missing in a part.** Where one verse holds over a tie and another sings on (song 11, bar
  20: "în-chi-na"), the part's tied note takes the verse's syllable from the voice it moves with.
- **A pitch read a step off a slanted page.** Labels drawn from staff lines measured at the page's middle drift by a
  step at the line's ends when the scan tilts (song 17: bars 53-55, 80-83). Read each head against the staff lines
  drawn in the crop itself, check it with `heads` (which measures each staff), and check the chord it makes.
- **Words under the wrong voice where the sheet changes who leads.** Song 17 prints its first lines under the altos
  (the sopranos' pickup "Îmi ri-dic" above): the words go under the voice whose rhythm they fit, and a second voice's
  words above the staff (`[Soprano above]`) so they never collide.
- **A voice drafted, not read.** Song 19's basses (in no file) were read from the sheet to bar 97 and drafted from
  the harmony after: bars 102-121 came out a third off, and bars 122-141, where the men double the women an octave
  below, an octave low. Every bar of a voice is read from the sheet (`heads`, a gridded crop), never drafted.
- **A key change read with the old key's flats.** Song 19 changes to C at bar 90; the files kept E♭ and B♭ there
  (bars 90-95). After a `key-change:` each pitch is read against the new key.
- **Hummed bars beamed.** Song 19's opening (bars 1-8, the choir humming on A) has no words, so the builder beamed it
  as an instrumental bar; the sheet flags each note as sung. `flagged:` names such bars.
- **A bar broken across two lines left whole.** Where the sheet breaks a bar over a line's end (song 19: bars 17-18,
  48-49, 57-58, 80-81) each half is a printed bar, and each gets its `bar-length:`, as does a short last bar (141).
- **A part's held tie given another voice's syllable.** Where a part holds a tied note of its own and another voice
  sings a new syllable there (song 17, bars 64-78: the soloist holds while the others sing on; song 19, bars 20-26),
  the part took that syllable onto its tie. A tie after a part's own syllable now holds it; only a tie in a run the
  part borrows (song 11's dashed tie) takes the voice's verse-on syllable. The same fault doubled a bass's own word on
  its tie (song 20, bars 10 and 12: "Steag Steag").
- **Fermatas in a row dropped.** Fermatas on consecutive eighths (song 20, bar 18: "Dum-ne-zeu") were taken for the
  file's own after the first, and only one was drawn; a chord's own fermata is now looked for only among its own
  marks.
- **A melisma's eighths flagged.** Song 20 beams the eighths sung to one syllable (bars 4 and 8) and flags the rest;
  `beamed:` names those bars.
- **A part's words printed in the score.** Words given to a second voice that moves with the first (song 20's altos,
  bar 9) print twice in the score; the parts take them from the voice they move with, so no block is written.
- **A finished song restyled instead of rebuilt.** Built in the same turn as its old files were removed (song 21),
  the builder found no sources and only restyled the earlier made file, which kept its old slurs and part ids. A song
  whose score comes from files is rebuilt from history after the removal is committed, and that build is compared
  again.
- **A part's own staff-mate's words passed over.** Where no voice moves with a part's whole run, the voice with the
  most words in it was taken, though the part's staff-mate sang its own words in the run's last bar (song 22, bar 9:
  the tenors took the sopranos' held "La" and lost the basses' "Lui,"; song 1, bar 16: the altos took the basses'
  echo "dat." and the tenors the sopranos'). Such a run is now matched bar by bar.
- **An unnumbered pickup in a song written from its sheet.** Song 23's sheet numbers its first full bar 1; the
  template could only count the pickup as bar 1. A pickup is now written as bar 0 (`@0`, `systems: 0 …`).
- **Holds written over tied notes.** A tied note takes no syllable, so a `_` after a syllable that runs on a tie
  shifts every later word (song 23, bars 3, 20, 24). Hold only over notes that are struck again.
- **Shared words in the middle verse.** Song 23 prints "Lu-mi-naţi!" in bars 6-8 only on verse 2's line; written
  under verse 1 it moved to the wrong line. The words stand on the line the sheet prints them on.
- **A voice's corrected bars written before the bar's start.** Entering notes in place of a voice that a file wrote
  second in its bar left the file's backup and added another, so the notes stood before the bar (song 28, bars
  14-15, the basses lost; song 11's altos' bar 7 in their part). The entry now backs up from where the bar's last
  element leaves off.
- **A voice's corrected bars an octave off.** Notes entered into a file that writes a voice an octave up were moved
  down with the rest of the voice (song 28's basses). The entry now writes them where that move brings them to the
  pitch they sound.
- **Four one-voice files read as one voice.** A song whose files are one per voice and whose sheet corrects a few
  bars of one voice started from a single file (song 28); the files are assembled first when they hold every voice.
- **A file of another arrangement.** Song 30's full file is not the sheet's setting (other notes, another bar count);
  only the altos' file matches. Check each file against the sheet before building from it; when the full file
  differs, every voice is written in from the sheet.
- **Syllables moved by hand in a file.** Song 32's file had dragged its verse 2 and 3 pickup syllables ("2.E",
  "3.Du") with offsets, so in the house layout they stood two lines below their verses. The builder now drops every
  syllable's offset.
- **The song's number printed twice.** Song 32's file set its number apart, in a credit's place, beside the house
  title that already carries it; a title-frame text holding only a number is dropped.
- **A pickup written as a whole bar.** Song 32's file wrote its pickup as a full bar with a hidden rest first, so each
  part showed the rest; `bar-length:` now trims a short bar's rests before its notes as well as after.
- **A held syllable's line running on.** Song 32's file drew verses 2 and 3's last syllables eight whole notes long,
  and in the parts the lines ran through every later bar; a line now ends at the voice's last note before its next
  sung note (songs 1 and 28 corrected the same way).
- **A pickup's length miscounted.** Song 33's pickup (an eighth, a dotted eighth, a sixteenth) is three eighths, not
  half a bar; written with half-bar rests for the men, every part's bar lines fell an eighth off and the parts lost
  their words. Add each bar's lengths before writing it, the pickup above all.
- **A held note given the next voice's new word.** Song 34's tenors hold a tied note into bar 5 while the sopranos
  strike a new one there ("vers,"); the part took that word onto its tie. A part's tie takes a word from the voice it
  moves with only where that voice's own note is tied too (a verse sung on, song 11).
- **Slurs the sheet does not draw.** Song 34's sheet shows its held syllables by beams and lines, no slurs; the
  builder slurred every held syllable. `unslurred:` names such bars: no slur is made there (in the score or a part),
  and a syllable held inside a word draws its line so the hold still shows and the parts still know it.
- **A short pickup only on some staves.** Cutting song 39's pickup to three eighths dropped the men's whole-bar rest
  and left their staff empty, so MuseScore kept the bar full in the score while the women's parts had it short: the
  parts' words fell an eighth off. A silent voice in a short bar now keeps one rest of the bar's length.
- **Triplets slurred in the sheet, tied in the file.** Where the men sing a syllable on each note of a slurred
  triplet (song 39, bars 6, 10, 11), the file's tie is removed (`untie:`) and the slur drawn (`slur:`).
- **A syllable put on a tie.** Song 40's "Ti-ne" ends on a tied eighth whose tie runs on: written `^ne _`, the
  syllable stood on the tie's second note and a slur was drawn; the sheet sings it on the next struck note (bars 2,
  6, 8, 10, 12). `^` is only for a verse sung where another holds; count each bar's struck notes first.
- **A few bars corrected in every voice taken for a song written in whole.** Song 40 corrects bars of all four
  voices; the builder then started from the empty template and the score lost every other bar. Only a voice written
  in for every bar makes a song from the template.
- **A voice's corrected bar after a voice that came first.** Removing song 40's sopranos from bar 8 left the
  file's backup at the bar's start, so the entered notes stood a bar late (bars 8, 10, 16, 23 twice as long). The
  backup now goes back only to the bar's start.
- **The file's endings kept beside the sheet's, and each over both staves.** Song 40's file has a second ending the
  sheet does not print, and an ending written for every staff stood over each (song 7 too). The sheet's endings now
  replace the file's and stand over the top staff, and every part takes them.
- **Fine and D.C. al Fine as loose words.** The files' own marks came through MusicXML as plain text over a beat
  (song 40), not set at the bar's end and not played; they are made MuseScore's marks again, in the parts too.
- **Entered bars flagged where the sheet beams.** A song printed with beams (`beams`) showed its entered bars
  flagged (song 40, bars 8, 10, 16, 23); entered notes are now beamed as MuseScore groups them.
- **A verse's line cut by another verse.** Verse 2's "Tău" held through bar 17 where verse 1 sings "le."; its line
  stopped at verse 1's syllable. A line now ends at its own verse's next syllable.
- **A slur placed a beat off where a voice starts late.** Song 40's altos and basses begin bar 13 after a gap the
  file leaves (the sopranos' rest); the gap was not counted and the `slur:` stood a beat late.
- **The second verse's slurs.** The sheet slurs the notes the second verse holds where the first sings on (song 40,
  bars 12, 13, 16, 17), thinly; the builder slurs the first verse's holds only, so they are `slur:` lines.
- **A tie taken for a slur.** Song 39's men hold a tied C in the triplets of bars 6, 10 and 11 (the arc joins two
  notes of one pitch); read as a slur, the file's tie was removed (`untie:`) and every later syllable of their verse
  moved a note. An arc between two heads of one pitch is a tie unless the sheet sets a syllable under the second.
- **Words placed before the file's ties were removed.** `untie:` acted after the words were set, so the untied
  note was still passed over and two syllables fell on one note (song 39, bar 7: "i" and "re,"). The ties go first.
- **A verse a syllable late after a triplet.** Song 39's verses 1 and 2 held "lui" and "tea" over the whole triplet
  of bar 2, where the sheet sings "mă" and "di" on its last note and "re," and "nă," on the long note of bar 3. Read
  each verse's syllables against the notes, and the long notes against the phrase's ends.
- **An echo's words from the voice's first note.** The men of song 39 sing with the women in bar 11 and start their
  own "o voi 'năl-ţa" on the eighth after: the notes before are passed (`* *`), and "ţa" falls on bar 12.
- **Lines the sheet leaves out.** A held syllable whose line the sheet does not print (song 39, "Lui," in bars 4 and
  5 where the men answer, the last "Lui." and "ta.") ends in `|`.
- **Bars written in from the sheet flagged where it beams a melisma.** Song 34's sheet beams the eighths sung to one
  syllable (bars 1-4, beat by beat, as beamed by hand) and flags the rest; its notes, all written in, carried no
  beams, so `beamed:` could not show them. Entered notes now carry beams (MuseScore's grouping, or `beat-beams`),
  and a sung bar is flagged unless the sheet beams it.
- **What the builder could not print.** Song 41 (from its sheet alone) needed a subtitle, credits on three lines, rests
  of several bars counted as one, tenuto marks, a segno and Fine written as text, "1." and "2." over the endings, and a
  Fine at a bar split by a repeat; each is now a `match.txt` line (`subtitle:`, ` / ` in a credit, `multirests`,
  `marks: … tenuto`, `text: … %`, `text: … Fine`), and the parts take the articulations.
- **A line that would not fit.** Song 41's third line (bars 10-13, the endings and the men's echo) ran past the page
  width at the house size, and MuseScore moved bar 13 to a line of its own: `spatium: 1.4` keeps the sheet's lines.
- **A voice in no file at all.** Song 43's altos are in none of the choir's files (its full file holds the sopranos,
  tenors and basses); they are read from the sheet bar by bar, the unisons as `u:`.
- **A duet over the choir.** Song 43's last line sets a duet on a staff of its own above the choir; the file held it as
  a piano part. `solo:` makes that staff (with a part per voice, hidden in the lines where it rests) and `drop-part:`
  leaves the file's piano part out.
- **A pickup the file counts.** Song 43's file numbers its pickup as bar 1 while the sheet leaves it unnumbered:
  `pickup` renumbers the bars from 0 (a jump from 0 to 2 would be read by MuseScore as a number offset, and every
  verse's words fell a bar early).
- **A dynamic the sheet does not print.** Song 43's file opens ff; `clear-dynamics` leaves the file's dynamics out.
- **Unisons printed twice.** A song assembled from one-voice files (song 44) showed two noteheads wherever the
  voices of a staff sing one note; the lower is now hidden in the closed score (its part keeps the note), as printed.
- **A voice file's rests where the sheet holds a shared note.** Song 44's sopranos' file rests in bars 4, 8 and 10
  where the sheet's upper stem holds the note with the altos; those bars are written in from the sheet.
- **A solo in no file.** Song 44's solo (bars 20-28) is read from the sheet onto its own staff (`solo:`), its text
  over that staff (`text: … solo …`).
- **A subtitle repeating the title.** Song 44's file carried "Psalmul 86" again under the title; it is dropped.
- **A bar broken at a line's end and counted as two.** Song 45's sheet breaks bar 11 after its fifth beat and
  numbers the last beat (the refrain's pickup) 12: `split: 11+5/4 counted` makes the second part a bar of its own and
  numbers every later bar one on, as printed.
- **A subtitle of several lines over the credits.** Song 45's subtitle (the choir and two Bible verses) ran into the
  composer and the words' author; the title frame grows with the subtitle's lines, in the parts too.
- **An instrument's staff read as a bass staff.** Song 46 prints a flute's staff over the choir, so `heads` named the
  treble staves' notes as bass notes (staves alternate treble and bass only on a choir's sheet); `HEADS_CLEFS` gives
  each staff's clef. The flute (intro, lines over the choir, close) is a `solo:` staff, hidden where it rests.
- **Two voices read from a small view and mistaken.** Song 46's bass in bar 39 (C3, not D3) and the flute's bar 29 (G5
  G5 E5 D5) were first read wrong from the scan; each was set right against the compare image. Compare every bar of a
  voice written in before finishing.
- **Two printings of one song.** Song 48 has an older two-verse sheet and the choir's four-verse print of its file;
  the four-verse print is the sheet (it holds the other's words), and `compare` now takes the PDF the `match.txt`
  names first. Its dashed slurs (verse 4 holds "mari" in bar 1) come from `slur:` lines, dashed after they are drawn.
- **A staff's voices written as voices 3 and 4.** Song 49's file writes the men as the third and fourth voices of
  their staff; a part's fermata lookup took "the other voice" as `1 - voice` and failed. The pair is now voice ^ 1.
- **A MIDI of another arrangement.** Song 51 has no MuseScore file; its MIDI (from the Sibelius file beside it) is an
  orchestral arrangement whose two choir tracks carry the sheet's pitches but not its rests or rhythm, and are offset
  by its introduction. It was used to check pitches only; every bar was read from the sheet.
- **The men alone at the start.** Song 52's sheet leaves the women's staff out of its first two lines; `hide-empty-staves: all`
  hides an empty staff in the first line too.
- **A unison written where the pitches part.** Song 55's bar 3 has the basses on G3 under the tenors' B3 and C4; written
  `u:` (as if in unison), the Bass part sang the tenors' notes. `u:` only where both voices sing the same pitch; else
  the voice's own notes, which MuseScore draws on one head where they meet.
- **The men's own words under a voice of unisons.** Song 55's refrain has the men's words under the bass staff; under
  `[Bass italic]` they ran out of notes where the basses are `u:` (bar 15). The words go under the voice that sings
  every note of them (`[Tenor italic]`), and the Bass part takes them from it.
- **A slur's length to its last note's start.** Song 55's dashed slur over two eighths (bar 3, beat 4) was written
  `+1/4` and reached the next bar's first note; the length runs from the first note to the start of the last (`+1/8`).
- **A file's slurs dropped under its own words.** Song 56 keeps the choir file's words; the builder dropped the file's
  slurs over held syllables in every worded bar and drew none in their place (it draws them only from words written in
  `match.txt`), so song 49 lost its bar 24 and 39 slurs and song 50 its men's in bars 37 and 50. A song with no words
  in `match.txt` keeps the file's slurs; a `slur:` line adds one the file lacks (song 56, the tenors' bar 23) and
  never doubles one already there.
- **A file's words in their own font, or above a staff the sheet prints them under.** Song 56's file sets its words
  in Franklin Gothic (song 48's in Arial Black); the house's Arial now sets every word. Its bars 24-27 stand above
  the men's staff where the sheet prints them under it: `below: 19-27`. A file's words above a staff otherwise keep
  their place, as a men's echo printed between the staves (songs 32, 50, 54).
- **A bar split where a voice enters on an unprinted rest.** Song 56's altos and basses enter bar 9's second half an
  eighth in, after a MusicXML forward that names no voice; the split dropped it and the voice started at the bar's
  start. A forward now goes with the next note's voice, cut in two where it crosses the split.
- **A text that keeps a hidden staff showing.** Song 56's men sing bars 19-27 alone, the women's staff left out; a
  "Solo." text on the top staff kept it. `text: 19 lower …` stands over the second staff.
- **Two bars broken at a line's end and counted.** Song 56 numbers the second halves of bars 9 and 26 as bars of their
  own (`split: 9+1/2 counted, 26+1/2 counted`), so the sheet's 50 bars are the file's 48.
- **A verse number skipped.** Song 58's file numbers its three verses 1, 3 and 4, leaving an empty line between the
  first and second; a staff's verses now stand on consecutive lines (song 32's basses gained their bar 11 and 13
  slurs with it, as printed).
- **A file's slur shorter than the sheet's.** Song 59's file slurs the basses' bar 14 over two notes where the sheet
  holds the syllable over three; a `slur:` line starting on the same note replaces the file's.
- **One-voice files of different shapes.** Song 60's files hold a voice each; only the altos' has the refrain's repeat
  and first ending (14 bars against the others' 13), and the men's are an octave high on a bass clef with an 8 above.
  The builder cannot assemble files of different lengths: every voice is written in from them (`xml2notes`-style,
  pitch for pitch), the first ending as bar 7 has it, and the song built from the template.
- **An echo's words under the voice that echoes.** Song 61's altos and tenors echo the sopranos in italics ("voi
  cân-ta" while the sopranos hold a tied note): the sopranos' line ends its syllable with `|` (no line under the
  echo), the echo is `[Alto italic]` with `*` over the notes that sing the sopranos' words. A `*` passes a note,
  never a rest: the men's bar 10 starts after a rest, and a leading `*` put "Voi" a note late.
- **A one-voice file's label as the song's subtitle.** Songs 53 and 62 are assembled from one-voice files, and the
  sopranos' file names itself "Sopran" in its subtitle; it printed under the title in the score and every part. A
  subtitle that only names a voice goes.
- **A voice's file sung through its verses.** Song 63's altos' file writes the melody out through the three verses
  (50 bars): where a verse holds one syllable over two notes it writes them as one, which says how each verse fits
  the sheet's dotted slurs (the first and third hold, the second does not). Its bar 9 has G4 where the sheet prints
  E4: the sheet wins.
- **Two voices measured from a scan.** Song 65's files hold only the altos and tenors: the sopranos and basses were
  read head by head from the straightened scan (`gy.py` at 1.4–2× scale; at 1× a half note was read a step low,
  bar 10's Bb4 as G4). Each bar was checked against the file voices' chord, and the compare images against the scan.
  The slurs of every voice that sings words printed elsewhere are `slur:` lines (song 65 has 22).
- **A stray percussion clef in a voice's bar.** Song 67's file has a percussion clef at bar 4 of the women's staff
  (no clef on the sheet); MuseScore's MusicXML drops every sharp after it, and the Soprano and Alto parts sang F and C
  for F# and C#. The builder strips such clefs from a source before reading it.
- **Two full scores in one folder.** Song 67's "Audio.mscz" writes the repeat out (114 bars) and was taken over the
  sheet's 100-bar file; `file:` names the file the sheet is printed from. The sheet numbers every second bar
  (`bar-numbers: 2`).
- **Not the choir's files.** Song 67's folder also holds two PDFs that are not music (bank-style letters); they were
  neither opened nor touched, and are the owner's to remove.
- **A soprano held over a bar line read as a rest.** Song 68's files write the sopranos' first beats of bars 17 and
  21 as rests where the sheet holds a whole note tied over the bar line; the sopranos and basses were measured from
  the sheet, the soprano's held notes (bars 4, 8, 16, 20, 24, 32) tied into the next bar. The blob detector read bar
  19 a third lower than the sheet once; bar 17 (in the file) settled which reading was right.
- **A part's second note read as held.** Song 69's tenors sing two quarters ("uit iu-") under the sopranos' dotted
  quarter and eighth; the part took the second as held under "uit" and printed no "iu-" (bars 7, 25, 28). A bar of a
  part's struck notes left partly without words, where the one voice it sings with has as many syllables in that bar,
  now takes them in order (songs 50 and 67 gained a syllable so: "sân-ge-le", "noas-tră în"). Taken from any other
  voice it put the wrong words in songs 9, 18, 51 and 61: never from a voice the bar did not already sing with.
- **Two prints of one sheet.** Song 69's scan is hard to measure; the folder's `_official.pdf` is the same
  arrangement as a vector print, and the sopranos and altos were measured on it. The choir's file leaves out the
  second ending, so its bars after the first ending are one behind the sheet's.
- **A wizard's placeholder credits.** Song 74's file keeps MuseScore's unfilled "Text" and "Muzica" credits, which the
  sheet does not print; such a credit now goes.
- **Images in a song's folder.** Song 70's folder holds two scans of its sheet as JPGs; the clean-up took them with
  the old MuseScore files and they were restored. Images stay with the sheet.
- **A song with no MuseScore file, from a scan.** Song 77 was measured whole: the notehead detector names filled
  heads well on a straightened scan, but its gridded crops (`gy.py`, `sysgrid2.py`) can sit a step off; hollow heads
  (halves) were read on 4× crops against the staff's own lines, and every chord checked against its harmony (bar 2's
  F4/D♭4/A♮3/C3, bar 11's C7 with E♮). "ori" is one syllable in the sheet's second verse.
- **A tempo with no mark to set.** `tempo:` only rewrote a file's own metronome mark; a song built from the template
  has none, so song 69's ♩=80 was never printed. The builder now adds the mark when the score has none (song 78's
  ♩=85 too).
- **A stray 8 over the bass clef.** Song 78's print gives the men's staff a bass clef with an 8 above (a MuseScore
  "F8va" left in its file); the men sing at plain bass-clef pitch, as the harmony shows.
- **A sheet in a subfolder.** Song 79 keeps its PDF in a folder of its own; `compare` now looks there too.
- **A men's labels on a mixed choir's staves.** Song 81's sheet names its staves Tenor 1/2 and Bariton/Bas, yet writes
  them on a plain treble clef at the mixed choir's pitch and it stands with the mixed choir's songs; it is built as an
  SATB score at the written pitch, the labels not printed. Its bass staff (with a stray 8) was read against the
  harmony where the detector placed heads a line off (bar 4's G♯3/E3).
- **A solo staff whose clef changes.** Song 82's solo staff is a treble with the 8 below for the baritone (bars 1–104,
  174–193) and a plain treble for the trio's chords (105–157); the solo staff was always a plain treble. `solo-clef:`
  sets its clef from a bar on.
- **A tempo change, and its word.** Song 82 turns to "Andante ♩ = 65" at bar 158; `tempo:` set one mark, without its
  word. `tempo: 110 Allegro` prints the word, `tempo-change:` sets a later mark.
- **A score that lost its title.** The solo staff is moved above the choir at the end of the build, but the title's
  frame and the line breaks stay with the staff that was first, where MuseScore ignores the frame: songs 43, 44 and 46
  printed with no title. Frames, line breaks, endings and tempo marks now move to the staff on top (found on song 82).
- **The choir's staves hidden with the solo's.** With a solo staff the house hid every empty staff, so the choir's
  staves left the lines where only the soloist sings (song 82, bars 17–26), where the sheet prints their rests. The
  choir's staves now stay, unless `hide-empty-staves` asks otherwise; songs 43 and 44 print as before.
- **A choir part singing the soloist's words.** Song 82's tenor part took "1. Cât în-" from the solo staff in the
  introduction's last bars (its notes there are the piano-like chords), and drew hyphens through ten bars of rest. A
  choir voice's part now never takes words from the solo staff. Song 44's choir parts had sung the soloist's words
  ("drum", "torci", "rog") in bars 21-28, where the choir hums "Mm" under the solo.
- **A part with no tempo.** Every song's parts but the soprano's had no tempo mark (MuseScore leaves it on the top
  staff's part), so they printed none and played at MuseScore's own speed. Each part now carries the score's marks.
- **Two words on one note.** "pe-al", "s-o", "n-o", "te-n", "să-I" are two words sung on one note, their hyphen part of
  the print; written with `--` they became two syllables and pushed the words a note on (song 82, bars 21, 110, 170).
  "rupi" is one syllable in the sheet (bar 170).
- **Not written in, in song 82:** the sheet's chord symbols (the builder has no way to enter them) and the basses' low
  E flat printed after the last chord, an optional lower octave.
- **A file the builder cannot split.** Song 84's file holds six voices on four staves (an alto solo, the women,
  the men written an octave high in a treble clef, a bass solo) and no words, and it leaves out the women's choir
  under the duet. Every voice is written in: the notes taken from the file (exported to MusicXML), the missing bars
  measured on the scan, every word from the sheet. Its bars run one behind the sheet's after bar 15, which the sheet
  breaks (3/4 + 1/4, counted) before a repeat; written as two short bars (`bar-length`), as song 19's.
- **Three solos on one staff.** Song 84 has an alto solo and a soprano-and-alto duet above the choir, and a bass
  solo below it. They share the one solo staff above (voices Solo 1, Solo 2, Solo Bas), in the bass clef from bar 33
  (`solo-clef: … F`). The sheet's placing of the bass solo under the choir is not kept.
- **A repeat sign never closed.** Song 84 opens a repeat at bar 16 and closes only the one opened at 33;
  `repeat: 16 -` draws the sign alone.
- **Humming slurred as printed.** Song 84's humming choir (bars 35–37) is slurred note to note, which no word shows;
  written with `slur:` for each voice.
- **A sheet's own staff labels.** Song 86 prints "S A" and "T B" before its staves; a song built from the template
  printed "Soprano, Alto". `show-names: S/A, T/B` names the staves as printed.
- **"The same" means the same as the sheet.** Asked to "make the songs the same", the bar numbers and voice names
  that 20 songs print as their sheets do were taken out for one look across songs; the owner meant the same as the
  original PDFs, and it was undone (2026-12-02). Read "the same" as the sheet, never as other songs.
- **A file kept in another folder.** Song 86 was written in from its scan as if it had no file, but
  `Pasti/Celui inviat marire/Celui inviat marire.mscz` is the same arrangement. Checked against it, bars 5 and 13
  began A4 over F♯4, not G4 over E4: the pixel reader merges two stacked heads into one blob and named its middle.
  Before writing a song in from its scan, search every folder (`Pasti`, `Colinde`, `Casatorie` …) for its title.
- **A voice's single file, the rest from a scan.** Song 87 has only an alto file; the other voices were read from the
  scan with ASCII profiles of each column (`colread.py`, a row of ink per pixel row), which separate stacked heads
  and beams where the blob readers merged them. A men's beat with one notehead and one stem up (bars 3 and 7) is the
  tenors and basses in unison. A syllable over a slurred pair has no extender line in the sheet (`|`).
- **A song with no folder.** Song 88 ("Isus e viu!") stood in the book only; its sheet and files are the Pasti
  folder's `Isus e viu` (the book's pages 74–76 printed from the same file). They were copied into a song folder,
  `88. Isus e viu!`, and the song built there; Pasti keeps its own.
- **A song's voice file in another collection.** Song 89's only file is the altos' in `Colinde/Aleluia`; the altos
  were taken from it (bar 34's B♭ made B♮, the sheet being back in C there) and the rest read from the scan with
  per-bar gridded crops (`grid2.py`, each staff's lines measured at both edges of a narrow crop, so a skewed scan
  names its pitches right). The Colinde file stays with its collection.
- **A score under a PDF's name.** Song 91's "91. Isus, minunat și îndurat.pdf" is a MuseScore file (a zip); the
  builder took a one-voice file instead, and `compare` tried to render it as the sheet. It is copied as .mscz and
  named with `file:`; `compare.sheet_pdf` now takes only real PDFs and compares names as composed letters (the file
  names spell ș as s and a combining comma, so a name in `match.txt` never matched).
- **A sheet whose bar numbers skip.** Song 92's print numbers its bars 1–10, then 12, and skips again between 37 and
  42; the choir's file (kept in `Pasti/Hristos a inviat Aleluia`) has every bar and no words. The bars are counted as
  they are, the systems written in the file's numbers. The file set its 3/4 four bars late (bar 14 for 10):
  `time-change:` now also sets a file's time where the sheet prints it and drops the late one. Its empty last bar
  goes with `bar-length: 79 0`. Every word, dynamic and fermata was written in from the sheet.
- **A parts check against chords.** Song 90's file writes each staff as one voice of chords, so the re-save check
  reports every bar of every part as differing (it compares a part's single notes with its staff's chord): the parts
  were read instead (the altos the chords' lower notes, with their words) and are right. Its "no syllable" notes are
  the second notes of tied chords under a held syllable.
- **One voice's file over three verses.** Song 94's only file is the altos', with every verse's words; the other
  voices were read from the scan with `stems.py` (note columns from stems, each read with `probe2.py`, holes filled so
  hollow heads read) beside gridded crops. The verses share their harmony: verses 2 and 3 took the sopranos' and
  men's notes sounding at the same point of verse 1, in their own rhythm, then were checked bar by bar against the
  sheet (the men rest in verse 2 up to bar 34, and sing all of verse 3).
- **A wizard's German placeholders.** Song 95's file keeps MuseScore's "Untertitel" and "Komponist / Arrangeur"
  credits; they are placeholders like "Text" and now go. Its full file has no words: the altos' file has them, without
  diacritics; the words were written in from the sheet, the men's echo ("I-sus", "lă-u-dăm") in italics.
- **Another song's files in a folder.** Song 96's folder held song 98's MuseScore file and sheet, and song 96 was
  "built" from them. They were moved to 98's folder and 96 written in from its scan. Check that a folder's files
  carry its song's title before building from them.
- **A vector print read from its geometry.** Song 97 has no MuseScore file, but the folder's second PDF is a vector
  print: `pdftocairo -svg` gives every notehead, dot, flag, accidental and staff line at its exact place, so each
  voice was read without guessing (`z97/svg2notes.py` in the session's scratch). Its one misreading: a stem taken for
  a barline (bar 16). The sheet counts the second ending and the pickup into E flat as one bar (23): `split: 23+3/8`
  with the new `key-change: 23+3/8 Eb`. Prefer a vector print, when a folder has one, over reading a scan.
- **Markup printed as words.** Song 98's file marks its refrain with a repeat marker whose text is markup
  ("<b><font size="8"/>Refren</b>"); read back from MusicXML it became a staff text showing the markup itself. A
  staff text written as markup now prints its words, bold where the markup was.
- **Piano files that are not the sheet's arrangement.** Song 99's files are piano scores (the full one, and one per
  voice on two staves); assembled (`assemble`, each one-voice file's empty staff dropped by `build.one_staff`), the
  refrain had rests where the sheet sings half notes and 43 bars for the sheet's 58. Every voice was written in
  instead, read from the folder's vector print of the same arrangement. Its eighths are beamed, not flagged, so the
  reader takes a note's length from the beams its stem ends in (a filled quad crossing the stem's far end: one an
  eighth, two a sixteenth), its ties from the filled curves starting just after a head (`z99s/beamread.py` in the
  session's scratch). A staff where one stem carries the voice is a unison (`u:` in the lower voice).
- **A verse sung on another's tie.** Song 99, bar 11: verses 1 and 2 hold "noi" through a tie the third verse sings
  "în" on (`^în`). Measure the words' x against the heads before writing a verse that runs on where the others hold.
- **A held syllable over bars that strike none.** Song 99, bars 20–21: "fi," held from the last sixteenth of bar 19
  through two tied half notes. In the parts, the part kept the words it was built with in bars where the score
  strikes no syllable (bar 20 got "Iar" and "Un" from bar 22). Bars a syllable is held through now count as worded
  (`parts.part_words`), so the part takes the score's words there too.
- **Web pages under a score's name.** "Colinde vocea alt" holds four `.mscz` files that are HTML pages (a failed Drive
  download, 1.8 KB each); a full rebuild stopped on them. `common.song_files` now leaves out a file that is no score.
- **"SATB unison" on one staff.** Song 100 sings bars 5–8 "SATB unison" on the treble staff alone; the choir's
  MusicXML has the men rest there and come in at bar 9. A staff holding notes, even hidden ones, is never left out of a
  line, so the men rest as their file has them and `hide-empty-staves: all` leaves their staff out of the first line,
  as printed. The file starts at the first sung bar: its bars are the sheet's less the four bars of rest.
- **A note the file has wrong.** Song 100, bar 18: the sopranos' half note is E (on the bottom line), the file's F#;
  read every voice's file against the sheet, not only its words.
- **A small sixteenth for one verse.** Song 100, bar 16 prints a sixteenth before the beat's eighth for verse 3's
  "Iu-bi-rea"; the other verses hold the syllable before onto it (their extenders, "Lui,___"). Written as two
  sixteenths, the other verses' `_`, no slur (`unslurred: 16`). An ending for several verses: `ending: 23 1+2+3`.
- **A part's name over a long credit.** Song 100's words' author runs to four lines, up to the frame's top, where each
  part prints its name: the part's frame now grows to hold the name above them (`parts.header`). A footer of two
  lines: ` // ` (a single `/` is printed, as song 91's "Nürnberg / Fürth").
- **A rhythm the file has wrong, a tie it lacks.** Song 102, bar 13: the sheet prints a half and two quarters, the
  choir's MusicXML a dotted quarter and an eighth; bar 14's half is tied to the eighth (the file has none). The words
  fit the sheet's rhythm; written from the sheet in every voice.
- **A dashed slur over a solid tie.** Song 102, bar 5: verse 1 holds "lo" through the tie, verse 2 holds "in" one
  eighth further, a dashed slur under the solid tie. `dashed: 5:slur` dashes the slurs alone (`dashed: 5` dashes both).
- **A unison part loses the shared slur.** Song 102: the altos sing bars 1–16 in unison with the sopranos (`u:`), so
  the alto part's notes come from the sopranos' but its slurs did not, and copied slurs lost their dashes. A part now
  takes the other voice's slurs where it sings in unison, dashed as drawn (`parts`, `slurs.copy_slurs`).
- **A text under the lower staff.** Song 102 prints "Bărbații la Unis." under the men's staff at bar 9:
  `text: 9 lower-below italic …`.
- **A slur drawn twice.** Songs 56, 67, 85, 90 and 91 drew some slurs twice over the same notes (the sheet's slur
  and the one over a held syllable; in the parts, a voice's own and the same one from the voice it sings in unison
  with). Invisible on the page, two in MuseScore's list; now kept once in the score and in every part
  (`slurs.one_slur_each`).
- **One-voice files written an octave up, half the song.** Song 103's four files hold bars 1–12 with the men written
  an octave above where they sound (their notes over the women's, a tenor's D5 in the refrain); the sheet prints 24
  bars, verses 2 and 3 on bars 13–20 under a segno and "Dal %" at the end. Every voice is written from the sheet at its
  sounding pitch; "Dal %" is now the D.S. MuseScore plays (`engrave.JUMPS`).
- **A slur across a barline read as running backwards.** MuseScore stores a slur that crosses a barline as measures
  and a fraction (`1`, `-7/8`); the builder read the fraction alone, so the parts of songs 58, 75 and 90 carried
  slurs ending before they start. Every slur is now made a plain length when the score is read
  (`slurs.plain_slurs`); the check (starts, ends, doubles, reversed) runs over every rebuilt score and part.
- **Compound time beamed by the eighth.** Song 103 (12/8), bar 9: a dotted beat holding sixteenths was flagged
  eighth by eighth, where the sheet beams the whole dotted beat. In a compound time the beam stays the dotted beat,
  sixteenths and all (`sheet.beam_groups`).
- **A collection song with only MusicXML.** Casatorie's "Cantarea cantarilor" has its sheet and three MusicXML copies
  (`XML/`) and no MuseScore file; the builder reads only `.mscz`. The copy whose words are the sheet's
  ("…new.mxl") was read voice by voice into `[Voice notes]` and set against the sheet bar by bar.
- **Words split between a staff's two voices in the file.** The same file put verse 1's "Să mă" and verse 2's
  "păs-trez" (bars 15–16) on the sopranos and the rest on the altos, so verse 2 lost them; it also leaves "fe-ri" with
  no hyphen before "ci-tă". Count each verse's syllables against the notes, bar by bar, whatever voice the file
  writes them under.
- **Verse labels before the first syllable.** The sheet names its two verses "S+A" and "T+B" in bold italics before
  their first syllables: `verse-labels: 1 S+A, 2 T+B`, the syllable kept under its note (an offset keeps the style's
  3 sp below; one written `y='0'` lifted the verse a line).
- **A phrase's arc read as a held syllable in a part.** The altos' slur from bar 17's C to the shared B♭ of bar 18
  ("sesc." to "Doam-") made the Alto part hold "sesc." and drop "Doam". A slurred note that the staff's other voice
  strikes at the same pitch with a new syllable (one head, two stems) is not held (`parts.part_words`). Tried first
  as "every other voice strikes a new syllable there", it moved the words of songs 38, 63, 65, 69 and 90's parts: a
  voice does hold under the others' new words.
- **Unisons with both stems.** Bar 18's women and the men's echo (bars 19–22) print one head with two stems; where a
  slur ends on such a note the lower voice is written out (bar 18's altos), elsewhere `u:`.
- **A pickup the file counts, a bar 1 the sheet leaves bare.** Casatorie's "Domnul nostru Cel bun" (a MuseScore 2
  print) starts with a half-bar pickup and numbers every bar from 2: built as it was, the pickup counted as bar 1 and
  every line broke a bar late. `pickup` with `systems: 0 …`, and `unnumbered: 1` hides the "1" over the first
  full bar, in every part too.
- **A pickup of an odd length, its rests in the file.** Casatorie's "Har ceresc" (a MuseScore 2 file) holds its
  pickup as a whole bar of rests and three notes, its last bar filled out and one empty bar after: the sheet's pickup
  is 5/16 and bar 16 11/16 (`bar-length: 0 5/16, 16 11/16, 17 0`). Measure a pickup's notes before naming its length;
  1/4 there set every note a sixteenth off its beat.
- **Both staves in one part.** The same file writes the four voices as one piano part of two staves: `show-names`
  named only the treble staff, and MuseScore names a part, not a staff. The builder splits such a part into a part
  per staff before naming them (`engrave.split_parts`); a song's `bracket` (the sheet's square bracket) replaces the
  brace the piano part drew.
- **A note the file has wrong.** Its first alto note is D♭; the sheet prints E♭ (the A♭ chord). Read the pickup and
  every bar's first chord against the sheet, not only the words; the bar is written in (`[Alto notes]`).
- **No words in any file.** None of its files has words: all three verses and the refrain were written from the sheet,
  its elisions ("nu-a", "m-po", "e-un", "ce-a") one syllable on one note, as printed.
- **Bar numbers in the file's own font, not the sheet's.** The house leaves the bar numbers' font to each file:
  "Har ceresc" and "Domnul nostru Cel bun" came out in italics at 10 pt where their sheets print them small and
  upright, as "O, Doamne, Te rugăm" did by its file. Compare the numbers' size and slant too, and set them with
  `bar-number-style: 6 upright` (Casatorie's three MuseScore 2 prints).
- **One-voice files written as piano scores.** Colinde's "(11.)Slava lui Dumnezeu" has only a Finale print and four
  files, each a two-staff piano score holding one voice with no words, counting the pickup as bar 1 and writing the
  men an octave high. The builder cannot split them: every voice went into `[Voice notes]` at the sheet's bar
  numbers, unisons as `u:`, and the sheet checked bar by bar against them. It differs three times: the sopranos'
  bar 70 (the file copies the altos'), the men's bar 30 (D B D where verse 1 and the sheet sing D A D), and the
  basses' bars 23, 50 and 70 (B2 on the sheet, an octave under the tenors).
- **A bar split over a line, numbered by lines.** The same sheet breaks bars 9 and 31 over a line's end (`split:`)
  and numbers only whole lines, so the bars after them (10, 32) carry no number: `unnumbered: 10 32` (one key with
  bar 1's case, `unnumbered: 1`, which replaced `bar-one-unnumbered`).
- **A 6/8 bar of rest as a dotted half.** An entered rest filling its bar printed as a dotted half rest; the sheet
  prints the bar rest. A rest that fills its bar is now the bar rest (`sheet.notes_xml`).
- **A double bar before a repeat lost.** `double:` at bars 18, 45 and 65 printed nothing: the MusicXML import drops a
  double bar where the next bar opens a repeat. The builder writes it into the score after the import.
- **A hold written over a tie.** "ste _ -- le" and "tori _ au" held the syllable over the note after the tie: a tied
  note takes no syllable, so the hold is the tie itself and no `_` is written.
- **Slurs that end on a unison.** The altos' and basses' slurs in bars 26, 53 and 73 end on a note they share with
  the voice above: written out there, as in "Cantarea cantarilor". A `slur:` length runs to the start of the note
  it ends on (B. then A: `+3/8`, not `+1/2`).
- **A song whose PDF is a scan, its only file one voice.** Colinde's "Bucurați-vă de vestea bună" has the choir
  book's two pages (no text layer) and the altos' file: every voice was written in from the sheet, the filled heads
  measured (`heads` reads them poorly on a tilted scan: find each staff's lines beside the head, not at the line's
  start) and the hollow ones (halves, wholes) read from enlarged crops and checked against the harmony. A head with a
  ledger line visible under it and none through it sits on the next ledger line, hidden by the black head (E♭4 over
  a bass staff, not D4), unless the chord says otherwise.
- **A part takes the words of a voice that strikes with it but holds shorter.** The same song's tenors hold two
  slurred halves in bar 20 under the sopranos' "lui" while the basses sing "Dom-nu-lui" in quarters: the tenors'
  part took the basses' "Dom", the nearer voice striking at the same moment. A part's notes now take their words from
  the voice whose notes there are as long as its own, the nearer only where none is.
- **A held syllable in the second verse only.** Bars 17–18 sing "sus în cer" on two eighths in verse 1 and hold
  "lu" over them in verse 2, under a dashed slur over the sopranos and another under the altos: both are `slur:`
  lines with `dashed:`, since a voice's own holds are slurred only where every verse holds.
- **A repeat opened and never closed.** The sheet prints `|:` at bar 17 and no closing sign before the Coda: kept as
  printed (`repeat: 17 -`).
- **The sheet printed from another file than the one built.** "Sprijin mi.e Hristos" was built from `Kopie Toate
  vocile(1).mscz`, an earlier 28-bar draft with no words; its sheet is the 76-bar, three-verse print of `Kopie Toate
  vocile(2).mscz`. Count the sheet's bars and words against every file in the folder before choosing (`file:`).
- **A staff's two voices written as one voice's chords, its second voice used for a few bars.** The same file
  writes the women in voice 1's chords and uses voice 2 only where they part (bars 1–3, 25, 49): the builder kept
  each voice whole, so both parts sang every chord. A chord whose staff's other voice is silent at that moment is now
  the two voices together, the upper part taking its top note and the lower its bottom (`voices.voice_events`); a
  chord sung while the other voice sings or rests stays a voice divided (the altos' D and F in bar 25).
- **A part given words that are not its own.** Under verse 3 (bars 49–64) the men sing a line of their own, the
  sheet printing no words for them; their parts took syllables from the women wherever a note fell with one, and
  held "sus" (bar 48) over the whole line. `wordless: Tenor Bass 49-64` leaves those bars without words or a
  hold, and the parts check leaves them out.
- **A line held wide by its words, not its staff.** Men's song 2's third line (bars 10–15, a syllable on every
  eighth) broke before bar 15 at the house size and still did at `spatium: 1.1`: the words keep their point size
  whatever the staff space, so they set the line's width. `spatium: 1.3` with `lyrics-size: 9.5` keeps the sheet's
  lines; check a line that will not fit with the words' size as well as the staff's.
- **A unison of unequal lengths.** Men's song 3, bar 14: the basses share the baritones' C on the first beat but hold
  it a quarter (their "Vi-no as-tazi" follows) under the baritones' dotted half. Written `u:4`, the Bass part lost the
  note and its word. `u:` only where both voices hold the note equally long; else the voice's own pitch, which
  MuseScore draws on the shared head.
- **Words written in by hand on the sheet.** Song 3's "Vi-no as-tazi" under the basses' last bar is handwritten on the
  print (the lead back to the start); it is the choir's sheet, so it is set as the basses' words.
- **Breath marks and a subtitle the sheet leaves out.** Men's song 4 prints commas over every staff before bars 6, 10,
  14, 18 and 22, and its file carries "COR BĂRBĂTESC" as a subtitle the sheet does not print: `marks: 5+3/4 breath`
  sets a breath mark over every staff after the note before that point, `subtitle: -` drops the file's subtitle.
- **A part's words lost under a dashed slur.** Men's song 4, bar 16: verse 3 holds "vom" under a dashed slur while
  verses 1 and 2 sing on; the parts took the dashed slur for a hold and the Bass and Tenor 2 parts lost "El", "răs"
  and "Ce". A dashed slur holds in some verses only, so it holds no note by itself in a part; each verse's words there
  come from the voice the part moves with (`parts.part_words`). Mixed songs 48, 55, 63 and 78 gained their syllables
  the same way (song 48's altos "Doam-ne", "ma-re" where verse 4 holds "mari").
- **A voice's own words after a unison.** Men's song 5, bar 12: the basses sing "vi," in unison with the baritones
  (`u:`, so the note is not in the basses' voice) and then their own "lo-vi"; written `* lo -- vi`, the `*` passed
  their first own note and the words fell a beat late, in the score and the Bass part. A `*` passes only a note the
  voice itself holds, never a `u:`.
- **Beams on one staff only.** Men's song 5, bar 23: the tenors beam "Dum-ne" in pairs while the baritones below flag
  theirs; `beamed: 23 upper` beams the upper staff alone, and `beat-beams` groups them by the beat, as printed.
- **Voices in no file, and a file's bar that is three.** Men's song 5's files hold only the baritones and basses, an
  octave high, with the sheet's bars 19-21 as one long bar: every voice is written in, the tenors read from the sheet.
- **A repeat closed and never opened.** Men's song 6 prints `:|` at bar 9 and no opening sign (back to the start);
  `repeat: 1 9` would draw one at bar 1. `repeat: - 9` closes it alone.
- **A bar beamed from its middle.** Men's song 6, bar 7: the baritones and basses flag their eighths on beat 2 and
  beam the slurred pair "Și" on beat 4; `beamed: 7 lower` beamed both. `beamed: 7+3/4 lower` beams from that point on.
- **Tenors written low on a plain treble.** Men's song 6 sets its tenors on a treble clef with no 8, their pickup on
  A3 under the basses' A3; read against the house's 8 below (every men's sheet's convention), they sound an octave
  lower, as the other men's songs.
- **A scan corrected by hand, and its reprint.** Men's song 7 has the choir book's scan, with "Ju-de-că-tor!" and
  "și ne-păr-ti-ni-re" corrected by hand ("-to-rul!", "și cu"), and the choir's MuseScore print of its file
  ("Psalmul 9 - nou.pdf") that writes the corrections in. The reprint is the sheet (named first in `match.txt`), its
  title, subtitle, voice names and a number over every bar.
- **A hold over a tie drawn by an old MuseScore only.** The reprint (MuseScore 4.0) draws "mea:___" over a tied eighth
  (men's 7, bar 14); MuseScore 4.7 draws no line that short, even with `lyricsMelismaForce`. The file's hold is kept.
- **A pitch read from a crop's guides, not the staff's own lines.** Men's song 8 is a tilted scan of one page with no
  file: guides drawn from a staff's top measured once were a quarter space off at the line's ends, and heads read
  from small views came out a step wrong. Each head is read against the five lines found beside it (filled where one
  is faint, checked against the staff space), the tenors taken an octave down from the written pitch.
- **A staff too faint to measure.** The bass staff of men's 8's fourth line barely prints its lines; it was read from
  the PDF's own image (`pdfimages`), its lines fixed from the treble staff's space, and every chord checked against
  the harmony.
- **A hyphen alone after a held syllable.** Men's 8, bar 25: "Pri - ier-ta-re" holds "Pri" over two notes with a
  hyphen and no line or slur, in bars the sheet leaves unslurred. `unslurred:` made every held syllable inside a word
  draw its line; `Pri| _ -- ier` now draws none, and the parts check counts a note after a hyphenated syllable as
  held.
- **A repeat sung twice by one verse.** Men's 8, bars 9-16: verse 1 sings its line twice (its words written once,
  read again at the repeat), verse 2 has its own line under it; the second ending (bar 17) takes the next words of
  both.
- **A voice left blank, not resting.** Men's 8, bar 8: the baritones and basses print nothing on the last beat where
  the tenors sing the pickup ("E"); `x:4` leaves the staff blank in the score, and each part prints its rest.
- **A file with one verse, its print with three.** Men's song 9's file holds verse 1 alone and no dynamics; its
  MuseScore 4.0 print ("- nou.pdf") has three verses, f and ff, beams over the held eighths and no slurs. Verses 2
  and 3 are written in from the print, every verse with its `|` holds (`Hris| _ -- tos`, the hyphen alone, in the
  `unslurred:` bars), and `marks:` sets the dynamics. Read a file's verse count against its print before building.
- **A word broken across two verses' lines.** Men's 9, bars 12-13: the print sets "Slă-" on verse 2's line and the
  close "vi-ți-L ne-n-ce tat," on verse 1's; each stays on its line, and the hyphen after "Slă" (to a syllable on
  another line) is not drawn.
- **A voice silent in the verses taken for the upper.** Men's song 10 sings its verses in unison (the tenors' one head
  is Tenor 1's, Tenor 2 written `u:`), so Tenor 2 sang only the refrain's high notes and its mean pitch stood above
  Tenor 1's: the builder ordered the staff's voices by mean pitch, made Tenor 2 the upper and put the verses' words
  under a voice with no notes there ("more words than notes"). A voice never above the other where both sing, and
  below it at least once, is now the lower whatever its mean (`voices.pitch_order`). Tried first as "the sum of their
  differences where both sing", it swapped Sprijin's Soprano and Alto parts (its melody crosses under the upper voice
  in bars 1-3 and 25) and reordered song 90's chord notes: voices that cross, and one voice's chord notes, keep the
  mean's order.
- **A line that starts mid-bar, numbered by that bar.** Men's 10 breaks every line in the middle of a 6/8 bar (bars 5,
  9, 13 …) and prints the bar's number over the line's first half-bar; the uncounted split showed the next bar's
  number there (6, 10 …). `split: 5+3/8 numbered` counts the second part one less, so MuseScore prints 5 at the line's
  start and bar 6 keeps its number, in the parts too.
- **A text at a split bar's second part.** "Refren:" stands where the line starts, inside bar 17 (`text: 17+3/8 …`);
  every text went on a split bar's first part, so it printed at the end of the line before. A text past the first
  part's length now stands on the second part.
- **Several texts on one line.** `text:` takes one text a line; written with commas ("Refren:, 35+3/8 above bold
  CODA") it printed the rest as words. Each text its own `text:` line.
- **Struck notes counted with tied ones.** Men's 10's verse lines hold a dotted half tied into the next bar's quarter
  (bars 2-3, 6-7): that quarter takes no syllable, so bar 3 sings three syllables, not four. Count only the struck
  notes of each bar against the words before adding a hold.
- **A refrain moved down by hand.** Men's song 11's print (MuseScore 3.6, of its file) sets the refrain's words as
  verse 1 lowered by an offset to stand between the verses' lines; the builder drops every offset (song 32), so the
  refrain stands on verse 1's line, as a refrain sung by every verse.
- **A repeat that opens inside a bar.** Men's 11 opens its refrain's repeat after bar 16's half note, the four eighths
  after it unnumbered: `repeat: 16+1/2 31` splits the bar there, and the pickup the file writes as a whole bar is cut to
  its quarter (`pickup`, `bar-length: 0 1/4`), bar 1's number hidden as printed (`unnumbered: 1`).
- **A repeat that closes inside a bar, before a Coda.** Men's 12 closes its refrain's repeat after bar 35's tied
  quarter (back to the start, no opening sign) and sets the Coda's pickup after the sign in the same bar, uncounted:
  `repeat: - 35+1/4` splits the bar there and closes the repeat on its first part, and `text: 35+1/4 above bold Coda`
  stands over the pickup.
- **A short bar of rest printed as a bar rest.** Men's 12 prints bars 21 and 26 three eighths long in 6/8: bar 21 with a
  quarter and an eighth rest, bar 26 with the bar rest. A rest that fills a short bar was drawn as a dotted quarter;
  `R:4.` is the bar rest of a bar printed short.
- **Sixteenths beamed in a flagged song.** Men's 12 flags its sung eighths and beams every pair of sixteenths (the
  pickups and the bars' last beats): `beamed:` names those bars, MuseScore's grouping leaving the lone eighths flagged.
- **A hold line the sheet leaves out after a tie.** Men's 12, bar 16: verse 1 holds "sa" through a tie verse 2 sings
  "ţul" on (`^`), with no line printed; bar 41's "vie-ţii" too: `sa|`, `ţii|`.
- **A sheet that numbers no bar.** Men's 13 prints no bar number anywhere; the house numbers each line's first bar.
  `bar-numbers: none` turns them off, in the parts too.
- **Courtesy accidentals.** Men's 13 prints a flat in parentheses before Tenor 2's B♭ in bars 14 and 22 (after the
  B♮ of the bar before), and men's 12 a plain natural before Tenor 2's G in bar 31 (after bar 30's G♯): MuseScore
  prints neither, the key and the barline already giving the pitch. `Bb3:2.?` prints the accidental in parentheses,
  `G3:8!` plain.
- **A phrase's end slurred where one voice ties.** Men's 13's arcs in bars 4, 12 and 20 join two pitches in the
  second tenors, baritones and basses (C to D, F to C), measured head by head; only the baritones' bar 4 is one pitch,
  a tie. Each arc is read against its two heads before it is called a tie or a slur.
- **Words printed in capitals.** Men's 13 prints every word in capitals with no diacritics but Â and Î, and Ã for Ă:
  kept as printed (ESTI, SI, PACEA), the print's Ã written Ă.
- **A pickup printed as a whole bar.** Men's 14 prints its first bar whole, a half and an eighth rest before the
  pickup, and numbers the next bar 2; the file writes an eighth's pickup. `count-pickup` with `bar-length: 1 3/4`
  gives the bar its rests before the note (`bar-length` lengthened a bar for the first time).
- **Unisons the file writes as one voice, and its rests where the sheet sings.** Men's 14's file leaves the second
  tenors and the basses empty wherever they sing with the voice above (the verses, two stems on the sheet), which the
  parts take as unison; in bar 16 it writes them rests where the sheet prints one note with both stems (the tenors'
  "Mai"): written in as `u:`, the tenors' tie from bar 15 entered with it.
- **A bar the file fills that the sheet prints short.** Men's 14, bar 23: an eighth, a dotted quarter and an eighth's
  rest before the final bar and the Coda, where the file has a half; written in, `bar-length: 23 5/8`.
- **The Coda's sign and a final bar inside the song.** `final: 23` draws the thin-and-thick bar the sheet prints before
  the Coda; `text: 24 above bold italic 𝄌 Coda` prints the sign from the music font with its word. A file's own sign
  written as text is drawn the same way, wherever it stands in the text's formatting (men's 36, after a size).
- **A refrain's pickup pushed to a line of its own.** Men's 14's second line ends with the refrain's pickup after the
  sign (bar 13 split); five verses under it made the line too wide at the house size: `spatium: 1.2` with
  `lyrics-size: 9.5` keeps it.
- **A full first bar the file leaves uncounted.** Men's 16's MuseScore 2 file marks its first bar (a whole 4/4 bar,
  no pickup) "exclude from measure count", so its print numbers the third bar 2; built as counted, every line broke a
  bar late. `pickup` with `systems: 0 …` and `unnumbered: 1` numbers it as printed, and `bar-number-style: 6 upright`
  sets the print's small numbers.
- **A file of two voices, without words.** Men's 17's file holds only the first tenors and the baritones, no words:
  the second tenors and the basses were read from the scan head by head against each staff's own lines (the basses
  divide F/D♭ on the opening chords, the second tenors take a B♮ in bars 8 and 16), and every word from the sheet.
- **Second tenors written an octave low.** Entered into a file of fewer than four voices, men's 17's second tenors
  stood an octave under the first: the file's plain treble staff is moved down with all its voices, so the entered
  voice is now written where that move brings it to its sounding pitch (`build.enter_notes`).
- **A unison pickup cut away.** Men's 17's second tenors sing the pickup with the first (`r:2 r:8 u:8`); cutting bar 1
  to its eighth took the unison for a rest and left a bar rest, and the Tenor 2 part lost "1.Răs". An entered unison
  is now kept when a bar is cut (`sheet.cut_bar`), and the last bar is cut to the pickup's complement
  (`bar-length: 1 1/8, 17 5/8`), as printed.
- **The lower staff's own refrain words.** Men's 17's refrain prints the baritones' and basses' own words ("Sal-vat pe
  veci scă-pat prin har") under the tenors' line, between the staves: `[Baritone above]` sets them over the lower
  staff, and the Bass part takes them from the voice it moves with.
- **A Coda that starts inside a bar, after a double bar.** Men's 18's file writes bar 10 whole (the song's last "fi?"
  and the Coda's "Da,"); the sheet ends the song on its first half and prints the double bar and "Coda Largo" before
  the second. `split: 10+1/2` with `double: 10+1/2` (a double bar after the split bar's first part; a plain `double:
  10` set it after the second). The baritones and basses, in no file, were read from the scan; the Coda's chord is a
  diminished seventh on the basses' G♮.
- **A part's notes hidden by the file.** Men's 19's MuseScore 2 file writes the basses' unisons with the baritones
  (bars 4, 16, 24) with no notehead (`<notehead>none</notehead>`), as the print shows one head; the Bass part copied
  the missing head and showed empty bars. A part now prints its own notes (`voices.build` drops a `none` head). The
  parts check compares notes, not their heads: read the exported parts.
- **An octave rule too wide.** The rule that writes an entered tenor where the file's plain treble staff moves it
  (men's 17) first also took any clef marked an octave up, and song 2's entered basses moved an octave and lost their
  slurs; it is the plain treble only.
- **A text written as an instrument change.** Men's 19's file sets "Final" (bar 17) as an instrument change, which
  the parts dropped and MuseScore would play as a change of sound; song 67's "PIAN / SCHIMBARE / DE GAMĂ" the same.
  Each is now a staff text in its own words and style, in the score and every part (`engrave.instrument_texts`).
- **A time signature's glyphs as spacing in a syllable.** Men's 20's file pads verse 4's "4.Nu," with time-signature
  glyphs (`timeSigComb…` symbols), which MuseScore 2 printed as a gap and MuseScore 4 as crosses ("4.–××Nu,"): the
  builder drops them from a source before reading it (`build.cleaned`).
- **A word printed over the top staff and under the bottom one.** Men's 20's "rit." (bar 39) is two system texts at
  one moment in its MuseScore 2 file, the second placed below; in the house layout both stood over the staves, and
  the baritones' and basses' parts had none (a part took only staff texts). The second is now the bottom staff's own
  text under it (`engrave.doubled_system_texts`), every part takes the score's system texts, and a part prints a
  word the score sets at one moment on two staves once (`parts.marks`).
- **A print numbered in an older count.** Men's 20's print heads it "18"; the collection numbers it 20 (its folder,
  the songs before and after it): the title keeps the collection's number.
- **A unison inside a beam written `u:`.** Men's 22, bars 7, 12 and 17: the lower voice's last eighth (or dotted
  eighth) is the upper's note, printed on one head with both stems and beamed in each voice; written `u:`, the lower
  voice lost the note and its beam, its other eighth drawn flagged. Where the shared note is part of a beam, the
  lower voice writes its pitch (MuseScore draws the one head), as where a slur ends on it.
- **Two voices of a staff with their own words, on two lines.** Men's 22's refrain (bars 1-7) sets the first tenors'
  words on the first line and the second tenors' answer ("Prin har, Prin har," "În dar,") on the second, both under
  the treble staff: the second tenors' words are their line 2 (`[Tenor 2]` with `2:`), and each part takes the
  rest from the voice it moves with.
- **A rehearsal mark in the top part only.** Men's 23's "Refren" box (bar 17) printed in the Tenor 1 part alone: a part
  took the score's dynamics and texts but not its rehearsal marks. Every part now takes them (`parts.MARKS`).
- **Bar numbers a MuseScore 2 print leaves out.** Men's 23's print numbers every bar but the one under its "Refren"
  box (17) and those under the endings' brackets after a line's first (31, 32, 34): `unnumbered: 1 17 31 32 34`.
- **A slur over a held syllable shorter in the file.** Men's 23, bars 23-24: every voice holds "cat." under one slur to
  bar 24's last note, but the file ends the second tenors' slur in bar 23 and the baritones' and basses' on bar 24's
  first beat (the basses' tied C under it): `slur:` lines from the same notes replace them.
- **A Coda's sign typed in a text font.** Men's 24's file writes its "Coda" mark as the music font's private character
  for the sign (U+E048) in Franklin Gothic, which printed as a stray letter ("ǒCoda"); a mark's sign written so is
  drawn from the music font (`engrave.marker_signs`).
- **A dotted slur taken for a solid one in the parts.** Men's 24, bar 14: verse 1 sings "a, Fi-" on two eighths where
  verse 2 holds "vi-" under a dotted slur; only dashed slurs counted as holding in some verses, so the Tenor 2 and
  Bass parts held "a," and lost "Fi-", and their slur came out solid. A dotted slur is broken like a dashed one, and a
  part keeps its line type (`slurs.slur_pairs`).
- **A reprint without words.** Men's 25 has the choir's MuseScore 4 print of its file ("- Nou.pdf": the layout, the
  voice names, the credits and the tempo, no words) and the book's scan with three verses. The print is the sheet
  (named first in `match.txt`); every word is written in from the scan, and a slur only the scan prints goes with the
  words it holds (the basses' B to A under "ia", bar 3), or the part sings a syllable a note early.
- **Short staff names on the later lines.** The print names its staves "TENOR 1 / TENOR 2" on the first line and
  "T1 / T2" after: `show-names: TENOR 1/TENOR 2 = T1/T2` gives each staff its short name too.
- **Signatures repeated at an ending.** MuseScore 4.5 and later print the time signature again, in parentheses, where
  an ending jumps back to a bar in another time (men's 25: "(2/4)" before the first ending's repeat, "(4/4)" at the
  second); no print of the choir's has them, and the house turns them off (`showCourtesiesRepeats` and the rest).
- **A list read to its first item.** `unslurred: 3 5 11` left bars 5 and 11 slurred: the bar lists were split by
  commas alone, the words after a space taken for a staff's name. Only `beamed` names a staff so; `flagged`,
  `unslurred` and `below` now take spaces as commas.
- **A folder of arrangements, the sheet's in a subfolder.** Men's 26 holds five arrangements ("Varianta 1"–"5"),
  each with its own file and print; the sheet ("26. Mă va ridica.pdf") is in "Varianta 5" with the file it was
  printed from (`file:`). Count a print's bars and words against each variant before choosing.
- **Another voice's held word written as a second verse.** The file sets the others' "Aaa..." (bars 48-49) as Tenor
  1's verse 2; it is Tenor 2's (`[Tenor 2]` with `2:`), held to bar 49 as the sheet's line runs, and Tenor 1's words
  are written out without it.
- **Lines drawn over ties the print leaves bare.** Men's 26's MuseScore 3 print draws no line after a word ending on a
  tied note ("de ce", "fur-tu-nă", "li-ber", bars 2, 11, 15 …); MuseScore 4.7 draws one. Such a syllable ends in `|`.
- **An ending past the second, with a word.** Men's 29 repeats bars 1-16 for three verses and prints "3. Coda" over
  bars 17-24, with no first or second ending: `ending: 17-24 3 Coda` prints the word with its number, and the repeat
  before an ending numbered past 2 is played that many times (MuseScore left it after two and skipped the Coda; song
  100's "4." plays now too).
- **A part's hold slurred where its staff-mate sings on.** Men's 29, bar 23: the first tenors sing "a" on a half note
  while the second tenors strike two quarters under it; the Tenor 2 part held "a" over both under a slur the sheet does
  not print. A bar where one voice of a staff holds what the other strikes gets `unslurred:` when the sheet draws no
  slur.
- **A bass leap read as a step from a small view.** Men's 29, bar 4: the basses jump an octave (A♭2 to A♭3, one head
  with both stems and dots for the second beat); read from a small view it was F3. Read every lower voice's beat
  where the heads merge against an enlarged crop of that beat.
- **A file of another arrangement, again.** Men's 30's full file and its one-voice files are not the sheet's
  setting; every voice and word was written in from the sheet (`[Voice notes]`), as for mixed song 30.
- **A tie only one verse sings on, placed by the words.** Men's 30, bar 1: verse 2 sings "tul" on the tied eighth
  (`^tul`) while verses 1 and 3 hold; the syllables' x under the heads says which verse runs on, never the first
  verse by default.
- **A verse that holds where the others sing on.** Men's 30, bar 5: verse 3 holds "resc" over two notes the other
  verses sing (`resc| _`), with no slur printed (`unslurred: 5`).
- **The staff-mates' slurs lost when the words are written in.** Men's 32's file has no words; once they were
  written in, the builder drew slurs only over Tenor 1's held syllables, and the file's slurs of the second tenors,
  baritones and basses (bars 3, 5, 6, 7, 10, 11) went: each is a `slur:` line, read from the sheet.
- **A page header the builder does not set.** Men's 32's Sibelius print heads page 2 "continuare: "Pe baricadele
  credinței"" and numbers the song 42 (an older count); neither is set, the title keeping the collection's 32.
- **Two prints, the book's the sheet.** Men's 33 has the choir book's scan ("Prin furtuni-original.pdf", headed "8.")
  and the choir's MuseScore print of its file, the same music in another layout: the book's is the sheet (its lines,
  bars broken at 8 and 20, its credits, numbers on bars 5, 9, 13 … and each line's first, `unnumbered:` the rest).
- **A file's tempo word set under the staff.** Men's 33's "Allegretto" is an Expression text in its file, which
  MuseScore 4 prints below the staff in italics; the sheet prints it above, upright: `text-above: Allegretto`. Its
  file's "REFREN" box, which the sheet does not print, goes with `drop-text: REFREN`, and the parts take the score's
  expressions, so a part does not keep the file's own as well.
- **A page that starts inside a split bar.** `systems: … | 20+3/4` broke only the line; a break inside a split bar is
  now a page break where the sheet turns the page there (men's 10's page 2 too).
- **A courtesy flat across the staves.** Men's 33, bar 13: the basses' A♭ carries "(♭)" after the tenors' A♮ in bar
  12; written in (`Ab2:4?`).
- **A pickup beamed as one group, flagged in two.** Men's 34's pickup (an eighth, a dotted eighth and a sixteenth)
  is one beam on the sheet; the builder grouped its entered notes by the beat and flagged the eighth apart. A pickup
  no longer than half the bar is now one group (`sheet.beam_groups`).
- **Labels a step off on a scan's crop.** Men's 34 (a scan of one page, no file anywhere) read bar 12's half note as
  G4/E♭4 from a gridded crop whose labels had drifted; the ink against the five lines measured beside the head says
  F4/D4, and the words then fell on their notes. Two heads a third apart merge into one run of ink whose middle names
  the pitch between them: read each such run against the local lines, never a crop's labels alone.
- **A last line too wide again.** Men's 34's fourth line (bars 12-16, three verses under it) put bar 16 on a line of
  its own even at `spatium: 1.4`; `spatium: 1.3` with `lyrics-size: 9.5` keeps the sheet's four lines (as men's 2).
- **A vector print whose staff lines are drawn bar by bar.** Men's 35 (no file, a MuseScore 3.6 print) draws each
  staff's five lines as one path per bar, five pieces to a path, so a reader that looks for lines across the page found
  none; the lines are collected bar by bar, and each head read against its own bar's lines.
- **Dynamics and hairpins on both staves.** Men's 35 prints every dynamic and hairpin over the tenors and again over the
  baritones and basses; `marks:` set them on the top staff only. `1 f lower` sets one on the second staff.
- **A part's beams broken where its own notes follow a unison.** Men's 35, bar 22: the second tenors sing C and B in
  unison with the first (`u:`) and their own A after, under one beam; the Tenor 2 part flagged its own A apart (bar 28
  and the basses' bar 13 too). A part's own notes in such a bar now take the beams of the voice it shares the bar with
  (`voices.build`).
- **A word's end held with no line, flagged by the parts check.** Men's 35, bar 22: "vor" is held over two eighths with
  no line or slur printed (`vor| _`, `unslurred: 22`); `parts` reports the held eighth as a note with no syllable in
  every part. The parts were read: they hold it as printed.
- **One syllable in italics.** Men's 35 prints "S-a" (verse 1, bar 4) in italics, the rest upright; `match.txt` sets
  italics by voice block, not by syllable, so it is set upright.
- **A MuseScore 4.5 print's hyphens at a line's start.** Men's 36's print (of its file) sets a hyphen before a word's
  syllable that starts a line ("-ieș", "-sus", "-at"); the house leaves it out. `line-hyphens` prints it.
- **A file's dynamics and hairpins under the staves.** Men's 36's file places its f, ff and hairpins where the house
  sets them under the staves; the print has them over both. `clear-dynamics` now drops the file's hairpins too, and
  `marks:` with ` lower` sets every one over each staff.
- **A short hold line an older MuseScore left out.** Men's 36: "morți" holds over a tie in bars 10 and 21 alike in
  the file; MuseScore 4.5 drew the line only in bar 21, MuseScore 4.7 in both. `unlined: 10` drops the file's line
  in that bar.
- **A part slurring the tenors' held word on the lower staff.** Men's 36, bars 11-12 and 22-23: the baritones and
  basses hold "at!" with the tenors, and their parts slurred it where the print draws no slur (`unslurred:`).
- **A dynamic glyph in a verse's first syllable.** Men's 36 prints p and f before "1.La", "2.Azi", "3.Du" at the
  music's size (a size-15 font in the file's words); MusicXML drops the size, and the glyph printed as small as the
  words. A syllable opening with a dynamic glyph now keeps it at 15 pt.
- **A song with only MusicXML, the sheet printed from it.** Men's 37 has no MuseScore file: "Musescore file/" holds
  the sheet's own MusicXML (every voice, three verses) and an earlier 13-bar draft with no words. Every voice was
  written into `[Voice notes]` from the sheet's file, bar for bar, the unisons `u:` (a unison inside a beam of the
  voice's own keeps its pitch), and the words checked against the print syllable by syllable; the halves of bars 4-5
  and 9-10 are bars of their own, as the print counts them (each line opens on a pickup).
- **A beam broken where MuseScore would draw it whole.** Men's 37, bar 7: the print flags two eighths between beamed
  pairs (the first tenors' third and fourth, the second tenors' first and second, the baritones' third and fourth);
  entered notes were beamed as MuseScore groups them, four to a half bar. `Eb4:8/` ends a beam at that note.
- **An OCR import of a book page.** Men's 38's only file is a scan read by OCR: each staff one voice of chords, chord
  notes lost (bar 2's pickup C, bar 11's bass C, bar 15's second tenors), the credit misread ("Muzie: L. Michian") and
  "rall..." read as "rit.". Every voice was written in from the photo, each chord of the file checked against the
  ink measured on its own staff's lines (the photo tilts: read the lines beside the head).
- **A refrain begun on the second verse's line.** Men's 38 prints the refrain's pickup "Nu gre-" on verse 2's line and
  the refrain after it on one line: the pickup stays on verse 2's line and the refrain goes on verse 1's (as men's 9's
  word across two lines).
- **A fermata printed once per staff.** Men's 38 prints its fermatas over each staff only, none under the lower voice:
  `fermata/Tenor 1, fermata/Baritone`, and each part takes its staff's.
- **A phone photo of two pages, read head by head.** Men's "O, Te privim, Isuse" (no file anywhere) is two phone
  photos: each staff's heads were found by filling only small holes (a fill of every hole took whole bars between
  barlines for heads) and named against the five lines measured beside each head; near a line's clef and key the
  reader misnames, so those beats were read from enlarged crops, and every chord checked against the tune (Aurelia)
  and its harmony.
- **A print headed by another collection's number.** The photo heads the song "12."; its folder in the men's
  collection has no number, so the title has none.
- **Single bars of rest printed as a numbered rest.** The photo prints each empty bar (1, 42, 43, 62) as a rest with
  "1" over it; `multirests` started a numbered rest at two bars. `multirests: 1` starts it at one, in the parts too.
- **A text naming one staff's voices in the other staff's parts.** Bar 64 prints "T.1.div." over the tenors and
  "B.1.div." under the basses; the Baritone and Bass parts took both, a part taking the top staff's texts as the
  system's. A top staff's text naming its voices (T.1, Ten., Sop.) now stays out of a lower staff's part that prints
  its own text at that moment (men's 32's "Ten.1+Ten.2 versurii" too); a word for everyone ("liber", "Craciun")
  stays in every part.
- **A scan read by its ink, column by column.** Men's "Sus pe boltă" (two book pages, no file anywhere): the blob
  readers named its stacked heads wrongly, so each beat was read from the ink's width at every half-step position of
  the five lines measured beside it (a profile per x), the hollow heads from enlarged crops, and every chord checked
  against its harmony. Where two voices share a head in a triplet (the baritones' and basses' D and F), both stems
  print on one head and each voice writes its pitch.
- **Echo words under the lower staff.** The baritones and basses sing their own words in italics under the bass
  staff (bars 8-17) while the tenors sing the refrain: `[Baritone italic]`, the basses taking them where they sing in
  unison (`u:`), and their own slurs as `slur:` lines where their rhythm parts. The basses' bar 4 echo ("am ză-rit
  o stea", four verses) is `[Bass italic]` with `*` over the note they sing with the tenors.
- **Marks under the lower staff.** The scan prints the basses' mf and their second hairpin under the bass staff;
  `marks:` set a second staff's marks only above it. `mf lower-below` sets one under it. A part printed such a mark
  twice (the top staff's and its own, placed apart); it now prints it once (`parts.mark_key`), and mixed song
  98's Tenor and Bass parts lost the doubled mp, mf and p they printed at bars 1, 5, 9 and 18.
- **A word printed apart.** The refrain's "Cu vân-tul" (bar 15) is printed with no hyphen after "Cu" over the
  tenors, "Cu-vân-tul" under the basses: each as printed.
- **A fermata lost where a part holds through it.** Men's "În această zi de sărbătoare", bar 38: the fermata stands
  over the first tenors' E, struck on the second beat, while the second tenors hold a dotted half from the first; the
  Tenor 2 part had no note starting there and printed none. A fermata from a staff-mate now goes on the note the part
  holds at that moment, once (a note with its own fermata takes no second): mixed song 19's Soprano part gained bar
  80's, which the sheet prints over every voice.
- **A melisma's slur cut at the first bar that strikes no syllable.** Men's "Îngeri mii în ceruri cântă" holds "Glo"
  from bar 9 to bar 12's first beat; the slur over a held syllable was drawn only in bars that start a syllable, so it
  ended at bar 9's last eighth. With `melisma-through` a held note carries the melisma on whatever bar it falls in (`slurs.melisma_slurs`).
  Mixed songs 99 (bars 19-20) and 82 (the basses' bar 191) and men's 26 (the second tenors' "Aaa...", bars 48-49)
  have the same cut slur and take the key in their own turn.
- **A slur's end and the next one's start on one chord.** The same song's lower staff ends a three-bar slur on bar
  12's first chord and starts a short one there; written start first, MuseScore paired the new start with the old end
  and drew both slurs across the next lines. With `slurs-as-musescore` a chord holds a slur's end before any start
  (`slurs.add_slur`).
- **One song's rule changing other songs.** Each rule above was first made for every song, and the whole collection
  was rebuilt after each: songs 1, 5, 27, 38, 82, 84, 99 and men's 26 changed while only "Îngeri mii" was being
  matched. A rule a song needs is a key in its `match.txt`; only that song is built, the others left as committed.
- **A syllable printed apart from the rest of its word.** "Glo" stands under bar 9 and "ri - a" under bar 12 with no
  hyphen between them across the melisma; written `Glo| _ … -- ri`, MuseScore drew a hyphen every few notes. Written
  as printed, `Glo| _ … ri -- a`.
- **One word over two notes, printed as one.** Verse 3 prints "Pruncul" under bar 1's first two quarters, where the
  other verses set a syllable each ("În-geri", "Vi-no"): two syllables, `Prun -- cul`.
- **Three heads on one stem in a staff of two voices.** The lower staff sets the refrain as chords on one stem, twice
  with three heads (bar 13: E4 and C4 over C3; bar 21: B3 and G3 over G2): the upper pair is the baritones divided
  (`C4+E4:4`), the lowest the basses.
- **Two slurs of one length in a voice, joined by the wrong ends.** The same song slurs "Glo" over bars 9-12 and
  again over 15-18 in every voice. Written as a plain length of three whole notes, MuseScore read bar 9's start with
  bar 18's end and bar 15's with bar 12's, and drew every slur across two lines and a page. With `slurs-as-musescore` a slur
  that crosses a barline is written as MuseScore writes it, measures and a fraction (`slurs.measured_slurs`), in the
  score and every part; the builder's readers take it back as a plain length (`slurs.plain_slurs`). Look at the page, not only
  the slur list: the file's lengths were right.
- **A part given another voice's words in order, across bars.** The same song's baritones and basses sing quarters
  under the tenors' eighths in bars 3 and 7 (verse 1's "de-a", verse 2's "ce-as"). Over the whole song their notes
  happened to number the tenors' syllables, so the parts took the words one per note in order, and from bar 3 every
  word fell a note late ("vă" on bar 3's last beat, "lor," in bar 5). With `words-by-time` a part whose notes
  each fall on a note of that voice takes the syllable sung at each note's moment, and a note that spans the rest of
  a word sings it, joined as printed ("de-a", `parts.join_syllables`; only within a word, never "Sfânt-iz").
  Mixed songs 1 (tenors and basses, bars 70-71), 5 (basses, 12), 27 (tenors and basses, 3), 38 (tenors, 11-14) and
  84 (tenors, 38-39) show late words too; each is read in its own turn for its own cause.
- **A dashed slur drawn solid, and every word after it a note late.** Song 81, bar 4: verse 1 sings "Fru-mu" on two
  eighths where verses 2-4 hold "Mă", "Ca", "Că'n", and the sheet dashes the men's slur over them; drawn solid, the
  Tenor and Bass parts held "Fru" over both and sang verse 1 a note late to bar 6 ("Fru-" under bar 5's "se"). A
  `slur:` item ending in `dashed` draws that one slur dashed (`dashed:` dashes every slur of the bar, and bar 4's
  slurs over the half notes are solid). The verse 1 line also lost a stray hold after "reu" (`reu _ Fru`): the
  sheet sets "Fru-mu" on the two eighths.
- **The men's slurs a second pass found missing.** Song 1 slurs the tenors' and basses' held notes in bars 40, 75
  and 79 (the words between the staves, so no hold of their own draws them): `slur:` lines for each, as printed.
- **An echo verse's holds a note off.** Song 1, bars 73-77: verse 2 of the men's italic words held "noas" and "vor"
  a note early and sang bar 77 with a slur the sheet does not draw; counted note by note against the sheet, each
  verse holds where it prints a slur, and bar 77 sings all six notes.
- **A part holding a slur its staff-mate sings on under.** Song 1, bar 79: the tenors and basses share one slur where
  verse 1 sings "ne-în" and verse 2 holds "ne___"; the tenors carry the words, so the Bass part held "ne" over both
  notes and lost "în". With `verse-slurs` a slur both voices of a staff share, under which the mate's words sing on
  in some verse, holds only the verses that hold, and the part takes the mate's words there (`parts.part_words`).
- **A half note read on the wrong ledger line.** Song 5, bar 19: the tenors' half note stands on the second ledger
  line above the bass staff (E4, the A chord's fifth), over the basses' C♯4 on the first; written C♯4, the two
  voices sang one note and the chord lost its fifth. The first compare at page size passed it: read every lower
  staff's ledger-line heads on an enlarged crop (`heads` named E4/C4 there). The basses' slur in that bar starts on
  the D4 they share with the tenors, so they write the D4 (not `u:`) and the slur runs from it (`Bass 19 +1/2`).
- **Words a part takes in order, kept so.** Song 5, bars 12-13: the basses hold D3 under the sopranos' "mă-reș" and
  move to F♯3 on "te,"; by time (`words-by-time`) verses 2 and 3 lost "mor" and "lău" (no note of theirs is struck
  there). In order, the three notes sing the three syllables and "te," falls on the chord the sopranos hold, so the
  song keeps the default.
- **A dynamic on the next bar's downbeat.** Song 2 prints its p over bar 8's last beat (the pickup "Ce"), not bar
  9's first; written `9 p`, it stood a beat late. Read each dynamic's beat, not only its bar (`8+3/4 p`). The same
  song prints bar 12's fermata over the men's staff only (`fermata/Tenor`), as men's 38.
- **Pair slurs a first pass missed where the words are printed elsewhere.** Song 7's second pass found the altos' and
  tenors' slurred eighths under the sopranos' held "Tău" (bars 5, 12), the altos' four slurred pairs under "Al-tul ca
  El" (48), the altos' and tenors' pairs under "Dum-ne" (56, even over the altos' repeated F♯4) and the basses' two
  pairs (58): each is a `slur:` line. Read every voice's arcs, not only the voice that carries the words.
- **Hollow alto heads read a step high.** Song 7, bars 35, 43 and 49: the altos' half and quarters are D4, written E4;
  measured on a 300 dpi crop against the staff's own lines (a hollow head under the bottom line sits on D4's space).
- **A sharp the first pass missed.** Song 7, bar 60: the altos' D♯4 (the B7 chord) was written D4.
- **Rests where the sheet leaves a voice blank.** Song 7, bars 15-16: the sheet prints only the basses' echo on the
  men's staff, no tenor rest: `x:1`, not `r:1`.
- **A courtesy time signature at a line's end.** Song 7's line before bar 91 ended with MuseScore's courtesy 6/8 the
  sheet does not print: `no-courtesy-times`.
- **A time change set before the repeat's barline.** MuseScore 4.4 and later put a change of time before a closing
  repeat; song 7 prints its 4/4 after it (bar 107): `changes-after-repeats`.
- **A line after a syllable on one note.** Song 7, bar 123: the sheet draws "lui.___" under the sopranos' single note
  while the altos slur three; MuseScore draws no line over one note, so it is left out.
- **A file's bar the first pass trusted.** Song 9, bar 5: the file ends the bar on the sopranos' G4 and altos' E♭4;
  the sheet sings F4 over D4, and holds the altos', tenors' and basses' first three beats under slurs: the bar is
  written in (`[Soprano notes]`, `[Alto notes]`) and the slurs are `slur:` lines. Read the file's last eighth of a
  phrase against the sheet, not only its words.
- **A double bar the file draws single.** Song 9 prints a double bar after bar 9 (the verses' end, before the
  refrain); the file has a plain one: `double: 9`. Read every barline's kind.
- **A fermata printed on every voice, set on two.** Song 9, bar 17: the sheet prints a fermata over and under each
  staff; `fermata/Soprano, fermata/Bass` gave the altos and tenors none. A fermata above and below on both staves is
  `fermata` alone.
- **Two voices crossed on one beat.** Song 10, bars 20, 28 and 44: the last eighth prints the sopranos' E♭4 (stem up,
  left) beside the altos' G4 (stem down, right), the altos above; written in as E♭4, the altos sang the sopranos'
  note. Where two heads of a staff stand side by side, read which stem each carries before naming the voices.
- **A held syllable written as two notes.** Song 10, bars 18-19, 26-27 and 42-43: the altos hold a quarter E♭4 under
  the sopranos' slurred G-F ("ta___"); the entered alto had a dotted eighth and a sixteenth there. An entered voice
  is read note by note too, not copied from the melody's rhythm.
- **A double bar inside a bar.** Song 10, bar 33: the sheet sets a double bar after the half note (the verse's end) and
  another after the triplet pickup: `split: 33+1/2` with `double: 33+1/2 33`.
- **Triplets flagged under their bracket.** Song 10 prints its sung triplets (bars 33 and 37) note by note with a
  bracket; the house keeps every triplet beamed. `flagged-triplets: 33 37` flags them, in the score and the parts.
- **The compare taking a later export for the sheet.** Song 11's `match.txt` names its scan and, on the same line, a
  later MuseScore export without words; `compare` took the longer name, so the first pass was compared with a sheet
  that has no words. It now takes the PDF named first.
- **A file's alto note and an entered one a step high.** Song 11, bars 7 and 15: the altos sing F4 under the
  sopranos' G4 and B♭4 (side by side, one stem each); the file has G4 in bar 15 and the first pass wrote E4 in bar 7.
- **A courtesy flat after a natural.** Song 11, bar 8: the tenors' B♭3 carries a flat after bar 7's B♮3:
  `[Tenor notes]` with `Bb3:2.!`.
- **A second ending's length.** Song 11's "2." bracket spans bars 9-10; the file's covered bar 9 alone:
  `ending: 7-8 1, 9-10 2`.
- **A one-page sheet built on two pages.** Song 12's sheet holds its five lines and four verses on one page; at the
  house size MuseScore moved the last line to a second page, and the compare (which reads lines, not pages) passed it.
  `spatium: 1.4` keeps it on one. Check the page count of ours against the sheet's.
- **An entered voice written from a small view.** Song 16's altos (in no file) were entered with E4 and D4 where the
  sheet's altos sing C4 under the slurred eighth (bars 3, 7, 15), F4 on every pickup where they sing C4 (bars 1, 5,
  9, 13), and C4 and F4 where they sing D4 and E4 (bars 12 and 16). Read an entered voice on the sheet at 200 dpi
  or more, every beat, never only its shape.
- **A verse's syllable left out after a hold.** Song 16, bar 13: verse 2 jumped to bar 14 (`@14`) after its held
  "bit!", losing the "De" the sheet sings on the bar's last beat; never jump with `@N` past a struck note.
- **Bar numbers and footer in the sheet's font.** Song 16's MuseScore export prints them small, upright, in Arial;
  the house's are serif and italic: `bar-number-style: 7 upright` and `numbers-font: Arial`.
- **A solo printed on a staff of its own, kept on two.** Song 17 prints bars 64-79 on three staves: the sopranos
  alone on a staff above, the altos on the treble staff below them (the solo alto from bar 72), the men under; the
  first pass kept two staves and set the soloist's words above. `split-staff: 64-79` moves the staff's upper voice to
  a staff of its own for those bars (hidden elsewhere), its texts with it (`text: … above`, the lower staff's `middle`),
  and turns the lower voice's stems down, `up 72-74,76-78` where the sheet turns them up. Count the staves of every
  line against the sheet.
- **One head printed with both stems, drawn with one.** Song 17 prints a unison as one head with a stem up and a stem
  down (bar 14 and on); `u:` hid the lower voice. `unison-stems` writes the lower voice's note at the upper's pitch
  where they share a moment and a length, so MuseScore draws the one head with both stems, its words left to the
  upper voice.
- **Bass ties read as repeated notes, and two bars a step off.** Song 17, bars 46-54: the basses' halves are tied
  into the eighths after them (an arc between two heads of one pitch, no syllable under the second), and bars 52 and
  54 run E3 D3 C3 B2 and E3 D3 B2 C3. Each arc is read against its two heads, each head on a 300 dpi crop.
- **The men's words in the solo left out.** Song 17, bars 72-79: the tenors and basses sing "Eu sunt Dom-nul ca-re
  pu-ru-rea ve-ghez" under the alto solo, printed under the bass staff; they had no words. Read every staff's words
  in every line, the accompaniment's too.
- **Italics by the bar.** Song 17's soloists' words are italic in bars 64-71 and 73-75 and upright from 72 and 76:
  a voice's words are split into blocks where the sheet's slant changes (`[Soprano above italic]`, `[Soprano above]`).
- **Two notes a first pass passed.** Song 17: the sopranos' last eighth of bar 64 is A4, and the altos hold E4 a
  dotted half in bar 75 then rest.

- **A page number the sheet does not print.** Song 18's sheet numbers no page; the house printed "2" at the top of
  page 2, in the score and every part. `no-page-numbers` leaves them out. Compare a page's head and foot too.
- **A title's spelling from the folder.** Song 18's sheet titles it "se-ngrijeşte" (a hyphen); the `title:` line had
  "se'ngrijeşte". The title is copied from the sheet letter by letter.
- **Song 19's second pass.** Every page was set beside the sheet again, and each of these was found and fixed:
  - the women's staff split in two for the trio (`split-lower`), and a hairpin over the lower staff's voice moving with
    it: ` bottom` puts a mark in the lower staff's second voice (bars 23-25);
  - the hummed triplets flagged (`flagged: 1-8, 35-36`), and the sheet's chord bars printed on one stem
    (`stems-up: Tenor 35-36`, `stems-down: Tenor 89, Tenor 93`): a chord sung on one stem goes in the voice whose stem
    it carries, the staff-mate `x:`, or its part rests (bars 89 and 93's tenors rested with the chord in the basses');
  - courtesy accidentals the first pass left out (the altos' E♭ in bars 9, 13 and 26, the basses' G in 25: `!`), and
    the altos' A♭ in bar 113, written A;
  - the texts in Arial as the sheet prints them (`texts-font: Arial`), a text placed beside a dynamic at one note
    after it (bar 49's "Dolcissimo" after pp);
  - a `slur:` line for one voice replacing the staff-mate's own held-syllable slur from the same note (bar 120): list
    both voices' slurs;
  - double bars at 17, 48, 57 and 63, bar 64's bar rest in the men's short bar (`R:4`), the fermatas over the
    sopranos alone (57, 80), breath marks over the upper staff (72, 114), the quotes around "A-min, …" and
    "A-le-lu-ia, …", and the men's "Fe-cioa-ră … Cu can-de-la a-prin-să" (41-47) over the bass staff in italics
    (`[Bass above italic]`);
  - the sopranos' blank bars 49-56 (`x:`) are written in the altos' rhythm: a blank as long as the bar made the
    Soprano part take the altos' notes there; in that rhythm the part prints rests.
- **Hyphens across a melisma printed as a line.** Song 20 prints "A-le-lu - - ia" with hyphens spaced under the
  slurred notes (bars 8 and 20), where the builder drew a hold line after "lu": `lu| _ _ _ -- ia` holds the syllable
  with no line and draws the hyphen across. Its sheet numbers no page (`no-page-numbers`).
- **Letters with a comma where the sheet prints a cedilla.** Song 21's sheet prints ţ and ş (cedillas) in its title
  and words; the file has ț and ș. Words and title (`title:`) are copied letter by letter, so the cedilla stays. Its
  last bar prints no hold lines after "drum.", "dai.", "mea." (`|`), and the basses' slur there spans three eighths
  (`Bass 16 +1/4`), not two.
- **The men's own words between the staves, set under the bass staff.** Song 22 prints the men's refrain words
  ("La cru-cea Lui, …", bars 9-14) in italics between the staves, under the sopranos' line; `[Bass italic]` set them
  under the bass staff. `[Bass above italic]` sets them as printed. Its bar 8 holds "griji.", "ta.", "vii." under a
  slur with no line (`griji.| _`).
- **Song 23's second pass: pitches read a step or a third off, and ties written as holds.** Measured head by head at
  300 dpi against each staff's own lines:
  - the men's "Lu-mi-naţi!" in bars 3 and 7 is G3 over E♭3 (E♭7 to A♭), written F3 over D♭3; the basses' pickup in
    bar 8 is C3–D♭3, not D♭3–E♭3; the basses' bars 9, 13 and 15 and the sopranos' and altos' bar 15 were set right
    the same way;
  - the sopranos' bars 17 and 21 open on E♭5 tied into the dotted eighth (written D♭5, the syllable held by `_`), bars
    19 and 23 tie B♭4 the same way, and bar 20's sixteenth is D♭5: a tie carries the hold, so no `_` (Romanian
    "lu-mini" is two syllables);
  - the basses tie D♭3 in bar 11 with no slur from bar 10's "cind" (`unslurred: 10`), and print no fermata in bar 16
    (`fermata/Soprano`, `/Alto`, `/Tenor` there);
  - the tenors' italic block doubled the basses' words: removed; the sheet numbers no page (`no-page-numbers`).
- **Song 24's second pass: a file in colour, with comma letters and chord symbols.**
  - the choir's file colours each voice (red, blue, green, purple, 540 colour tags) where the sheet prints black:
    `black` drops the file's colours in the score and every part;
  - the file writes ș and ț where the sheet prints ş and ţ (cedillas) in every word: `cedillas` sets them so in the
    score, the title and every part;
  - `hide-chords` took the file's chord symbols off the score but the Alto part still printed them; it now strips
    every part too;
  - the sheet slurs the altos', tenors' and basses' bar 4 and the altos' bar 8 and tenors' bar 12 under the
    sopranos' words: `slur:` lines; verse 2's "Mi-nu" (bar 12's pickup) stands on verse 2's line, as printed; no page
    numbers (`no-page-numbers`).
- **Parts that looked stemless.** Rendered at 60–200 dpi, poppler drops MuseScore's thin stems (0.1 sp), so every
  song's exported parts seemed to print heads with no stems; at 300 dpi and more every stem is there. Read exported
  parts at 300 dpi or more before calling a stem missing.
- **A dynamic beside the words printed above the staff.** Song 25 prints "mf În" and "mf Tu," over the treble
  staff (bars 9 and 13): the dynamic on the sopranos' own words' line, to their left. MuseScore set it under those
  words, against the staff; `marks: 9 mf beside` places it on their line, as printed.
- **Song 26's second pass: two pages for one, and the altos' slurs.** The sheet holds five lines on one page; at the
  house size the last line went to a second page (`spatium: 1.2`). It slurs the altos' sixteenths under the
  sopranos' "u" and "ce" (bars 8 and 16) as well as the sopranos': `slur: Alto 8+3/8 +1/16` (the sixteenths start
  after the dotted quarter, at 3/8, not on the second beat).
- **Song 27's second pass: marks a beat off, triplets beamed, the texts' face and size.**
  - the sheet flags its triplets under their brackets (bars 5-7, 10, 12, 14, 26, 28): `flagged-triplets:`; it prints
    ş and ţ (`cedillas`) and no page number, in the parts too (`no-page-numbers`);
  - "în" (bar 3) is held over the sopranos' C-A♭ with no line and no slur: `în| _` with `unslurred: 3`;
  - dynamics and hairpins read beat by beat on a 300 dpi crop: the p of bars 4 and 20 stands on the last beat (the
    pickup "Sfin", "pâi"), the pp of bar 7 on its first, bar 5's crescendo in that bar, bar 13's decrescendo over its
    second half (not bar 12's), bars 2-3, 9, 10-11, 19 and 36's hairpins their printed lengths;
  - an accent over the sopranos' first chord of bar 27: `marks: 27 accent/Soprano` (`accent` placed as `tenuto`);
  - "Moderato religioso" and "dolce" in Arial at the sheet's size: `texts-font: Arial`, `texts-size: 14` (a new key;
    measure a text's width against the system's, ours and the sheet's).
- **Song 28's second pass: one stem where the sheet prints two, the refrain on its line, a part's borrowed words.**
  - bar 8's three A's are the tenors' and basses' in unison, printed on one head with both stems and the tenors'
    courtesy natural; assembled from one-voice files, the lower voice was hidden. `both-stems: 8` keeps both stems in
    that bar, and the tenors' bar is written in with `A3:8!`;
  - the refrain's start ("Ie-ho-va Ni-si! A-le-lu-ia şi Dum-ne", bars 8-10) stands on verse 3's line, as printed,
    and verse 1 resumes at "zeu" (bar 11);
  - the men's own words stand between the staves (`[Tenor above italic]`); their last "veci;" holds three eighths
    with no slur and no line (`veci;| _ _ _`, `unslurred: 20`); cedillas, and no page number (`no-page-numbers`);
  - the Alto part sang "Sa-tan cu" with the men and then the sopranos' "va fi le", losing "rând" under a slur: its run
    from bar 15 to the end fits the sopranos' words, so it took them. `part-words: Alto 15 Tenor` gives it the men's
    words in bar 15, where it moves with them.
- **Song 6's second pass: cedillas.** Note for note, word for word and mark for mark it matched; the sheet prints ţ
  and ş (ţii, Şi, cu-ră-ţi) where ours had comma letters: `cedillas`.
- **A new container without MuseScore.** MuseScore Studio 4.7.5 comes from Flathub (`org.musescore.MuseScore`; GitHub
  release downloads are refused in a session scoped to the project), run headless as `mscore`: `xvfb-run -a
  dbus-run-session -- flatpak run --filesystem=host --filesystem=/tmp --command=mscore org.musescore.MuseScore`, with
  the system bus started first (`mkdir -p /run/dbus && dbus-daemon --system --fork`).
- **Song 19's third pass: the texts' size, a line after the men's "dori."** The sheet sets "Andante Allegretto Vioi",
  "Cor mut cu A", "Bas", "Trio: …", "Tutti" and "Vioi" larger than the house's texts: `texts-size: 13` (measured
  against the sheet's system width; the tempo words alone run a little larger on the sheet). The men's "sla-vă şi
  splen-dori." (bar 72) draws no line over the eighths after it: `dori.| _ _ _`. Their "de" in bar 80 is one note,
  which MuseScore draws no line after (song 7, bar 123).
- **Song 39's second pass: a bracket on every triplet, the men's words between the staves in bars 4-5.** The sheet
  brackets its triplets beamed or not; MuseScore draws a bracket only over flagged notes: `triplet-brackets` (a new
  key, MuseScore's "always a bracket"). In bars 4-5 the sheet sets the men's "cân-ta-voi Lui," / "o voi cân-ta," above
  the bass staff, beside the women's verses, and their other words under it: those bars are a `[Tenor above italic]`
  block. No page number (`no-page-numbers`).
- **Song 56's second pass: the pencilled marks, the beams, the sheet's fonts and spellings.** Each a key of its own:
  - the pencilled "S+A", "TUTTI", "T+B" are printed where they stand (owner, 2026-12-11: "also the things written by
    hand"), as `text:` lines; a handwritten mark on a sheet is part of it, never left out;
  - the sheet beams a dotted eighth and its sixteenth, the sixteenths, and an eighth after them (bars 7, 13, 17, 34,
    39, 43), an eighth before them keeping its flag: `beamed-sixteenths`; the file's own `BeamMode no` on those notes
    goes too, or MuseScore still flags them;
  - elisions printed with an apostrophe ("e'un", "tă'ţi"), "drum;", a capital where a sentence starts mid-line
    ("În" in bars 12 and 38, "Şi" in bar 23) and the bold italic "UN DOR DE CER!": `respell:`, `@12 în=În` for one
    bar alone, `<i>` for the italics;
  - "pe__" in bar 43 has a line the file lacks: `lined: 43`;
  - the title "56" upright and "Dor de cer..." bold, larger (`title-name-bold`, `title-size: 28`), the credits small
    bold sans close under it (`credits-font: Arial bold`, `credits-size: 8`, `title-height: 11`), the words bold
    serif (`lyrics-font`), the footer bold italic at the left of the first page (`footer-first`, `footer-left`,
    `footer-font`, its `<b>` and `<i>` written into the style escaped, as MuseScore saves them: raw tags printed the
    markup);
  - "cresc.", f and "più f" printed on the lower staff too (bars 33, 36, 48).
- **Song 75's second pass: the pencilled corrections, the foot of the page, the breaths.** Each a key of its own:
  - the sheet's pencil crosses out the tenors' last quarter in bars 9 and 18 and writes the held note, tied: a
    pencilled correction is the sheet, entered as a `[Tenor notes]` block for those bars, the printed slur kept;
  - the sheet is a MuseScore print: "1 / 2" at the foot's outer corner of each page in the footer's plain face
    (`page-of-pages`; MuseScore sets `$P` in its bold serif page number style otherwise) and the choir's line on the
    second page alone (`footer-even`);
  - the tenors' breath commas in bars 13 and 30 stand on the lower staff alone (`breath lower`: a ` lower` after
    `breath` was read as the second staff's flag and drew the comma on both);
  - the title and credits in Times (`header-font`, `credits-font`), the bar numbers small upright Times, bar 1
    unnumbered;
  - the breath at bar 30 pushed bar 31 to a line of its own: the sheet sets its syllables closer (`lyrics-gap:
    0.75`, MuseScore's least room between syllables); `measureSpacing` under 1 broke every line instead.
- **Song 85's second pass: the clef with the 8 above, the number apart, the framed REFREN.** Each a key of its own:
  - the sheet prints the men's bass clef with the 8 above, the file's own clef: the builder's octave move turned it
    into a plain bass clef; `file-octaves` keeps the file's octaves and clef as printed;
  - "85" stands apart, bold grey sans, left of the centred serif name (`title-number-apart: -56 Arial 24`,
    `header-font`), the credits in Times;
  - "REFREN" in a box with round corners, bold Times (`framed: REFREN`); a text's size is scaled by the staff
    space, so 17 points print as the sheet's 14, and MuseScore's `frameRound` is in large units (1, not 8);
  - the refrain's words between the verses' lines, as the sheet sets them: `verse-line: 17-19 2, 22-37 2`;
  - the words bold (`lyrics-font: Arial bold`); the footer "Doamne, ce furtună !   1 / 2" with `$P / $n` in its line,
    the page numbers in the footer's plain face (MuseScore's page number style is bold serif) and no number in the
    header; the systems kept as close as the sheet's (`system-spread: 18`).
