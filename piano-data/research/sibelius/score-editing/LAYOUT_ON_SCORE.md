# Sibelius 26.8 — layout you can edit on the score

This file covers everything that changes where music sits on the page:
- page and staff size, and margins
- breaks, Lock Format and the Make Into commands
- Auto Breaks and multirests
- staff spacing and justification
- hiding staves and Focus on Staves
- system indents
- note spacing
- Magnetic Layout
- Default Positions
- System Object Positions
- draw order
- attachment
- the Reset and Align commands
- view aids: Panorama, Timeline, invisibles, rulers and zoom

**Mouse and keyboard moves of staves and handles** are described one row per gesture in [DRAG_INTERACTIONS.md](DRAG_INTERACTIONS.md) §2. This file states the rules behind them and links there.

**Default values of the Engraving Rules** (for example *n spaces between staves*) are in [../engraving/ENGRAVING_RULES.md](../engraving/ENGRAVING_RULES.md).

**Citations and tags**
- "Ref p.N" is the PDF page marker. The printed page number is N − 56.
- E = exact, from the manual.
- E bin = exact label string found in the app binary.
- E-pref = key or value from the local plist.
- I = inferred.
- ND = not documented.

Shortcuts are for Mac.

---

## 1. Document Setup (Layout > Document Setup) — E Ref p.704–708

| Control | Values / behaviour | Source |
|---|---|---|
| **Size** gallery | **Letter** 8.5×11″ / 216×279 mm<br>**Tabloid** 11×17″ / 279×432<br>**A5** 148×210<br>**B5** 177×250<br>**A4** 210×297<br>**B4** 250×354<br>**A3** 297×420<br>**Band** 127×178<br>**Statement** 140×216<br>**Hymn** 146×205<br>**Octavo** 171×267<br>**Executive** 184×266<br>**Quarto** 215×275<br>**Concert** 229×305<br>**Folio** 216×330<br>**Legal** 216×356<br>**Part** 241×317<br>**Part** 254×330 | E Ref p.704–705 |
| **Orientation** gallery | **Portrait** / **Landscape** | E Ref p.705 |
| **Margins** gallery | 4 choices for each page size: **Standard**, **Narrow**, **Wide**, **Mirrored** | E Ref p.705 |
| **Staff Size** field | Type a value, or use the small arrows. Holding an arrow resizes the staves continuously and live. The step size is ND. Staff size = the distance from the centre of the top staff line to the centre of the bottom line. Everything scales with it. | E Ref p.705 |
| Recommended staff sizes | Keyboard, songs and solo: 6–7 mm.<br>Orchestral and band: 3–5 mm.<br>Parts: 6–7 mm.<br>Choral: 5 mm.<br>Beginners: 8–10 mm. | E Ref p.706 |
| Dialog launcher → **Document Setup** dialog (⌘D) | Units: **inches / millimeters / points**. Size: built-in or custom **width/height**. **Page Margins**: **Same** / **Mirrored** / **Different** on left and right pages; top and bottom are always the same on both. **Staff Margins**: values for the first page, plus **After first page** values. The left staff margin has 3 values: **full names / short names / no names**. These update automatically from the longest name. A live preview with page arrows is shown. | E Ref p.706–708; ⌘D E shortcut table (Ref p.826–836) |
| Mid-score changes | Page size, orientation and staff size **cannot** change partway through a score. Margins **can**, by using a Special Page Break with **New margins**. | E Ref p.708 |
| Showing margins | View > Invisibles > **Page Margins**: a dashed blue rectangle | E Ref p.705, p.811 |
| **Title Page** (Layout > Document Setup) | Adds 1 or more blank pages at the start, with title and composer text. **Include part name** option. | E Ref p.709 |
| Blank-page text | Only *Title and blank page* text styles can go on a blank page; staff and system text can't. Graphics can be copied there. | E Ref p.709 |
| Change or delete title pages | Select the initial barline of page 1 or its layout mark → **Special Page Break** dialog. Pressing **Delete** on the layout mark removes all the blank pages and their text. Pages are trimmed **from the right**. | E Ref p.709 |

