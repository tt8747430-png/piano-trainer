# Sibelius 26.8 — direct manipulation: every drag on the score

This lists every drag the Reference documents. For each drag it gives what moves, which axes are allowed, what snaps, the modifier keys, the keyboard equivalent and its step size, the live feedback, how it interacts with Undo, and how to reset it.
The owner's example is covered first in §2: dragging the lower piano staff away from the upper one.

**Citations and tags.** "Ref p.N" uses the PDF page marker of `Sibelius Reference.txt`. The printed page number is N − 56.
Each row is tagged:
- **E** — exact, stated in the manual.
- **E-pref** — exact value read from the local preferences file `~/Library/Preferences/com.avid.sibelius.plist`. These are key names and values only.
- **I** — inferred, with the reason given.
- **ND** — the manual doesn't document it.

Shortcuts are for Mac: ⌘ is Cmd, ⌥ is Option, ⇧ is Shift. Windows uses Ctrl for ⌘ and Alt for ⌥.
More detail lives in the sibling files: note parts in `NOTE_ANATOMY_EDITING.md`, every object in `EDITING_BY_OBJECT.md`, text and chord symbols in `TEXT_AND_CHORD_SYMBOLS.md`, layout in `LAYOUT_ON_SCORE.md`. Engraving defaults are in `../engraving/`.

---

## 0. Rules that apply to every drag

| # | Rule | Tag / source |
|---|---|---|
| D0.1 | You drag the selection. Click an object and keep the button down to drag it. A plain drag on blank paper **scrolls the paper**. To draw a selection marquee instead, drag with ⌘ held. Preferences > Mouse > "To drag the paper (instead of making a selection box)" swaps the two: **Drag** (default) or **Hold Shift and drag** / **Hold Command and drag**. | E Ref p.187, p.206 |
| D0.2 | A drag only starts once the pointer passes the **Mouse drag threshold**. This is set in Appearance > Design and Position > **Default Positions** > *Moving Object*, separately for text styles and for lines. A larger value makes objects "stickier". It is a **global preference**, not stored in the score. | E Ref p.754 |
| D0.3 | Stored values (E-pref): `DefaultPositions` holds **83 per-object entries**. 76 of them are `Threshold=(48,48) Step=(1,1) LargeStep=(32,32)`. The others are: #2 `Threshold=(96,128)`, #5 `(8,32)`, #8 and #10 `(64,192)`, #9 `(128,192)`, #24 `(80,24)`, and #40 `Threshold=(16,32) Step=(4,32) LargeStep=(16,48)`. The numeric indexes are not named in the file. | E-pref |
| D0.4 | **Units (I):** Sibelius measures spacing in **1/32 of a space** (E Ref p.749), and the shortcut table says the large step is "1 space by default" (E Ref p.833). So the common entry decodes as: arrow step **1/32 space**, ⌘+arrow step **1 space** (32/32), drag threshold **1.5 spaces** on both axes (48/32). | I (units from Ref p.749, p.833) |
| D0.5 | While dragging you can add modifiers. Click, keep the button down, *then* press the modifier: | E Ref p.204–205 |
| | • **⇧-drag** locks the movement to the direction you first moved. | |
| | • **⌥-drag** moves the object **without moving its attachment point**. | |
| | • **⌘-drag** turns Magnetic Layout off for that object while ⌘ is held. The object follows the pointer exactly and springs back to its avoided position when you release ⌘. | |
| | You can combine them, e.g. ⇧⌥ locks the direction and keeps the attachment. **They do not work on notes.** | |
| D0.6 | **Attachment.** An ordinary drag re-attaches the object to new rhythmic positions along the staff. Dragging it far enough to touch another staff re-attaches it to that staff, and the attachment arrow jumps to show this. To move an object a long way without re-attaching it, use ⌥-drag. | E Ref p.204, p.737 |
| D0.7 | **Live feedback while dragging:** | E Ref p.716–718, p.736, p.811 |
| | • Magnetic objects **snap to non-colliding positions** rather than following the pointer. | |
| | • The **Magnetic Layout original position** shows as a grey ghost while the object is selected (needs View > Magnetic Layout > Original Positions). | |
| | • Grouped objects show a **light-blue dashed line**. Dragging an object out of the group's alignment band removes it from the group, and the dashed line disappears. | |
| | • A **dashed grey attachment arrow** points to the staff and rhythmic position the object is attached to (View > Invisibles > Attachment Lines). | |
| | • In parts, this arrow turns **red, more intensely the further** the object is dragged from its attachment. | |
| D0.8 | Objects that Magnetic Layout can't resolve are coloured **red** (needs View > Magnetic Layout > Collisions). | E Ref p.717 |
| D0.9 | **Handles.** Selecting an object shows its handles as small squares; a selected handle is a small blue box. To see handles all the time, use View > Invisibles > **Handles**; they are drawn light grey, for example on stems, slurs, barlines and the right end of a system. ⌥+←/→ moves between the handles of the selected object. | E Ref p.416, p.426, p.811 |
| D0.10 | **Undo.** Mouse drag actions are in the Undo/Redo history (⌘Z, ⌘Y, ⌘⇧Z Undo History), but they are excluded from **Redo-as-repeat-last-action**. One drag = one undo step. | E Ref p.70 (exclusion); I (granularity: the manual lists operations one at a time) |
| D0.11 | **Pointer feedback.** The pointer changes colour when it is "loaded" with an object to place, and in note input it shows the voice colour (dark blue for voice 1). The Keypad edge shows opposing arrows when you hover to resize it. Cursor shapes for drags on the score are **ND**. | E Ref p.300, p.416, p.299 |
| D0.12 | **Reset.** Appearance > Design and Position: | E Ref p.735 |
| | • **Reset Position** (⌘⇧P) puts back where the object is. | |
| | • **Reset Design** (⌘⇧D) puts back its shape or appearance: slur and tie curvature, graphic scale, text formatting, hidden beams and flags, deleted system-text instances. | |
| | • **Reset Note Spacing** (⌘⇧N) puts back horizontal note spacing, and also clefs, key and time signatures, and special barlines selected as a system passage (Ref p.755). | |
| | • In parts: **Reset to Score Position** (⌘⌥⇧P) and **Reset to Score Design** (⌘⌥⇧D). | |
| D0.13 | **In dynamic parts** a drag only changes the X/Y offset. The **attachment never changes in a part**; to re-attach an object, move it in the full score. Moved objects show orange (View > Invisibles > Differences in Parts). | E Ref p.737, p.268 |
| D0.14 | **Auto-Optimize (staff spacing)** is not triggered by manual staff drags or ⌥/⌥⇧ arrow staff moves. Your manual spacing is kept. | E Ref p.712 |

