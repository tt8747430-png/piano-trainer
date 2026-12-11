# Score editor: Audio and playback

The reasoning and history behind the rulings in [`../score-editor.md`](../score-editor.md), moved there unchanged on 2026-12-10; searched by heading, read for the item in hand.

### R74, Audio in Playback options; Song the song's page; Version history

- **R74, Audio in Playback options; Song the song's page; Version history** (owner, 2026-11-26: "i dont like that we have the audio in the menu and not in the playback options, and fix all such issues"; "there are no version history … the song option really has only the versions and no the other things, refactor all"). Why each: Audio is how Play sounds, so it heads Playback options as Flat's Audio playback (005); the song's key, credits, recordings and its sharing, export and print belong to the song, so they are its page's rows under its versions (the laptop's name menu and Song panel together); Version history is Flat's menu row (083), the laptop editor's History in a phone page; ☰ keeps only the places.

### Audio with click (2026-12-09)

Flat's changelog (Oct 26, 2026): the metronome click can be included in MP3/WAV exports. Export gains Audio with click
(.wav) after Audio (.wav), in the laptop's Export submenu and the phone's Export sheet alike: the same render, the
metronome's clicks scheduled in (`exportAudio(audio, music, click)`). A second row, not a switch, as Export is a list of
files. Canvas v1076.

### Repeats after D.C. and D.S. (2026-12-09)

Flat's changelog (Nov 13, 2026): a Playback section in Audio with repeats after D.C./D.S.; Sibelius and MuseScore
call it "Play repeats on D.C./D.S.". Playback options gains Repeats after D.C. and D.S. under Play repeats, off by
default, in the Player and the editor on both sizes. Off, a D.C. or D.S. plays each repeated passage once and takes its
last ending, as the convention; on, the repeats and their endings play again (`playOrder(bars, again)`). App-wide
(`playback.repeatsAfterJump`, home: the Player); it shows and acts while Play repeats is off too, and then changes
nothing, as no setting hides another. Canvas v1075.

### Replay and half speed in the Player (low) (built 2026-12-09)

**Research.** Sibelius's Replay (⌥Space: play again from where playback last started) and Play at half speed
(⇧Space), Reference p.594–595, p.831 (`TAKEAWAYS.md` 3). Neither key was taken in the Player.
**Built.** In the Player, ⌥Space plays again from where the learner last pressed Play, stopping first if it plays;
⇧Space listens from the caret at half the song's tempo (the Listen speed shows it, 50 for a song at 100), and stops
when pressed again. Both are in the Player's shortcuts list.

### Half mute (low) (built 2026-12-09)

**Research.** Sibelius's mixer mutes a staff in two steps, half muted then muted (Reference p.614, p.621;
`TAKEAWAYS.md` 4), so a learner can play along with a part kept quietly in the ear.
**Built.** A part's Mute in Audio cycles Half mute, Mute, then sound again: half muted it plays at half its level, the
button sand with the one-wave speaker (aria-pressed mixed), its name saying what the next press does (Half mute Upper
staff, Mute Upper staff, Unmute Upper staff). The Player's address keeps it (`staves=uhs1`), as it keeps a muted part.
The canvas draws the same cycle in Audio and the Volume popover.

### Low-CPU playback (built 2026-12-10)

Playback options ends in Low-CPU playback, off (owner, 2026-12-09: "such exuses are not correct"; the spec had said
the sampler had no costly mode), as Flat's Audio options' "Low-CPU playback" (`FLAT_PLAYER_AND_PIANO.md` §1.10,
default false, kept per learner) and Sibelius's "Use convolution reverb (sounds better, uses more CPU)": on, the
convolution reverb leaves the live sound, so the Room plays dry while the switch holds; an audio export keeps the
Room. The reverb is now joined to the output only while a Room is chosen, so Off costs nothing either. Saved as
`playback.lowCpu` (home: the Player), on both sizes' Playback options. Boards: PlayerDesk, PlayerApp, Editor,
EditorDraft, EditorLaptop, EditorDraftLaptop.

### Replay in the editor (built 2026-12-10)