## 2. Breaks (Layout > Breaks) — E Ref p.725–730

| Action | How | Result | Source |
|---|---|---|---|
| **System Break** | Select a barline, then **Return** (main keyboard) | The bar ending at the break always ends a system. The **two** systems before the break are spread out. | E Ref p.726 |
| **Page Break** | Select a barline, then **⌘Return** | The bar always ends a page | E Ref p.726 |
| **Special Page Break** | Select a barline, then **⌘⇧Return**. Also available from the Inspector **Bars** panel break menu. | Dialog options:<br>• **Blank page(s)** → **Number of blank pages n** / **Music restarts on next left-hand page** / **Music restarts on next right-hand page**. The last two are conditional and appear or disappear as the layout changes.<br>• **New margins** → **Margins…** opens Document Setup with size and staff size disabled.<br>Blank pages and New margins are independent of each other. | E Ref p.727–728 |
| Remove a break | Repeat the same command, or select the layout mark and press **Delete** | — | E Ref p.726, p.730 |
| Cycle an auto break | Select a barline that has an auto break and use System/Page Break again | Cycles through 3 states: **auto → suppressed → manual**. A suppressed break is shown crossed out. | E Ref p.725, p.729 |
| Breaks at many barlines | ⌘-click barlines, then **Return** (system) or **⌘Return** (page). Or select one barline, use **Select More** to get all barlines, then Return. | One break at each barline | E Ref p.730 |
| **Split System** (Layout > Breaks) | Select a barline | Makes a divided system with a gap (for prefatory staves or a coda). Close the gap with Reset Position on the barline after it. | E Ref p.235, E bin "Split System" |
| **Split Multirest** | See §5 | — | E Ref p.731 |
| Breaks in dynamic parts (defaults) | Special page breaks in the score are **not** shown in parts. Score page breaks → **system breaks** in parts. Score system breaks are **not** shown in parts. Breaks made in a part affect only that part. | — | E Ref p.728–729 |
| Layout-mark colours | **Blue** = in the score, or showing through to the parts. **Orange** = part-only breaks (needs Differences in Parts). **Red** = bad auto page break. Marks appear on **both sides** of a break. | — | E Ref p.729–730 |
| Remove lots of breaks | Select, then **Unlock Format** (⌘⇧U) | Removes page and system breaks and all Format overrides. Does **not** remove special page breaks. | E Ref p.729 |

## 3. Format (Layout > Format) — E Ref p.734

| Command | Shortcut | Behaviour |
|---|---|---|
| **Make Into System** | ⌥⇧M | Forces the selected passage onto one system, and locks it there |
| **Make Into Page** | ⌘⌥⇧M | Forces the selected passage onto one page, and locks it there. Staves can then be closer than the defaults (Ref p.711). |
| **Make Into Bar** | — | Squeezes the passage into one bar and locks it. The p.258 version also deletes material that isn't selected and clears the clipboard (see NOTE_INPUT §17). |
| **Keep Bars Together** | — | The selected 2–3 bars always stay on the same system |
| **Lock Format** | ⌘⇧L | Stops bars reflowing to other systems. Spacing inside a system can still change. Layout symbols are placed on each barline. |
| **Unlock Format** | ⌘⇧U | Undoes Lock Format, page and system breaks, Make Into System/Page, Keep Bars Together and Make Layout Uniform |
| Make Layout Uniform (plug-in) | — | A constant number of bars per system and/or systems per page. See `../plugins/`. |

## 4. Auto Breaks dialog (Layout > Breaks > Auto Breaks) — E Ref p.722–725
This is off by default in scores and **on in parts**. It is also reachable from Parts > Part Appearance > Layout > **Auto Breaks**.