## 1. Arrow-key equivalents (all exact unless tagged)

| Target | Small step | Large step | Source |
|---|---|---|---|
| Any object (text, line end, symbol, handle) | ←→↑↓ = "Arrows move". Default value is ND in the manual; 1/32 space per E-pref/I. | ⌘+arrows = "Command-arrows move", **1 space by default** | E Ref p.754, p.833 |
| Snap while moving | — | ⇧-drag "snapping to good positions while moving" (the shortcut table lists ⇧-drag for this) | E Ref p.833 |
| Staff (normal move) | ⌥↑/⌥↓ | ⌘⌥↑/↓ (1 space by default) | E Ref p.712, p.833 |
| Staff (independent move) | ⌥⇧↑/↓ | ⌘⌥⇧↑/↓ | E Ref p.713, p.833 |
| Note, rest, accidental, rhythm dot, end of tie — horizontally | ⌥⇧←/→ | ⌘⌥⇧←/→ | E Ref p.833 |
| Swap a note, rest or passage with the previous/next note or rest | ⌘⌥←/→ | — | E Ref p.833 |
| Line end or lyric to next/previous note | Space / ⇧Space | — | E Ref p.833 |
| Note pitch | ↑/↓ diatonic | ⌘↑/↓ octave | E Ref p.302 |
| Note pitch by semitone | ⇧PageUp/⇧PageDown; Mac also Ctrl+↑/↓ | — | E Ref p.302 |
| Rest vertical | ↑/↓ | ⌘↑/↓ = **2 spaces** | E Ref p.275 |
| Bar rest vertical | ↑/↓ | ⌘↑/↓ = **1.5 spaces** (the right step for tab staves) | E Ref p.257 |
| Stem end, beam end | ↑/↓ | ⌘↑/↓ = **0.25 space** (as given by the manual) | E Ref p.460, p.489 (per `NOTE_ANATOMY_EDITING.md`) |
| Graphic rotate handle | ↑/↓ | ⌘ = **6° increments** | E Ref p.468 |
| Note spacing of a passage | ⌥⇧←/→ condense/expand | ⌘⌥⇧←/→ | E Ref p.747 |
| System right-end handle | ←/→ | ⌘←/→ | E Ref p.232 |
| Instrument change (grey rectangle) | ←/→ | ⌘←/→ | E Ref p.234 |

