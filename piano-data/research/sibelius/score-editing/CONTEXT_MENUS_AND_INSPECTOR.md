# Sibelius 26.8 — context menus, Inspector, Command Search

This file covers the right-click menus on the score, the Inspector (every panel and field), word menus, the Mac menu bar, and Command Search / the Commands gallery.

**Sources**
- Menu resources are in the app binary. Each `*_CONTEXT_MENU` resource is a list of label + command-ID pairs, extracted with `strings`. These rows are tagged **E bin**.
- Behaviour comes from the Reference manual: "Ref p.N" = PDF page marker; the printed page = N − 56.
- I = inferred. ND = not documented.

**Deduplication caveat (applies to every menu below).** The string table stores each label only once. If a label was already used earlier in the binary (for example `Cu&t` in the Mac Edit menu), it is **missing** from later menus, and only its `IDM_*` command ID may be left. Where only an ID is left, the label below is reconstructed from the ID and tagged I. Where neither is left, the item cannot be seen at all.

"Right-click" on Mac = Ctrl-click or a secondary click (E Ref p.719 "right-click (Windows) or Control-click (Mac)").

---

## 1. Item context menu — right-click on a selection (`ITEM_CONTEXT_MENU`, E bin)

Items are listed in the order they appear in the binary. `&` marks the mnemonic letter.

| # | Item | Submenu items | Command ID(s) | Behaviour source |
|---|---|---|---|---|
| 1 | `&Copy` | — | (deduplicated: IDM_COPY) | Ref p.209 |
| — | Cut / Paste / Delete | — | not visible: deduplicated. Whether they are present is I. | — |
| 2 | `Capture &Idea` | — | IDM_COPYASIDEA | Shortcut ⇧I (Ref p.831) |
| 3 | `&Voice` ▸ | Voice 1 / Voice 2 / Voice 3 / Voice 4 (labels I, from IDs) · All voices (I, from IDM_SELECTION_VOICE_ALL) · `Swap 1 and &2` · `Swap 1 and &3` · `Swap 1 and &4` · `&Swap 2 and 3` · `S&wap 2 and 4` · `Sw&ap 3 and 4` | IDM_VOICE1–4, IDM_SELECTION_VOICE_ALL, IDM_SWAP_1_2 … IDM_SWAP_3_4 | ⌥1–⌥4, ⌥5; Swap 1 and 2 = ⇧V (Ref p.352–356) |
| 4 | `&Hide or Show` ▸ | Hide or Show (I, from ID) · `Show in Sc&ore` · `Show in &Parts` · `Show in A&ll` | IDM_SELECTION_HIDESHOW_* | Hide or Show ⌘⇧H. Show in Score = visible only in the full score. Show in Parts = visible only in parts. Show in All = visible in both (Ref p.266–267). |
| 5 | `&Magnetic Layout` ▸ | `&Default` · On (I, from ID) · `O&ff` | IDM_SELECTION_MAGNETICLAYOUT_DEFAULT/ON/OFF | Same as the Layout > Magnetic Layout > Object combo (Ref p.719) |
| 6 | `&Order` ▸ | `Bring to &Front` · `Bring Forwar&d` · `Send Bac&kward` · `Send to &Back` · `&Reset To Default` | IDM_ORDERING_MOVETOFRONT / MOVEFORWARD / MOVEBACK / MOVETOBACK / DEFAULT | Layer to 32 / +1 / −1 / 1 / default (Ref p.756–757) |
| 7 | `Chord S&ymbol` ▸ (chord symbols only, I) | `Equivalent Chord &Text` · `&Respell Chord Text` · `Revoice Chord &Diagram` · `&Edit Chord Diagram...` · `Add/Remove Chord Te&xt` · `Add/Remove Chord D&iagram` · `Add/Remove Chord Text R&oot` | IDM_CHANGE_CHORD_SYMBOL, IDM_RESPELL_CHORD_SYMBOL, IDM_CYCLE_CHORD_SHAPE, IDM_EDIT_CHORD_DIAGRAM, IDM_ADD_OR_REMOVE_CHORD_SYMBOL / _DIAGRAM / _ROOT_AND_TYPE | See [TEXT_AND_CHORD_SYMBOLS.md](TEXT_AND_CHORD_SYMBOLS.md) |
| 8 | `Graphic` ▸ (graphics only, I) | `Adjust Color...` · `Rotate 180 degrees` · `Rotate 90 degrees CW` · `Rotate 90 degrees CCW` · `Flip Horizontally` · `Flip Vertically` · `Change Link Source...` | IDM_GRAPHIC_ADJUSTCOLOURS, _ROTATE180, _ROTATE90, _ROTATE270, _FLIPX, _FLIPY, _CHANGELINKSOURCE | See EDITING_BY_OBJECT.md (Graphic) |
| 9 | `C&olor...` | — | IDM_COLOUR | ⌘J colour picker (Ref p.259) |
| 10 | `Reappl&y Color` | — | IDM_REAPPLY_COLOUR | Re-apply Color ⌘⇧J (E shortcut table Ref p.826–836); behaviour = applies the last-used colour (I) |
| 11 | `Inspector...` | — | IDM_SHOWINSPECTOR | ⌘⇧I (Ref p.268) |