| Group | Option | Detail |
|---|---|---|
| Auto System Breaks | **Use auto system breaks** | Master switch |
| | **Every n bars** | Regular breaks (for one section only, use the plug-in) |
| | **At or before**: **Rehearsal marks** / **Tempo text** / **Double barlines** / **Key changes** (end-of-bar changes only) / **Multirests of n bars or more** | Break where these objects occur |
| | **System must be n% full** | Minimum fill before an auto break |
| | Display | A dotted system-break mark. It is orange when it is part-only. |
| Auto Page Breaks | **Use auto page breaks** | Master switch; the other options are disabled when it is off |
| | **At final barlines** | Break after a final barline |
| | **At bar rests** → **After every page** / **After right-hand pages**; **After n or more bar rests**; **Prefer longer rest before page break** | Page turns |
| | **Page must be n% full** | Minimum fill before a page break |
| | **Add warnings at difficult page turns** | Default text **"V.S."**. Your own text or the **Spectacles** symbol can be used instead. A manual page break removes the warning. |
| | Good/Bad Page Break marks | Shown when Layout Marks is on |
| Multirests | **Use multirests** | On by default in parts |
| | **Empty sections between final barlines** | A single "tacet" multirest; the text is editable |
| | **Automatically split multirests** → **Split into groups of n bars** / **Split where bar numbers are multiples of n** | Example: 14 rests with n = 8 gives 8 + 6 |

Defaults for the *n* values: ND in the manual. They may be in `../engraving/` or `../preferences/`.

## 5. Multirests on the score — E Ref p.730–732
| Action | How |
|---|---|
| Show or hide multirests | Layout > Breaks > **Show Multirests** (⌘⇧M) |
| Create | Add Multiple or Irregular Bars (⌥B) with *Number of bars*, then click to place. Or copy a multirest as a system passage (⌘-click, then ⌥-click). |
| Input into one | Works like bar rests. Bars are stripped off the multirest as you fill them. |
| Change its length | Turn Show Multirests off, add or delete bars, then turn it on again |
| **Widen one** | Drag the **barline at its right end** to the right |
| Force a split | Show Multirests off → select a barline (or a passage, which splits at both ends) → **Split Multirest** → Show Multirests on. A half-multirest mark appears above the barline. |
| Stop a part from splitting | Hide the object that splits it in the part (⌘⇧H) |
| Hide | Select it and press **Delete**. This deletes the first hidden bar rest; the bars stay. |
| Delete | ⌘-click to make a system passage (purple), then Delete |
| Engraving (Bar Rests page) | H-bar / narrow H-bar / old style / blank. **Draw old style multirests up to 9 bars**. **Show '1' above bar rests**. **Draw H-bar using a symbol** (default off). **Distance from multirest to barline** (default **1 space**). **Extra space for 10-bar multirests** (default **12**, on a logarithmic scale; 0 = off). |
| Numbers below | Default Positions: *Multirests (numbers)* vertical position, e.g. **−6** |

## 6. Staff spacing — rules (E Ref p.709–714)