---

## 2. Staves and staff spacing — e.g. pulling the piano left-hand staff away from the right hand

### 2.1 What a staff drag does
| # | Action | Effect | Tag |
|---|---|---|---|
| S1 | Select the staff: **click a blank part of a bar** (a bar is enough), **double-click** (staff for the system), **triple-click** (staff for the whole score), or select a passage of several staves. | Defines which staves **and which systems or pages** will move | E Ref p.712 |
| S2 | **Normal move**: drag the selected staff up or down (⌥↑/↓; ⌘ for larger steps) | Changes the gap **between the selected staff and the staff above** (or the top staff margin if the top staff is selected). **Every other gap is kept**, so all staves below move with it. If the page is full, Sibelius may squash other staves to make room. | E Ref p.712 |
| S3 | **Independent move**: hold ⇧, then click-drag (⌥⇧↑/↓; ⌘ for larger steps) | Moves **only the selected staff or staves**. Every other staff stays where it is on the page, so the gap above **and** the gap below the selection both change. Staves can be moved almost on top of each other, but **can't pass another staff** (no re-ordering). | E Ref p.713 |
| S4 | **Piano LH staff away from RH**: click a blank part of a bar on the LH staff and drag down | With a **normal move**, the RH–LH gap grows and everything below the piano moves down. With **⇧ (independent)**, the RH–LH gap grows and the gap below the LH staff shrinks; staves below stay put. | I (S2/S3 applied to a grand staff) |
| S5 | Scope: **this system only** vs **many systems** | Set by **how far your selection extends**. One bar selects that system only. A passage over several systems or pages changes them all. A triple-clicked staff changes the gap on **every system in the score**. There is no separate modifier for "all systems". | E Ref p.713; I (triple-click = whole score follows from S1) |
| S6 | Multi-staff passage moved (normal or independent) | Changes the gap **above the top selected staff and/or below the bottom selected staff**. Gaps inside the selection are kept. | E Ref p.713 |
| S7 | Braced instruments (piano, harp) | By default the gap between the two staves is **not justified**: "*n* spaces between staves" is used literally unless you switch on **Justify both staves of grand staff instruments** (Engraving Rules > Staves). A dragged gap overrides this. | E Ref p.710 |
| S8 | Advice | Make the smallest adjustment you can, such as a single staff on a single system. A manually spaced staff **ignores later changes** to the default staff spacing until it is reset (S10). | E Ref p.713 |
| S9 | Live feedback | View > Rulers > **Staff Rulers** (⌘⌥⇧R) shows the distances between staves and to the page edges. View > Rulers > **Selection Rulers** shows the selected object's distance to its staff. Highlighting during the drag is ND. | E Ref p.713, p.812 |
| S10 | **Reset** | Select the passage, then **Layout > Staff Spacing > Reset Space Above** or **Reset Space Below**. This restores the Engraving Rules > Staves defaults for those staves. | E Ref p.713 |
| S11 | **Optimize** | **Layout > Staff Spacing > Optimize** sets each staff's gap to the smallest that avoids collisions, interlocking staves using per-staff skylines. Select a whole system or page (or the whole score) first; more context gives a better result. Its distances come from Engraving Rules > Staves. **Auto-Optimize** re-optimizes after edits, but **not** after manual staff drags (D0.14). | E Ref p.712 |
| S12 | **Align Staves** | Layout > Staff Spacing > Align Staves dialog, used to copy one page's spacing to others: | E Ref p.713–714 |
| | • **Lock format before making changes** | | |
| | • **Reset position of staves** (top and/or bottom staff to the staff margins) | | |
| | • **Align staves on selected pages**: **With first selected page** / **With last selected page** / **Right pages with facing left pages** / **Left pages with facing right pages**. These need a selection covering more than one page. If the pages differ in systems or staves, only the top and bottom staves are aligned. | | |
| S13 | Engraving Rules > **Staves** page values that a drag overrides | | E Ref p.710–711 |
| | • *n* spaces between staves | | |
| | • *n* extra spaces between groups of staves | | |
| | • *n* extra spaces below vocal staves (for lyrics) | | |
| | • *n* extra spaces above for System Object Positions | | |
| | • *n* spaces between systems | | |
| | • **System spacings may be contracted to n%** (default **97%**) | | |
| | • **Justify staves when page is at least n% full** (default **65%**; 100% gives a ragged bottom) | | |
| | • **Justify both staves of grand staff instruments** | | |
| | Values: see `../engraving/` | | |
| S14 | **Vertical justification** after a drag | Inferred: the remaining unlocked gaps are still justified to fill the page when it is ≥ 65% full. The manual says justification doesn't affect your ability to adjust individual gaps. | E Ref p.711; I (interaction) |
| S15 | Dragging the **top staff** | Changes its distance from the **top staff margin** (Document Setup > Staff Margins). | E Ref p.712 |
| S16 | Dragging the **bottom staff** | ND as a separate case. Inferred: a normal move changes the gap above it; there is no drag-to-bottom-margin. Align Staves > Reset position of staves can restore the bottom staff to its margin. | I |
| S17 | Staff drags in **Panorama** | Change spacing in **Panorama only**; page view is not affected. Panorama's base spacing is Preferences > Display > **Expand default spacing to x%**. | E Ref p.806 |
| S18 | Changing staff **order** | Not possible by dragging. Use Home > Instruments > Add or Remove (I). | E Ref p.713 |

