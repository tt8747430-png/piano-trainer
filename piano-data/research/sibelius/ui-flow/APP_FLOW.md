# Sibelius 26.8 — App Flow (Mac)

How Sibelius 26.8.0.12116 is laid out and how a user moves through it, from launch to printed parts. Written as a blueprint for Piano Trainer.

**Citation convention:** "Reference p.N" means the printed page N of *Sibelius Reference.pdf*. The PDF page index is N+56.

**Tags:**
- *exact*: read from the cited manual page, or from a string or `.ui` file in the app binary.
- *inferred*: derived from other evidence; the reason is given.
- "KT" is the ribbon key tip. KT values come from the strings in the binary (*exact*). "—" means the key tip string sits in a deduplicated pool and could not be tied to its button.
- Mac shortcuts are the default "Standard menus and shortcuts" set (Reference pp.770–780). Full list: [SHORTCUTS.md](SHORTCUTS.md).

## Contents
1. [Launch and Quick Start](#1-launch-and-quick-start)
2. [New Score flow](#2-new-score-flow)
3. [Score window layout](#3-score-window-layout)
4. [Ribbon — every tab, group and control](#4-ribbon)
5. [Keyboard access: key tips, screen tips, Command Search](#5-keyboard-access)
6. [Document views and zoom](#6-document-views-and-zoom)
7. [Panels (tool windows)](#7-panels)
8. [Walkthroughs](#8-walkthroughs)
9. [Not recovered](#9-not-recovered)

---

## 1. Launch and Quick Start

Launch behaviour comes from Preferences > Other (Ultimate) or General (Artist/First): "When Sibelius starts:" can be set to **Open most recent score**, **Open to a blank score** or **Show Quick Start**, plus a **Play music** checkbox (*exact*, `.ui` IDD_PREFERENCESDIALOG_OTHER; Reference p.141). The Quick Start window is class `QuickStartWindow` (*exact*, binary).

### 1.1 Quick Start tabs

The tab names below are *exact* binary strings (`IDS_QUICKSTART_*`; `&` marks the mnemonic). Control+Tab and Control+Shift+Tab move to the next and previous tab (*exact*: binary strings "next tab Ctrl+Tab" / "previous tab Ctrl+Shift+Tab").

| # | Tab | Content | Source |
|---|---|---|---|
| 1 | &Recent | Thumbnails of recent scores, grouped under **Today**, **Yesterday**, **This week**, **This month** and **Older**. Has a **Search text** field, a thumbnail-size zoom slider and an info panel (Title, Subtitle, Composer, Arranger, Lyricist, Pages, duration, filename) with Open and Play buttons. | exact strings `IDS_QUICKSTART_TODAY…OLDER`, `_INFO_*`, `_SEARCH_TEXT`, `_ZOOM`; slots `ScoreInfoOpenPressed`, `ScoreInfoPlayPressed` |
| 2 | &New Score | Manuscript paper gallery, grouped by category. Clicking once opens the setup pane (§2). Double-clicking creates the score at once. | exact, Reference pp.25–26 |
| 3 | &Import | Four tiles. **MIDI file**: "Open a MIDI file created in another music application…". **MusicXML File**: "Open a MusicXML file exported from another music application." **PhotoScore**: scan printed music or read PDFs. **AudioScore**: input notes with a microphone. | exact strings `IDS_QUICKSTART_FILETYPE_*` |
| 4 | &Learn | **Quick Tour**, **What's New**, **Sibelius for Switchers**, **Documentation**, **Resources** (videos) | exact strings `IDS_QUICKSTART_HELP_*`, `_DOCUMENTATION`, `_VIDEOS` |
| 5 | Latest Ne&ws | RSS news feed with **Read more...** links. Shows "News feed disabled." when switched off and "Unable to reach news feed." when offline. | exact strings |
| — | Score Starter | Title of the starter-template category (Components/Score Starter Templates) | exact string `IDS_QUICKSTART_SCORE_STARTER`; placement inferred |

| Footer control | Function | Source |
|---|---|---|
| Open Other... | System Open dialog | exact `IDS_QUICKSTART_OPEN_OTHER`; Reference p.27 |
| Show Quick Start when %app starts | checkbox | exact |
| Show Quick Start again after closing last score | checkbox (also in Preferences > Other). Default on. | exact; Reference p.14 |
| Quit %app | quits | exact `IDS_QUICKSTART_QUIT_APP` |
| Close / Back | close the window / go back from the setup pane to the gallery | exact `IDS_QUICKSTART_CLOSE`, `_BACK` |

Animation: the pane slide-in (`slideInIdx`), and `geometry` / `windowOpacity` property animations. Durations are not recoverable; see [LAYOUT_AND_MOTION.md](LAYOUT_AND_MOTION.md). *exact* names, timing inferred.

### 1.2 When the last score closes

| Situation | Behaviour | Source |
|---|---|---|
| The last document window is closed | Quick Start opens again (default) | exact, Reference p.14 |
| The last *tab* is closed instead of the window | The window stays open with every Ribbon control disabled. File opens at **Recent**. | exact, Reference p.14 |
| Mac, no windows open, Dock icon clicked | Quick Start opens | exact, Reference p.14 |

---

## 2. New Score flow

Start points: Quick Start > **New Score**, or File > New (Command+N) (*exact*, Reference p.25).

### Step 1 — Manuscript paper

The categories below are *exact* (Reference pp.25–26). In each category heading, click the title bar to collapse it. Shift-click any heading to collapse or expand all of them.

| Category | Contents (as listed in the manual) | Source |
|---|---|---|
| Common | Treble staff, Bass staff, Blank (no instruments) | Reference p.25 |
| Band | brass band, concert band, school bands | Reference p.25 |
| Chamber Groups | brass, wind and string trio / quartet / quintet | Reference p.25 |
| Choral and Song | Choir (incl. "reduction"), with organ or piano, Voice + keyboard | Reference p.25 |
| Handbells | one-staff and two-staff | Reference p.25 |
| Jazz | Big band, Jazz quartet (handwritten house styles) | Reference p.25 |
| Latin | Mariachi band, Salsa band | Reference p.26 |
| Marching Band and Percussion | drum corps battery, brass, marching and military band | Reference p.26 |
| Orchestral | Classical, Romantic, Modern, concert, string, film orchestras | Reference p.26 |
| Orff Instruments | Orff classroom groups | Reference p.26 |
| Rock and Pop | guitar-driven pop groups, R & B bands | Reference p.26 |
| Solo Instruments | guitar notation and tab, Lute tablature, **Piano**, Lead sheet | Reference p.26 |

- Tiers: First and Artist have a fixed set of presets. Ultimate has 60+ editable papers (*exact*, Reference p.25).
- The preference key `DefaultManuscript` = "Blank" (*exact* key; value observed in the plist).

### Step 2 — Setup pane

This pane opens after a single click on a paper. It has four sections, each a `.ui` file. The icon resources are `:/ui/NSWDocument`, `NSWTimeSig`, `NSWKeySig`, `NSWScoreInfo` (*exact*). Buttons: **Back** and **Create** (`new_score_back`, `new_score_create`). Create can be clicked at any time (Reference p.27).

**2a. Document setup** (`IDD_DOCSETUP`)

| Control | Type | Options | Default | Source |
|---|---|---|---|---|
| Page size: | combo | page sizes (runtime list) | from the paper; European or US per Preferences | exact `.ui`; Reference p.127 |
| Portrait / Landscape | radio | 2 | from the paper | exact `.ui` |
| House style | combo | bundled `.lib` house styles + "(unchanged)" (inferred) | from the paper | exact `.ui`; items inferred |
| Change Instruments... | button | opens **Add or Remove Instruments** (`CREATEINSTRUMENTDIALOG`) | — | exact `.ui` |

**2b. Time signature, pick-up, tempo** (`IDD_TIMESETUP`)

| Group | Control | Type | Default | Source |
|---|---|---|---|---|
| Time Signature | (gallery of common time signatures) | `TimeSignatureListViewWidget` | from the paper | exact `.ui` |
| Time Signature | Other... | button → Time Signature dialog | — | exact |
| Pick-up (Upbeat) Bar | Start with bar of length: | checkbox + note-value combo (disabled until checked) | off | exact `.ui` design state |
| Tempo | Tempo text: | combo (tempo word list) | empty | exact `.ui`; items not recovered |
| Tempo | Metronome mark + (note value) = (number) | checkbox + combo + number | off | exact `.ui` |

**2c. Key signature** (`KeySignatureListViewWidget` with a category combo `keySigCombo`): a category (e.g. major / minor / no key, inferred) plus a gallery of keys. Default: from the paper. *exact* widget names; categories inferred.

**2d. Score info** (`IDD_SCOREINFOSETUP`)

| Control | Type | Source |
|---|---|---|
| Title: | text | exact `.ui` |
| Composer/Songwriter: | text | exact |
| Lyricist: | text | exact |
| Copyright: | text | exact |
| Create title page | checkbox (default off) | exact |
| Other information: | multiline | exact |

**Create** makes the score in a new window, with a single document tab named **Full Score** (Reference p.9).

---

## 3. Score window layout

Top to bottom (*exact*, Reference pp.7–9, 13):

| Zone | Contents | Source |
|---|---|---|
| Title bar / tool tab header | Mac traffic lights; Quick Access controls: **Save**, **Undo** (split: history menu), **Redo** (split: history menu) | Reference p.8, p.15 |
| Ribbon tabs | File, Home, Note Input, Notations, Text, Play, Layout, Appearance, Parts (Ultimate), Review, View | Reference p.7 |
| Command Search | search field at the right of the tab row. Press "," to focus it. It searches Ribbon, File page, Keypad, Inspector and Add or Remove Instruments. Up/Down then Return runs the command. | Reference p.8 |
| Minimize Ribbon | toggles a collapsed Ribbon (Command+F1 in the laptop set). Clicking a tab shows the Ribbon temporarily. | Reference p.9; laptop .sfs |
| Help (?) | opens the Reference Guide | Reference p.9 |
| Ribbon body | groups separated by vertical lines, with the group name in grey below. Groups collapse to one button when the window is narrow; 1920 px is needed for no collapse. | Reference pp.10–11 |
| Document tab bar | **Full Score** plus part/version tabs. Tabs can be reordered by drag and torn off into a new window. **+** opens a new tab (dynamic parts, versions, New Window); right-click on the bar does the same. **Switch tabs** lists all tabs. | Reference p.9 |
| Score area | paper on a desk (textures or colours), Panorama or pages | Reference p.143 |
| Panels | docked or floating: Keypad, Navigator, Mixer, Ideas, Keyboard, Fretboard, Transport, Video, Timeline, Inspector (§7) | Reference p.812 |
| Status bar | left: read-outs; right: document view buttons, zoom read-out (%), − slider + | Reference p.9 |

### 3.1 Status bar read-outs (left to right)

*exact*, Reference p.9. Customise them in Preferences > Status Bar; show or hide with the command "Show/Hide Status Bar" (Reference p.13).

| # | Read-out |
|---|---|
| 1 | Page n of N |
| 2 | Total number of bars |
| 3 | Instrument of the current selection |
| 4 | Range of the current selection (bar/beat) |
| 5 | Timecode of the selection |
| 6 | Pitches of the selected notes (first note or chord of a passage) |
| 7 | Harmony of the selected notes, as a chord symbol |
| 8 | Current operation (e.g. Edit Passage, Edit Text) |
| 9 | Concert (sounding) vs transposing (written) pitch |
| 10 | Focus on Staves on/off |
| 11 | Magnetic Layout enabled/disabled for the selection |
| 12 | Font and point size of the selected text |
| 13 | Document view buttons (same as View > Document View) |
| 14 | Zoom read-out % · − · slider · + (±10% per click, Reference p.753) |

### 3.2 Single-document interface

- Each score has its own window and Ribbon. Parts and versions open as tabs (*exact*, Reference p.13).
- Sibelius saves window size, tabs, zoom, view type, View-tab invisibles and open panels per score, and restores them on reopen (*exact*, Reference p.14; controlled on the Files and Display pages of Preferences).

---

## 4. Ribbon

**Columns:**
- **Control**: the exact label. ▸ marks a split button or menu; menu items are listed in the Items column.
- **KT**: key tip, typed after pressing Control and the tab key tip.
- **Mac shortcut**: from the default set.
- **Opens**: the dialog or panel the control launches.
- **Ref**: manual page (printed).

Tab key tips are *exact* where present in the binary.

### 4.0 File (Backstage)

File hides the score and shows Backstage (*exact*, Reference p.9). Each item is a page or command. Pane class names are from the binary.

| Item | KT | Mac shortcut | What it shows / does | Ref |
|---|---|---|---|---|
| Save | S | Command+S | save | Reference p.19 |
| Save As | — | Command+Shift+S | Save As dialog | Reference p.19 |
| New | N | Command+N | manuscript paper gallery (= Quick Start New Score) | Reference p.25 |
| Open | — | Command+O | open dialog | Reference p.23 |
| Close | — | Command+W | close tab/score | Reference p.65 |
| Append | — | — | append another score to the end | Reference p.78 |
| Info | I | — | score info fields (title, composer, etc.) | Reference p.21 |
| Recent | R | — | recent documents; **Clear Recent Documents**; pinned files; **Recent Places** | binary strings |
| Print | P | Command+P | print pane with preview (see walkthrough 8.4) | Reference p.79 |
| Share | J | — | Email; Publish to ScoreExchange; YouTube; Facebook; Vimeo; SoundCloud; Avid Scorch / Cloud | Reference p.23–24; binary |
| Export | — | — | Audio; Video; Graphics; PDF; MusicXML; MIDI; Manuscript Paper (Ultimate); Previous Version | Reference p.88 |
| Import | M (MI) | — | MusicXML/MIDI import options; Ideas; House style; Manuscript paper | binary `BackStageImportFileWindow.ui`; Reference p.31 |
| Teaching | T | — | Classroom Control; Worksheet Creator; Add Worksheet; Edit Worksheets | Reference p.26 |
| Help | H | — | Reference Guide, keyboard shortcuts, online help, check for updates | Reference p.2 |
| Plug-ins | — | — | Install Plug-ins (IP); Edit Plug-ins (EP); Show Plug-in Trace Window (TW); ManuScript Language Reference (MS) | Reference p.122 |
| Avid Link | L | — | Home, Profile, Messages, Find Talent (FT), Lounges, Marketplace (MP) | binary |
| Preferences | — | Command+, | Preferences dialog ([../preferences/PREFERENCES.md](../preferences/PREFERENCES.md)) | Reference p.20 |
| Exit / Quit | Q | Command+Q | quit | Reference p.780 |

### 4.1 Home (KT H)

| Group (KT) | Control | KT | Items | Mac shortcut | Opens | Ref |
|---|---|---|---|---|---|---|
| Clipboard (CL) | Paste ▸ | PA | Paste · Paste as Cue · Paste into Voice (V) · Paste MIDI · Paste MIDI Options | Command+V; Paste as Cue Command+Option+Shift+V | Paste into Voice dialog | Reference p.152 |
| Clipboard | Cut | CU | — | Command+X | — | Reference p.152 |
| Clipboard | Copy | — | — | Command+C; Option-click | — | Reference p.152 |
| Clipboard | Capture Idea | — | — | Shift+I | Ideas panel | Reference p.152 |
| Clipboard | Select Graphic | — | — | Option+G | — | Reference p.12 |
| Instruments (IN) | Add or Remove | — | — | I | Add or Remove Instruments dialog | Reference p.164 |
| Instruments | Change | CH | — | Command+Option+Shift+I | Instrument Change dialog (loads pointer) | Reference p.172 |
| Instruments | Transposing Score | — | toggle | Command+Shift+T | — | Reference p.171 |
| Instruments | Ossia Staff Above / Below | OA / OB | — | — | — | Reference p.176 |
| Instruments | Dynamic Staff Above / Below | DA / DW | — | — | — | (26.x, not in manual: not documented) |
| Instruments | Add Staff Filter | — | — | — | — | binary only |
| Instruments | (dialog launcher) Edit Instruments | EI | — | — | Edit Instruments dialog | Reference p.357 |
| Bars (BA) | Add ▸ | — | Add Bar at End · Add Single Bar · Add Multiple or Irregular Bars | Command+B · Command+Shift+B · Option+B | Create Bars dialog | Reference p.199 |
| Bars | Delete | DB | — | Command+Backspace | — | Reference p.199 |
| Bars | Split | — | — | — | — | Reference p.201 |
| Bars | Join | JB | — | — | — | Reference p.202 |
| Select (SE) | Filters ▸ | — | textual gallery of filters (Dynamics, voices, top/bottom notes…) | see SHORTCUTS.md §1 Filters | — | Reference p.153 |
| Select | Advanced | AF | — | Command+Option+Shift+F | Advanced Filter dialog | Reference p.205 |
| Select | All | SA | — | Command+A | — | Reference p.151 |
| Select | None | — | — | Esc | — | Reference p.150 |
| Select | Bars | SB | — | Command+Option+A | Select Bars dialog | Reference p.150 |
| Select | System Passage | SS | — | Option+Shift+A | — | Reference p.151 |
| Select | More | SM | — | Command+Shift+A | — | Reference p.444 |
| Edit (ED) | Hide or Show ▸ | — | Hide · Show in Score · Show in Parts · Show in All | Command+Shift+H | — | Reference p.175 |
| Edit | Color ▸ | — | Choose Color · Reapply Color | Command+J · Command+Shift+J | colour picker | Reference p.203 |
| Edit | Find ▸ | — | Find · Find Next | Command+F · Command+G | Find dialog | Reference p.149 |
| Edit | Go To ▸ | GO | Go To Bar · Go To Page | Command+Option+G · Command+Shift+G | Go To Bar / Go To Page dialogs | Reference p.518 |
| Edit | Flip | FL | — | X | — | Reference p.213 |
| Edit | Inspector | IS | — | Command+Shift+I | Inspector panel | Reference p.212 |
| Cloud Sharing (CS) | Share ▸ | — | Copy link · Copy embed code · Stop sharing | — | — | binary only (not documented) |
| Cloud Sharing | Push | CP | — | — | — | binary only |
| Cloud Sharing | Dashboard | CD | — | — | Sharing Dashboard | binary only |
| Plug-ins | Plug-ins gallery | — | categories (Batch, Other, …) | — | — | Reference p.229 |
| Commands (CM) | Commands gallery | CM | command menu | — | — | binary |

### 4.2 Note Input

| Group (KT) | Control | KT | Items | Mac shortcut | Opens | Ref |
|---|---|---|---|---|---|---|
| Setup | Input Devices | ID | — | — | Preferences > Input Devices | Reference p.280 |
| Note Input (NI) | Input Notes | — | toggle caret | N | — | Reference p.244 |
| Note Input | Triplets ▸ | TI | Duplet (2:3) · Triplet · Quadruplet (4:6) · Quintuplet (5:4) · Sextuplet (6:4) · Septuplet (7:4) · Octuplet · Nonuplet (9:8) · Other... | Command+3; Command+2–9 | Tuplet dialog (Other) | Reference p.246 |
| Note Input | Respell | RE | — | Return | — | Reference p.246 |
| Note Input | Re-input Pitches | RI | — | Option+Shift+N (laptop set) | — | Reference p.250 |
| Note Input | Repeat | RP | — | R | — | Reference p.163 |
| Note Input | Notate Glissando ▸ | FB | Diatonic · Chromatic | — | — | binary only |
| Note Input | Transpose | TR | — | Shift+T | Transpose dialog | Reference p.275 |
| Note Input | Input pitches: | — | Sounding pitches · Written pitches | — | — | Reference p.244 |
| Note Input | (dialog launcher) | — | — | — | Preferences > Note Input | Reference p.244 |
| Flexi-time | Record | RF | — | Command+Shift+F | — | Reference p.289 |
| Flexi-time | Renotate Performance | RN | — | — | Renotate Performance dialog | Reference p.290 |
| Flexi-time | (dialog launcher) Flexi-time Options | — | — | Command+Shift+O | Flexi-time Options dialog | Reference p.289 |
| Voices | Voice ▸ | VO | Voice 1 · Voice 2 · Voice 3 · Voice 4 · All Voices | Option+1…5 | — | Reference p.296 |
| Voices | Swap ▸ | — | Swap 1 and 2 · Swap 1 and 3 (13) · Swap 1 and 4 (14) · Swap 2 and 3 · Swap 2 and 4 (24) · Swap 3 and 4 (34) | Shift+V (1 and 2) | — | Reference p.300 |
| Intervals (IT) | Above ▸ | IA | Unison · 2nd · 3rd · 4th · 5th · 6th · 7th · 8ve · 9th | 1–9 | — | Reference p.246 |
| Intervals | Below ▸ | IB | same | Shift+1–9 | — | Reference p.246 |
| Cross-staff Notes | Above | — | — | Command+Shift+Up Arrow | — | Reference p.405 |
| Cross-staff Notes | Below | CB | — | Command+Shift+Down Arrow | — | Reference p.405 |
| Cross-staff Notes | Reset | CR | — | — | — | Reference p.405 |
| Arrange (AG) | Arrange ▸ | AR | Arrange · Choose Arrange Style | Command+Shift+V | Arrange dialog | Reference p.302 |
| Arrange | Explode | — | — | — | Explode dialog | Reference p.305 |
| Arrange | Reduce | RD | — | — | — | Reference p.306 |
| Arrange | (dialog launcher) Edit Arrange Styles | AS | — | — | Edit Arrange Styles | Reference p.302 |
| Transformations (TS) | Note Values ▸ | — | Double (DN) · Halve (HN) | — | — | Reference p.316 |
| Transformations | Retrograde ▸ | RG | Retrograde Pitches · Retrograde Rhythms · Retrograde | — | — | Reference p.318 |
| Transformations | Invert | IV | — | — | — | Reference p.319 |
| Transformations | More ▸ | MO | Augment Intervals · Diminish Intervals (DI) · Pitch Mapping (PM) · Randomize · Rotate Pitches (RO) · Rotate Rhythms (RT) · Rotate Rhythms and Pitches (RR) · Shuffle · Transform Scale | — | dialogs for some | Reference p.319 |
| Plug-ins | gallery | — | Accidentals, Composing Tools, Notes and Rests, Simplify Notation, Tuplets | — | — | Reference p.321 |

### 4.3 Notations

| Group (KT) | Control | KT | Items | Mac shortcut | Opens | Ref |
|---|---|---|---|---|---|---|
| Common | Clef ▸ | — | clef gallery + More Options (CC) | Q | Clef dialog | Reference p.339 |
| Common | Key Signature ▸ | K | key gallery + More Options (KS) | K | Key Signature dialog | Reference p.344 |
| Common | Time Signature ▸ | — | time gallery + More Options | T | Time Signature dialog | Reference p.348 |
| Common | Barline ▸ | BL | Start Repeat · End Repeat · Double · Dashed · Final · Invisible · Normal · Tick · Short · Between Staves · Heavy · Triple · Dotted | — | — | Reference p.354 |
| Lines (LI) | in-Ribbon Line gallery (search + category filter) | — | slurs, hairpins, octave, trills, pedal, repeat endings… + Edit Lines (EL) | L; S slur; H / Shift+H hairpins | Edit Lines dialog | Reference p.350 |
| Symbols (SY) | in-Ribbon Symbol gallery (search) | — | + More options + Edit Symbols (ES) | Z | Edit Symbols dialog | Reference p.368 |
| Noteheads (NH) | Type ▸ | NT | notehead gallery | Option+Shift+0–9 | — | Reference p.387 |
| Noteheads | Add Note Names | AN | — | — | — | Reference p.390 |
| Noteheads | Edit Noteheads | EN | — | — | Edit Noteheads dialog | Reference p.387 |
| Beams (BM) | To and From Rests | BT | — | — | — | Reference p.403 |
| Beams | Over Rests | — | — | — | — | Reference p.403 |
| Beams | Stemlets | BS | — | — | — | Reference p.410 |
| Beams | (dialog launcher) | BE | — | — | Engraving Rules > Beams and Stems | binary |
| Graphics (GS) | Graphic | — | — | — | file picker | Reference p.411 |
| Graphics | Flip ▸ | — | Horizontally · Vertically | — | — | Reference p.412 |
| Graphics | Adjust Color | — | — | — | Adjust Color dialog | Reference p.412 |
| Bracket or Brace (BX) | Bracket | BK | — | — | — | Reference p.415 |
| Bracket or Brace | Brace | BC | — | — | — | Reference p.415 |
| Bracket or Brace | Sub-bracket | — | — | — | — | Reference p.415 |
| Bracket or Brace | (dialog launcher) | BB | — | — | Engraving Rules > Brackets and Braces | binary |

### 4.4 Text

| Group (KT) | Control | KT | Items | Mac shortcut | Opens | Ref |
|---|---|---|---|---|---|---|
| Format | Text style combo | TX | text styles | — | — | Reference p.443 |
| Format | Character style | — | — | — | — | Reference p.443 |
| Format | Font family | FF | fonts | — | — | Reference p.443 |
| Format | Font style | FS | Regular · Bold · Italic · Bold Italic | — | — | binary strings |
| Format | Size | — | point sizes | — | — | Reference p.443 |
| Format | Bold / Italic / Underline | — | — | Command+B / I / U (while editing) | — | Reference p.443 |
| Format | Align Left / Center / Right / Justify | AL / — / — / JT | — | — | — | Reference p.443 |
| Styles | Styles gallery | — | Expression, Technique, Tempo, Lyrics… | Command+E / Command+T / Command+Option+T | — | Reference p.445 |
| Styles | Edit Text Styles | ET | — | Command+Option+Shift+T | Edit Text Styles dialog | Reference p.482 |
| Lyrics | Lyrics ▸ | — | Lyrics line 1–n · Lyrics above staff | Command+L · Command+Option+L | — | Reference p.473 |
| Lyrics | From Text File | — | — | — | Lyrics From Text File dialog | Reference p.474 |
| Chord Symbols | Chord Symbol | — | — | Command+K | — | Reference p.484 |
| Chord Symbols | Add From Notes | — | — | — | — | Reference p.485 |
| Chord Symbols | Equivalent | EQ | — | Command+Shift+K | — | Reference p.485 |
| Chord Symbols | Respell | — | — | — | — | Reference p.484 |
| Chord Symbols | Add/Remove ▸ | — | Chord Text (AT) · Root · Diagram | — | — | Reference p.485 |
| Chord Symbols | Revoice | — | — | Command+Option+Shift+K | — | Reference p.485 |
| Chord Symbols | Edit Chord Diagram · Guitar Scale Diagram | — | — | — | dialogs | Reference p.485 |
| Chord Symbols | (dialog launcher) Edit Chord Symbols | EC | — | — | Edit Chord Symbols | Reference p.485 |
| Rehearsal Marks | Consecutive | RM | — | Command+R | — | Reference p.510 |
| Rehearsal Marks | Restart Sequence | — | — | — | Rehearsal Mark dialog | Reference p.510 |
| Numbering | Every %1 bars / Every system / No bar numbers | EB | — | — | — | Reference p.513 |
| Numbering | Bar Number Change | BN | — | — | Bar Number Change dialog | Reference p.517 |
| Numbering | Page Number Change | PN | — | — | Page Number Change dialog | Reference p.519 |

### 4.5 Play (KT PL)

| Group (KT) | Control | KT | Items | Mac shortcut | Opens | Ref |
|---|---|---|---|---|---|---|
| Setup | Configuration | — | playback configurations | — | — | Reference p.538 |
| Setup | Mixer | — | — | M | Mixer panel | Reference p.539 |
| Setup | (dialog launcher) Playback Devices | — | — | — | Playback Devices dialog | Reference p.538 |
| Transport | Play ▸ | PY | Play From Selection · Play at Half-Speed · Replay · Move Playback Line to Selection · Loop | Space / P / Option+Space / Y | — | Reference p.538 |
| Transport | Stop ▸ | — | All Notes Off | Esc · Shift+O | — | Reference p.540 |
| Transport | Rewind / Fast-forward | — | — | [ / ] | — | Reference p.538 |
| Transport | Move to Start / Move to End | — / LE | — | Command+[ / Command+] | — | Reference p.538 |
| Live Tempo (LT) | Live Tempo | — | — | — | — | Reference p.573 |
| Live Tempo | Clear · Tap Point (TP) · Record (RL) · Calibrate · Tap Points (TA) · Display (DY) | — | — | — | — | Reference p.569 |
| Live Tempo | (dialog launcher) Options | LO | — | — | Live Tempo Options | Reference p.567 |
| Live Playback (LP) | Live Playback | — | — | Command+Option+Shift+L | — | Reference p.574 |
| Live Playback | Transform | TL | — | — | Transform Live Playback | Reference p.574 |
| Live Playback | Velocities | LV | — | — | Live Velocities editor | Reference p.574 |
| Interpretation | Performance | — | — | — | Performance dialog | Reference p.566 |
| Interpretation | Dictionary | — | — | — | Playback Dictionary | Reference p.539 |
| Interpretation | Repeats | — | — | — | Play Repeats dialog | Reference p.604 |
| Video | Video ▸ | — | Add or Remove · Half Size · Full Size · Double Size · Full Screen | — | file picker | Reference p.610 |
| Video | Timecode | TC | — | — | Timecode and Duration dialog | Reference p.609 |
| Video | Hit Point ▸ | — | Create · Edit Hit Points | Option+Shift+P | Edit Hit Points | Reference p.618 |

### 4.6 Layout

| Group (KT) | Control | KT | Items | Mac shortcut | Opens | Ref |
|---|---|---|---|---|---|---|
| Document Setup (DO) | Margins ▸ | — | presets | — | — | Reference p.649 |
| Document Setup | Orientation ▸ | OR | Portrait · Landscape | — | — | Reference p.649 |
| Document Setup | Size ▸ | — | page sizes + Custom Page Size | — | — | Reference p.648 |
| Document Setup | Normal Staff Size | — | spin (mm) | — | — | Reference p.648 |
| Document Setup | Title Page | — | — | — | Create Title Page | Reference p.653 |
| Document Setup | (dialog launcher) | — | — | Command+D | Document Setup dialog | Reference p.648 |
| Staff Spacing | Optimize | — | — | — | — | Reference p.656 |
| Staff Spacing | Auto-Optimize | AO | — | — | — | Reference p.656 |
| Staff Spacing | Spaces Between Staves / Systems | — | spin | — | — | Reference p.656 |
| Staff Spacing | Align Staves | — | — | — | Align Staves dialog | Reference p.657 |
| Staff Spacing | Reset Space Above / Below | RA / RB | — | — | — | Reference p.657 |
| Staff Spacing | (dialog launcher) | — | — | — | Engraving Rules > Staves | binary |
| Staff Visibility | Empty Staves ▸ | HS | Hide · Show | Command+Option+Shift+H / S | Show Empty Staves dialog | Reference p.177 |
| Staff Visibility | Focus on Staves | — | — | Command+Option+F | — | Reference p.177 |
| Magnetic Layout (MG) | Magnetic Layout | ML | — | — | — | Reference p.664 |
| Magnetic Layout | Freeze Positions | FR | — | — | — | Reference p.664 |
| Magnetic Layout | Object combo | — | Default · On · Off | — | — | Reference p.663 |
| Magnetic Layout | Collisions Find Next / Previous | FN / FP | — | — | — | Reference p.661 |
| Magnetic Layout | (dialog launcher) Options | — | — | — | Magnetic Layout Options | Reference p.700 |
| Breaks | Auto Breaks | — | — | — | Auto Breaks dialog | Reference p.666 |
| Breaks | System Break · Page Break (PB) · Special Page Break | — | — | Return · Command+Return · Command+Shift+Return | Special Page Break dialog | Reference p.653 |
| Breaks | Split System · Split Multirest | — | — | — | — | Reference p.675 |
| Breaks | Show Multirests | SH | — | Command+Shift+M | — | Reference p.675 |
| Format | Make Into System · Make Into Page · Make Into Bar | — | — | Option+Shift+M · Command+Option+Shift+M | — | Reference p.655 |
| Format | Lock / Unlock | LF / UF | — | Command+Shift+L / U | — | Reference p.678 |
| Format | Keep Bars Together | KT | — | — | — | Reference p.678 |

### 4.7 Appearance

| Group (KT) | Control | KT | Items | Mac shortcut | Opens | Ref |
|---|---|---|---|---|---|---|
| House Style | Engraving Rules | ER | — | Command+Shift+E | Engraving Rules (index in DIALOGS.md) | Reference p.684 |
| House Style | Note Spacing Rule | NS | — | — | Note Spacing Rule dialog | Reference p.685 |
| House Style | Export / Import | EX / IM | — | — | Export / Import House Style | Reference p.688 |
| Instrument and Staff Names | At start / Subsequently (SU) / At new sections (NE) | — | Full · Short · None | — | — | page not located (inferred section)|
| Instrument and Staff Names | (dialog launcher) | IE | — | — | Engraving Rules > Instruments | binary |
| Design and Position | Reset Design · Reset Position | — | — | Command+Shift+D · Command+Shift+P | — | Reference p.697 |
| Design and Position | Reset to Score Design (SD) · Reset to Score Position | — | — | Command+Option+Shift+D · P | — | Reference p.697 |
| Design and Position | (dialog launcher) Default Positions | DP | — | — | Default Positions dialog | Reference p.369 |
| Reset Notes | Reset Selection · Auto-Respace · Beam Groups (BG) · Stems and Beam Positions · Tab Fingerings (TF) | — | — | Command+Shift+N (spacing) | — | Reference p.690 |
| System Objects | System Objects | — | positions | — | System Object Positions dialog | Reference p.700 |
| Align | Row / Column | — | — | Command+Shift+R / C | — | Reference p.444 |
| Order | Order spin · Bring to Front (layer 32) · Send to Back (layer 1) · Bring Forward (BF) · Send Backward · Reset to Default | — | — | — | — | Reference p.700 |

### 4.8 Parts (Ultimate only)

| Group | Control | Items | Opens | Ref |
|---|---|---|---|---|
| Setup | New Part · Copy and Change Instrument · Included Staves · Change Order · Delete | — | New Part / Staves in Part dialogs | Reference p.706 |
| Layout | Part Appearance ▸ | Current Part · Open Parts · All Parts | Part Appearance dialog | Reference p.519 |
| Layout | Copy Part Layout | — | Copy Part Layout dialog | Reference p.711 |
| Reset | Reset | — | — | Reference p.709 |
| Print | Copies · Print | Print All Parts | Copies dialog (0–99 per part) · File > Print | Reference p.706 |
| Extract | Extract | — | Extract Parts dialog | Reference p.718 |

### 4.9 Review

| Group (KT) | Control | KT | Mac shortcut | Opens | Ref |
|---|---|---|---|---|---|
| Annotations (AA) | Annotate | — | — | — | Reference p.727 |
| Comments | New Comment | CT | Option+Shift+C | — | Reference p.728 |
| Comments | Previous / Next | PC / NC | — | — | Reference p.728 |
| Highlights | Highlight | HI | — | — | Reference p.730 |
| Versions (VE) | Edit Versions | EV | — | Edit Versions dialog | Reference p.733 |
| Versions | New Version · Previous · Next (NV) · Make Current (MC) · Export Log · Export Current | — | — | New Version dialog | Reference p.732 |
| Compare | Compare · Previous / Next Difference (ND) | — | Command+Option+C (panel) | Compare panel | Reference p.736 |
| Restrictions | Review Mode | — | — | — | Reference p.739 |

### 4.10 View

| Group (KT) | Control | KT | Items | Mac shortcut | Ref |
|---|---|---|---|---|---|
| Document View (DV) | Spreads Horizontally · Spreads Vertically (SV) · Pages Horizontally (PH) · Pages Vertically · Panorama | — | — | Shift+P (Panorama) | Reference p.748 |
| Zoom (ZO) | Zoom ▸ (tool + presets) | ZM | 12.5% · 25% · 37.5% · 50% · 62.5% · 75% · 87.5% · 100% · 125% · 150% · 200% · 300% · 400% · 800% · Fit System Width · Page Width · Page Height · Page · Two Pages · Actual Size (72 dpi) | Command+= / Command+− | Reference p.754 |
| Zoom | 100% | Z1 | — | Command+1 | Reference p.753 |
| Zoom | Fit Page · Fit System Width | — | — | Command+0 | Reference p.753 |
| Invisibles | Hide All · Bar Numbers · Page Margins · Handles (HA) · Hidden Objects (HO) · Layout Marks (LM) · Attachment Lines · Playback Line · Annotations · Comments · Replay Marker · Differences In Parts · Differences Between Versions (BV) | — | — | Option+Shift+H (Hidden Objects) | Reference p.749 |
| Magnetic Layout (MY) | Collisions · Groups · Original Positions (OP) | — | — | — | Reference p.661 |
| Rulers | Staff · Object · Selection | — | — | Command+Option+Shift+R · Option+Shift+R | Reference p.657 |
| Note Colors | Voice Colors · Notes Out of Range · None | — | — | — | Reference p.297 |
| Panels | Hide All (HP) · Legacy Keypad (KP) · Navigator · Mixer (MX) · Keyboard (KB) · Fretboard · Ideas · Transport · Video · Timeline | — | — | see §7 | Reference p.751 |
| Window (W) | New Window (NW) · Tile Vertically (TV) · Tile Horizontally (TH) · Full Screen (FU) · Switch Windows | — | — | Command+U · Command+~ | Reference p.757 |

---

## 5. Keyboard access

| Mechanism | Behaviour | Source |
|---|---|---|
| Key tips | Press and release Control. An overlay appears under each tab name. Type the tab letter(s), then the 1–2 letter control tip. Arrow keys, Tab and Shift+Tab move focus; Space, Return or Enter activates. Can be disabled: Preferences > Other > "Enable KeyTips to access the ribbon". | exact, Reference p.12; `.ui` |
| Screen tips | Hover shows the name, the shortcut in parentheses and a description | exact, Reference pp.12–13 |
| Command Search | "," focuses it. Covers Ribbon, File, Keypad, Inspector and Add or Remove Instruments. Results list, Up/Down, Return. | exact, Reference p.8 |
| Assignable shortcuts | Per feature set; see SHORTCUTS.md | exact, Reference p.144 |
| Shortcut patterns | standard ops Command+initial; notations = single letter; text styles = Command / Command+Option + initial; Layout / Appearance = Command+Shift + initial; panels = Command+Option + letter; Command+arrows = "large steps"; Shift = extend selection | exact, Reference pp.144–145 |

## 6. Document views and zoom

| View | Description | Source |
|---|---|---|
| Spreads Horizontally | facing pages side by side, left to right | Reference p.748 |
| Spreads Vertically | facing pages stacked | Reference p.748 |
| Pages Horizontally | single pages in a row | Reference p.748 |
| Pages Vertically | single pages stacked | Reference p.748 |
| Panorama | one endless system; magnetic layout optional; staff spacing ×1.3 and note spacing factor 0.2 (plist `PanoramicViewOptions`) | Reference p.750; plist (observed) |

Zoom methods (*exact*, Reference pp.753–754):
- the Zoom tool: click to zoom in, Option-click to zoom out, drag to zoom to an area, Esc to stop;
- the status bar slider (±10%);
- Command+= / Command+−, or keypad + / −;
- Command + scroll wheel;
- Command+0 for Fit page, Command+1 for 100%.

## 7. Panels

| Panel | Show/hide (Mac) | Notes | Source |
|---|---|---|---|
| Keypad | Command+Option+K | six layouts; see KEYPAD.md | Reference p.235 |
| Navigator | Command+Option+N (manual) | shrunk page overview with a white rectangle; auto-scroll at the edges | Reference pp.131, 779 |
| Timeline | Command+Option+N (both bundled .sfs sets) | lanes of landmarks; presets in Preferences > Timeline | Reference p.751; .sfs |
| Mixer | M | strips per staff and click | Reference p.555 |
| Ideas | Command+Option+I | captured ideas library | Reference p.157 |
| Keyboard | Command+Option+B | on-screen piano; QWERTY input Option+Shift+Q; A–K keys = C–C | Reference p.251 |
| Fretboard | Command+Option+E | guitar/bass fretboard | Reference p.256 |
| Transport | Command+Option+Y | play controls, tempo slider, timecode | Reference p.538 |
| Video | Command+Option+V | video window | Reference p.611 |
| Parts | Command+Option+R | parts list | Reference p.780 |
| Compare | Command+Option+C | version compare | Reference p.736 |
| Inspector | Command+Shift+I | properties of the selection (General, Text, Playback, Lines, Bars, Notes…) | Reference p.212 |
| All tool windows | Command+Option+X | hide/show all | Reference p.780 |

Panels dock to the window edges or float. When floating they can be translucent (Preferences > Display; observed 10%) (*exact*, Reference p.143).

---

## 8. Walkthroughs

### 8.1 Create a piano score

| Step | Action | UI reached | Source |
|---|---|---|---|
| 1 | Launch. Quick Start opens on the New Score tab (or File > New, Command+N) | manuscript paper gallery | Reference p.25 |
| 2 | Open the **Solo Instruments** category and click **Piano** once | setup pane (§2) | Reference pp.26–27 |
| 3 | Document: choose Page size / Portrait; House style | `IDD_DOCSETUP` | `.ui` |
| 4 | Time Signature: pick 3/4 from the gallery. Optionally tick "Start with bar of length:" and choose the pick-up value. Optionally set Tempo text (e.g. "Allegro") and Metronome mark ♩ = 120 | `IDD_TIMESETUP` | `.ui` |
| 5 | Key Signature: pick a key from the gallery | key list | `.ui` widget names |
| 6 | Score Info: Title, Composer/Songwriter, Lyricist, Copyright; optional Create title page | `IDD_SCOREINFOSETUP` | `.ui` |
| 7 | Click **Create** | new window with a "Full Score" tab: grand staff, braced, treble and bass clefs | Reference p.27 |
| 8 | Add bars if needed: Command+B (one at the end) or Option+B (Create Bars dialog) | Create Bars | Reference p.772 |

### 8.2 Step-time input with the Keypad (alphabetic + MIDI)

| Step | Action | Feedback | Source |
|---|---|---|---|
| 1 | Select a rest or bar in the right-hand staff (click) | blue selection; Keypad shows its properties | Reference p.239 |
| 2 | Press **N** (Input Notes) | caret (a vertical line) appears; shadow note follows the mouse | Reference p.243; Preferences > Note Input |
| 3 | Choose a duration on Keypad layout 1 (F7): 4 = quarter, 5 = half, 3 = 8th… | button lights up | Reference p.237 |
| 4 | Optional: accidental 7/8/9, articulation = / * (keypad), dot ".", tie Enter (keypad) | toggled on the next note | Reference p.770 |
| 5 | Type a letter A–G, or play a note/chord on the MIDI keyboard | note is entered and played (Play notes as you edit); caret advances | Reference p.770 |
| 6 | Build chords: 1–9 adds an interval above, Shift+1–9 below; Shift+A–G adds a pitch above | — | Reference p.770 |
| 7 | Move the pitch: Up/Down Arrow; Command+Up/Down by an octave | — | Reference p.144 |
| 8 | Rests: 0 on the keypad | — | Reference p.770 |
| 9 | Second voice: N, then Option+2 | voice 2 notes coloured green | Reference p.770 |
| 10 | Triplet: Command+3 after the first note | — | Reference p.772 |
| 11 | Esc leaves note input | caret disappears | Reference p.773 |

The alternative **pitch-before-duration** mode ("Specify pitch, then duration", Speedy-Entry style) is set in Preferences > Note Input. Option+Shift+L locks a duration in that mode (Reference p.278).

### 8.3 MIDI / Flexi-time recording

| Step | Action | Feedback | Source |
|---|---|---|---|
| 1 | Connect the device and check Preferences > Input Devices (Use on, Type Keyboard, Test light goes green) | — | Reference p.281 |
| 2 | Set the correct time signature first | click beats correctly | Reference p.289 |
| 3 | Optional: Flexi-time Options (Command+Shift+O): count-in, flexibility, staccato/tenuto, minimum duration, voices, split point | Flexi-time Options dialog | Reference p.292 |
| 4 | Select the start bar. For piano, click the top staff then Shift-click the lower staff | — | Reference p.289 |
| 5 | Note Input > Flexi-time > Record (Command+Shift+F) | one bar of count-in clicks (high woodblock on beat 1, low on the others) | Reference pp.289–290 |
| 6 | Play. Notation appears live; the tempo follows rubato. Drag the Transport tempo slider to slow down | — | Reference p.289 |
| 7 | Space stops | — | Reference p.289 |
| 8 | Clean up: Note Input > Flexi-time > Renotate Performance (Quantization unit, triplets, two voices, arpeggio lines, grace notes, Create new instrument) | Renotate dialog | Reference p.291 |
| 9 | Playback uses Live Playback (recorded timing/velocity); switch off Play > Live Playback to hear the notation literally | — | Reference p.292 |

### 8.4 Print and export parts

| Step | Action | UI reached | Source |
|---|---|---|---|
| 1 | Parts are created automatically, one per instrument. Open one: W (from a selection), or the **+** tab menu | part tab (cream paper texture) | Reference p.706 |
| 2 | Optional: Parts > Layout > Part Appearance (staff size, margins) | Part Appearance | Reference p.711 |
| 3 | Parts > Print > Copies: set copies 0–99 per part | Copies dialog | Reference p.706 |
| 4 | Parts > Print > Print All Parts → File > Print with **Print parts** ticked and the parts table shown | Print pane | Reference pp.81, 706 |
| 5 | Print pane options: Printer · Printer Properties · Duplex Options · Print all pages / Print current page / Print Range · Print one sided / Manually print both sides / Automatically print both sides · Uncollated / Collated · Portrait / Landscape Orientation · Normal / Spreads / Booklet / 2 Pages per Sheet · Fit to paper · Scale · Date and time footer · Border · Crop marks · View options · Print in color (Windows) · large **Print** button with Copies | — | Reference pp.80–82 |
| 6 | PDF instead: File > Export > PDF: Score only · Score and all parts (one file) · Score and all parts (separate file) · All parts only (separate files) · All parts only (one file) · Selection of parts (separate files) · Selection of parts (one file) · Include colored objects · Filename tokens (e.g. %f, %p, %n, %o) · **Export** | Export PDF pane | Reference p.93 |
| 7 | Separate .sib part files (rare): Parts > Extract | Extract Parts dialog | Reference p.718 |

---

## 9. Not recovered

| Item | Why |
|---|---|
| Key tips for many buttons ("—") | Short strings are deduplicated in the binary string pool, so a key tip cannot be tied to its button by position |
| Items of runtime-filled combos (page sizes, house styles, tempo words, key categories) | filled in code, not in `.ui` |
| Screens as rendered | Sibelius was not launched (static-only rule) |
| Dynamic Staff, Cloud Sharing, Notate Glissando | 2025–26 features absent from the Reference; known only from binary strings |