| Rule | Detail |
|---|---|
| Defaults | Set on Engraving Rules > **Staves**:<br>• *n spaces between staves*<br>• *n extra spaces between groups of staves*<br>• *n extra spaces below vocal staves (for lyrics)*<br>• *n extra spaces above for System Object Positions*<br>• *n spaces between systems*<br>These are **minimums**, because justification spreads the staves. |
| Grand-staff exception (piano, harp) | The gap between the two braced staves is **not justified**: *n spaces between staves* is used literally, unless **Justify both staves of grand staff instruments** is on |
| Contraction | **System spacings may be contracted to n%**: default **97%** |
| Vertical justification | Starts when the content fills at least **Justify staves when page is at least n% full** (default **65%**). Set it to 100% for a "ragged bottom". |
| **Optimize** (Layout > Staff Spacing) | Interlocks the staves as tightly as possible without collisions. Works best with at least a whole system or page selected. The gaps it keeps are set on Engraving Rules > Staves *Optimize Staff Spacing*. |
| **Auto-Optimize** (toggle) | Respaces automatically after adding, editing or moving notes, text, symbols and lines. **Manual moves (drag, ⌥↑/↓, ⌥⇧↑/↓) do not trigger it.** |
| **Normal move** | Drag, or ⌥↑/↓ (⌘ for big steps). Changes the gap **above** the selection; the staves below keep their gaps. Other staves may squash if the page is full. |
| **Independent move** | Hold ⇧ **before** clicking, then drag, or ⌥⇧↑/↓. Only the selection moves. It can't pass another staff. |
| Scope | The extent of the selection decides which systems and pages are affected (one bar = that system only) |
| Selecting a staff | Click = bar (enough for moving). Double-click = staff on the system. Triple-click = staff in the whole score. |
| Side effect | A manual move stops later Engraving Rules changes from applying until you reset |
| **Reset Space Above** / **Reset Space Below** | Restores the defaults for the selection |
| **Align Staves…** dialog | **Lock format before making changes**. **Reset position of staves**: top and/or bottom staff back to the staff margin. **Align staves on selected pages** → **With first selected page** / **With last selected page** / **Right pages with facing left pages** / **Left pages with facing right pages**. Needs more than one page. Full alignment needs the same number of systems and staves; otherwise only the top and bottom staves are aligned (only the top one if a page has a single system). Disabled in Panorama. |
| Rulers | View > Rulers > **Staff Rulers** ⌘⌥⇧R. **Object Rulers** ⌥⇧R. **Selection Rulers**. Units come from Preferences > Other: inches, points, mm or spaces. (E Ref p.812) |
| Panorama | The gap comes from Preferences > Display **Expand default spacing to x%**. Justification is ignored. Staff moves made in Panorama **do not affect** Page view. (E Ref p.806) |

The piano RH/LH separation case is worked through step by step in [DRAG_INTERACTIONS.md §2](DRAG_INTERACTIONS.md).

## 7. Hiding staves, ossias, indents (E Ref p.231–235, p.714–716)

| Feature | How | Detail |
|---|---|---|
| **Hide Empty Staves** | Select the staff or passage (⌘A for all), then **⌘⌥⇧H** | Hides a staff only on systems where it is empty or all-hidden. The only staff in a system can't be hidden. Warning: one hand of a keyboard may be hidden alone. |
| **Show Empty Staves** | Click a bar, then **⌘⌥⇧S**. The dialog lets you show all or pick staves. | Doesn't show staves hidden by *No instrument (hidden)* or by Focus on Staves |
| Hidden-staff indicator | A dashed blue line (Layout Marks). Focus-hidden staves get a dashed **purple** line. Hide-Empty staves get a dotted line, offset when both apply. | E Ref p.233, p.716 |
| **Focus on Staves** | Select staves, then **⌘⌥F**, or the top half of the button. The bottom half opens a staff list. | It is remembered and saved in the score. Playback still plays every staff. Multirests still need all staves to be empty. Hide Empty Staves then applies only to focused staves. Engraving Rules > Staves: **Panorama displays both focused and unfocused staves**. |
| **Ossia Staff** | Select notes or bars → Home > Instruments > Ossia Staff > **Above** / **Below** | Creates a small extra staff with instrument changes on both sides. **Drag those instrument changes** to change the ossia width. |
| Staves with gaps | Instrument Change to **No instrument (hidden)** over a selection | Two grey rectangles (needs Hidden Objects ⌥⇧H). Nudge them with ←/→ (⌘ for big steps) or drag. |
| Staff size per staff | Add or Remove Instruments (I) → **Staff Size** column: **Normal** / **Medium** / **Small** / **Extra-Small** | Sizes are set in Engraving Rules > Staves (⌘⇧E) |
| Rename a staff | Double-click the name, or the dotted box left of the staff (needs Hidden Objects) | — |
| **Left indent** | Drag the **initial barline** or the left end of the staff to the right | Applies to that barline only. Put a break before it, or a divided "coda" gap will appear. Reset with ⌘⇧P. |
| **Right indent** | Show Handles → select the grey handle right of the system's last barline (it turns purple) → drag left, or ←/→ (⌘ for big steps) | Reset with ⌘⇧P |
| Delete a staff | I → **Delete from Score**, or triple-click the staff and press Delete | — |