Whether a submenu is shown or disabled depends on the selection type. For example, Chord Symbol only appears for chord symbols. This is **I**: the manual doesn't say.

Variants (E bin resource names, contents mostly deduplicated, so **not recoverable**):
- `ITEM_CONTEXT_MENU_STUDENT`: 3 popups.
- `ITEM_CONTEXT_MENU_FIRST`: 4 popups. One label, `&Hide`, survived, plus numeric IDs 4818, 4822 and 4823.

These are the menus for the reduced Sibelius / Sibelius First tiers (I: from the naming).

## 2. Create context menu — right-click on empty paper with nothing selected (`CREATE_CONTEXT_MENU`, E bin)

Open it with **Ctrl-click with nothing selected** on Mac (**⇧F10** or right-click on Windows) (E shortcut table, Ref p.826–836).

| Top level | Submenu items | Command ID | Equivalent (E Ref) |
|---|---|---|---|
| `&Bar` ▸ | `At &End` · `&Single` · `&Other...` | IDM_ADDBAR / IDM_INSERTBAR / IDM_INSERTBARS | ⌘B / ⌘⇧B / ⌥B (p.255) |
| `B&arline` ▸ | `&Start Repeat` · `&End Repeat` · `&Double` · `D&ashed` · `&Final` · `&Invisible` · `&Normal` · `&Tick` · `S&hort` · `&Between Staves` · `Thi&ck` · `Tri&ple` · `D&otted` (13) | IDM_*BARLINE | Notations > Barline (p.408–415) |
| `&Chord Symbol` | — | IDM_GUITAR_FRAMES | ⌘K |
| `Cle&f...` | — | IDM_CLEFSTYLES | Q |
| `Co&mment` | — | IDM_COMMENT_TOOL | Review > Comments > Add Comment ⌥⇧C |
| `&Graphic...` | — | IDM_GRAPHIC | Notations > Graphic |
| `&Highlight` | — | IDM_CREATEHIGHLIGHT | Review > Highlight |
| `&Instruments...` | — | IDM_NEWINSTRUMENT | I |
| `&Key Signature...` | — | IDM_KEYSIGNATURES | K |
| `&Line...` | — | IDM_LINESTYLES | L |
| `&Rehearsal Mark...` | — | IDM_CONSECUTIVE_REHEARSAL_MARK | ⌘R |
| `&Symbol...` | — | IDM_SYMBOLS | Z |
| `Te&xt` ▸ | `E&XPRESSION` · `TECHNI&QUE` · `L&yrics` ▸ (`&LYRICS`, `L&YRICS_VERSE_2`, `&From Text File...`) · `&Other Staff Text` ▸ (a list filled at runtime: `[TEMP]` placeholder) · `T&ITLE` · `&SUBTITLE` · `COM&POSER` · `LY&RICIST` · `&DEDICATION` · `T&EMPO` · `METRONOME_MAR&K` · `Ot&her System Text` ▸ (`&COPYRIGHT LINE`, `HEADER #&1`, `HEADER #&2`, `&FOOTER #1`, `F&OOTER #2`) · `&Blank Page Text` ▸ (filled at runtime) · `Special &Text` ▸ (`&Bar numbers`, `Chord s&ymbol`, `&Chord diagram fret`, `Instrument &name at top left`, `Instrument name&s`, `&Multirests`, `&Page numbers`, `&Rehearsal Marks`, `&Time signatures`, `Time signatures (&huge)`, `Time signatures (&large)`, `T&ab (letters)`, `Ta&b (numbers)`, `Tu&plets`) | IDM_TEXT_* | The upper-case labels are style-ID placeholders that are replaced by the style's display name at runtime (I). See TEXT_AND_CHORD_SYMBOLS.md. |
| `&Time Signature...` | — | IDM_TIMESIGNATURE | T |
| `Title Page...` | — | IDM_CREATE_TITLE_PAGE | Layout > Document Setup > Title Page (p.709) |
| `Tu&plet...` | — | IDM_TUPLET | Triplet > Other (p.323) |
| `&Other` ▸ | `&Bar Number Change...` · `B&racket or Brace` ▸ (`&Bracket`, `&Sub-bracket`, `B&race`) · `Guitar Scale Diagram...` · `&Hit Point` · `&Instrument Change...` · `&Ossia Staff` ▸ (`Ossia &Above`, `Ossia &Below`) · `&Page Number Change...` · `Live Tempo Tap Point` | IDM_BARNUMBERCHANGE, IDM_BRACKET, IDM_SUBBRACKET, IDM_BRACE, IDM_CREATESCALEDIAGRAM, IDM_CREATE_HITPOINT, IDM_CREATE_INSTRUMENTCHANGE, IDM_ADDOSSIAABOVE/BELOW, IDM_PAGENUMBERCHANGE, IDM_CREATE_LIVE_TEMPO_TAP_POINT | — |

