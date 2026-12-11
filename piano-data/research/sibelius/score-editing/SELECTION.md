# Sibelius 26.8 — selection model on the score

Every way to select something in the score, what each selection colour means, and what you can do with each kind of selection.

**Sources and tags**
- **exact (Ref p.N):** stated in the *Sibelius Reference Guide 2026.8*. N is the PDF page marker in `scratchpad/sibelius/text/Sibelius Reference.txt`. The printed page number is N − 56: printed p.148 is marker p.204.
- **exact (bin):** a UI string or menu resource ID read from `/Applications/Sibelius.app/Contents/MacOS/Sibelius` with `strings`.
- **inferred:** my reading of the above. The reason is given each time.

Shortcuts are given for Mac: Cmd = ⌘ and Option = ⌥. On Windows Cmd becomes Ctrl and Option becomes Alt. Ref p.770–780 (marker 826–836) has both columns.
Related folders: ribbon and dialog layouts are in `../ui-flow/`, and the full shortcut list is there too. Preferences are in `../preferences/`.

---

## 1. The three kinds of selection (exact, Ref p.204)

| Kind | How it looks | Contents | Mainly used for |
|---|---|---|---|
| **Single selection** | The object is drawn in a selection colour (§2) | One object | Editing that object |
| **Multiple selection** | Each object is coloured. There is **no box**. | Several separate objects | Non-note objects: deleting several articulations or texts, multicopying a row of dynamics (Ref p.206) |
| **Passage selection** (staff passage) | Translucent **light-blue box** | A "rectangle" of music: a time range × a set of staves. The staves can be non-adjacent, and the range can run across systems and pages. | Notes, chords and rests: copy, transpose, delete, arrange (Ref p.206) |
| **System passage** | Translucent **purple box**. The tutorial calls it a "purple double-box" (Tutorials, line 2939). | A passage on **all** staves, which also includes system objects | Bar-structure operations: deleting bars, insert-copying bars, deleting multirests |

Things that behave differently depending on the kind of selection (exact):
- **Delete.** On a staff passage, Delete clears the contents to bar rests. On a **system passage** it deletes the **bars themselves** (Ref p.208).
- **Copy with Option-click.** A normal passage **overwrites** the destination. A passage of bars selected with Cmd (a system passage) is **inserted** (Ref p.208).
- **Copy to another staff.** A passage selection always overwrites the destination music. A multiple selection (for example, the result of a filter) is **added** to the music already there (Ref p.354).
- **Filters.** Running a filter on a passage turns it into a multiple selection. The blue box disappears and only the matching objects stay coloured (Ref p.354).

## 2. Selection colours (exact, Ref p.204, p.297, p.353, p.812)

| What is selected | Colour |
|---|---|
| Note or staff-attached text/line in **voice 1** | dark blue |
| … in **voice 2** | green |
| … in **voice 3** | orange |
| … in **voice 4** | pink |
| An object in **more than one voice / all voices** (staff text or line in several voices, clefs, symbols, instrument changes) | light blue |
| **System object** (title, tempo, rehearsal mark, time/key signature, system lines such as 1st/2nd endings and rit./accel.) | purple |
| Staff passage box | translucent light blue |
| System passage box | translucent purple |
| Hidden object while it is selected | pale version of its colour. It is drawn in light grey when deselected, if View > Invisibles > Hidden Objects is on (Ref p.267). |
| Hidden in the score but visible in a part, with Differences in Parts on | orange (visible version). The hidden version turns pale orange when selected (Ref p.268). |
| Object that Magnetic Layout could not resolve | **red** (when View > Magnetic Layout > Collisions is on) (Ref p.717) |
| Magnetic Layout's original position of a moved object | grey ghost, shown while the object is selected (Ref p.716) |
| Members of a magnetic group | light-blue **dashed line** behind the group (Ref p.718) |
| Selected system right-end handle | purple (Ref p.232) |
| Note-input caret and mouse pointer in note input | the colour of the current voice (Ref p.300–301) |
| Keypad voice buttons | Voice 1 blue · 2 green · 3 orange · 4 pink · All light blue (Ref p.297) |

