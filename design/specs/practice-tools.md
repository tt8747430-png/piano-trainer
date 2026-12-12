# R39-12 · The Tools, redesigned: Metronome, Tuner, Chord finder, Circle of fifths

Premium here means each tool is one instrument on one screen, its reading large enough to see from the piano bench, its
settings behind its own gear, as Soundbrenner's metronome and a hardware tuner are.

## The rulings as they stand

- "Metronome: BPM large with −10 −1 +1 +10, a slider, Tap tempo, sound and meter, one Play, beats as squares; beats you
  set (accent, normal, silent), any meter, subdivisions, recorded sounds; one engine for the page, the Player and the
  quick metronome."
- Every Practice page has its own settings (a gear); a key is the root grid; a choice with its own list opens a page
  (Speed trainer ›, Silent bars ›); no explanation line under a control (an ⓘ at most).
- The Tools menu in the bar stays (`widgets/tools-sheet`); these are the tools' own pages.

- Tuner (canvas 180, ported): Back · Tuner, no gear; the note, its distance in words and Hz over an arc gauge ±50 cents; Reference pitch stepped in one group; no floating bar.
- Chord finder (canvas 181, ported): keys at the top; the name with what it is in words ("C major 7th, 1st inversion"), its numeral in the key it is spelled in as one picker ("Imaj7 in C major ⌃", the one home of that key: the settings no longer repeat Spelled in), the notes as tiles with degrees; Also read as · Played · In these keys · In these scales (every scale holding three or more notes played, from `suggester-2`'s scale finder, built 2026-12-11; a sheet of scale rows to the Scales page); floating Clear · Play · Chords; settings behind the gear (Connect a piano among them).
- Circle of fifths (canvas 182; loop round 58, owner 2026-11-16: "duplicate content", "the page has one focus"): Back · Circle of fifths, no gear or ⓘ; the wheel large and alone, centred on both sizes, majors outside, relative minors inside, no signatures or second spellings on it, the key and its neighbours lit; the key's name and signature ("G major", "1 sharp") in the wheel's empty centre. No "relative E minor" line and no chord tiles: the wheel lights both, and Scales and keys holds the key's chords with their keys drawn. One floating bar Play the chords (honey) · Scales, centred on the wheel.

## Today

`src/pages/metronome`, `tuner`, `chord-finder`, `circle-of-fifths`; strings `practice.ts` `metronome`, `tools`,
`chordFinder`. Metronome: the tempo between round buttons, squares, a slider, Rhythm selects, Practice aids as toggles
with ⓘ, a floating Play over them. Tuner: one line saying the microphone is unavailable, the reference pitch below.
Chord finder: four icons in the bar, a card with Try a chord. Circle: the wheel with tiny labels, a line under it
.

## Will build (canvas rows 11 to 14)

Metronome: the tempo large with −10 −1 +1 +10 and its mark (Allegro); slider and Tap tempo; the beats as squares, each
tapped round Accent · Beat · Silent and lit as it plays; Rhythm (Time signature ›, a sheet of 2/4 … 12/8 and Other…;
Sound ›), Subdivision None · 8ths · Triplets · 16ths · Swing; Practice aids Speed trainer › and Silent bars ›, each
with its state; one Start/Stop at the foot. Settings: Click sound, Volume, Count-in, Flash the screen on the beat.
Tuner: a gauge −50 to +50 cents with the in-tune band, the note large (A4), In tune · Flat · Sharp, cents · Hz; the
keys show the note heard; without the microphone, The Tuner listens and Allow the microphone; Reference pitch A4 = 440
Hz − + (its settings on a phone, beside the gauge on a laptop).
Chord finder: Spelled in C major ▾ (root grid); the chord large (Cmaj7/E) with Play, its name in words and its numeral;
its notes with degrees, the bass marked; Also read as; Played (the last chords with numerals); In these keys; Clear the
keys and Open in Chords above the keys. Empty: Play or tap a chord with Try a chord. Settings: Connect a piano,
Remember the chords played, All piano settings.
Circle of fifths: majors outside with their signatures, minors inside; a tap chooses a key, its neighbours lit; the
key, its signature, relative minor, its neighbours, the diatonic chords marked by role, Open in Scales and keys.

## Sources

Soundbrenner Metronome (beats you set, subdivisions), Chordify's metronome; a chromatic tuner's cents gauge
(Peterson, TonalEnergy); the app's chord finder strings; `circle-of-fifths` in `practice.ts`.

## Ported: the Metronome (canvas 179, loop 2026-11-14)

- Back · Metronome as glass; no gear (Flash, Count-in and Volume have no engine or home here; the click's volume lives in the Player's sound).
- `TempoSteps` as the board's `TEMPO`: "Allegro · BPM" over the number (72px, 120 on a laptop, bold, −3%), −10 −1 +1 +10 as filled pills 52×44; the old ⓘ tip went.
- The kit's slider as the board's: a 4px track in the line colour, the ink fill, a 28px white thumb with a soft shadow, app-wide.
- The kit's `Stepper` as the board's `STEPPER`: − value + in one white capsule with a hairline ring, app-wide.
- `GroupRows`, `GroupRow`, `GroupLink`, `ChoiceList` (new, the board's `GROUP` and lists): Time signature stepped in place; Subdivision, Sound, Speed trainer and Silent bars each a value and › opening its sheet.
- Tool pages' phone grid sized `minmax(0, 1fr)`, so a wide row no longer widens the page.

## References (2026-11-08)

The reference apps each page was refactored to, in the calm language (owner: "refactor them properly and look at
the example apps and websites"):

- Metronome: Soundbrenner (accent markers you tap through), Pro Metronome.
- Tuner: Pano Tuner and Cleartune (note, needle, cents, Hz, adjustable A4).
- Circle of fifths: muted.io (the circle, then signature, diatonic chords).