After you choose an item with nothing selected, the pointer is "loaded" (coloured), and you click in the score to place the object (E Ref p.255, p.415 and others; see EDITING_BY_OBJECT.md U-CTXCREATE).

## 3. Other context menus in the binary (E bin)

| Resource | Items | Where it appears |
|---|---|---|
| `IDEA_LIST_CONTEXT_MENU` (`&Ideas`) | `&Copy to Clipboard`, `D&uplicate`, (switch location, label deduplicated), (Delete, deduplicated), `&Edit Idea...`, `Edit Idea In&fo...`, `Edit Color...` | Ideas panel (`../ui-flow/`) |
| `IDEA_LIST_CONTEXT_MENU_FIRST` | Contents deduplicated | Ideas panel, First tier |
| `TRACKFILTER_CONTEXT_MENU` | `Voice 1`, `Voice 2`, `Voice 3`, `Voice 4`, `Player 1`, `Player 2`, (active toggle, IDM_TRACKFILTER_ACTIVE) | Staff Filter menu (Ref p.235–238: "Add Staff Filter" via Command Search) (I: the mapping is from the names) |
| `DLGED_*` | `&Properties...`, `&Delete`, `&Grid...`, `Set &Creation Order`, `&Test` | Plug-in dialog editor, not the score |

## 4. Mac menu bar (`MAC_MENU`, E bin)

| Menu | Items |
|---|---|
| `&File` | `&New...`, `&Open...`, `&Quick Start...`, `Close &Tab`, `&Close Window`, `Close A&ll`, `&Save`, `Save &As...`, `P&references...` |
| `&Edit` | `&Undo`, `U&ndo History...`, `&Redo`, `R&edo History...`, `Cu&t`, `Cop&y`, `&Paste`, `&Delete`, `Select &All` |
| `&Window` | `Minimize` (⌘M), `Zoom`, `S&elect Next Tab`, `Se&lect Previous Tab` |
| `&Help` | `%app &Tutorials`, `%app &Reference`, `&What's New in %app`, `&Online Support`, `&Activate %app...`, `&Deactivate %app...`, `Chec&k out Licence...`, `Chec&k in Licence`, `&About %app` |

Everything else is on the Ribbon (E Ref p.814).

Undo rules (E Ref p.70, also in SELECTION.md):
- Mouse drags and selection changes are recorded in the undo history.
- They are excluded from "Redo" used as repeat.

## 5. Word menus — right-click while typing text (E Ref p.498, p.502–503)

| Item | Detail |
|---|---|
| Trigger | Right-click (Ctrl-click) while the text cursor is inside a text object. You get the word menu for that **text style**. |
| Content | Each style has its own menu: dynamics for Expression, tempo words for Tempo, accidentals for Technique and chord text, © for copyright, and wildcards for title text |
| Editing | Preferences > **Word Menus**: **Menu** name, **New** / **Apply** / **Delete**, **Words** text box, **Move Up** / **Move Down**, **Shortcut**, **Use music text font**, **Menu font size** |
| Link to a style | Edit Text Style > Font tab > **Word menu** |

Full per-style detail: [TEXT_AND_CHORD_SYMBOLS.md](TEXT_AND_CHORD_SYMBOLS.md) and EDITING_BY_OBJECT.md (Text section).

## 6. Inspector (Home > Edit > Inspector, ⌘⇧I) — E Ref p.268–275; panel resource names E bin `IDD_PROPERTIES_*`