### 2.2 Systems, margins, frames
| # | Drag | Effect | Keys | Reset | Tag |
|---|---|---|---|---|---|
| Y1 | **Initial barline** (left of the clef), or the **left end of a staff**, dragged right | Indents **that system** at that barline only. Advice: put a break at the end of the previous system, otherwise a mid-system indent creates a divided system like a coda. | ND | ⌘⇧P on the initial barline or the left staff end | E Ref p.232 |
| Y2 | **Right-end system handle**: grey, just right of the final barline. Turns purple when selected. View > Invisibles > Handles helps you find it. | Pulled left, it shortens the system from the right (a right indent) | ←/→ (⌘ for larger steps) | ⌘⇧P on the handle | E Ref p.232 |
| Y3 | Barline at a **Split System** gap | Gap size: drag it closed, or set Inspector Bars > **Gap before bar** | — | ⌘⇧P on the barline after the gap closes it | E Ref p.235, p.273 |
| Y4 | **Page margins** | **Not draggable.** Set them in Layout > Document Setup > **Margins** gallery (Standard / Narrow / Wide / Mirrored) or the Document Setup dialog. View > Invisibles > **Page Margins** shows a dashed blue rectangle. | — | — | E Ref p.705; I ("not draggable": dragging is never mentioned) |
| Y5 | **Staff margins** (top staff → top margin, bottom staff → bottom margin, left indent) | Only in the Document Setup dialog, Staff Margins group: first page plus **After first page**; three left values for full, short and no instrument names. Mid-score changes use a Special Page Break > New margins. Dragging the top staff (S15) changes its distance from this margin for the selection only. | — | Align Staves "Reset position of staves" | E Ref p.708, p.714 |
| Y6 | **Text frames** (Fixed-size text) | Corner and mid-side handles. ⌥+arrows selects a handle; then arrows move it. Inspector Text > Width/Height in spaces. | — | — | E Ref p.270 (per `TEXT_AND_CHORD_SYMBOLS.md`, Ref p.519) |
| Y7 | **Box line** ("frame" notation, Lines category) | Created by click-dragging from one corner to the opposite corner, with nothing selected. Grows and shrinks with note spacing. | — | — | E Ref p.420 |
| Y8 | **Ossia width** | Drag the instrument changes on either side of the ossia | ←/→ | — | E Ref p.232, p.234 |
| Y9 | **Instrument change** to No instrument (hidden), used for cut-away staves | Drag the grey rectangle horizontally | ←/→ (⌘ for larger steps) | — | E Ref p.234 |
| Y10 | **Brackets / sub-brackets / braces** | Click an end (it turns purple) and drag it up or down to extend or contract it. Delete removes it. | — | — | E Ref p.471 |
| Y11 | **Barline joins** | Click the top or bottom of a **normal** barline (a purple square handle appears). Drag it up or down the system to join or unjoin staves. **This affects every system in the score.** Delete on the handle removes the barlines across the family. Drag from an adjacent staff to restore them. | — | — | E Ref p.413–414 |