## 8. Note spacing (E Ref p.747–752)

| Action | How |
|---|---|
| Move one note or rest horizontally | Drag it, or **⌥⇧←/→** (⌘ for big steps). All notes at that rhythmic position move with it. |
| Squash or stretch a passage | Select it, then ⌥⇧←/→ repeatedly (⌘ for big steps) |
| Offset a single note out of alignment | Inspector **General > X** (in spaces; negative = left) |
| **Reset Note Spacing** | **⌘⇧N** (Appearance > Reset Notes). Only shown notes; takes clefs, accidentals and lyrics into account. Also resets clef, key, time-signature and special-barline positions when you make a system selection around them (Ref p.755). |
| **Reset All Note Spacing** | Also takes hidden objects into account |
| **Auto-Respace** (Appearance > Note Spacing) | Default **on**. When it is off, these don't respace: sliding notes, transposing, chromatic tie moves, the Pitch Correction tool, respelling, notehead changes, Inspector accidental X, and adding or removing chord symbols, lyrics, chord notes, accidentals, ties and tie-intos, scoops and falls, arpeggios, accidental and notehead brackets. Entering or deleting notes still respaces. |
| **Note Spacing Rule** dialog | Unjustified space per note value, measured left edge to left edge. Gap before the first note. Empty-bar width. **Allow extra space for colliding voices**. Grace Notes. Chord Symbols (consider + minimum gap). Minimum Space (notes, accidentals, ledger lines, arpeggios, tails, bar start/end). Ties minimum lengths (above/below vs between). Lyrics options. Values are **rounded to 1/32 space**. |
| Make Into System/Page | Condenses or expands to fill |
| Panorama | Uses a fixed justification factor (Preferences > Display). Manual adjustments show in both views. |

## 9. Magnetic Layout (Layout > Magnetic Layout) — E Ref p.716–722

| Control | Values / behaviour |
|---|---|
| **Magnetic Layout** (master toggle) | When off, all objects return to their original positions and collide. Freeze positions first. |
| **Object** combo | **Default** / **On** / **Off**. Default normally means on; imported graphics are off by default. **Off** = this object is ignored by collision avoidance. Also in the context menu under **Magnetic Layout**. |
| **Freeze Positions** | Turns the current magnetic positions into actual positions and sets the objects Off. To undo: Object = Default, then Reset Position. Limits: a line crossing more than 2 breaks gets the same Y on every segment; articulation positions relative to slurs may shift. |
| **Collisions > Find Next / Find Previous** | Selects and shows the next red (colliding) object |
| Dragging | Objects **snap** to non-colliding spots. Hold **⌘ after the drag starts** to follow the pointer exactly. Arrow nudges are also adjusted by ML. |
| Grouping indicator | A light-blue dashed line behind group members when one is selected (View > Magnetic Layout > **Groups**) |
| Leaving a group | Move the object out of alignment, or set its Object to Off |
| Original-position ghost | A grey ghost (View > Magnetic Layout > **Original Positions**) |
| Red colouring | View > Magnetic Layout > **Collisions** |
| What ML doesn't change | Note spacing and staff spacing. Fix with Optimize or ⌥⇧→. |
| Horizontal groups | Bar numbers, Lyrics, Dynamics (Expression text + hairpins, nearby only), Chord symbols, 1st/2nd endings, Rehearsal marks, Tempo marks (Tempo, Metronome mark, Metric modulation, rit./accel.), Figured bass, Roman numerals, Function symbols, Pedal lines |
| Vertical groups (same rhythmic position) | Dynamics on adjacent staves, Rehearsal marks, Tempo marks |
| Panorama | Positions differ from Page view. Preferences > Files: **If score uses Magnetic Layout, also use it in Panorama**. |