Sibelius's Replay (⌥Space, Ref p.595): the editor plays again from where Play last started, the caret put back there,
whether it is playing or stopped, as the Player's ⌥Space already does; before anything has played it is Play. Listed
in Shortcuts under Play. `use-score-editor.ts` (`replay`, `startedAt`), `use-editor-shortcut-list.ts`.

### Test sound (built 2026-12-10)

Each staff's card in Audio › Volume gains a Play button before S, "Test sound of Upper staff", as Sibelius's Mixer
Test sound (Ref p.614; `PIANO_TRAINER_VS_SIBELIUS.md` §3): it plays C, E, G and C an octave up from that staff's
register (middle C, or the C below for the lower staff) at the staff's level, the master and its pan, so a level or
a pan is heard at once without playing the song. A recording's card has none: it is already a sound to hear.

### Scrub (built 2026-12-10)

Sibelius's Scrub (Play › Transport, `[` and `]`, its step play; `SHORTCUTS.md` 488–489) steps the playback line and
sounds what is under it. The Player's ← and → already do this, stepping a beat and sounding it. In the editor, where
the arrows move the caret in silence and `[` `]` are Dorico's accent and staccato, ⌘⌥] and ⌘⌥[ step the caret to the next or
previous beat of any staff and sound every staff there, as the Player's step does (`beatGroupSounds`); held, they
repeat. They rest while the song plays. Keyboard shortcuts lists them after Play.

### Gap after final barlines (built 2026-12-10)

Playback options gains Gap after final barlines after Repeats after D.C. and D.S., a stepper of seconds (0 to 10 by
0.5, 2 s at first), as Sibelius's Performance option (Ref p.644; `PLAYBACK.md` §8): play pauses that long before the
bar after each final barline that is not the song's last, the playhead waiting with it, and no note is lengthened by
the pause (a note's end is read before the gap, its start after). Sibelius's "Also play gaps after section ends"
waits for sections of their own: a song's movements (Dorico's flows, `notation.md` › Movements) each end in a final barline, so
the gap already falls between them. One app-wide preference (`playback.finalGap`), in the Player and the editor.

### All notes off (built 2026-12-10)

Playback options ends in All notes off, with ⇧⌥O beside it on a laptop, after Sibelius's All Notes Off (Play ›
Transport, ⇧O, which is Dorico's Ornaments popover in the editor; `PIANO_TRAINER_VS_SIBELIUS.md` §3: "kills hanging notes"): it stops play, lifts every key still held
(a stuck MIDI note, the typing piano) and every pedal down, and says "All notes off" in a toast. The Player and the
editor share it through the band (`features/all-notes-off`); ⇧⌥O works anywhere on either screen, the typing piano
ignoring modified keys.

### Live tempo's options (built 2026-12-10)

A second card under Play live tempo holds Sibelius's Live Tempo Options (`sibelius/playback-and-midi/PLAYBACK.md`
§6.2), saved with the song's live tempo and kept by Clear: Count-in (on: a bar of taps, each a click, the first
accented, sets the starting tempo, and the music sounds from the next tap; the toast says "Tap a bar in, then each
beat"), Beat multiples (on: a tap well under three quarters of the beat is a subdivision, by 2 in simple time and 3
in compound, one over 1.6 beats is two beats), and Sensitivity, Smooth to Follow in tens (50: each tap moves the
tempo half the way to what it measured; Smooth is a tenth of the way, Follow all of it). Tap points, after Count-in, says
how much music each tap sounds, Beat · Half bar · Bar (Sibelius's Frequency of tap points, §6.3: every beat, every
half-bar, the start of every bar); playback waits at each point for the next tap, as Sibelius's tap points do, and
the count-in is a bar of points, two at least. Record and Clear follow the card, so the options are set before the
take.

### Live tempo's graph (built 2026-12-10)