The voice colours can be changed in Preferences > Accessibility > Color Preset (Ref p.812). That preference is covered in `../preferences/`.

## 3. Mouse selection gestures

| Gesture | Result | Source |
|---|---|---|
| Click a note or object | Single selection. Clicking a note **plays it**. | exact Ref p.204 |
| Click a note of a chord | Selects that notehead only. The status bar shows its pitch. | exact Ref p.204–205 |
| **Click an empty part of a bar** | Selects that bar on that one staff as a passage (blue box) | exact Ref p.207 |
| **Double-click an empty part of a bar** | Selects that staff for the whole **system** | exact Ref p.207, p.833 |
| **Triple-click an empty part of a bar** | Selects that staff for the **whole score**. Used for deleting an instrument's music or seeing every attachment on a staff. | exact Ref p.207, p.736 |
| **Cmd-click / Cmd-double-click / Cmd-triple-click** an empty part of a bar | The same three ranges, but as a **system passage** (purple). Cmd-triple-click is the same as Select All. | exact Ref p.207–208, p.833 |
| Click a note/rest, then **Shift-click** another note/rest | Passage from one corner to the other corner. Clicking an empty part of the bar snaps the edge to the start or end of that bar. | exact Ref p.206 |
| After a single, double or triple click, **Shift-click another staff** | Adds every staff in between | exact Ref p.207 |
| **Cmd-click a staff** while a passage is selected | Adds a non-adjacent staff to the passage, or removes one already in it | exact Ref p.206 |
| Start with **Cmd-click on a blank part of a bar**, then Cmd-click notes on other staves | Builds a system passage | exact Ref p.207 |
| **Cmd-click an object** while a single or multiple selection exists | Adds it to the multiple selection. Cmd-clicking again removes it. Cmd-clicking several notes of one chord plays all the selected notes. | exact Ref p.205 |
| **Shift-drag (Windows) / Cmd-drag (Mac) on blank paper** | Marquee or lasso box (light grey). It gives a multiple selection, or a passage if the box spans a whole staff. Starting above the top staff and ending below the bottom staff gives a passage. | exact Ref p.206–207, p.834 |
| Plain drag on paper | **Moves the paper** (scrolls) by default. Preferences > Mouse > "To drag the paper (instead of making a selection box)" can be set to Hold Shift/Cmd and drag, so that a plain drag draws the marquee instead. | exact Ref p.187, p.206 |
| **Double-click a notehead** | Selects all notes in the chord. Same as Select More. | exact Ref p.834 |
| Double-click text | Starts **editing** the text instead of extending the selection | exact Ref p.829 |
| Click outside the selection (margin, between staves) | Clears the selection | exact Ref p.207 |
| Click the arrow button at the top left of the Keypad | Clears the selection and leaves note input | exact Ref p.207, p.300 |
| Click a landmark in the Timeline | Scrolls to it and flashes an animated outline. This is navigation; inferred that it does not select. | exact Ref p.808 |
| Select a staff or passage, then click the top half of **Focus on Staves** | Only the selected staves are shown | exact Ref p.714 |

Selection changes are recorded in **Undo/Redo**, so Undo restores the previous selection (exact Ref p.207).

## 4. Keyboard selection and navigation (exact, Ref p.205, p.832–834)