**Magnetic Layout Options dialog** (dialog launcher; labels E bin `IDD_DODGER_DIALOG`, behaviour E Ref p.721–722):

| Field | Detail |
|---|---|
| List columns | **Pri.** (lower = closer to the staff), **Object Type**, **Order** (default draw layer), **Mag.** |
| **Show all types of object** | A checkbox above the list (E bin; behaviour ND) |
| **Avoid collisions by moving (spaces):** **Up / Down / Left / Right** + amounts | Only when Mag. is on |
| **Minimum distance around object (spaces):** **Above / Below / Left / Right** | For Expression text this is also the gap where it truncates a hairpin |
| **Group similar objects in primary group:** / **…secondary group:** | You can only add to existing groups. Expression text is in both *Grouped dynamics (horizontal)* and *(vertical)*. |
| **Grouped objects must be within:** n **spaces horizontally** / n **spaces vertically** | Alignment tolerance |
| **With a maximum gap between objects of:** n spaces horizontally / vertically | Lyrics: none. Grouped dynamics (vertical): **16 spaces**. |
| **Split group under duress** | Only when a max gap is set |
| **Overridden attributes:** | (E bin; behaviour ND) |
| **Restore Defaults** | Resets everything. Settings are saved in the score and transfer with house styles. |

Object types in the list (E bin `IDS_DRAW_OBJECT_TYPE_*`):
- Bar number, Bar rest, Beam, Bend, Box line, Chord symbol, Clef
- Expression text, Figured bass text, Function symbol text, Gliss. line, Graphic
- Grouped bar numbers, Grouped chord symbols, Grouped dynamics (horizontal), Grouped dynamics (vertical), Grouped figured bass text, Grouped function symbols text, Grouped hit points, Grouped legacy chord symbols, Grouped lyrics, Grouped pedal lines, Grouped percussion stickings text, Grouped rehearsal marks (horizontal), Grouped rehearsal marks (vertical), Grouped repeat ending lines, Grouped Roman numerals text, Grouped system symbols (vertical), Grouped system text (vertical), Grouped tempo marks (horizontal), Grouped tempo marks (vertical)
- Hairpin, Instrument Name, Key signature, Legacy chord symbol, Line, Lyrics
- Misc. line, Misc. text, Octave line, Pedal line, Percussion sticking text
- Rehearsal mark, Repeat ending line, Rit./Accel. line, Roman numeral text
- Slur, Special barline, Staff Name, Symbol, System symbol, System text
- Technique text, Tempo text, Tie, Time signature, Trill line, Tuplet

Some display names are deduplicated in the binary, so a few of the names above are taken from the ID (I). The default Pri./Order/Mag. values per row are ND.

## 10. Default Positions dialog (Appearance > Design and Position launcher) — E Ref p.752–755; labels E bin `IDD_DEFAULT_POSITIONS_DIALOG`