## 3. Notes and their parts (full detail in NOTE_ANATOMY_EDITING.md)
| # | Drag | Axis / snapping | Keyboard | Reset | Tag |
|---|---|---|---|---|---|
| N1 | **Notehead up/down** | Vertical; **repitches diatonically**, snapping to staff positions. Ledger lines are drawn as needed. Modifiers ⇧, ⌥, ⌘ **don't apply to notes**. Clicking a note plays it. | ↑/↓, ⌘↑/↓ octave, ⇧PgUp/PgDn semitone | Undo | E Ref p.204–205, p.302 |
| N2 | **Notehead left/right** | Moves the note horizontally. All notes at the same rhythmic position move with it, which changes the note spacing. Attached lines stretch. | ⌥⇧←/→ (⌘ for larger steps); Inspector General **X** (spaces) moves a single voice out of alignment | **Reset Note Spacing** ⌘⇧N | E Ref p.680, p.747, p.749, p.833 |
| N3 | **Rest** | Vertical (drag or arrows). Horizontal only via Inspector X. | ↑/↓; ⌘ = 2 spaces | ⌘⇧P | E Ref p.306, p.357, p.275 |
| N4 | **Bar rest** | Vertical only. It **can't move left or right**. Its width comes from dragging the barline after it. | ↑/↓; ⌘ = 1.5 spaces | ⌘⇧P | E Ref p.257 |
| N5 | **Rhythm dots** | Select the dots; drag left or right only | ⌥⇧←/→ | — | E Ref p.357, p.833 |
| N6 | **Accidental** | Horizontal only | ⌥⇧←/→, ⌘⌥⇧ larger; Inspector Notes **Accidental: X** | ⌘⇧P resets the horizontal position | E Ref p.275, p.476, p.735 |
| N7 | **Stem end** | Vertical: lengthens or shortens the stem. Dragging back onto the notehead makes it look stemless; dragging past the head puts the stem on the other side. Use **X** to flip instead (dragging stems across "won't have the effect you want"). | ↑/↓ (⌘ larger); Inspector General **Y** = stem length | ⌘⇧P (stem lengths and beam angles) | E Ref p.489, p.462, p.735 |
| N8 | **Beam, left end or beam body** | Vertical: changes the **height of both ends** | ↑/↓, ⌘↑/↓ | ⌘⇧P | E Ref p.460 |
| N9 | **Beam right end** | Vertical: changes the **angle** (same as changing stem lengths) | ↑/↓, ⌘↑/↓ | ⌘⇧P | E Ref p.460 |
| N10 | Cross-staff beam | Horizontal by default; drag it to angle it case by case. Drag the beam between the staves. | arrows | ⌘⇧P | E Ref p.463, p.465 |
| N11 | Chord split between staves | Drag the right-hand stem ends down to meet the left-hand notes | — | — | E Ref p.463–464 |
| N12 | **Stemlet** (beamed rest) | Click the stemlet end inside the beam to get a handle; drag it | ↑/↓ (⌘ larger); General Y | ⌘⇧P | E Ref p.467 |
| N13 | **Tie ends** | **Horizontal only**. The tie stays horizontal and symmetrical. | ⌥→/← to select an end, then ⌥⇧←/→ (⌘ larger); Inspector Notes **Tie ends L/R/Y** | ⌘⇧P, ⌘⇧D | E Ref p.275, p.491 |
| N14 | **Tie middle** | Vertical: changes the arch height | ↑/↓; Inspector **Tie middle Y**, **Tie shoulder %** (Def button) | ⌘⇧D | E Ref p.275, p.491 |
| N15 | Tie across a break | The two halves adjust separately, but move vertically together | — | — | E Ref p.491 |
| N16 | **Articulation** | Vertical only. Moving the articulation nearest the note moves the whole stack; moving the outermost one widens the gap. | ↑/↓ | ⌘⇧P | E Ref p.479 |
| N17 | **Arpeggio line** | Drag either end to change its length | select an end, then ↑/↓; horizontal ⌥⇧←/→ | ⌘⇧P restores the length | E Ref p.477 |
| N18 | **Two-note tremolo** | Angle: drag the stems either side. Between whole notes, drag the tremolo line itself. | — | — | E Ref p.496 |
| N19 | **Grace note** | Like a normal note. **At the end of a bar**, move it only with Inspector X, because a drag can re-attach it to another note. | — | — | E Ref p.484 |
| N20 | **Tuplet** | Drag the number (or the middle of the bracket if there is no number) **vertically**. Drag either bracket tip to change the angle. **Don't drag it to the other side; press X.** | ↑/↓ | ⌘⇧P | E Ref p.326 |
| N21 | Keypad **Pitch Correction tool**: hold and drag it | Up/down = pitch; left = flatten; right = sharpen; ⌥-drag left/right = quarter-tones | — | — | E Ref p.295–296 |
| N22 | Keypad **Chord Input tool**: hold and drag it | Adds a note; the same drag directions as N21 | — | — | E Ref p.296–297 |
| N23 | Percussion Keypad | Drag a note value vertically to cycle through note mappings, noteheads and articulations. ⌥ + horizontal drag on Pitch Correction cycles noteheads. ⌥ + vertical drag changes the mapping and keeps the notehead. | — | — | E Ref p.450–451 |
| N24 | Tied chord note | Drag the **first** tied note to transpose it, keeping the tie | — | — | E Ref p.495 |