Once a live tempo is kept, its card shows it under Play live tempo, as Sibelius's Live Tempo Display (Play › Live
Tempo › Display; `sibelius/playback-and-midi/PLAYBACK.md` §6.1): a line of the tempo each tapped beat took, over the
written tempo as a dashed line, the bars as hairlines, the written tempo and the reach either side on the value axis
(a multiple of 4 beyond the furthest beat), the first, middle and last bar numbered. It sits in the Audio panel, not
over the top staff, because Page and Panorama both show it there and the panel is where the tempo is recorded.
Sibelius's Calibrate is not built: the owner's ruling deleted Calibrate timing from the MIDI settings (2026-11-26),
and the tempo is read from the gaps between taps, which a steady delay leaves unchanged. Tap points stay in the plan.

### Live tempo (built 2026-12-10)

Audio holds Live tempo after Tuning, as Sibelius's Play › Live Tempo (`sibelius/playback-and-midi/PLAYBACK.md` §6):
Play live tempo (a switch, grey until a tempo is kept), then Record and Clear. Record turns into Stop; Space taps
each beat from the song's start and the beat sounds at once at the tempo of the last two taps, so the music follows
the hand as Sibelius's orchestra does; Esc or Stop keeps it ("Live tempo kept · bars 1–8", Undo). The taps become a
tempo per beat, held after the last tap to the end (Sibelius keeps the last tempo), kept with the song
(`pt-pieces`' `liveTempo`, by song, read when present, so no saved song is set aside), and played in the Player and
the editor while the switch is on, over the tempo marks and rubato (Sibelius: the performance wins). Clear goes at
once with Undo. Not built from Sibelius's: Calibrate, Tap Points and the Display graph.

### Pan per part (built 2026-12-10)

Audio › Volume gives each staff's card a Pan row under its level (owner, 2026-12-09: "add features from the musescore
dorico flat sibelius"), as MuseScore's Mixer, Dorico's Mixer and Sibelius's Mixer pan each instrument: "Pan" in 13
soft, a range from L 100 to R 100 in steps of 10, its value (C, L 30, R 30) in a 40-wide tabular label at the end, as
the board's `_APAN` (`kit.py`). The setting is the song-wide `sound.pans` (a staff to −100…100, Settings' sound,
home: the Player), the Recording's card has none. Playing, each note goes through a StereoPannerNode for its staff's
pan (`pannerOf` in `web-audio.ts`, one per value per context, before the output); Flat's own player pans with the
same node (`FLAT_PLAYER_AND_PIANO.md`, the legacy engine's `StereoPanner`). The audio export is left centred.
Boards: AUDPANEL on EditorLaptop, EditorDraftLaptop, Editor, EditorDraft, PlayerDesk, PlayerApp.

### Play on pass (built 2026-12-09)

Barlines and repeats ends in Play on pass ▾ (owner, 2026-12-09: "add features from the musescore dorico flat
sibelius"), as Sibelius's Inspector › Playback › Play on pass and Dorico's Play on pass: a popover of passes 1 to 8 for
the chosen notes, each pressed while they sound on that pass; the ▾ key is pressed while any chosen note leaves a pass
out, and the last pass cannot be taken away. The notes keep `passes` in their marks (the saved word `pass:1+3`, absent
when every pass plays), MusicXML's `time-only`. The arrangement counts each written bar's passes as the repeats unfold
and leaves a note out where it does not play; with Play repeats off every bar is its first pass. The score prints the
note as written.

### Playback as Sibelius plays it (medium) (built 2026-12-09)

**Research.** Sibelius's playback (`sibelius/piano-trainer-comparison/TAKEAWAYS.md` 1, 2, 9, 10; Reference p.638–646).
**Built.**

- A fermata holds every staff: the time under it is stretched 1.5 times, not only its own note.
- rit. and accel. go to their word's own tempo over two beats: molto rit. 50 %, rit. and rall. 75 %, poco rit. 90 %,
  poco accel. 110 %, accel. and string. 133 %, molto accel. 150 %; Tempo's words gain poco rit., molto rit.,
  poco accel. and molto accel. (en, ru).
- An appoggiatura plays on the beat, taking half of its note (two thirds of a dotted one); an acciaccatura stays
  before the beat.
- Metric emphasis, Sibelius's Light: a bar's downbeat 8 % louder, its other strong beats 4 %, off-beats 4 % softer.