| Field | Detail |
|---|---|
| Category | **Text styles** / **Lines** / **Other objects**. Multi-select is allowed; values that differ are shown blank. |
| **Creating With Keyboard** (also used by Reset Position) | **Horizontal position relative to note** (spaces right of note; negative = left). **Vertical position relative to staff**, with separate **Score** / **Parts** values. **Different default position on vocal staves** → **Vertical position above top of staff** (on by default for Expression and hairpins: above on vocal staves, below on instrumental ones). |
| **Creating With Mouse** | **Create at default horizontal position** / **Create at default vertical position** (E bin; E Ref p.754–755). Both off = the object is placed where you click (Tempo, Metronome mark). |
| **Moving Object** | **Arrows move**, **⌘-arrows move**, **Mouse drag threshold**. These are **global preferences, not stored in the score**, and are set per class (text styles / lines), not per style. Local values: see the `DefaultPositions` plist note in DRAG_INTERACTIONS §0. |
| **Creating Lines** | **Horizontal position of right hand end** (spaces) |
| **Creating Text** | Vertical Position: **Above top of staff** / **Below bottom of staff** / **Above middle of staff** / **Below middle of staff** (measured from the baseline) |
| **Lyric-style input** | **Space moves to next note**, **Hyphen moves to next note**, **Space moves to next beat** (chord symbols). When both are on, whichever comes first wins. |
| Special cases | No effect on clefs, keys, special barlines, time signatures or transpositions (use ⌘⇧N). **System text changes are retroactive; staff text changes are not** (use filters, then ⌘⇧P). Edit Text Style page alignment wins over this dialog. Slurs: both mouse options off → non-magnetic slurs. Rehearsal marks: H from Other objects, V from Text styles. Magnetic slurs and tuplets: Engraving Rules only. |

## 11. System Object Positions, Order, Align, Reset (E Ref p.735–736, p.755–757)

| Command | Shortcut | Detail |
|---|---|---|
| Appearance > System Objects > **System Object Positions** | — | Click up to **11** staves where system objects are shown (the top staff is compulsory), plus **below the bottom staff**. Which styles use which positions: Edit Text Styles > **Vertical posn** (⌘⌥⇧T). Deleting a lower instance hides it only; deleting the top instance deletes all. Restore with Reset Design on the top one. |
| Appearance > **Order** spinner | — | Type a layer number or use the paddles |
| **Bring to Front** / **Bring Forward** / **Send Backward** / **Send to Back** / **Reset to Default** | — | Layers **1–32** on p.756, but the ML Options *Order* column is described as **0–31** on p.721 (**manual contradiction**). Most objects sit around layers 10–12. Imported graphics default to layer 1. |
| Appearance > Align > **Row** | ⌘⇧R | Average vertical position. Across staves, it aligns the distance from each object's own staff. Works for system text of the same style group, not system + staff objects. |
| Appearance > Align > **Column** | ⌘⇧C | Average horizontal position |
| Select all similar first | Home > Select > **More** ⌘⇧A | — |
| **Reset Position** | ⌘⇧P | Text and rehearsal marks → aligned to notes (rows of lyrics and chord symbols realigned). Symbols → over the note. Lines → ends snap to notes; slurs become magnetic. Tuplets → magnetic. Accidentals → horizontal reset. Stems and beams → defaults. Also: staff indents, right-indent handles, the split-system gap. |
| **Reset Design** | ⌘⇧D | Unhides hidden beams, flags and hooks. Restores deleted system-text instances. Resets graphic scale, slur and tie curvature and symmetry, and text formatting. |
| **Reset to Score Position** / **Reset to Score Design** | ⌘⌥⇧P / ⌘⌥⇧D (E shortcut table) | In a part: copy the score's value. In the score: reset all parts. |
| ⇧ while ⌥-click-copying text | — | The copy lands in its default position (E Ref p.735) |
| Graph paper | Preferences > Textures **Paper, graph** | Grid lines are 1 space apart at 200% |

## 12. Attachment (E Ref p.736–738)
| Rule | Detail |
|---|---|
| Indicator | A **dashed grey arrow** to the staff and rhythmic position (View > Invisibles > **Attachment Lines**). Not shown for notes, rests or system objects. ⌘A shows all of them; triple-clicking a staff shows that staff's. |
| Horizontal | Attached to a rhythmic position. An object between notes keeps the same **proportional** position when the spacing changes. |
| Vertical | Staff objects follow their staff and go into that staff's part |
| Re-attach | Drag the object until it **touches the other staff**. The arrow jumps; then drag it back. |
| Keyboard exception | Dynamics between the two staves of one keyboard instrument are fine (same part) |
| In parts | Attachment **can't** be changed in a part. The line turns red with increasing intensity the further the object is dragged. |
| System objects | Purple when selected; they go into every part |
| Check | Plug-in **Check Attachments** (`../plugins/`) |