### 4.1 Moving a single selection
| Keys (Mac) | Result |
|---|---|
| **Tab** with nothing selected | Selects the first object on the top staff of the page |
| **Tab / Shift-Tab** | Next or previous object on the staff, of **any** type. Use this when a mouse click keeps catching a neighbouring object (Ref p.205). |
| **← / →** | Previous or next note, chord or rest. Each note or chord is auditioned as it is reached (with a chord note selected, all notes of that chord **in that voice** are played). |
| **Cmd+← / Cmd+→** | Start of the previous or next bar |
| **⌥+↑ / ⌥+↓** | Next higher or lower note **within the chord**, then any tremolo on the stem, then the **stem-end handle**, then the nearest **articulation**. Only the selected note is played. |
| **⌥+⇧+↑ / ⌥+⇧+↓** | Highest or lowest note in the **next used voice** on the same staff (voices that are not present are skipped) |
| **Cmd+⌥+↓ / Cmd+⌥+↑** | Highest pitch or rest in the lowest voice on the **staff below**, or lowest pitch in the highest voice on the **staff above**. Hidden staves are skipped. If nothing is at that rhythmic position, the nearest earlier item in the bar is chosen. |
| **⌥+← / ⌥+→** | Steps through the **parts of a note or chord**, left to right: arpeggio line → scoop/plop → accidental → notehead → rhythm dot → fall/doit → tie left end → tie → tie right end. On a **line or slur** it steps through left end, mid-point and whole line. |
| Home > Edit > Find (Cmd+F), then Find Next (Cmd+G) | Moves a single selection to each match in turn (§7) |
| **Shift+Home / Shift+End** | Scrolls the view to the selection start or end. This is view only. |

### 4.2 Building and extending passages
| Keys (Mac) | Result |
|---|---|
| **⇧+← / ⇧+→** | Extends the passage by one note or rest |
| **Cmd+⇧+← / Cmd+⇧+→** | Extends the passage by one bar |
| **⇧+↑ / ⇧+↓** | Adds the staff above or below |
| **Cmd+⇧+Home / Cmd+⇧+End** | Extends to the start or end of the score |
| **⌥+⇧+A** — Home > Select > **System Passage** | Converts the current passage into a system passage |
| **Cmd+⌥+A** — Home > Select > **Bars…** dialog | Selects a numbered bar range. The option **Make system selection** turns the result into a system passage (Ref p.206). |
| **Cmd+A** — Home > Select > **All** | System passage over the whole score |
| **Cmd+⇧+A** — Home > Select > **More** | Widens the selection by context: **note of a chord → the whole chord**; **note, rest or whole chord → the whole bar**; **text object → every similar text in the same style on the same staff in that system** (a row of lyrics, chord symbols, fingerings or expressions); **bar number → every bar number along the system**; **barline → all barlines** (Ref p.206, p.730, p.736) |
| **⌥+G** — Home > Clipboard > **Select Graphic** | Rectangle marquee for exporting graphics (Ref p.834; exporting is covered in `../ui-flow/`) |
| **Esc** (Mac: also Cmd+.) — Home > Select > **None** | Clears the selection. During note input the first Esc ends input. |

### 4.3 Moving the note-input caret (only while the caret is shown; see NOTE_INPUT.md)
| Keys | Result |
|---|---|
| ← / → | Moves the caret between beats or notes (with Pitch-before-duration, or the *Move caret with arrow keys* preference) |
| Cmd+← / Cmd+→ | Caret to the previous or next bar |
| Cmd+⌥+↑ / Cmd+⌥+↓ | Caret to the staff above or below (Ref p.303, p.334) |

## 5. The Home > Select group (exact, Ref p.204–208, p.261–266, p.834; menu IDs exact bin)

| Control | Shortcut (Mac) | What it does |
|---|---|---|
| **All** | Cmd+A | Whole-score system passage |
| **None** | Esc | Deselects |
| **More** | Cmd+⇧+A | Context widening (see §4.2) |
| **System Passage** | ⌥+⇧+A | Turns a passage into a system passage |
| **Bars…** | Cmd+⌥+A | Dialog: bar range, plus the **Make system selection** checkbox |
| **Filters** ▸ (drop-down textual gallery with a category bar at the top) | — | Quick filters (§6.1) |
| **Advanced Filter** | Cmd+⌥+⇧+F | Dialog (§6.2) |
| Home > Clipboard > **Select Graphic** | ⌥+G | Graphic marquee |
| Home > Edit > **Find** / **Find Next** | Cmd+F / Cmd+G | Dialog that matches one object at a time |

## 6. Filters

