# player-pace-and-settings: history, research and ports

Moved unchanged from [`../player-pace-and-settings.md`](../player-pace-and-settings.md); searched by heading.

## Source

- Owner, 2026-11-07: "research and look at all the resources and app examples and improve the other settings like
  the pace and the main player settings. what order should be how they are made, how should they be simplified and
  all other best practices … also the apple guidelines of making simple practical ui".

## Research

- Flowkey's tempo menu (`flowkey/09`): two short groups, "Learn at your own pace" (Wait Mode) and "Listen and play
  along" (50 % · 75 % · Original); nothing else.
- Chordify (001–022): Transpose · Capo · Simplify in a strip over the music, tempo · volume · loop in the
  transport, everything rarer under ⋯ (setlist, view settings, share, export, song information).
- Flat's Playback options (`flat-score-editor/05`): three rows, each a page.
- Apple HIG (Settings, Sheets, Popovers, Toggles, Segmented controls): show only what applies now; most used first;
  group related; one home per setting; good defaults; a switch for on/off, a segmented control for 2–5 choices;
  don't duplicate system controls (volume).

## Will build (canvas, phone and laptop)

- **Pace:** Wait mode · Interpret · Listen. Only Listen shows Speed, Count-in, Metronome (Wait mode waits, Interpret
  follows: none of them act). Loop's switch leaves Pace (the transport's Loop is its one home); while a loop is set,
  "LOOP BARS 5–8": Repeats · Between repeats · Speed up (Listen only).
- **Settings:** Song (Version · Transpose · Pedalling) first, then Keyboard (Keys Off · 3D · 2D, then only what that
  kind uses; Skin tone only while hands show), then Edit score · Export. The Volume row goes: the device's volume,
  and each hand's in Hands.

## The pedal (owner, 2026-11-07: "what is the purpose of this pedalling thing it is very weird")

- Before: Settings › Pedalling As marked · Off · Auto chose how _playback_ used the sustain pedal: the score's Ped.
  marks, none, or a pedal made per chord. A learner couldn't tell the three apart.
- Research: Synthesia, flowkey, Skoove, Simply Piano expose no pedal setting in their players; a connected MIDI
  keyboard's pedal simply sustains (Synthesia 0.7.1). Soundslice shows Ped. marks but its synth ignores them.
- Built (owner, "remove it"; 2026-12-04: "why on every score there is automatically a pedal … the score should be so
  how we imported or wrote it"): no pedal setting, and no pedal made for the learner. Playback pedals only where the
  score marks it, as Flat and Dorico play a score; a score with no marks has no pedal. The learner's own pedal (MIDI CC64, or the bar's
  Sustain held or latched) always sounds and is never graded. Ped. marks show on the score as engraved.

## The song's versions (owner, 2026-11-07: "make the song versions more understandable … why is it so important")

- Today: Version Original · Simple · Easy (`arrangePiece`): Original the chords as written; Simple each chord its
  plain triad (`simplifyChart`); Easy the tune over each chord's root (`easyChart`). "Simple" and "Easy" read alike,
  and the order runs hardest first.
- Why it matters: the same song at the learner's level (flowkey's Beginner · Intermediate · Pro arrangements,
  Chordify's Simplify).
- Will build: **Difficulty**: Easy · Medium · Original, easiest first, no explanation line (owner: "remove this
  weird explanation").

## The keyboard's own button (owner, 2026-11-07: "make the keyboard settings more accessible like in the toolbar at

the bottom as the most right button with proper icon")

- Will build: the transport's last button, **Keyboard** (Lucide Piano, the app's keyboard icon; on a phone the icon
  alone, on a laptop icon and word). It opens the Keyboard panel: Keys Off · 3D · 2D, then only what that kind uses
  (3D: Camera, Show hands, Skin tone while hands show; 2D: Note names, Finger numbers, Keys shown). The keyboard's
  rows leave Settings, which keeps the song (Difficulty · Transpose) and Edit score · Export.

## The Keyboard panel, by what matters (owner, 2026-11-07: "refactor them properly and how they should look and what

is most relevant")