## 13. View aids that support layout editing (E Ref p.804–814)
| Feature | Shortcut | Detail |
|---|---|---|
| Document View: **Spreads Horizontally** (default) / **Spreads Vertically** / **Pages Horizontally** / **Pages Vertically** / **Panorama** | Panorama **⇧P** | Panorama hides the Navigator and turns on Invisibles > Bar Numbers. Page-aligned text is hidden. Breaks have no visible effect. Hide Empty Staves doesn't apply. Go to Page, Page Number Change and Align Staves are disabled. Printing uses Page view. When the start of the music scrolls out of view, the clef and key are shown in light blue. |
| Scrolling | Home/End = left/right a screen. PgUp/PgDn = up/down. Wheel; ⌥ = by screen; ⇧ = horizontal. | — |
| Zoom | ⌘+ / ⌘−, ⌘ + wheel, **⌘0 = Fit page**, **⌘1 = 100%**. Status-bar slider in ±10% steps. Zoom tool: click = in, ⌥-click = out, drag = zoom to area, Esc = stop. | Default: zooms to Fit page width during playback |
| **Timeline** | ⌘⌥N (the manual gives the same shortcut as Navigator: **contradiction**) | Lanes: Rehearsal Marks, Comments, Tempo Markings, Time Signatures, Key Signatures, Repeats, Titles, Hit Points, Other. Rulers: bar numbers and timecode. Score view shows bars with music per staff. Click to jump (an animated outline appears). **+ / − / Fit** zoom. Options include presets, Show, colour, Move Up/Down, Font Size, Show Timecode and Show Repeats. |
| Invisibles | Hidden Objects **⌥⇧H** | **Bar Numbers**, **Page Margins**, **Handles** (always shows the grey handles), **Hidden Objects** (shown grey and editable), **Layout Marks** (stored separately for Focus mode), **Attachment Lines**, **Playback Line**, **Comments**, **Replay Line**, **Highlights**, **Differences In Parts** (orange), **Differences Between Versions**, **Hide All** |
| Note Colors | — | **Voice Colors** / **Notes Out of Range** (default: red = impossible, dark red = professional only) / **None** |
| New Window / Tile / Full Screen | Full Screen ⌘U | Lets you look at one score at two zooms at once |

## 14. Manual contradictions found here
- Draw layers are 1–32 (p.756) vs 0–31 (p.721).
- Timeline and Navigator are both given ⌘⌥N (p.807, p.813).
- p.712: Auto-Optimize is described as available in "Sibelius and Sibelius Ultimate", while Focus on Staves and Layout & Formatting are marked Ultimate-only. The tier gating doesn't matter for the user-facing behaviour.

## 15. Takeaways for Piano Trainer (I)
1. Keep the piano grand-staff gap separate from system justification, as Sibelius does by default. Expose one "RH–LH gap" value and an independent-move gesture (⇧-drag) for one system.
2. Breaks should be barline-attached toggles that cycle auto → suppressed → manual, with a visible layout mark you can select and delete.
3. "Make Into System/Page" and "Lock Format" are a simple, powerful pair: force N bars onto a line, and stop them reflowing.
4. Collision avoidance with a per-object Default/On/Off override, a "hold a modifier to bypass snapping while dragging", and red colouring for collisions that couldn't be solved.
5. Every drag is undoable and resettable with one command (Reset Position ⌘⇧P / Reset Design ⌘⇧D). Copy this split between "position" and "design".