### 6.1 Window behaviour
| Item | Detail |
|---|---|
| Open | ⌘⇧I, Home > Edit > **Inspector**, or the context menu **Inspector...** |
| Default place | Docked on the **left** of the score window. Can dock left or right, or float. Double-click the title bar to toggle docked/floating. A **Restore Window** button is shown when docked. |
| Focus | Opening it moves keyboard focus to the Inspector. **Tab / ⇧Tab** cycle through controls. **Return** confirms. **Esc** cancels the edit and clears the Inspector. |
| Title | **No selection** / **Edit System Text** / **Edit Text** / **Edit Note** / **Edit Passage** / **Edit Multiple Selection** |
| Sections | Up to **6**: General, Text, Playback, Lines, Bars, Notes. Usually 2–3 are shown, because only the relevant ones appear. Click a section title or its **Collapse/Expand** button. A scroll bar appears when they don't fit. |
| Units | X, Y and offsets are in **spaces** |

The binary also has `IDD_PROPERTIES_GUITAR` (`Notehead:`, `Size:`, `Text font:`). This is a chord-diagram properties panel; the manual doesn't list it as an Inspector section (I).

### 6.2 General panel (`IDD_PROPERTIES_GENERAL`)
| Field | Type | Meaning | Source |
|---|---|---|---|
| **Show** / **Hide** (drop-down) | menu | Hide or Show / Show in Score / Show in Parts / Show in All (I: same items as the context menu) | E Ref p.267, p.269 |
| **X** | number, spaces | Horizontal offset from the attachment point. Use it for notes out of alignment and rehearsal marks off the barline. | E Ref p.269 |
| **Y** | number, spaces | Notes and chords: **stem length**. Lines and text: distance above the default position. | E Ref p.269 |
| **Scale** n% | number | Chord diagrams and guitar scale diagrams | E Ref p.269 |
| **Flip** | checkbox | Stem direction. Also flips slurs, tuplet brackets, articulations and tie curvature. Same as **X** (Home > Edit > Flip). | E Ref p.269 |
| **Cue-sized** | checkbox | Notes, lines, symbols and staff text. Same as the F8 cue button. | E Ref p.269 |
| `Magnetic Layout:` | combo | Default / On / Off (I: mirrors the Ribbon) | E bin |
| `Custom order:` | number | Draw layer (I: mirrors Appearance > Order) | E bin |
| `Page` / `Staff` | labels | Probably the attachment read-out (I) | E bin |

### 6.3 Text panel (`IDD_PROPERTIES_TEXT`)
| Field | Values | Source |
|---|---|---|
| **Character Styles** | **Bold**, **Italic**, **Underline**, **Subscript**, **Superscript** | E Ref p.270 |
| **Vertical align** | Top / Middle / Bottom of a fixed frame | E Ref p.270 |
| **Alignment** | **Left** / **Center** / **Right** / **Justified** | E Ref p.270 |
| **Spacing** | Leading (line spacing) | E Ref p.270 |
| **Angle** | Degrees; positive = counter-clockwise | E Ref p.270 |
| **Tracking** | Space between characters | E Ref p.270 |
| **Text scale** **X** / **Y** | Width / height % | E Ref p.270 |
| **Fixed** / **Auto** | Frame mode | E Ref p.270 |
| **Width** / **Height** | Spaces (fixed frame) | E Ref p.270 |
| **Erase background** | Checkbox + colour swatch | E Ref p.270–271 |
| `Size` | (E bin label; font size is set on Text > Format) | E bin |

### 6.4 Playback panel (`IDD_PROPERTIES_PLAYBACK`)
| Field | Values | Source |
|---|---|---|
| `Play on pass:` | Checkboxes **1–8** (text, lines, repeat barlines, notes) | E Ref p.271 |
| `Last time ending` | checkbox | E Ref p.271 |
| `Jump at bar end` | checkbox | E Ref p.271 |
| `Live velocity` / `Live start position` / `Live duration` | numbers | E Ref p.271 |
| `Fermata:` | duration (plus `Extend duration`, E bin) | E Ref p.271 |
| `Add gap` | caesura silence | E Ref p.272 |
| Breath mark | shortening of the preceding note | E Ref p.272 |
| `Gliss / Rit / Accel:` | playback effect | E Ref p.272 |
| Grace note | position relative to the beat and duration | E Ref p.272 |
| `Hairpin:` | final dynamic or % change; default **Auto** | E Ref p.272 |
| Trill | `Diatonic`, `Trill: Half steps`, `Speed` (notes per second), `Start on upper note`, `Play straight` (turns off the humanised rhythm) | E Ref p.272 |
| `Tremolo:` | play the tremolo or buzz roll on/off | E Ref p.272 |