- Will build: the choice of keyboard as three picture tiles, **Off · 3D · 2D** (Chordify's "Pick your view"), the
  chosen one outlined in orange; the panel's title names it, so no "Keys" label. Then only what changes that one:
  3D **Angle** Seat · Above, then for 3D and 2D alike **Keys** Song · 61 · 76 · 88 and **Note names**.
- Goes: **Finger numbers** (the standing ruling: no finger numbers on or under the keys); **Skin tone** to the app's
  Settings (set once, app-wide appearance).

## One home for a hand (owner, 2026-11-07: "I can disable the hand in the keyboard settings and also in the hands

settings right or left")

- Today: Keyboard › **Show hands** hid both 3D hands; Hands › a hand's switch takes that hand off the score, the keys,
  the sound and the 3D hand. Two controls over the same hands.
- Will build: **Show hands** goes. The 3D hands follow the Hands panel alone: an enabled hand is drawn, a dimmed hand
  fades, a switched-off hand is gone (Flowkey and Synthesia set hands in one place). Keys without hands is 2D.

## Keys: the learner's own piano (owner, 2026-11-07: "the piano range is not very understandable", then "I want the

range. but refactor more")

- Today: 2D had **Range** Song · All 88, a choice with no reason given.
- Will build: the row **Keys** Song · 61 · 76 · 88, the sizes pianos are sold in (Synthesia sets the keyboard to the
  learner's): Song (default) fits the song's notes with a key's margin; a number draws that piano, 61 C2–C7, 76 E1–G7,
  88 A0–C8.
- Owner, 2026-11-07: "I dont need this greyed piano not used keys": every key is drawn alike; no shading.
- Owner, 2026-11-07: "I dont need this note showing": no tab for notes past the chosen piano.

## Note names and Keys on the 3D piano too (owner, 2026-11-07: "I want to be able to show the notes and change size

also on the 3d piano")

- Will build: under 3D, after Angle, the same **Keys** and **Note names** rows as 2D, one setting each for both kinds.
- Keys on 3D: the camera frames the chosen piano instead of the song, as `frame()` already does for a range, without
  its least key size (the learner chose the size). The band is as tall as the keys need: a wider piano, a shorter band,
  the score moving up into the room left (Song keeps today's height).
- Note names on 3D: each C named on its key's front (C2, C3…), the notes being played named in bold, as on 2D. A name a
  hand covers is not drawn over the hand; names on keys narrower than 14 px are left out.

## Modes named for what happens (owner, 2026-11-07: "make more understandable and useful modes. look at all the

examples and research more")

- Today: Pace lists Wait mode · Interpret · Listen in one group. "Interpret" says nothing of what it does, and "Listen"
  hides that the learner plays along.
- Research: flowkey groups its menu "Learn at your own pace" (Wait Mode) and "Listen and play along" (50 % · 75 % ·
  Original). Synthesia: Melody Practice (waits) · Song Recital (keeps going) · Watch and Listen. Skoove: Listen · Learn
  (waits) · Play (in time). Piano Marvel: Practice (waits) · Assess (in time, scored). Every one splits _the music waits
  for you_ from _you keep up with the music_, and names each by what the learner does.
- Will build: Pace in two groups with headers, no other text:
  - **At your own pace:** **Wait for me** (`wait`: the music stops until the right notes), **Follow me** (`follow`: the
    music takes the learner's tempo).
  - **With the music:** **Play along** (`listen`: the music plays at the speed set).
  - The transport's Pace button names the mode the same way. Internal ids stay.

## Tempo for every mode that moves (owner, 2026-11-07: "make more understandable options, why only the play along has

these settings")

- Today: Speed · Count-in · Metronome showed only under Play along, though Follow me runs at a tempo too: it starts at
  the speed set and follows the learner within 40–200 % of it (`followTempo`).
- Will build: a **Tempo** group after the modes, for every mode: **Speed** (Follow me: **Starting speed**),
  **Count-in**, **Speed up each pass**, **Metronome** (in Follow me it ticks at the learner's tempo as it follows).

## Wait for me keeps its settings; the metronome is the learner's (owner, 2026-11-07: "why the wait for me doesn't have

the setting and why they disappear and also make the metronome customizable")

- Today (canvas v113): choosing Wait for me hid the whole Tempo group. The app's Wait mode does pace the other hand,
  the accompaniment and the rests at `tempo` (`features/practice`), so Speed matters there too.
- Ruling: a control that cannot act now is shown disabled, not hidden, so the panel keeps its shape between modes and
  the learner sees what another mode offers (Apple HIG: hidden controls make people wonder where they went; disable
  one that is temporarily unavailable).
- Will build:
  - **Wait for me:** Speed enabled; Count-in, Speed up each pass and Metronome dimmed (nothing keeps time while the
    music waits).
  - **Follow me:** Starting speed, Count-in and Metronome enabled; Speed up each pass dimmed (the learner sets the
    pace).
  - **Play along:** all enabled.
  - Metronome on shows a **Metronome** group: **Sound** Click · Beep · Drum; **Accents**, one dot a beat, a tap
    cycling Downbeat · Accent · Normal · Silent (default the first beat accented); **Clicks per beat** 1 · 2 · 3 · 4;
    **Volume**, a slider (70 %). These are the Metronome tool's own settings (`shared/lib` metronome sounds, beat
    levels, subdivisions), one implementation.

## The Sheet's own settings (found while checking)

- Today (canvas): tapping the Sheet pill while it showed turned pages ↔ line; it had no settings panel, though every
  other view's pill opens one.
- Will build: the showing Sheet's pill opens **Sheet**: **Layout** Page · Line; **Cursor** Off · By note · Smooth
  (default By note); **Follow the music** (on); **Your marks** (on).

## R37-1: what the app still has to port (audit of `main` b98aea88, 2026-11-07)

The app today: the transport's **Pace** popover (`PaceButton`: At your own pace Wait mode · Interpret, Listen and play
along at a speed, a Speed slider, Speed training), the bar's **Click** (`ClickButton`) and **Loop** (`LoopButton`, the
grips done in 40d8e643), the foot's **Hands** sheet (`HandsSheet`: Hands, Play the other hand), the gear's one
**Settings** sheet (`SettingsSheet` from `PlayerLayout` extras): Playback (Count-in Off · Audible · Silent, Pedal,
Metronome sound and beats › the Metronome tool, click volume, Speed training step), Hands (Skin, The other hand),
Score view (each view's fields, Cursor, Follow the music, Return to the playhead, Show on open, Annotations),
On-screen piano (`KeyboardSettingsFields`: key size, named keys, volume, pedals, chord names, marked notes, swipe),
Staves, Accompaniment (`PlayerSetup`: the Pattern list page, right and left hand figures, Chord size, Swing), then
the acts (Sections, Song information, Recordings, How did I play, Print, Tuner, Voice commands, Share link,
Export…) and Version · Transpose as foot tools.

| #   | Canvas ruling                                                                                                                                 | App today                                                                                       | Port                                                                                           |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| 1   | Practice menu, two tiles Wait · Play                                                                                                          | Pace: Wait mode · Interpret · Listen                                                            | rename; drop `follow` (Interpret); Listen becomes Play                                         |
| 2   | Tempo face: meter lights, − BPM + Tap                                                                                                         | Speed slider in %                                                                               | BPM stepper and Tap, the score's meter                                                         |
| 3   | Metronome Off · Count-in · On                                                                                                                 | Click button + Count-in Off · Audible · Silent                                                  | one three-way choice; Silent goes                                                              |
| 4   | Metronome sound › page (Wood block · Claves · Beep, Volume)                                                                                   | a link to the Metronome tool, click volume                                                      | its own page in Practice, the tool's sounds                                                    |
| 5   | Speed training                                                                                                                                | Speed training switch + step in Playback                                                        | stays as Loop's Speed up each pass                                                             |
| 6   | Loop group: Repeats · Between repeats · Speed up each pass                                                                                    | grips only                                                                                      | build the group, shown while a loop is set                                                     |
| 7   | No pedal setting                                                                                                                              | Playback › Pedal                                                                                | remove; the score's own marks only                                                             |
| 8   | Song gear: Arrangement (Level Beginner · Intermediate · Advanced) or Accompaniment (Pattern ›) as radio cards                                 | Version foot tool (Original · Simple · Easy) and an Accompaniment page                          | one radio group in the gear; Version tool goes                                                 |
| 9   | Pattern page: search, place chips, Sort and filter (Sort by, Level, Texture, Feel), folders, rows with roll, hands line, level, Listen, heart | a flat Listbox of patterns with its idea, From the chart, Own pattern › All patterns ›          | rebuild on `widgets/practice-library`'s parts; Texture and Feel added to Practice's filter too |
| 10  | No Voicing, no Swing, no hand-figure pages                                                                                                    | Chord size, Swing, RH and LH figure pages                                                       | remove from the Player (figures stay in Practice's pattern editor)                             |
| 11  | Transpose in the Song gear                                                                                                                    | foot tool                                                                                       | move                                                                                           |
| 12  | Hands menu: each hand's switch, Dim, volume                                                                                                   | Hands segmented, Play the other hand; The other hand in Settings                                | rebuild; one home                                                                              |
| 13  | No skin tone                                                                                                                                  | Hands › Skin                                                                                    | remove, one neutral hand                                                                       |
| 14  | Staves and their levels                                                                                                                       | Settings › Staves                                                                               | into Hands, beside each hand's volume                                                          |
| 15  | Keyboard button: Off · 3D · 2D, Angle Seat · Above, Keys Song · 61 · 76 · 88, Note names, Connect a piano ›, All piano settings ›             | Show the keyboard, the On-screen piano page inline                                              | a transport button and panel; key size, pedals, volume, swipe stay on the piano's page         |
| 16  | Each view's settings from its pill (Sheet: Layout, Show chips)                                                                                | Score view page with every view's fields                                                        | per-view panel                                                                                 |
| 17  | No cursor or scroll settings                                                                                                                  | Cursor, Follow the music, Return to the playhead                                                | remove; follow always, Back to the music pill                                                  |
| 18  | Show on open dropped                                                                                                                          | Show on open switch                                                                             | remove; `pt-views` opens the last view                                                         |
| 19  | No recording settings                                                                                                                         | `sound.recording`, `recordingSync`                                                              | remove; the recording plays a little under the piano                                           |
| 20  | Annotations                                                                                                                                   | Score view › Annotations                                                                        | not in the canvas: owner's call (below)                                                        |
| 21  | ··· acts                                                                                                                                      | Sections, Song information, Recordings, How did I play, Print, Tuner, Voice, Share link, Export | the canvas gear keeps Edit score · Export; the rest stay in ··· (owner's call)                 |

Stale lines in the rulings above, superseded later and to be read so: Song settings' "versions as tiles" and Placed's
"Accompaniment goes in Practice" gave way to the Arrangement · Accompaniment cards (row 8).

Ruled (owner, 2026-11-07: "i want the sections, the print, and share links to be ported. what else", then "remove
my recordings, my how did i do, voice commands"): the Song gear ends with **Sections ›** ·(removed, see the rulings), then **Edit score ›** ·
**Print ›** · **Share link ›** · **Export ›**. R37-1 removes from the Player, code and strings with them: My
recordings (`RecordingsSheet`, the Player's takes), How did I play (`FeedbackCard`, the take's verdicts on the score)
and Voice commands (`useVoiceCommands`, its act), with no home elsewhere. The score editor's Record (`record-take`) is
another thing and stays. **Annotations** become a Sheet Show chip, **Your annotations**, on by default (row 20;
owner: "ok"). **Tuner** leaves the Player (owner: "drop from the player"); it stays in Practice › Tools
and the Tools menu of Chords, Scales, Intervals, the Chord player and a lesson. **Song information** (owner: "i am not sure … we have
song overview page, should we refactor this?"): the Player's sheet (`SongInfo`: chord summary, the facts, the
recording's tuning, credits) repeats the song's page, so it goes, and the gear's first group is **Sections ›** ·
**Song page ›** (`/songs/$pieceId`). The song's page gains the one fact only the sheet had, **Tuning** (A n Hz, with
its tip), among its fact cards while the recording is not at 440 Hz. Confirmed (owner, 2026-11-07: "no song information"): `SongInfo` goes from the Player; the gear keeps **Song page ›**. Keyboard shortcuts stay on `?`. Drawings:
the canvas.

## Simple Pace, supersedes the three sections above (owner, 2026-11-07: "i don't like the mods titles and the tempo

settings, also i dont like the cursor settings ... make good and simple ui")

- Research: flowkey offers Wait mode and three speeds, and that is all. Soundslice keeps speed on the transport and
  puts count-in and its other metronome options inside the metronome's own menu; speeding up a little each pass
  ("speed training") belongs to the loop. None of these apps lets the learner choose a cursor style.
- Will build, Pace:
  - **Mode:** three tiles with an icon and one word each: **Wait** (`wait`), **Follow** (`follow`), **In time**
    (`listen`). No group headers. The transport's Pace button shows the same word, plus the speed when it is not 100 %.
  - One group: **Speed**, a slider from 40 to 120 % in steps of 5 with its value; **Count-in**, a switch;
    **Metronome**, a row showing On or Off that opens its own page. In Wait, Count-in and Metronome are dimmed.
  - **Loop bars a–b** (only while a loop is set): Repeats, Between repeats, and **Speed up each pass**, a switch
    adding 5 % a pass, dimmed outside In time.
  - **Metronome page** (Back to Pace): the Metronome switch, then Sound (Click · Beep · Drum), Accents (a dot per beat),
    Subdivision (Off · 8ths · Triplets · 16ths), Volume.
- Will build, Sheet: Layout (Page · Line), **Scroll with the music**. (Your marks later removed, see the rulings.) There is no Cursor setting: the
  cursor always moves note by note.
- Gone: the three-way Count-in (Off · Clicks · Silent), the Speed stepper, the ramp choice of +2/+5/+10 %, and Cursor.

## Two modes, Wait and Play (owner, 2026-11-07: "for me the in time and follow mode sounds the same or i don't

understand them")

- Both keep the music moving and differ only in who sets the tempo, so they become one mode with a switch.
- Will build: two tiles, **Wait** (`wait`) and **Play**. The group under them starts with **Follow my tempo**, a switch:
  on, Play is `follow`, so the music speeds up and slows down with the learner; off, it is `listen`, at the speed
  set. The switch is remembered when the learner goes to Wait and back, and is dimmed in Wait. The Pace button reads
  Wait · Play · Play, following you.

## No Follow; the tempo is the metronome's (owner, 2026-11-07: "no follow my tempo, the tempo can be set from

metronome")

- Follow mode is dropped (the app's `follow` mode and `followTempo` go in R37-1).
- Will build, Pace: the **Wait** and **Play** tiles, then one group: **Count-in** (a switch, dimmed in Wait) and
  **Metronome**, a row reading "Off · 80 BPM" that opens the Metronome page. The Pace button reads Wait or Play, plus
  the tempo when it is not the song's.
- Metronome page: **Tempo**, a slider from 40 to 120 % of the song's tempo, shown in BPM (the speed every mode plays
  at, Wait included for rests and the other hand), and the **Metronome** switch (dimmed in Wait). Below them: Sound,
  Accents, Subdivision and Volume.

## The metronome one tap away (owner, 2026-11-07: "refactor the metronome settings and make it easier to enable")

- Supersedes the Metronome page above. Will build, Pace's group under the tiles, in order:
  - **Metronome:** a switch, dimmed in Wait.
  - **Tempo:** the BPM slider.
  - **Count-in:** a switch, dimmed in Wait.
  - **Sound and accents:** a row showing the sound, which opens a page (Back to Pace) holding Sound, Accents,
    Subdivision and Volume.
- (owner, 2026-11-07: "it is not understandable what subdivision is") The row is **Clicks per beat**, 1 · 2 · 3 · 4
  (the metronome's `none` · `8ths` · `triplets` · `16ths`).
- (owner, 2026-11-07: "but does this make sense?") No: playing several clicks per beat and setting a level for each
  beat are drills for the Practice Metronome tool. Piano apps give the player's metronome one click a beat (flowkey,
  Simply Piano). The Player's page becomes **Metronome sound** (reached from Pace's **Sound** row, which shows the
  sound): **Sound** Click · Beep · Drum; **Accent the first beat**, a switch (on); **Volume**. Clicks per beat and the
  per-beat accent dots are dropped from the Player. The Metronome tool keeps both.

## Pace in a musician's order (owner, 2026-11-07: "the order in the settings doesn't make sense and how the count in

is related to this and how it behaves while the metronome is disabled ... look also at the example")

- References: Flat's recording bar has one Metronome control (♩ = 84 and a switch) and Start countdown beside it.
  Soundslice keeps count-in inside the metronome's menu (1, 2 or 3 bars; at the start, before each loop, or both).
- Ruling: the tempo comes first because everything plays at it. The metronome and the count-in are one sound, so they
  share one group: Count-in plays the metronome's clicks before the music starts, **whether or not the metronome is
  on**. Sound, accent and volume therefore apply to both, and they dim only when both are off. Before each repeat of
  a loop, the count-in is the loop's **Between repeats: Count-in**.
- Will build, Pace, replacing the Sound page:
  1. **Wait · Play**, the tiles.
  2. **Tempo**, the BPM slider, its own group (Wait included: the rests and the other hand play at it).
  3. **Metronome**, a group: **Metronome** (switch, off); **Count-in** Off · 1 bar · 2 bars (1 bar); **Sound** Click ·
     Beep · Drum; **Accent the first beat** (on); **Volume**. In Wait the group is dimmed, because nothing keeps time.
  4. **Loop bars a–b**, while a loop is set.

## The Player's metronome is the Metronome tool's (owner, 2026-11-07: "but the tempo belongs to the metronome and i

still don't like the metronome settings")

- Reference: the owner's own ruling for the Metronome tool (feedback log): a large BPM with steps, Tap tempo, sound,
  beats as squares, and one engine for the tool page, the Player and the quick metronome. The Player shows a compact
  form of the same controls (`pages/metronome` TempoSteps, `features/metronome` BeatSquares).
- Will build, Pace after the Wait · Play tiles, one group with no header:
  1. **Metronome**, a switch (off; dimmed in Wait).
  2. The tempo: **−** (1 BPM slower), the BPM large with "BPM" under it, **+**, **Tap** (sets the tempo from the
     learner's taps). It works in Wait too: the rests and the other hand play at it.
  3. **Beats**: one square for each beat of the bar, numbered. A tap cycles Accent (filled) · Normal · Silent
     (dashed); by default beat 1 is accented.
  4. **Count-in**: Off · 1 bar · 2 bars (dimmed in Wait). It plays the metronome's clicks whether or not the
     metronome is on.
  5. **Sound**: Click · Beep · Drum. 6. **Volume**.
- Gone: the Tempo slider and the "Accent the first beat" switch, which the Beats squares replace.

## Metronome by relevance, its beats from the score (owner, 2026-11-07: "i don't like how the time signature or

beats are chosen and the sound and the count in and how are they ordered for the relevance. research more")

- Research:
  - Flat's metronome is one control by the Play button with three modes: **Count-in** (it plays only before
    playback, Flat's default), **Always on** and **Off**.
  - MuseScore's count-in plays one full bar of the time signature where playback starts, filling a pickup bar.
  - Score players take the beats from the notation; none asks the learner for a meter.
  - The sound is a preference that is set once.
- Ruling: in the Player the meter and its accent come from the score (beat 1 accented, the bar's own beats), so
  nothing is chosen. Count-in and the metronome are one control with three states. The order follows how often each
  is touched: tempo, then the metronome's mode, then volume, then sound.
- Will build, Pace after the Wait · Play tiles, one group:
  1. **Tempo**: − · the BPM large · + · Tap (it works in Wait).
  2. **Metronome**: Off · **Count-in** (one bar before playing, the default) · Always (dimmed in Wait).
  3. **Volume** (dimmed when Off or in Wait).
  4. **Metronome sound ›**, a link row to its one home, the Metronome tool's settings (Click · Beep · Drum).
- Gone from the Player: the Beats squares, the Count-in bars choice, the Sound choice, the separate on/off switch.
  Before each repeat of a loop, the count-in is still the loop's "Between repeats: Count-in".

## Independent settings, none disabled by another (owner, 2026-11-07: "now it is not understandable how the

metronome is enabled and in what mode and why it is disabled in the wait mode ... research how a feature can disable
another feature or how it shouldn't and how each feature relates to another")

- Principles:
  - **Modes cause slips.** A setting whose meaning changes with another state is a mode, and people err when they
    cannot see which mode is on (NN/g, Modes in user interfaces). An Off · Count-in · Always control is a three-state
    mode in which "on" is hidden inside a word.
  - **Disabled controls explain nothing.** They look usable, do nothing and give no reason (NN/g, Why disabled buttons
    hurt UX; USWDS research, 2023: keep controls enabled and give feedback). Disable a control only when it truly
    cannot work, and then say why where the learner can see it.
  - **Dependencies are shown by structure.** A child setting sits under the parent it depends on (Apple HIG,
    Toggles: a primary switch with subordinate ones). Two settings that do not depend on each other are siblings.
  - **Orthogonality.** Each control does one thing in every mode. Combinations are made by the learner, never
    implied by the app.
- Ruling, how the pieces relate: the metronome and the count-in are parts of the music, so they behave like the
  music in every mode. In Play they keep the tempo. In Wait the clicks go on while the music moves, at the tempo, and
  stop when it stops to wait for the learner, as the accompaniment does. Nothing in Pace disables anything else. Both
  play the same click, so the click's volume and sound are named for the click and apply to both.
- Will build, Pace after the Wait · Play tiles, one group:
  1. **Tempo**: − · the BPM large · + · Tap.
  2. **Metronome**, a switch (off): clicks with the music.
  3. **Count-in**, a switch (on): one bar of clicks before the music starts.
  4. **Click volume**. 5. **Click sound ›**, a link to its home in the Metronome tool.
  - In a loop, **Between repeats** offers None · Count-in · Rest, and **Speed up each pass** works in both modes.

## One Metronome group, sounds that work (owner, 2026-11-07: "but now the metronome sounds don't work and the names

don't work for the other sounds")

- Fault: Click sound was a link that led nowhere, and the canvas played one fixed tone whatever the sound and volume.
  "Click volume" and "Click sound" also named one of the three sounds as the whole.
- Will build: under the Wait · Play tiles, a **Metronome** group holding everything the metronome does, so the
  header names the device and each row says when or how it sounds:
  1. The tempo: − · BPM · + · Tap.
  2. **While playing**, a switch (off): clicks with the music.
  3. **Count-in**, a switch (on): one bar of clicks before the music starts.
  4. **Sound**: Click · Beep · Drum. Choosing one plays it once.
  5. **Volume**.
- Both the clicks and the count-in sound with the chosen sound at the chosen volume, the first beat higher. Canvas
  check: a choice plays its sound (square, sine, noise), and while playing Drum is heard for the count-in and every
  beat.

## A professional metronome (owner, 2026-11-07: "still not good and make professional names ... research now how a

metronome should look and what options should it have")

- Research:
  - **Logic Pro:** "Click while playing" turns the metronome on in playback, and the count-in can be the only click.
    Volume and Tone (a short click up to a wood block or claves).
  - **Dorico:** a Click page with Count-in in bars (1 bar by default) and the sounds click, beep and wood block.
  - **Metronome apps** (Soundbrenner, Pro Metronome): the face shows the bar's beats lighting in time, the accented
    first beat larger, the tempo large with tap tempo. The deeper options sit behind it.
  - **Tempo markings** (Largo … Presto) name the tempo in the musician's term.
- Names (UX copy, the musician's term winning): **Click while playing** (Logic), **Count-in** with **1 bar** ·
  **2 bars** (Dorico), sounds named for the instruments they imitate: **Wood block** · **Claves** · **Beep**.
- Will build, the Metronome group:
  1. **The face**: the score's meter (3/4) and a light for each beat of the bar (beat 1 larger), lighting in time
     while playing. Under it: − · the BPM large with "BPM · Andante" · + · **Tap**.
  2. **Click while playing**, a switch (off).
  3. **Count-in**: Off · 1 bar · 2 bars (1 bar).
  4. **Sound**: Wood block · Claves · Beep (Wood block). Choosing one plays it.
  5. **Volume**.
- The meter and accent come from the score. Tempo markings: Largo < 60, Larghetto < 66, Adagio < 76,
  Andante < 108, Moderato < 120, Allegro < 156, Vivace < 176, else Presto.
- In the app the sounds are recorded samples (VCSL, CC0): a wood block, claves and an electronic beep.

## References from sheet-music players, not recording software (owner, 2026-11-07: "but use examples for music and

sheets and not for recording")

- **forScore:** each score keeps its own BPM and time signature, used whenever it is opened. BPM by + and −, a wheel
  or two taps. Count In for a set number of measures. The metronome can be heard, seen or both.
- **MuseScore** (Play panel): **Play metronome** and **Count-in** are separate toggles. The count-in is one measure,
  with extra beats to fill a pickup bar.
- **Soundslice:** the count-in is in the metronome menu, 1, 2 or 3 bars, before playback and before each loop.
- **Flat:** the metronome beside Play.
- Changes from the section above: the switch is **Play metronome** (MuseScore's name, replacing Logic's "Click while
  playing"). When the tempo differs from the score's, a **Score tempo: 80 BPM** button under it brings it back
  (forScore keeps the score's own tempo). The face's beat lights are the metronome seen, the switch the metronome
  heard. Count-in stays Off · 1 bar · 2 bars (Soundslice, forScore). Sound stays Wood block · Claves · Beep. forScore
  plays a tick and a tock, which the learner can replace. Which sounds the other players offer was not found.

## Versions chosen like the modes (owner, 2026-11-07: "make the versions switch like the mods switch")

- Will build: the song's versions in Settings are the same tile control as Pace's Wait · Play: three tiles, each an
  icon and a word, **Easy** (one bar), **Medium** (two bars), **Original** (three bars), the chosen one outlined.
  There is no "Difficulty" label, because the tiles say it. One component serves both (`tiles`). Transpose follows in
  its own group.

## Open from research

From r61 `research-player-songs.md` (removed; `git show f7e9ef0b9:.scratch/r61/plan/research-player-songs.md`), §1 item 16:

16. **Loop with nothing chosen: keep it, and check it.**
    - **Research:** Flat PLAYER §1.5: "Without a selection the loop covers the bar at the cursor" [exact]; shortcut L [exact].
    - **Today:** the shortcut "Loop the bar, or remove the loop" (`en/player.ts:409`) matches.
    - **Change:** none. Keep it, and check in the browser that the transport's Loop button without a range loops the bar at the cursor, as the shortcut does.

## Decided against

From r61 `research-player-songs.md` (removed; `git show f7e9ef0b9:.scratch/r61/plan/research-player-songs.md`), §1 items 17 and 18 and §3:

17. **The count-in and the speed trainer already match the references: keep them.**
    - **Research:**
      - Flat §1.2: count-in is 1 bar, from the start bar's meter, scaled by speed [exact].
      - Dorico §1.1: count-in 1 bar [exact].
      - Chordio §3: 1 bar at "tempo × speed%", playback starting "on downbeat" [exact].
    - **Today:**
      - `shared/lib/schedule/grid.ts:77-88` counts one bar of the meter before `fromTick`, on the first pass only, at the pass tempo.
      - Speed training climbs `speedStep` (2/5/10 %, `types.ts:87`) each pass, up to 100 % (`features/practice/speed.ts:77-81`).
    - **Change:** none. Do not add Metronaut's two-bar count-in (Flat uses 2 bars only for Live MIDI takes).

18. **Wait-mode feedback on the score: matched notes inked, the awaited ones marked.** [cosmetic, lowest]
    - **Research:** Chordio §3 step 6: expected notes blue, matched green, wrong flashes red for 0.32 s [exact]. TAKEAWAYS #10: "matched / expected" pill [inferred].
    - **Today:** the keyboard labels a received key "✓" (`features/practice/marks.ts:36-38`). Whether the score marks received notes was not checked in code. Verify in the browser before changing anything.
    - **Checked (loop round 61):** the awaited heads are lit on the score in their hand's colour, since the Player's
      playhead stands at the awaited group in Wait mode and lights its heads (`SheetOverlay.tsx` passes `lights` to
      `Playhead.tsx`, which marks `soundingHeads`); a received key carries its ✓ on the piano (`marks.ts`), where the
      hands and eyes are. **No change:** a second received mark on the score would say the same thing twice, and the
      line "Not {{note}}" already answers a wrong key.

### 3. Rejected

Research items that conflict with a ruling, with the ruling quoted.

- **Interpret / AI Tempo, Magic Performing, Training / AI Feedback, Listening as separate modes** (Metronaut PRACTICE §4.2, Tiny Instrument "chase the notes / falling notes", Chordio Play with the Band).
  - Ruling: "Modes are Wait and Play only, no Follow, no group titles."
- **Live timing colours (early orange, on time teal, late blue), practice zones over the score, a "How did I play" run in Play mode** (Metronaut §7.1–7.3, Scale Runner "beat indicator").
  - Ruling: "No My recordings, no How did I play, no Voice commands, anywhere."
  - Timing is judged only on takes (Songs item 10), which the song page shows.
- **Cursor modes (None / Beats / Continuous / Detected events), scroll anticipation in beats, page vs continuous scroll** (Metronaut SETTINGS §4.2, SCORE_RENDERING §4–5, TAKEAWAYS #23–24).
  - Ruling: "No cursor or scrolling settings at all, neither a switch nor choices (rejected twice)."
- **Visual or Audible countdown, or Short / Long countdown** (Metronaut METRONOME §4).
  - Ruling: "The metronome is Flat's: one Off · Count-in · On choice under the tempo".
  - Player item 12 removes the dead `'visual'`.
- **Downbeat accent and subdivision settings, beat squares in the Player** (Metronaut TAKEAWAYS #19, Dorico click pitches).
  - Ruling: "The meter and accents come from the score: no beat squares, no subdivision in the Player."
- **Tempo as a percentage slider snapping to 100 %, tortoise and hare** (Metronaut METRONOME §5, TAKEAWAYS #21).
  - Ruling: "The tempo belongs to the metronome, in BPM with − + Tap and its marking, Score tempo to go back."
- **Rhythm game / tap pad, voice commands, audio or video recording, recordings list, Tuner and A4 tuning reference in the Player** (Metronaut §4.5, §12, §13; UI §8.1 `rec`, `tap_rhythm`).
  - Ruling: "The Player keeps Sections, Print and Share link. No My recordings, no How did I play, no Voice commands, anywhere; no Tuner in the Player."
- **Sustain-pedal dimming of keys (Subtle / Strong), "Play repeats" switch, Dorico pedal timings as settings** (Chordio TAKEAWAYS #27, Dorico §3).
  - Ruling: "No pedal setting: 'remove it'. Playback pedals as marked or automatically."
- **Study notes / Markdown panel beside the score, piece info in the Player** (Chordio §3 "Study notes", TAKEAWAYS #24).
  - Ruling: "No Song information and no Song page row in the Player."
- **"Choose your version" sheet before playing** (Metronaut UI §7, piece preview).
  - Ruling: "No ask-on-open, no skin tone (one neutral hand), no resume-following setting."
- **Named swing presets A–F, voicing and swing in the Song gear** (Chordio TAKEAWAYS #14).
  - Ruling: "No Voicing or Swing; the accompaniment is not in Practice."
- **"Hear the other hand", "Play the left hand → app plays the right"** (Metronaut §4.3).
  - Ruling: "Hear the other hand, Player settings › Hands and the other hand's Hide are gone: the volume and Dim say it all, in one home."
- **Latency, metronome volume and MIDI rows in the Player's sheets** (Metronaut SETTINGS §4.2–4.3).
  - Rulings: "One gear per screen … Settings never scattered over four menus". CLAUDE.md: each preference has one home (MIDI devices).
- **Finger numbers or note names under the keys, a piano roll** (Metronaut TAKEAWAYS #27, Tiny Instrument falling notes).
  - Ruling: "i don't want finger number under the keyboard and no piano roll yet".

From r63 `research-takeaways.md` (removed; `git show f7e9ef0b9:.scratch/r63/plan/research-takeaways.md`):

- Tiny Instrument 13 (falling notes, strictness): ruled out in r61.

Espressivo, Rubato, Balance and Final gap now restart the playing pass when changed, as Swing and the metronome do
(they were missing from the transport's effect, so a change waited for the next Play). 2026-12-11.