## 4. Lines
| # | Drag | Behaviour | Keys | Reset | Tag |
|---|---|---|---|---|---|
| L1 | Either **end** of any line | Snaps or re-attaches to notes and rhythmic positions. The selected end is shown as a small blue box. | Space / ⇧Space extend or retract by one note (not for **system lines**); arrows (⌘ larger) nudge the selected end; ⌥←/→ selects the left end, mid-point or whole line | ⌘⇧P snaps the ends to notes, sets the default vertical position, and makes non-magnetic slurs magnetic | E Ref p.416, p.421, p.735 |
| L2 | **Whole line** | Free drag. Re-attaches unless you use ⌥-drag. | arrows | ⌘⇧P | E Ref p.204 |
| L3 | Second segment of a split **8va / horizontal line** | Moves vertically independently of the first segment. Over more than 2 systems, all later segments move together. | ↑/↓ | ⌘⇧P | E Ref p.422 |
| L4 | **Trill** handle dragged fully left | Removes the wiggly line | — | ⌘⇧P | E Ref p.418 |
| L5 | **Rit./accel.** (system line) | Placed by click-drag. Can be dragged between keyboard staves. | — | ⌘⇧P | E Ref p.420 |
| L6 | **Brackets category** lines | Click-drag to create; drag **upwards** so the bracket points as shown | — | — | E Ref p.420 |
| L7 | **Hairpin ends** | Drag either end; dragging an end vertically **angles** the hairpin (not recommended). Dragging a dynamic into the middle breaks the hairpin automatically. | ⌥←/→ selects a handle; ←/→ (⌘ larger) | ⌘⇧P | E Ref p.423 |
| L8 | Hairpin over two systems | Each half's vertical position adjusts independently (p.424). p.422 says split hairpins go diagonal instead; the two pages conflict. | ↑/↓ | ⌘⇧P | E Ref p.422 vs p.424 (conflict) |
| L9 | **Slur**: 6 handles, in ⌥→ order: **left end → left curve point → bottom middle → top middle → right curve point → right end** | Ends: move relative to the note, but **don't re-attach** with arrows (Space/⇧Space re-attaches). **Bottom middle**: vertical position, curvature kept. **Top middle** up/down: height, keeping relative curvature; left/right: angle of the curvature. **Curve points**: change the contour; dragged across the arc they make an **S-shape**. All handles can be mouse-dragged, and the effect is mediated by Magnetic Layout. | arrows (⌘ larger) | **⌘⇧D** resets the shape (or one selected handle) and also **un-flips**; **⌘⇧P** resets the end positions | E Ref p.426–427, p.429 |
| L10 | Slur Inspector equivalents | **End X/Y** (spaces); **Slur left curve X/Y**, **Slur right curve X/Y** (X = % of the slur length, Y = spaces); turning off the checkbox resets that curve point. **Avoid collisions under arc**. | — | — | E Ref p.427, p.273 |
| L11 | Glissando ends | Magnetic. Inspector Lines > **Slide ends**, Slide style, text Auto/On/Off. | — | ⌘⇧P | E Ref p.418, p.273 |
| L12 | Guitar bend, slide | Bend on notation: left end, middle and right handles. On tab: left end plus arrowhead/number. Slide: drag either end. | — | ⌘⇧P | E Ref p.314, p.317 (per `EDITING_BY_OBJECT.md`) |