### 6.1 Quick filters: Home > Select > Filters, by category (exact, Ref p.261–262)
How a filter works: select a passage (or press Cmd+A), then choose a filter. The current selection is narrowed down to the matching objects. A second filter narrows it further (an AND). Filters for system objects need a system selection.

| Category | Filter | Selects | Shortcut (Mac) |
|---|---|---|---|
| Text | Bar Numbers | bar numbers and bar-number changes | — |
| Text | Chord Symbols | chord symbols, legacy ones included | — |
| Text | Comments | sticky-note comments | — |
| Text | **Dynamics** | all Expression text **and hairpins** | ⌥+⇧+D |
| Text | Expression Text | Expression style only | — |
| Text | Lyrics | all lyrics | — |
| Text | Page Number Changes | page-number changes | — |
| Text | Rehearsal Marks | rehearsal marks | — |
| Text | Staff Text | every staff text style (Technique, Expression, Plain, Boxed…) | — |
| Text | System Text | every system text style (Tempo, Plain system…). Needs a system selection. | — |
| Text | Technique Text | Technique style | — |
| Lines | Hairpins | hairpin lines | — |
| Lines | Pedal Lines | all keyboard pedal lines | — |
| Lines | Non-Tied Notes | single notes and the first note of a tied chain (listed under Lines in the manual) | — |
| Lines | Slurs | magnetic and non-magnetic slurs | — |
| Lines | Ties | ties | — |
| Notes and Chords | Grace Notes | acciaccaturas, appoggiaturas, stemless grace notes | — |
| Notes and Chords | Notes and Chords | notes and chords with their accidentals and articulations, but no text | — |
| Notes and Chords | Rests | rests only | — |
| Notes and Chords | Tuplets | tuplet brackets and numbers (for hiding, showing or resetting) | — |
| Notes in Chords (**For Copying**) | Top Note · 2nd Note · 3rd Note · Bottom Note | that notehead (counting down from the top), all voices. Top/Bottom also take single notes. **Tuplet brackets are included**, so a paste keeps the durations right. | — |
| Notes in Chords (For Copying) | Top / 2nd / 3rd / Bottom Note **or Single Notes** | that notehead from chords plus single notes, giving a continuous line | Cmd+⌥+1 / 2 / 3 / ⇧B (Ref p.834 lists Cmd+⌥+⇧+B for Bottom) |
| Notes in Chords (**For Deletion**) | same set | same, but **tuplet brackets are excluded** so deleting does not remove whole tuplets | — |
| Voices | Voice 1 / 2 / 3 / 4 | everything in that voice, **including** objects shared with other voices | Cmd+⌥+⇧+1 / 2 / 3 / 4 |
| Voices | Voice 1 / 2 / 3 / 4 **Only** | only objects belonging solely to that voice. Use this for deleting. | — |
| Players | Player 1 / Player 2 (For Deletion) | splits a 2-player staff into separate parts (Ref p.262, p.775 extraction) | — |
| Other | Hidden Objects | every hidden object | — |
| Other | Instrument Changes | instrument changes | — |
| Other | Repeat Bars | 1-, 2- and 4-bar repeats | — |
| Other | Symbols | symbols, plus system symbols if the selection is a system selection | — |

The binary's track-filter menu resource also lists the voice and player filters by ID: `IDM_TRACKFILTER_VOICE2…4`, `IDM_TRACKFILTER_PLAYER1/2`, `IDM_TRACKFILTER_ACTIVE` (exact bin).

**Pressing Delete twice on a filtered voice** (exact Ref p.263): the first Delete turns the notes into rests, the second deletes those rests.

### 6.2 Advanced Filter dialog: Home > Select > Advanced (exact, Ref p.263–265)
**Left side, general settings**
| Field | Values / meaning |
|---|---|
| Find in | **Selection** / **Whole score**. You only get this choice when something was selected first; with nothing selected it always uses the whole score. |
| View (list) | Chooses which of the 6 pages appears on the right |
| Object types | Each page has a **Find** checkbox. Only pages with Find switched on take part, and at least one must be on. |
| Voice 1 / 2 / 3 / 4 | Which voices are filtered. Default: all 4. |
| Reset | Restores the defaults |
| **Select** / **Deselect** | Adds the matching objects to the selection, or removes them from it |