### 6.5 Lines panel (`IDD_PROPERTIES_LINES`)
| Field | Values | Source |
|---|---|---|
| `End:` **X** / **Y** | Right-end offset, in spaces | E Ref p.273 |
| `Slur left curve:` / `Slur right curve:` / `Slur thickness:` | numbers | E Ref p.273 |
| `Avoid collisions under arc` | checkbox | E Ref p.273 |
| `Hairpin end apertures:` / `Hairpin continuation apertures:` | `Closed` / `Open` / `Small` / `Large` | E Ref p.273, E bin |
| Slide ends / Slide style | glissando ends and style | E Ref p.273 |

### 6.6 Bars panel (`IDD_PROPERTIES_BARS`) — select a bar (light-blue box) or its end barline
| Field | Values | Source |
|---|---|---|
| `Brackets` / `Initial barline` / `Clefs` / `Key signature` | checkboxes: whether each is drawn at the start of a system or after a split-system gap | E Ref p.273, E bin |
| `Split multirest` | checkbox | E Ref p.273 |
| `Section end` | checkbox (affects instrument-name formats; add a break too) | E Ref p.273 |
| Break drop-down | `No break` / `System break` / `Page break` / `Middle of system` / `Middle of page` / `Special Page Break` (the "Middle of" values are used internally by Lock Format, Keep Bars Together and Make Into; ignore them) | E Ref p.273, E bin `IDS_BREAK_*` |
| `Gap before bar` | spaces: start-of-system indent, or the split-system gap | E Ref p.273 |
| Staff size | **Normal** / **Medium** / **Small** / **Extra Small** for the selected staves. Selecting 2 or more bars creates a new system; a selection across a break adds a system break at its start. | E Ref p.273 |

### 6.7 Notes panel (`IDD_PROPERTIES_NOTES`)
| Field | Values / units | Keyboard equivalent | Source |
|---|---|---|---|
| `Accidental:` **X** | spaces; + = right | ⌥←/→ | E Ref p.275 |
| `Rest:` **Y** | spaces | ↑/↓ (⌘ = 2-space steps) | E Ref p.275 |
| **Tie style** / **Tie-into style** | **Solid** / **Dashed** / **Dotted** | — | E Ref p.275 |
| **Tie dash length**, **Tie dash gap length** | for Dashed | — | E Ref p.275 |
| **Tie dot radius**, **Tie dot gap length** | for Dotted | — | E Ref p.275 |
| `Tie shoulder:` / Tie-into shoulder **%** + **Def** | higher = flatter; Def = the Engraving Rules Ties 1 value | — | E Ref p.275 |
| `Tie middle:` **Y** | spaces | ↑/↓ on the tie | E Ref p.275 |
| `Tie ends:` **Y** (right end), **L**, **R** | spaces | ⌥⇧←/→ on a tie end (⌘ = big steps) | E Ref p.275 |
| **L.V.** | checkbox: uses the Ties 1 L.V. length | — | E Ref p.275 |
| `Tuplet:` | number/bracket appearance (see NOTE_INPUT §8) | — | E Ref p.275 |
| `Flip fractional beam` | checkbox | — | E Ref p.275 |

## 7. Command Search and the Commands gallery
| Item | Detail | Source |
|---|---|---|
| Command Search field | In the title-bar area. It searches Ribbon commands, File page, Keypad, Inspector and Add or Remove Instruments items by name. Results appear as you type. Click one, or ↑/↓ then **Return**. | E Ref p.64 |
| Enter the field | **,** (comma). You can set another shortcut: Preferences > Keyboard Shortcuts > **Other** > **Activate Command Search**. | E Ref p.64 |
| Commands only available here | e.g. **Make Into Bar**, **Show/Hide Status Bar**, **Add Staff Filter**, **Notate Glissando** | E Ref p.258, p.69, p.238 |
| Home > **Commands** gallery | Every command, alphabetical **by category**: by location (File tab, Home tab, Keypad…) or by function (Moving, Zoom, Selection…). Shortcuts are shown on the right. Click to run. The **All** header filters by sub-category. There is a **Search** field. | E Ref p.289–290 |

## 8. Takeaways for Piano Trainer (I)
1. Two separate right-click menus are worth copying: **Create** (on empty paper; lists everything you can add) and **Item** (on a selection: Voice, Hide/Show, Collision override, Order, Colour, Properties). This keeps both menus short.
2. An Inspector-style properties panel whose title says what is selected ("Edit Note", "Edit Passage") and that shows only the relevant sections. X/Y offsets in staff spaces, plus a "Def" reset per field.
3. Every Inspector field should also have a keyboard nudge (accidental ⌥←/→, rest ↑/↓, tie ends ⌥⇧←/→), so power users never have to open the panel.
4. Command Search on a single key (",") gives access to every command, including ones not on any toolbar.