## 5. Text, dynamics, lyrics, chord symbols (full detail in TEXT_AND_CHORD_SYMBOLS.md)
| # | Drag | Behaviour | Keys | Reset | Tag |
|---|---|---|---|---|---|
| T1 | **Staff text** (Expression, Technique, Plain…) | Free 2-D drag. Re-attaches to the nearest rhythmic position and staff (dashed arrow). Magnetic: snaps away from collisions, ⌘-drag to override. Moving it between two staves can attach it to the wrong one; drag it to touch the right staff, then back. | arrows / ⌘ arrows (1 space) | ⌘⇧P aligns with the note at the default vertical position | E Ref p.204, p.737 |
| T2 | **Dynamics** (Expression + hairpins) | Grouped horizontally along nearby dynamics and **vertically across adjacent staves** at the same rhythmic position (max gap 16 spaces). Dragging one out of line removes it from its group. | arrows | ⌘⇧P | E Ref p.718–722 |
| T3 | **Title-type, page-aligned text** | Vertical only | ↑/↓ | ⌘⇧P | E Ref p.509 (per `TEXT_AND_CHORD_SYMBOLS.md`) |
| T4 | **Tempo / rehearsal mark copies** lower in the system | Lower instances move **vertically independently** | ↑/↓ | ⌘⇧D restores deleted instances | E Ref p.508, p.568, p.756 |
| T5 | **Rehearsal mark** | Snaps horizontally to barlines; fine offset via Inspector X | — | ⌘⇧P | E Ref p.568, p.269 |
| T6 | **Bar number** | Moves on both axes; copies on other staves follow | — | ⌘⇧P | E Ref p.572 |
| T7 | **Bar number change** | Up to **3 spaces** from its barline; beyond that it snaps to the nearest bar | — | ⌘⇧P | E Ref p.574 |
| T8 | **Lyrics** | Drag horizontally or vertically. A whole lyric line moves together (grouped). Hyphens can be dragged. | **Space / ⇧Space** move a syllable to the next/previous note; Select More (⌘⇧A) + ↑/↓ moves the whole row | ⌘⇧P realigns the row | E Ref p.529, p.537–538, p.833 |
| T9 | **Chord symbols** | Grouped along the system. Moving one vertically moves its row (I from grouping). | ⌘⇧A selects the row; ⌘⇧R aligns it | ⌘⇧P | E Ref p.718, p.736 |
| T10 | Copy with ⌥⇧-click | Puts the **copy at its default vertical position** | — | — | E Ref p.735, p.831 |