**Notes and Chords page**
| Field | Options |
|---|---|
| Normal notes / Grace notes | Normal means non-grace notes, cue-size included |
| Tuplets | Include tuplet brackets. Switch it **on** for copying, **off** for deleting. When *deselecting* chord notes, the rule is reversed. |
| Notes/chords with | **at least / at most / exactly** *n* noteheads |
| Note in chord | Top note / 2nd from Top / 3rd from Top / Bottom Note |
| Notehead type | Any / Specific (useful for percussion) |
| Pitch | Any / Single pitch (+ octave) / All pitches between; **Sounding** or **Written** (default: Any sounding). Enharmonic spellings count as different, so to catch both F♯4 and G♭4 use "All pitches between". |
| Note values | Any / Single duration / All note values between. You can type values on the numeric keypad. Ties are ignored, so each tied note counts separately. |
| Position in bar | Any / Specific position (an empty value means the downbeat), with options **Plus multiples** or **Plus multiple and note value** |
| Articulations | Any / **Any of the selected** / **All selected required** |

**Rests and Bar Rests page:** the same duration and position options, plus **Find bar rests**.
**Text page:** a word to match; **Case sensitive** (off by default, so matching ignores case); a list of text styles (click to toggle each); **All** / **None** buttons. System styles need the whole score or a system selection.
**Lines page:** pick line types, or **All lines**. The same system-selection rule applies.
**Clefs page:** clef **changes** only (the initial clefs can't be selected), or **All clefs**.
**Symbols page:** one staff or system symbol, or **All symbols**.

Combining conditions (exact Ref p.265–266):
- **AND:** set several fields in one run, or run the filter again on what it returned.
- **OR:** not supported directly. Run each filter separately and apply the edit after each one.

### 6.3 Find: Home > Edit > Find (Cmd+F) and Find Next (Cmd+G) (exact, Ref p.266)
- The dialog is the same as Advanced Filter, but it selects **one match at a time**.
- Search order: the top staff from the start of the score to the end, then the next staff down, and so on.
- At the end of the score it asks whether to wrap around to the top.
- If nothing matches, a message is shown.
- Text find & replace is not built in. It is the plug-in Text > Plug-ins > Find and Replace Text, covered in `../plugins/`.

## 7. Esc behaviour (exact, Ref p.207, p.305, p.358, p.829, p.831)
| Context | Esc does |
|---|---|
| Something selected | Clears the selection (Mac also accepts Cmd+.) |
| Note input caret visible | Ends note input; **N** does the same |
| Editing text | Stops editing and leaves the text object selected (inferred from the shortcut table "Stop editing: Esc"; that the object stays selected is my assumption) |
| Typing text during note input | Returns to note input |
| Inspector has focus | Cancels the current edit and clears the Inspector |
| Playback | Stops playback |
| Zoom tool | Leaves zoom-tool mode |
| Dialog | Cancel |

## 8. What each selection allows

| Operation | Single | Multiple | Staff passage | System passage | Source |
|---|---|---|---|---|---|
| Drag with the mouse | ✓ (snaps to rhythmic positions or staves, re-attaches) | ✓ | staff: dragging moves the **staff spacing** (see DRAG_INTERACTIONS.md) | — | Ref p.204, p.712 |
| Arrow keys ↑/↓ | note → diatonic transpose; object → nudge | nudge or transpose all | diatonic transpose of all notes | same | Ref p.208 |
| Cmd+↑/↓ | octave / large nudge | same | octave transpose | same | Ref p.208 |
| ⌥+↑/↓ on a bar or staff selection | — | — | moves the staff and the staves below it (spacing) | — | Ref p.712 |
| Delete | note → rest; object → deleted | deletes each object | contents → bar rests; other attached objects are deleted too | **deletes the bars** | Ref p.208, p.255 |
| Option-click copy | copies the object to the click point | copies, keeping relative positions | copies, overwriting | copies and **inserts** bars | Ref p.208 |
| R (Repeat) | repeats it to the right | ✓ | repeats the passage to the right | ✓ | Ref p.209 |
| Paste onto a passage | multicopy: one copy at the start of the passage on **each staff** | multicopy of a row, keeping relative distances | fills the destination with **whole copies**, horizontally and vertically, overwriting (hidden staves too) | ✓ | Ref p.208–209 |
| Keypad buttons (duration, accidental, articulation, tie) | edits the note | edits all selected notes | edits all notes in the passage (articulations from Keypad layouts 1 and 4) | ✓ | Ref p.208, p.302 |
| Keys 1–9 / ⇧1–9 | adds an interval above / below | ✓ | adds the interval to every note (e.g. octave doubling) | ✓ | Ref p.208 |
| Voice ⌥1–4 | moves the note to that voice | ✓ | merges voices into that one | ✓ | Ref p.354 |
| Shift-V | — | — | swaps voices 1 and 2 | ✓ | Ref p.355 |
| Transpose ⇧T | ✓ | ✓ | ✓ | ✓. Key signatures are transposed only with a system passage or the whole score. | Ref p.331–332 |
| P / Y + Space | play from the selection / move the playback line there | ✓ | ✓ | ✓ | Ref p.208 |
| Hide (Cmd+⇧+H), Color (Cmd+J), Inspector (Cmd+⇧+I), Reset Position/Design | ✓ | ✓ | applies to everything inside | ✓ | Ref p.259, p.266, p.268, p.735 |
| Arrange (Cmd+⇧+V), plug-ins | — | — | ✓ | ✓ | Ref p.208 |
| Reset Note Spacing (Cmd+⇧+N), ⌥⇧←/→ spacing | single note: nudges that note | — | condenses or expands the passage | ✓ | Ref p.208, p.747 |
| Layout: Lock Format, Make Into System/Page, Hide Empty Staves, Focus on Staves | — | — | ✓ | ✓ | Ref p.733–734 |
| Breaks (Return / Cmd+Return) | on a **selected barline** | on several Cmd-clicked barlines | — | — | Ref p.726, p.730 |
| Inspector title | "Edit Note", "Edit Text", "Edit System Text" | "Edit Multiple Selection" | "Edit Passage" | "Edit Passage" | Ref p.268 |
| Bars panel in the Inspector (breaks, Split multirest, Gap before bar, staff size) | barline | — | bar selected so that it shows the blue box | ✓ | Ref p.273 |

## 9. Status-bar read-outs that follow the selection (exact, Ref p.65)
From left to right:
1. Page *n* of *N*
2. Number of bars
3. Instrument of the selection
4. Range of the selection
5. Timecode of the selection
6. Pitches of the selected notes (or of the first chord of a passage)
7. Harmony of the selected notes, shown as a **chord symbol**
8. Operation description ("Edit Passage", "Edit Text"…)
9. Concert or transposing pitch
10. Whether Focus on Staves is on
11. **Magnetic Layout state of the selected objects**
12. Font and size of the selected text

## 10. Takeaways for Piano Trainer (inferred)
1. Have three selection kinds with distinct visuals: a single item coloured by its voice, a multiple selection with no box, and a passage box. Add a separate "system passage" kind for whole-bar operations (Delete removes bars; paste inserts).
2. Clicking empty staff space selects a bar; double-click selects the system; triple-click selects the whole staff. Holding Cmd makes the same three clicks select all staves.
3. Notes keep their voice colour when selected; objects in several voices are light blue; system objects are purple.
4. Keyboard navigation: arrows move between notes; Alt+↑/↓ moves through the notes of a chord and on to the stem and articulation; Cmd+Alt+↑/↓ jumps to the next staff (the RH↔LH jump on a piano grand staff); Alt+←/→ steps through the parts of a note.
5. Filters are a pipeline: each filter narrows the current selection. "For Copying" and "For Deletion" variants differ only in whether tuplet brackets are included.