## 6. System and staff objects
| # | Drag | Behaviour | Tag |
|---|---|---|---|
| O1 | **Clef change** | Horizontally along the staff or vertically onto other staves. The music re-pitches as the clef passes over it so it keeps sounding the same. | E Ref p.396–397 |
| O2 | **Key signature change** | Horizontal | I (per `EDITING_BY_OBJECT.md`; not explicit) |
| O3 | **Time signature** | Horizontal only ("even to fairly silly places"); don't drag it out of its bar | E Ref p.407 |
| O4 | **Barline**, left/right | Changes the **gap after the last note or rest**, i.e. local note spacing. ←/→ (⌘ larger). Dragging the right barline of a multirest **widens the multirest**. Dragging the barline after a bar rest changes the bar-rest width. | E Ref p.410, p.731, p.257 |
| O5 | Barline top/bottom (join handle) | See Y11 | E Ref p.413 |
| O6 | **Symbol** | Free 2-D; ⌘+arrows = exactly 1 space | E Ref p.434–440 (per `EDITING_BY_OBJECT.md`) |
| O7 | **Imported graphic** | Body: drag to move (arrows, ⌘ larger). Frame handles (⌥←/→ to cycle): plain drag transforms freely, **⇧ keeps proportions**, **Ctrl crops**. **Rotate handle**: drag to rotate; ⇧ snaps to compass points and diagonals; ↑/↓ rotate (⌘ = 6°). Default layer 1, behind everything. | E Ref p.468–469, p.757 |
| O8 | Tab instrument-change point | Drag the purple rectangle horizontally or onto another staff | E Ref p.320 (per `EDITING_BY_OBJECT.md`) |
| O9 | Comment (sticky note) | Drag the bottom or right edge to resize | E Ref p.785 (per `EDITING_BY_OBJECT.md`) |
| O10 | Highlight | Top/bottom edge moves it; the side edges change its length | E Ref p.787 (per `EDITING_BY_OBJECT.md`) |
| O11 | Annotation | Draggable only outside Annotation mode | E Ref p.784 (per `EDITING_BY_OBJECT.md`) |
| O12 | **Graphic export marquee** (Select Graphic, ⌥G) | Rectangle; adjustable | E Ref p.834 (details in `../ui-flow/`) |

## 7. Score-view and panel drags (not editing)
| # | Drag | Effect | Tag |
|---|---|---|---|
| V1 | Blank paper | Scrolls the view (default) | E Ref p.187 |
| V2 | Navigator white rectangle | Scrolls. With "Automatically scroll when dragging close to the edges" on, dragging to the extreme left or right scrolls quickly. | E Ref p.187 |
| V3 | Zoom tool | Drag a rectangle to zoom into it | E Ref p.810 |
| V4 | Timeline | Click a landmark or a bar to jump there. Drag the top border of the title bar to resize the panel; drag the title bar to dock or undock it. | E Ref p.807–808 |
| V5 | Document tabs | Drag to reorder; drag up or down to "tear off" into a new window | E Ref p.65 |
| V6 | Keypad, Keyboard, Fretboard, Inspector | Drag the title or caption bar to float or dock; drag edges or corners to resize. Double-clicking the Keypad title bar resets its size. | E Ref p.269, p.299, p.307, p.312 |

## 8. Takeaways for Piano Trainer (inferred)
1. **The grand-staff gap is a per-system override.** Store a `spaceAbove` delta on (staff, system range). Drag sets it for the selected systems only. Shift-drag changes this gap and the gap below it in opposite directions (independent move). Provide Reset Space Above/Below plus an Optimize pass that computes the gap from per-staff skylines.
2. **Every drag has three keyboard twins:** arrow = 1/32 space, Cmd+arrow = 1 space, Alt+Shift+←/→ = horizontal nudge of a note or its part. Keep a drag threshold of about 1.5 spaces so that clicks don't nudge things.
3. **Use the same three modifiers for all non-note objects:** Shift = axis lock, Alt = keep attachment, Cmd = bypass collision avoidance while held.
4. **Draw the attachment line while dragging**, and snap to non-colliding positions. Notes are special: vertical drag = repitch, horizontal = spacing.
5. **Separate reset commands:** Reset Position (offsets), Reset Design (shape: slur and tie curves, flips), Reset Note Spacing (horizontal). Each drag should be undoable with one undo step.
