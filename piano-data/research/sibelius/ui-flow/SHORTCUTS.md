# Sibelius 26.8 — Keyboard Shortcuts (Mac)

Source: Sibelius 26.8.0.12116, static analysis only. Machine-readable twin: [`shortcuts.json`](shortcuts.json).

**Citation convention:** "Reference p.N" = printed page number in *Sibelius Reference.pdf*; the PDF page index is N+56 (e.g. p.770 = PDF page 826).

**Tags:** *exact* = read from the manual page cited or decoded from the bundled file named; *inferred* = derived, reason given.

## Contents
1. Default shortcut table (manual) — one row per manual row
2. Shortcut-set files (.sfs): format and decoding
3. Notebook (laptop) set — every hotkey
4. School set — disabled features and hotkeys
5. Command index — all commands in the binary command table, with category and set assignments
6. Conflicts and discrepancies

## 1. Default shortcut table (manual)

*exact*, Reference pp.770–780 (Chapter 14 "Keyboard Shortcuts"). This is the default feature set "Standard menus and shortcuts" (Reference p.200, Keyboard Shortcuts preferences). "same" = identical on Windows. Feature names are as printed in the manual; ribbon paths use ">" exactly as printed.

### Files Tab

| Feature | Mac shortcut | Windows shortcut | Source |
|---|---|---|---|
| New | Command+N | Control+N | exact, Reference p.770 (PDF 826) |
| Open | Command+O | Control+O | exact, Reference p.770 (PDF 826) |
| Close | Command+W | Control+F4 / Control+W | exact, Reference p.770 (PDF 826) |
| Close All | Command+Option+W | Control+Alt+W | exact, Reference p.770 (PDF 826) |
| Save | Command+S | Control+S | exact, Reference p.770 (PDF 826) |
| Save As | Command+Shift+S | Control+Shift+S | exact, Reference p.770 (PDF 826) |

### Creating Notes

| Feature | Mac shortcut | Windows shortcut | Source |
|---|---|---|---|
| Note Input > Input Notes > Input Notes | N | N | exact, Reference p.770 (PDF 826) |
| 32nd / 16th / 8th / quarter / half / whole note | 1 / 2 / 3 / 4 / 5 / 6 (on keypad) | 1 / 2 / 3 / 4 / 5 / 6 (on keypad) | exact, Reference p.770 (PDF 826) |
| Natural / sharp / flat (on/off) | 7 / 8 / 9 (on keypad) | 7 / 8 / 9 (on keypad) | exact, Reference p.770 (PDF 826) |
| Accent / staccato / tenuto (on/off) | = / / / * (on keypad) | / / * / - (on keypad) | exact, Reference p.770 (PDF 826) |
| Rhythm dot | . (period) | . (period) | exact, Reference p.770 (PDF 826) |
| Create note | A / B / C / D / E / F / G or play note/chord on MIDI keyboard | same | exact, Reference p.770 (PDF 826) |
| Create rest | 0 (on keypad) | 0 (on keypad) | exact, Reference p.770 (PDF 826) |
| Add interval above | 1–9 (on main keyboard) | 1–9 (on main keyboard) | exact, Reference p.770 (PDF 826) |
| Add interval below | Shift+1–9 (on main keyboard) | Shift+1–9 (on main keyboard) | exact, Reference p.770 (PDF 826) |
| Add pitch above | Shift+A–G | Shift+A–G | exact, Reference p.770 (PDF 826) |
| Tie (on/off) | Enter (on keypad) | Enter (on keypad) | exact, Reference p.770 (PDF 826) |
| Start a new voice | N Option+2 / 3 / 4 | N Alt+2 / 3 / 4 | exact, Reference p.770 (PDF 826) |

### Flexi-time

| Feature | Mac shortcut | Windows shortcut | Source |
|---|---|---|---|
| Flexi-time | Command+Shift+F | Control+Shift+F | exact, Reference p.770 (PDF 826) |
| Stop Flexi-time | Space | Space | exact, Reference p.770 (PDF 826) |
| Flexi-time Options | Command+Shift+O | Control+Shift+O | exact, Reference p.770 (PDF 826) |

### Editing Notes

| Feature | Mac shortcut | Windows shortcut | Source |
|---|---|---|---|
| Edit pitch | A–G or play note/chord on MIDI keyboard | same | exact, Reference p.770 (PDF 826) |
| Edit note value; start/stop re-inputting pitches | 1 / 2 / 3 / 4 / 5 / 6 (on keypad) | same | exact, Reference p.771 (PDF 827) |
| Edit accidental (on/off) | 7 / 8 / 9 (on keypad) | same | exact, Reference p.771 (PDF 827) |
| Edit articulation(s) (on/off) | = / / / * (on keypad) | / / * / - (on keypad) | exact, Reference p.771 (PDF 827) |
| Turn into rest(s) | Delete / Backspace | Delete / Backspace | exact, Reference p.771 (PDF 827) |
| Turn into individual rest(s) | 0 on first Keypad layout | 0 on first Keypad layout | exact, Reference p.771 (PDF 827) |
| Note Input > Input Notes > Respell | Return (on main keyboard) | Return (on main keyboard) | exact, Reference p.771 (PDF 827) |
| Cross note / chord / rest to staff above/below | Command+Shift+Up Arrow / Down Arrow | Control+Shift+Up/Down Arrow | exact, Reference p.771 (PDF 827) |
| Standard notehead | Option+Shift+0 (on main keyboard) | Alt+Shift+0 | exact, Reference p.771 (PDF 827) |
| Change notehead | Option+Shift+0 / 1 / 2 / 3… (or two digits) | Alt+Shift+0–9 | exact, Reference p.771 (PDF 827) |
| Next notehead type | Shift+= | Shift+= | exact, Reference p.771 (PDF 827) |
| Previous notehead type | Shift+– | Shift+– | exact, Reference p.771 (PDF 827) |
| Swap voices 1 and 2 | Shift+V | Shift+V | exact, Reference p.771 (PDF 827) |
| Note Input > Note Input > Transpose | Shift+T | Shift+T | exact, Reference p.771 (PDF 827) |
| Note Input > Arrange > Arrange | Command+Shift+V | Control+Shift+V | exact, Reference p.771 (PDF 827) |

### Keyboard Window

| Feature | Mac shortcut | Windows shortcut | Source |
|---|---|---|---|
| Toggle QWERTY input | Option+Shift+Q | Alt+Shift+Q | exact, Reference p.771 (PDF 827) |
| Up octave (QWERTY input) | X | X | exact, Reference p.771 (PDF 827) |
| Down octave (QWERTY input) | Z | Z | exact, Reference p.771 (PDF 827) |
| C (QWERTY input) | A | A | exact, Reference p.771 (PDF 827) |
| C# (QWERTY input) | W | W | exact, Reference p.771 (PDF 827) |
| D (QWERTY input) | S | S | exact, Reference p.771 (PDF 827) |
| Eb (QWERTY input) | E | E | exact, Reference p.771 (PDF 827) |
| E (QWERTY input) | D | D | exact, Reference p.771 (PDF 827) |
| F (QWERTY input) | F | F | exact, Reference p.771 (PDF 827) |
| F# (QWERTY input) | T | T | exact, Reference p.771 (PDF 827) |
| G (QWERTY input) | G | G | exact, Reference p.771 (PDF 827) |
| Ab (QWERTY input) | Y | Y | exact, Reference p.771 (PDF 827) |
| A (QWERTY input) | H | H | exact, Reference p.772 (PDF 828) |
| Bb (QWERTY input) | U | U | exact, Reference p.772 (PDF 828) |
| B (QWERTY input) | J | J | exact, Reference p.772 (PDF 828) |
| C above (QWERTY input) | K | K | exact, Reference p.772 (PDF 828) |

### Creating Objects

| Feature | Mac shortcut | Windows shortcut | Source |
|---|---|---|---|
| Create menu | Control-click (with nothing selected) | Shift+F10 / right-click | exact, Reference p.772 (PDF 828) |
| Home > Bars > Add > Add Bar at End | Command+B | Control+B | exact, Reference p.772 (PDF 828) |
| Home > Bars > Add > Add Single Bar | Command+Shift+B | Control+Shift+B | exact, Reference p.772 (PDF 828) |
| Home > Bars > Add > Add Irregular Bar | Option+B | Alt+B | exact, Reference p.772 (PDF 828) |
| Notations > Common > Clef | Q | Q | exact, Reference p.772 (PDF 828) |
| Text > Chord Symbols > Chord Symbol | Command+K | Control+K | exact, Reference p.772 (PDF 828) |
| Review > Comments > Add Comment | Option+Shift+C | Alt+Shift+C | exact, Reference p.772 (PDF 828) |
| Home > Instruments > Add or Remove | I | I | exact, Reference p.772 (PDF 828) |
| Home > Instruments > Change | Command+Option+Shift+I | Control+Alt+Shift+I | exact, Reference p.772 (PDF 828) |
| Notations > Common > Key Signature | K | K | exact, Reference p.772 (PDF 828) |
| Notations > Lines > Line | L | L | exact, Reference p.772 (PDF 828) |
| Slur | S (then Space to extend) | S | exact, Reference p.772 (PDF 828) |
| Crescendo / Diminuendo hairpin | H / Shift+H (then Space to extend) | H / Shift+H | exact, Reference p.772 (PDF 828) |
| Text > Rehearsal Marks > Rehearsal Mark | Command+R | Control+R | exact, Reference p.772 (PDF 828) |
| Notations > Symbols > Symbol | Z | Z | exact, Reference p.772 (PDF 828) |
| Notations > Common > Time Signature | T | T | exact, Reference p.772 (PDF 828) |
| Note Input > Triplet > Triplet | Command+3 (on main keyboard) | Control+3 | exact, Reference p.772 (PDF 828) |
| Other tuplet | Command+2–9 (on main keyboard) | Control+2–9 | exact, Reference p.772 (PDF 828) |

### Creating Text

| Feature | Mac shortcut | Windows shortcut | Source |
|---|---|---|---|
| Expression | Command+E | Control+E | exact, Reference p.772 (PDF 828) |
| Lyrics line 1 | Command+L | Control+L | exact, Reference p.773 (PDF 829) |
| Lyrics line 2 | Command+Option+L | Control+Alt+L | exact, Reference p.773 (PDF 829) |
| Technique | Command+T | Control+T | exact, Reference p.773 (PDF 829) |
| Tempo | Command+Option+T | Control+Alt+T | exact, Reference p.773 (PDF 829) |

### Editing Text

| Feature | Mac shortcut | Windows shortcut | Source |
|---|---|---|---|
| Start editing | Return (on main keyboard) / double-click | Return / F2 / double-click | exact, Reference p.773 (PDF 829) |
| Stop editing | Esc | Esc | exact, Reference p.773 (PDF 829) |
| Move left / right a character | Left Arrow / Right Arrow | Left/Right Arrow | exact, Reference p.773 (PDF 829) |
| Move left / right a word | Option+Left Arrow / Right Arrow | Control+Left/Right Arrow | exact, Reference p.773 (PDF 829) |
| Move to start / end of line | Command+Left Arrow / Right Arrow | Home/End | exact, Reference p.773 (PDF 829) |
| Move to start / end of text | none | Control+Home/End | exact, Reference p.773 (PDF 829) |
| Select word | Double-click | Double-click | exact, Reference p.773 (PDF 829) |
| Select next / previous character | Shift+Left Arrow / Right Arrow | same | exact, Reference p.773 (PDF 829) |
| Select to end / beginning of word | Option+Shift+Left Arrow / Right Arrow | Control+Shift+Left/Right Arrow | exact, Reference p.773 (PDF 829) |
| Select to end / beginning of text | Command+Shift+Left Arrow / Right Arrow | Control+Shift+Home/End | exact, Reference p.773 (PDF 829) |
| Select All text | Command+A | Control+A | exact, Reference p.773 (PDF 829) |
| Delete previous / next character | Backspace | Backspace / Delete | exact, Reference p.773 (PDF 829) |
| Delete previous / next word | Option+Backspace / Delete | Control+Backspace/Delete | exact, Reference p.773 (PDF 829) |
| Replace selected text | Type new text | Type new text | exact, Reference p.773 (PDF 829) |
| New paragraph | Return / Enter | Return / Enter | exact, Reference p.773 (PDF 829) |
| New line | Shift+Return | Shift+Return | exact, Reference p.773 (PDF 829) |
| Bold / Italic / Underline on/off | Command+B / I / U | Control+B/I/U | exact, Reference p.773 (PDF 829) |
| Default font | Control+Option+Space | Control+Alt+Space | exact, Reference p.773 (PDF 829) |
| Advance to next note/beat (lyrics / chord symbols / figured bass / fingering) | Space | Space | exact, Reference p.773 (PDF 829) |
| Hyphens to next note (lyrics) | – (hyphen) | – (hyphen) | exact, Reference p.773 (PDF 829) |
| Elision (lyrics) | _ (underscore) | _ (underscore) | exact, Reference p.773 (PDF 829) |
| Non-breaking space / non-breaking hyphen (lyrics/chord symbols) | Option+Space / hyphen | Control+Space/hyphen | exact, Reference p.773 (PDF 829) |
| Word menu | Control-click | Shift+F10 / right-click | exact, Reference p.773 (PDF 829) |
| f / m / n / p / r / s / z (Expression text) | Command+F / M / N / P / R / S, Command+Shift+Z | Control+F/M/N/P/R/S, Control+Shift+Z | exact, Reference p.773 (PDF 829) |
| cresc. / dim. (Expression text) | Command+Shift+C / D | Control+Shift+C/D | exact, Reference p.774 (PDF 830) |
| Note-value and accidental symbols y / x / e / q / h / w / f / # / b in text | Command+1 / 2 / 3… (on keypad) | Control+1/2/3… (on keypad) | exact, Reference p.774 (PDF 830) |
| à / è / ì / ò / ù | Option+` followed by letter | Control+Alt+Shift+A/E/I/O/U | exact, Reference p.774 (PDF 830) |
| á / é / í / ó / ú | Option+E followed by letter | Control+Shift+A/E/I/O/U | exact, Reference p.774 (PDF 830) |
| ä / ë / ï / ö / ü | Option+U followed by letter | Alt+number from Character Map | exact, Reference p.774 (PDF 830) |
| â / ê / î / ô / û | Option+I followed by letter | Alt+number from Character Map | exact, Reference p.774 (PDF 830) |
| ç / Ç | Option+C / U | Alt+number from Character Map | exact, Reference p.774 (PDF 830) |
| Other special characters | Use Keyboard Viewer utility | Alt+number from Character Map | exact, Reference p.774 (PDF 830) |
| “ / ” (smart quotes) | Option+] / Option+Shift+] | Alt+2 / Alt+Shift+2 | exact, Reference p.774 (PDF 830) |
| ‘ / ’ (smart single quotes) | Option+[ / Option+Shift+[ | Alt+' / Alt+Shift+' | exact, Reference p.774 (PDF 830) |
| … (ellipsis) | Option+; | Alt+0133 (on keypad) | exact, Reference p.774 (PDF 830) |
| © | Command+Shift+C | Control+Shift+C | exact, Reference p.774 (PDF 830) |
| \| (Lyricist/Title/Copyright) | Command+Shift+P | Control+Shift+P | exact, Reference p.774 (PDF 830) |
| $ (Tempo) | Command+Shift+4 | Control+Shift+4 | exact, Reference p.774 (PDF 830) |
| Ø (Tempo) | Command+0 (zero) | Control+0 | exact, Reference p.774 (PDF 830) |
| < / > (in metric modulations) | Command+[ / ] | Control+[ / ] | exact, Reference p.774 (PDF 830) |
| Harp pedal diagrams (Technique text) | Command+Option+7 / 8 / 9 / + (on keypad) | Control+Alt+7/8/9/+ (on keypad) | exact, Reference p.774 (PDF 830) |

### Guitar Tab

| Feature | Mac shortcut | Windows shortcut | Source |
|---|---|---|---|
| Change fret | 0 / 1 / 2 / 3… (or two digits, on main keyboard) | same | exact, Reference p.774 (PDF 830) |
| Move left/right through bar | Left Arrow / Right Arrow | same | exact, Reference p.774 (PDF 830) |
| Move up/down a string | Up Arrow / Down Arrow | same | exact, Reference p.774 (PDF 830) |
| Move to top/bottom string | Command+Up Arrow / Down Arrow | Control+Up/Down Arrow | exact, Reference p.774 (PDF 830) |
| Bend | J (then Space to extend) | J | exact, Reference p.774 (PDF 830) |
| Pre-bend / slide / notehead in parentheses | * / . (period) / 1 on second Keypad layout | - / . / 1 on second Keypad layout | exact, Reference p.774 (PDF 830) |
| Quarter-tone sharp (shown as 0.5) | = (on main keyboard) | = (on main keyboard) | exact, Reference p.774 (PDF 830) |

### Playback & Video

| Feature | Mac shortcut | Windows shortcut | Source |
|---|---|---|---|
| Play > Transport > Play or Stop | Space | Space | exact, Reference p.775 (PDF 831) |
| Play > Transport > Play > Replay | Option+Space | Control+Space | exact, Reference p.775 (PDF 831) |
| Play > Transport > Play > Play From Selection | P | P | exact, Reference p.775 (PDF 831) |
| Rewind / fast-forward (0.2 second steps) | [ / ] | [ / ] | exact, Reference p.775 (PDF 831) |
| Move backward/forward by a single frame | Shift+[ / ] | Shift+[ / ] | exact, Reference p.775 (PDF 831) |
| Stop playback | Esc / Command+. | Esc | exact, Reference p.775 (PDF 831) |
| Play > Transport > Play > All Notes Off | Shift+O | Shift+O | exact, Reference p.775 (PDF 831) |
| Move Playback Line to Start | Command+[ | Control+[ | exact, Reference p.775 (PDF 831) |
| Move Playback Line to End | Command+] | Control+] | exact, Reference p.775 (PDF 831) |
| Move Playback Line to Selection | Y | Y | exact, Reference p.775 (PDF 831) |
| Go to Playback Line | Shift+Y | Shift+Y | exact, Reference p.775 (PDF 831) |
| Live Playback | Command+Option+Shift+L | Control+Alt+Shift+L | exact, Reference p.775 (PDF 831) |
| Mixer (show/hide) | M | M | exact, Reference p.775 (PDF 831) |
| Hit Points | Option+Shift+P | Alt+Shift+P | exact, Reference p.775 (PDF 831) |

### Editing Objects

| Feature | Mac shortcut | Windows shortcut | Source |
|---|---|---|---|
| Undo | Command+Z | Control+Z | exact, Reference p.775 (PDF 831) |
| Redo | Command+Y | Control+Y | exact, Reference p.775 (PDF 831) |
| Undo History | Command+Shift+Z | Control+Shift+Z | exact, Reference p.775 (PDF 831) |
| Redo History | Command+Shift+Y | Control+Shift+Y | exact, Reference p.775 (PDF 831) |
| Cut | Command+X | Control+X | exact, Reference p.775 (PDF 831) |
| Copy | Command+C | Control+C | exact, Reference p.775 (PDF 831) |
| Copy to where you click | Option-click | Alt-click | exact, Reference p.775 (PDF 831) |
| Copy to where you click, at default vertical position | Option-Shift-click | Alt-Shift-click | exact, Reference p.775 (PDF 831) |
| Home > Clipboard > Capture Idea | Shift+I | Shift+I | exact, Reference p.775 (PDF 831) |
| Home > Clipboard > Paste | Command+V | Control+V | exact, Reference p.775 (PDF 831) |
| Home > Clipboard > Paste as Cue | Command+Option+Shift+V | Control+Alt+Shift+V | exact, Reference p.775 (PDF 831) |
| Repeat (note/chord/passage/text/line…) | R | R | exact, Reference p.775 (PDF 831) |
| Delete | Backspace / Delete | Backspace / Delete | exact, Reference p.775 (PDF 831) |
| Home > Bars > Delete | Command+Backspace | Control+Backspace | exact, Reference p.775 (PDF 831) |
| Home > Edit > Flip (stem, slur, tuplet, tie…) | X | X | exact, Reference p.775 (PDF 831) |
| Voice 1 / 2 / 3 / 4 / All Voices | Option+1 / 2 / 3 / 4 / 5 (on main keyboard) | Alt+1–5 | exact, Reference p.776 (PDF 832) |
| Home > Edit > Hide or Show | Command+Shift+H | Control+Shift+H | exact, Reference p.776 (PDF 832) |
| Color | Command+J | Control+J | exact, Reference p.776 (PDF 832) |
| Re-apply Color | Command+Shift+J | Control+Shift+J | exact, Reference p.776 (PDF 832) |
| Equivalent Chord Text | Command+Shift+K | Control+Shift+K | exact, Reference p.776 (PDF 832) |
| Revoice Chord Diagram | Command+Option+Shift+K | Control+Alt+Shift+K | exact, Reference p.776 (PDF 832) |

### Navigation

| Feature | Mac shortcut | Windows shortcut | Source |
|---|---|---|---|
| Select first object on page (if nothing selected) | Tab | Tab | exact, Reference p.776 (PDF 832) |
| Select next/previous object | Tab / Shift+Tab | Tab / Shift+Tab | exact, Reference p.776 (PDF 832) |
| Select previous/next note/chord/rest | Left Arrow / Right Arrow | same | exact, Reference p.776 (PDF 832) |
| Select start of previous/next bar | Command+Left Arrow / Right Arrow | Control+Left/Right Arrow | exact, Reference p.776 (PDF 832) |
| Select part of note/chord/rest, or end/mid-point/whole of line | Option+Left Arrow / Right Arrow | Alt+Left/Right Arrow | exact, Reference p.776 (PDF 832) |
| Select note/tremolo/stem/articulation above/below in chord | Option+Up Arrow / Down Arrow | Alt+Up/Down Arrow | exact, Reference p.776 (PDF 832) |
| Select nearest note in next voice on same staff | Option+Shift+Up Arrow / Down Arrow | Alt+Shift+Up/Down Arrow | exact, Reference p.776 (PDF 832) |
| Select highest/lowest note on next staff | Command+Option+Up Arrow / Down Arrow | Control+Alt+Up/Down Arrow | exact, Reference p.776 (PDF 832) |
| Move score | drag Navigator/paper | drag Navigator/paper | exact, Reference p.776 (PDF 832) |
| Go up/down a screenful | Page Up / Page Down | Page Up/Down | exact, Reference p.776 (PDF 832) |
| Go left/right a screenful or page | Home / End | Home/End | exact, Reference p.776 (PDF 832) |
| Go up/down a little | Option+Page Up / Page Down | Alt+Page Up/Down | exact, Reference p.776 (PDF 832) |
| Go left/right a little | Option+Home / End | Alt+Home/End | exact, Reference p.776 (PDF 832) |
| Go to top/bottom of page | Command+Page Up / Page Down | Control+Page Up/Down | exact, Reference p.776 (PDF 832) |
| Go to first/last page | Command+Home / End | Control+Home/End | exact, Reference p.776 (PDF 832) |
| Go to selection start | Shift+Home | Shift+Home | exact, Reference p.776 (PDF 832) |
| Go to selection end | Shift+End | Shift+End | exact, Reference p.776 (PDF 832) |
| Home > Edit > Go To > Bar | Command+Option+G | Control+Alt+G | exact, Reference p.777 (PDF 833) |
| Home > Edit > Go To > Page | Command+Shift+G | Control+Shift+G | exact, Reference p.777 (PDF 833) |
| Zoom in/out | Command+= / – or + / – on keypad (or click/Option-click with zoom tool) | Control+=/– or +/– on keypad | exact, Reference p.777 (PDF 833) |
| 100% zoom | Command+1 | Control+1 | exact, Reference p.777 (PDF 833) |
| Fit to page zoom | Command+0 | Control+0 | exact, Reference p.777 (PDF 833) |

### Moving Objects

| Feature | Mac shortcut | Windows shortcut | Source |
|---|---|---|---|
| Move object(s) (larger steps: 1 space by default) | Arrows (Command+Arrows) | Arrows (Control+Arrows) | exact, Reference p.777 (PDF 833) |
| Move objects, snapping to good positions while moving | Shift-drag | Shift-drag | exact, Reference p.777 (PDF 833) |
| Move staff/staves up/down (larger steps) | Option+Up/Down Arrow (Command+Option+Up/Down Arrow) or drag | Alt+Up/Down (Control+Alt+Up/Down) or drag | exact, Reference p.777 (PDF 833) |
| Move staff/staves up/down independently (larger steps) | Option+Shift+Up/Down Arrow (Command+Option+Shift+Up/Down Arrow) or Shift-drag | Alt+Shift+Up/Down (Control+Alt+Shift+Up/Down) or Shift-drag | exact, Reference p.777 (PDF 833) |
| Move note/rest/accidental/rhythm dot/end of tie (larger steps) | Option+Shift+Left/Right Arrow (Command+Option+Shift+Left/Right Arrow) | Alt+Shift+Left/Right (Control+Alt+Shift+Left/Right) | exact, Reference p.777 (PDF 833) |
| Move a note, rest or range selection to the previous/next note or rest and swap places | Command+Option+Left Arrow / Right Arrow | Control+Alt+Left/Right Arrow | exact, Reference p.777 (PDF 833) |
| Move line (either end) or lyric to next/previous note | Space / Shift+Space | Space / Shift+Space | exact, Reference p.777 (PDF 833) |

### Multiple Selections & Passages

| Feature | Mac shortcut | Windows shortcut | Source |
|---|---|---|---|
| Select bar | click staff (avoiding notes) | click staff | exact, Reference p.777 (PDF 833) |
| Select bar in all staves | Command-click staff | Control-click staff | exact, Reference p.777 (PDF 833) |
| Select all bars in staff (one system) | double-click staff | double-click staff | exact, Reference p.777 (PDF 833) |
| Select all bars in all staves (one system) | Command-double-click staff | Control-double-click staff | exact, Reference p.777 (PDF 833) |
| Select all bars in staff throughout score | triple-click staff | triple-click staff | exact, Reference p.777 (PDF 833) |
| Home > Bars > Select Bars | Command+Option+A | Control+Alt+A | exact, Reference p.777 (PDF 833) |
| Home > Select > System Passage | Option+Shift+A | Alt+Shift+A | exact, Reference p.778 (PDF 834) |
| Extend passage to object | Shift-click | Shift-click | exact, Reference p.778 (PDF 834) |
| Extend passage by a note/rest | Shift+Left Arrow / Right Arrow | same | exact, Reference p.778 (PDF 834) |
| Extend passage by a bar | Command+Shift+Left Arrow / Right Arrow | Control+Shift+Left/Right Arrow | exact, Reference p.778 (PDF 834) |
| Extend passage by a staff | Shift+Up Arrow / Down Arrow | same | exact, Reference p.778 (PDF 834) |
| Extend passage to end of score | Command+Shift+End | Control+Shift+End | exact, Reference p.778 (PDF 834) |
| Extend passage to beginning of score | Command+Shift+Home | Control+Shift+Home | exact, Reference p.778 (PDF 834) |
| Home > Select > Select All (of score) | Command+A | Control+A | exact, Reference p.778 (PDF 834) |
| Select all noteheads in chord (Select More) | Command+Shift+A or double-click | Control+Shift+A or double-click | exact, Reference p.778 (PDF 834) |
| Select all text on staff in same style (Select More) | Command+Shift+A | Control+Shift+A | exact, Reference p.778 (PDF 834) |
| Select objects with marquee | Command-drag on paper | Shift-drag on paper | exact, Reference p.778 (PDF 834) |
| Add/remove object to/from selection | Command-click | Control-click | exact, Reference p.778 (PDF 834) |
| Home > Clipboard > Select Graphic | Option+G | Alt+G | exact, Reference p.778 (PDF 834) |
| Home > Select > None | Esc / Command+. | Esc | exact, Reference p.778 (PDF 834) |

### Filters and Find

| Feature | Mac shortcut | Windows shortcut | Source |
|---|---|---|---|
| Home > Select > Advanced Filter | Command+Option+Shift+F | Control+Alt+Shift+F | exact, Reference p.778 (PDF 834) |
| Filter Dynamics | Option+Shift+D | Alt+Shift+D | exact, Reference p.778 (PDF 834) |
| Filter Voice 1 / 2 / 3 / 4 | Command+Option+Shift+1 / 2 / 3 / 4 | Control+Alt+Shift+1/2/3/4 | exact, Reference p.778 (PDF 834) |
| Filter Top / 2nd / 3rd Note or Single Notes | Command+Option+1 / 2 / 3 | Control+Alt+1/2/3 | exact, Reference p.778 (PDF 834) |
| Filter Bottom Note or Single Notes | Command+Option+Shift+B | Control+Alt+Shift+B | exact, Reference p.778 (PDF 834) |
| Find | Command+F | Control+F | exact, Reference p.778 (PDF 834) |
| Find Next | Command+G | Control+G | exact, Reference p.778 (PDF 834) |

### Layout

| Feature | Mac shortcut | Windows shortcut | Source |
|---|---|---|---|
| Document Setup | Command+D | Control+D | exact, Reference p.778 (PDF 834) |
| Hide Empty Staves | Command+Option+Shift+H | Control+Alt+Shift+H | exact, Reference p.778 (PDF 834) |
| Show Empty Staves | Command+Option+Shift+S | Control+Alt+Shift+S | exact, Reference p.778 (PDF 834) |
| Focus on Staves | Command+Option+F | Control+Alt+F | exact, Reference p.778 (PDF 834) |
| System Break on/off | Return (on main keyboard) | Return | exact, Reference p.778 (PDF 834) |
| Page Break on/off | Command+Return (on main keyboard) | Control+Return | exact, Reference p.778 (PDF 834) |
| Special Page Break | Command+Shift+Return (on main keyboard) | Control+Shift+Return | exact, Reference p.779 (PDF 835) |
| Lock Format | Command+Shift+L | Control+Shift+L | exact, Reference p.779 (PDF 835) |
| Unlock Format | Command+Shift+U | Control+Shift+U | exact, Reference p.779 (PDF 835) |
| Make Into System | Option+Shift+M | Alt+Shift+M | exact, Reference p.779 (PDF 835) |
| Make Into Page | Command+Option+Shift+M | Control+Alt+Shift+M | exact, Reference p.779 (PDF 835) |
| Align in a Row / Column | Command+Shift+R / C | Control+Shift+R/C | exact, Reference p.779 (PDF 835) |
| Reset Note Spacing | Command+Shift+N | Control+Shift+N | exact, Reference p.779 (PDF 835) |
| Reset Position | Command+Shift+P | Control+Shift+P | exact, Reference p.779 (PDF 835) |
| Reset Design | Command+Shift+D | Control+Shift+D | exact, Reference p.779 (PDF 835) |
| Reset to Score Position | Command+Option+Shift+P | Control+Alt+Shift+P | exact, Reference p.779 (PDF 835) |
| Reset to Score Design | Command+Option+Shift+D | Control+Alt+Shift+D | exact, Reference p.779 (PDF 835) |
| Condense / Expand note spacing (larger steps) | Option+Shift+Left/Right Arrow (Command+Option+Shift+Left/Right Arrow) | Alt+Shift+Left/Right (Control+Alt+Shift+Left/Right) | exact, Reference p.779 (PDF 835) |
| Use Multirests (in Auto Breaks) on/off | Command+Shift+M | Control+Shift+M | exact, Reference p.779 (PDF 835) |

### House Style

| Feature | Mac shortcut | Windows shortcut | Source |
|---|---|---|---|
| Engraving Rules | Command+Shift+E | Control+Shift+E | exact, Reference p.779 (PDF 835) |
| Edit Text Styles | Command+Option+Shift+T | Control+Alt+Shift+T | exact, Reference p.779 (PDF 835) |

### View Options

| Feature | Mac shortcut | Windows shortcut | Source |
|---|---|---|---|
| Panorama | Shift+P | Shift+P | exact, Reference p.779 (PDF 835) |
| Hidden Objects (show/hide) | Option+Shift+H | Alt+Shift+H | exact, Reference p.779 (PDF 835) |
| Object Rulers (show/hide) | Option+Shift+R | Alt+Shift+R | exact, Reference p.779 (PDF 835) |
| Staff Rulers (show/hide) | Command+Option+Shift+R | Control+Alt+Shift+R | exact, Reference p.779 (PDF 835) |
| Transposing Score | Command+Shift+T | Control+Shift+T | exact, Reference p.779 (PDF 835) |
| Navigator (show/hide) | Command+Option+N | Control+Alt+N | exact, Reference p.779 (PDF 835) |
| Keypad (show/hide) | Command+Option+K | Control+Alt+K | exact, Reference p.779 (PDF 835) |
| Keyboard (show/hide) | Command+Option+B | Control+Alt+B | exact, Reference p.779 (PDF 835) |
| Fretboard (show/hide) | Command+Option+E | Control+Alt+E | exact, Reference p.779 (PDF 835) |
| Playback (show/hide) | Command+Option+Y | Control+Alt+Y | exact, Reference p.779 (PDF 835) |
| Mixer (show/hide) | M | Control+Alt+M | exact, Reference p.779 (PDF 835) |
| Ideas (show/hide) | Command+Option+I | Control+Alt+I | exact, Reference p.780 (PDF 836) |
| Parts (show/hide) | Command+Option+R | Control+Alt+R | exact, Reference p.780 (PDF 836) |
| Compare (show/hide) | Command+Option+C | Control+Alt+C | exact, Reference p.780 (PDF 836) |
| Video (show/hide) | Command+Option+V | Control+Alt+V | exact, Reference p.780 (PDF 836) |
| Hide/Show Tool Windows | Command+Option+X | Control+Alt+X | exact, Reference p.780 (PDF 836) |
| Switch between full score and part | W | W | exact, Reference p.780 (PDF 836) |
| Next Part | Command+Option+~ | Control+# | exact, Reference p.780 (PDF 836) |
| Previous Part | Command+Option+Shift+~ | Control+Shift+# | exact, Reference p.780 (PDF 836) |
| Full Screen | Command+U | Control+U | exact, Reference p.780 (PDF 836) |

### Windows and Dialogs

| Feature | Mac shortcut | Windows shortcut | Source |
|---|---|---|---|
| Inspector | Command+Shift+I | Control+Shift+I | exact, Reference p.780 (PDF 836) |
| Move to next/previous box in dialog | Tab / Shift+Tab | Tab / Shift+Tab | exact, Reference p.780 (PDF 836) |
| Select consecutive items from list | Drag | Shift-click or drag | exact, Reference p.780 (PDF 836) |
| Select separate items from list | Command-click | Control-click | exact, Reference p.780 (PDF 836) |
| OK (or default button) | Return / Enter | Return / Enter | exact, Reference p.780 (PDF 836) |
| Cancel | Esc / Command+. | Esc | exact, Reference p.780 (PDF 836) |
| Keypad layouts | F7–F12 | F7–F12 | exact, Reference p.780 (PDF 836) |
| Next Keypad layout | + (on keypad) | + (on keypad) | exact, Reference p.780 (PDF 836) |
| Back to first Keypad layout | – (on keypad) / F7 | F7 / Shift-+ | exact, Reference p.780 (PDF 836) |
| Contextual edit menu | Control-click on selected object(s) | Shift+F10 / right-click | exact, Reference p.780 (PDF 836) |
| Change window | Command+~ | Alt+Tab | exact, Reference p.780 (PDF 836) |
| Hide application | Command+H | none | exact, Reference p.780 (PDF 836) |
| Minimize window | Command+M | none | exact, Reference p.780 (PDF 836) |

### Miscellaneous

| Feature | Mac shortcut | Windows shortcut | Source |
|---|---|---|---|
| Sibelius Reference Guide | Command+? | F1 | exact, Reference p.780 (PDF 836) |
| Print | Command+P | Control+P | exact, Reference p.780 (PDF 836) |
| Preferences | Command+, | Control+, | exact, Reference p.780 (PDF 836) |
| Quit/Exit | Command+Q | Alt+F4 / Control+Q | exact, Reference p.780 (PDF 836) |

### Other (Reference p.8)

| Feature | Mac shortcut | Windows shortcut | Source |
|---|---|---|---|
| Activate Command Search | , (comma) | , (comma) | exact, Reference p.8 (PDF 64) |

### Other (Reference p.12)

| Feature | Mac shortcut | Windows shortcut | Source |
|---|---|---|---|
| Show key tips | Control (press and release) | Alt | exact, Reference p.12 (PDF 68) |

## 2. Shortcut-set files (.sfs)

Two shortcut sets ship in `Contents/Resources/English.lproj/` (Keyboard Shortcuts folder): **Notebook (laptop) shortcuts** and **School shortcuts**. The default set ("Standard menus and shortcuts") is not a file; it is compiled into the binary (*inferred*: no third .sfs exists and the manual table matches the Mac built-in behaviour).

| Property | Value | Source |
|---|---|---|
| Container | Binary serialised tree; every string is UTF-16BE prefixed by a big-endian uint32 byte length | exact, decoded from both .sfs files with a Node script |
| Header | key "Version" = "4"; key "ID" (laptop file only, value "Laptop"); column names "CommandID", "HotKey", "Enabled" | exact |
| Row layout | uint16 field count, then per field: type byte 0x01, uint32 key index, value-type byte (0x00 literal string / 0x01 interned-string index), uint32 length, UTF-16BE data, 4 zero bytes | exact (byte layout), interpretation of the type bytes inferred |
| Interned strings | Laptop: CommandID = key 4, HotKey = key 5, Enabled = key 7, "True" = string 8. School: CommandID = 2, HotKey = 3, Enabled = 5, "True" = 6, "False" = 9 | exact |
| CommandID | decimal command id; matches the `COMM_*` id in the binary command table (section 5) | exact (ids join to the table) |
| HotKey | decimal integer = (Mac virtual keycode << 16) \| (modifier bits << 8) \| character code. Several HotKey fields per row = several shortcuts | exact layout; decoded by matching known manual shortcuts |
| Modifier bits | 0x01 Shift, 0x02 Control, 0x04 Option, 0x08 Command, 0x80 not documented (seen only on a few laptop bindings; inferred to be an alternate/flag bit) | exact for 0x01–0x08 (verified against manual), inferred for 0x80 |
| Keycode 0xFF | no physical keycode — matched by character (also how the A key, keycode 0, is stored) | inferred |
| First row | HotKey 788561 (= keycode 0x0C "Q", Command, char "Q") with no CommandID = Quit | exact value, meaning inferred |
| Laptop totals | 535 command rows, 535 enabled, 321 hotkeys | exact |
| School totals | 666 command rows, 1 disabled (Enabled = False), 318 hotkeys | exact |

What each set changes (*exact* from the decoded data; summary of section 3/4):

| Set | Change | Source |
|---|---|---|
| Notebook (laptop) | Keypad commands (category Keypad (all)) move from the numeric keypad to the main-keyboard digits 0–9 and letters, so a laptop without a numeric keypad can enter durations/accidentals | exact, section 3 |
| Notebook (laptop) | "Add interval above" moves to Shift+1–9; "add interval below" commands have no hotkey | exact |
| School | Disables ~198 commands (advanced/administrative features hidden from students) while keeping 318 hotkeys | exact, section 4 |

## 3. Notebook (laptop) set — every hotkey

*exact*, decoded from the Notebook (laptop) .sfs. ⚑ = modifier bit 0x80 also set (meaning not documented). Rows with no hotkey are listed in `shortcuts.json` only.

| Cmd id | Command (exact display name) | Category | Laptop shortcut(s) |
|---|---|---|---|
| 5 | Find | Home tab | Command+F |
| 7 | Close Window | File tab | Shift+Command+W |
| 9 | New | File tab | Command+N |
| 10 | Open | File tab | Command+O |
| 11 | Save | File tab | Command+S |
| 12 | Print | File tab | Command+P |
| 14 | Save As | File tab | Shift+Command+S |
| 20 | Flexi-time Input | Note Input tab | Shift+Command+F |
| 21 | Timeline | View tab | Option+Command+N |
| 22 | Full Screen | View tab | Command+U |
| 27 | Inspector | Home tab | Shift+Command+I |
| 28 | Keypad | View tab | Option+Command+K |
| 29 | Advanced Filter | Home tab | Option+Shift+Command+F |
| 36 | Cancel/Stop/Select None | Home tab | Esc; Command+.; § |
| 38 | Preferences | File tab | Command+, |
| 44 | Move Up Chromatically | Note Input tab | Shift+Page Up; Control+Up Arrow |
| 45 | Move Down Chromatically | Note Input tab | Shift+Page Down; Control+Down Arrow |
| 51 | Hidden Objects | View tab | Option+Shift+H |
| 52 | Staff Rulers | View tab | Option+Shift+Command+R |
| 53 | Object Rulers | View tab | Option+Shift+R |
| 57 | %app Help | File tab | Command+/; Help/Insert |
| 59 | End line | Selection | Shift+L |
| 60 | Override pitch before duration | Selection | Option+Shift+L |
| 62 | Hide or show accidentals | Selection | Control+Option+H |
| 68 | All Notes Off | Play tab | Shift+O |
| 71 | Flexi-time Options | Note Input tab | Shift+Command+O |
| 79 | Filter Voice 1 | Home tab | Option+Shift+Command+1 |
| 80 | Filter Voice 2 | Home tab | Option+Shift+Command+2 |
| 81 | Filter Voice 3 | Home tab | Option+Shift+Command+3 |
| 82 | Filter Voice 4 | Home tab | Option+Shift+Command+4 |
| 105 | Undo | Home tab | Command+Z |
| 106 | Redo | Home tab | Command+Y |
| 110 | Fast-forward | Play tab | Option+] ⚑ |
| 111 | Rewind | Play tab | Option+[ ⚑ |
| 112 | Delete | Home tab | Forward Delete; Backspace |
| 113 | Document Setup | Layout tab | Command+D |
| 114 | Bar at End | Home tab | Command+B |
| 115 | Undo History | Home tab | Shift+Command+Z |
| 116 | Redo History | Home tab | Shift+Command+Y |
| 118 | Copy | Home tab | Command+C |
| 119 | Cut | Home tab | Command+X |
| 120 | Go to Page | Home tab | Shift+Command+G |
| 123 | Symbol | Notations tab | Z |
| 125 | Transpose | Note Input tab | Shift+T |
| 146 | Zoom Out | View tab | Command+- (keypad); Command+- |
| 147 | Zoom In | View tab | Command++ (keypad); Command+= |
| 148 | Time Signature | Notations tab | T |
| 149 | Engraving Rules | Appearance tab | Shift+Command+E |
| 150 | Select All | Home tab | Command+A |
| 151 | Line | Notations tab | L |
| 156 | Clef | Notations tab | Q |
| 158 | Repeat | Note Input tab | R |
| 160 | Lock Format | Layout tab | Shift+Command+L |
| 161 | Unlock Format | Layout tab | Shift+Command+U |
| 162 | Make Into Page | Layout tab | Option+Shift+Command+M |
| 164 | Hide Empty Staves | Layout tab | Option+Shift+Command+H |
| 165 | Show Empty Staves | Layout tab | Option+Shift+Command+S |
| 171 | Reset Note Spacing | Appearance tab | Shift+Command+N |
| 172 | Chord Symbol | Text tab | Command+K |
| 173 | Slide notes or rests right | Note Input tab | Option+Command+Right Arrow ⚑ |
| 174 | Slide notes or rests left | Note Input tab | Option+Command+Left Arrow ⚑ |
| 179 | Make Into System | Layout tab | Option+Shift+M |
| 180 | System Break/Respell Accidental/Edit Text | Layout tab | Return |
| 181 | Page Break | Layout tab | Command+Return |
| 182 | Key Signature | Notations tab | K |
| 184 | Transposing Score | Home tab | Shift+Command+T |
| 185 | Align in a Row | Appearance tab | Shift+Command+R |
| 186 | Align in a Column | Appearance tab | Shift+Command+C |
| 187 | Reset Position | Appearance tab | Shift+Command+P |
| 188 | Reset Design | Appearance tab | Shift+Command+D |
| 190 | End slur | Selection | Shift+S |
| 193 | Move Up a Staff | Note Input tab | Shift+Command+Up Arrow |
| 194 | Move Down a Staff | Note Input tab | Shift+Command+Down Arrow |
| 195 | Play/Stop or snap line/lyric to next note | Play tab | Space |
| 198 | Single Bar | Home tab | Shift+Command+B |
| 200 | Go to Bar | Home tab | Option+Command+G |
| 201 | Use Multirests | Layout tab | Shift+Command+M |
| 207 | Flip | Home tab | X |
| 210 | Other Bar | Home tab | Option+B |
| 211 | Instruments and Staves | Home tab | I |
| 212 | Rehearsal Mark (consecutive) | Text tab | Command+R |
| 213 | Hide or Show | Home tab | Shift+Command+H |
| 219 | Select More | Home tab | Shift+Command+A |
| 220 | Notehead 0 | Noteheads | Option+Shift+0 |
| 221 | Notehead 1 | Noteheads | Option+Shift+1 |
| 222 | Notehead 2 | Noteheads | Option+Shift+2 |
| 223 | Notehead 3 | Noteheads | Option+Shift+3 |
| 224 | Notehead 4 | Noteheads | Option+Shift+4 |
| 225 | Notehead 5 | Noteheads | Option+Shift+5 |
| 226 | Notehead 6 | Noteheads | Option+Shift+6 |
| 227 | Notehead 7 | Noteheads | Option+Shift+7 |
| 228 | Notehead 8 | Noteheads | Option+Shift+8 |
| 229 | Notehead 9 | Noteheads | Option+Shift+9 |
| 241 | Swap Voices 1 and 2 | Note Input tab | Shift+V |
| 357 | Input Notes | Note Input tab | N |
| 358 | Arrange | Note Input tab | Shift+Command+V |
| 359 | Paste | Home tab | Command+V |
| 371 | '/' (Windows) or '=' (Mac) on keypad | Keypad (all) | = (keypad) |
| 372 | '*' (Windows) or '/' (Mac) on keypad | Keypad (all) | / (keypad) |
| 373 | '-' (Windows) or '*' (Mac) on keypad | Keypad (all) | * (keypad) |
| 374 | 7 on keypad | Keypad (all) | Option+Q; 7 (keypad); 7 |
| 375 | 8 on keypad | Keypad (all) | Option+W; 8 (keypad); 8 |
| 376 | 9 on keypad | Keypad (all) | Option+E; 9 (keypad); 9 |
| 377 | '-' (Mac only) on keypad | Keypad (all) | - (keypad); Option+R |
| 378 | 4 on keypad | Keypad (all) | Option+A; 4 (keypad); 4 |
| 379 | 5 on keypad | Keypad (all) | Option+S; 5 (keypad); 5 |
| 380 | 6 on keypad | Keypad (all) | Option+D; 6 (keypad); 6 |
| 381 | '+' on keypad | Keypad (all) | Option+F; + (keypad) |
| 382 | 1 on keypad | Keypad (all) | Option+Z; 1 (keypad); 1 |
| 383 | 2 on keypad | Keypad (all) | Option+X; 2 (keypad); 2 |
| 384 | 3 on keypad | Keypad (all) | Option+C; 3 (keypad); 3 |
| 385 | Enter on keypad | Keypad (all) | Option+V; Enter (keypad) |
| 386 | 0 on keypad | Keypad (all) | 0 (keypad); 0 |
| 387 | '.' on keypad | Keypad (all) | . (keypad); . |
| 410 | Quarter sharp | Keypad (accidentals) | = |
| 464 | Voice 1 | Note Input tab | Option+1; Option+1 (keypad) |
| 465 | Voice 2 | Note Input tab | Option+2; Option+2 (keypad) |
| 466 | Voice 3 | Note Input tab | Option+3; Option+3 (keypad) |
| 467 | Voice 4 | Note Input tab | Option+4; Option+4 (keypad) |
| 488 | Scrub Forward | Play tab | ] |
| 489 | Scrub Backward | Play tab | [ |
| 982 | Acciaccatura | Keypad (more notes) | / |
| 1187 | Extend selection left | Selection | Shift+Left Arrow |
| 1188 | Extend selection right | Selection | Shift+Right Arrow |
| 1189 | Extend selection to start of bar | Selection | Shift+Command+Left Arrow |
| 1190 | Extend selection to end of bar | Selection | Shift+Command+Right Arrow |
| 1191 | Move stave up (relative) / Select part of object above | Moving | Option+Up Arrow |
| 1192 | Move stave down (relative) / Select part of object below | Moving | Option+Down Arrow |
| 1193 | Extend selection up | Selection | Shift+Up Arrow |
| 1194 | Extend selection down | Selection | Shift+Down Arrow |
| 1199 | Move object up | Selection | Up Arrow |
| 1200 | Move object down | Selection | Down Arrow |
| 1201 | Move object up a lot | Moving | Command+Up Arrow |
| 1202 | Move object down a lot | Moving | Command+Down Arrow |
| 1203 | Move object left / Select previous note | Selection | Left Arrow |
| 1204 | Decrease spacing | Moving | Option+Shift+Left Arrow |
| 1205 | Move object right / Select next note | Selection | Right Arrow |
| 1206 | Increase spacing | Moving | Option+Shift+Right Arrow |
| 1207 | Move object left a lot / Select start of bar | Moving | Command+Left Arrow |
| 1208 | Decrease spacing a lot | Moving | Option+Shift+Command+Left Arrow |
| 1209 | Move object right a lot / Select start of next bar | Moving | Command+Right Arrow |
| 1210 | Increase spacing a lot | Moving | Option+Shift+Command+Right Arrow |
| 1211 | Move up a screenful | Navigation | Page Up |
| 1212 | Move down a screenful | Navigation | Page Down |
| 1213 | Move left a screenful/page | Navigation | Home |
| 1214 | Move right a screenful/page | Navigation | End; Control+Shift+Home |
| 1215 | Move to first page | Navigation | Command+Home |
| 1216 | Move to last page | Navigation | Command+End |
| 1217 | Move to top of page | Navigation | Command+Page Up |
| 1218 | Move to bottom of page | Navigation | Command+Page Down |
| 1219 | Next notehead/bar rest type | Noteheads | Shift+= |
| 1220 | Previous notehead/bar rest type | Noteheads | Shift+- |
| 1221 | Select next object | Selection | Tab |
| 1222 | Select previous object | Selection | Shift+Tab |
| 1223 | Move staff up (absolute) / Select note in previous voice | Moving | Option+Shift+Up Arrow |
| 1224 | Move staff down (absolute) / Select note in next voice | Moving | Option+Shift+Down Arrow |
| 1225 | Move staff up a lot (absolute) | Moving | Option+Shift+Command+Up Arrow |
| 1226 | Move staff down a lot (absolute) | Moving | Option+Shift+Command+Down Arrow |
| 1229 | Move staff up a lot (relative) / Select note in staff above | Moving | Option+Command+Up Arrow |
| 1230 | Move staff down a lot (relative) / Select note in staff below | Moving | Option+Command+Down Arrow |
| 1232 | Duplet | Tuplets | Command+2 |
| 1233 | Triplet | Tuplets | Command+3 |
| 1234 | Quadruplet | Tuplets | Command+4 |
| 1235 | Quintuplet | Tuplets | Command+5 |
| 1236 | Sextuplet | Tuplets | Command+6 |
| 1237 | Septuplet | Tuplets | Command+7 |
| 1238 | Octopus | Tuplets | Command+8 |
| 1239 | Nonuplet | Tuplets | Command+9 |
| 1240 | Find Next | Home tab | Command+G |
| 1241 | Common notes | Keypad (all) | F7 |
| 1242 | More notes | Keypad (all) | F8 |
| 1243 | Beams/tremolos | Keypad (all) | F9 |
| 1244 | Articulations | Keypad (all) | F10 |
| 1245 | Jazz Articulations | Keypad (all) | F11 |
| 1246 | Create C | Note Input tab | C |
| 1247 | Create D | Note Input tab | D |
| 1248 | Create E | Note Input tab | E |
| 1249 | Create F | Note Input tab | F |
| 1250 | Create G | Note Input tab | G |
| 1251 | Create A | Note Input tab | A |
| 1252 | Create B | Note Input tab | B |
| 1256 | Edit Text Styles | Text tab | Option+Shift+Command+T |
| 1260 | Add Pitch C | Note Input tab | Shift+C |
| 1261 | Add Pitch D | Note Input tab | Shift+D |
| 1262 | Add Pitch E | Note Input tab | Shift+E |
| 1263 | Add Pitch F | Note Input tab | Shift+F |
| 1264 | Add Pitch G | Note Input tab | Shift+G |
| 1265 | Add Pitch A | Note Input tab | Shift+A |
| 1266 | Add Pitch B | Note Input tab | Shift+B |
| 1571 | Filter Top Note or Single Notes (For Copying) | Home tab | Option+Command+1 |
| 1572 | Filter 2nd Note or Single Notes (For Copying) | Home tab | Option+Command+2 |
| 1573 | Filter 3rd Note or Single Notes (For Copying) | Home tab | Option+Command+3 |
| 1574 | Filter Bottom Note or Single Notes (For Copying) | Home tab | Option+Shift+Command+B |
| 1575 | Filter Dynamics | Home tab | Option+Shift+D |
| 1580 | Add unison | Note Input tab | Shift+1 |
| 1581 | Add interval 2nd above | Note Input tab | Shift+2 |
| 1582 | Add interval 3rd above | Note Input tab | Shift+3 |
| 1583 | Add interval 4th above | Note Input tab | Shift+4 |
| 1584 | Add interval 5th above | Note Input tab | Shift+5 |
| 1585 | Add interval 6th above | Note Input tab | Shift+6 |
| 1586 | Add interval 7th above | Note Input tab | Shift+7 |
| 1587 | Add interval an octave above | Note Input tab | Shift+8 |
| 1588 | Add interval 9th above | Note Input tab | Shift+9 |
| 1592 | Select next part of object | Selection | Option+Right Arrow |
| 1593 | Select previous part of object | Selection | Option+Left Arrow |
| 1594 | Select System Passage | Home tab | Option+Shift+A |
| 1595 | Voice All | Note Input tab | Option+5; Option+5 (keypad) |
| 1597 | Turn note into gracenote | Note Input tab | ; |
| 1598 | Mixer | Play tab | M |
| 1599 | Toggle sticky tuplet | Tuplets | Option+Shift+K |
| 1704 | Color | Home tab | Command+J |
| 1705 | Live Playback | Play tab | Option+Shift+Command+L |
| 1706 | Reapply Color | Home tab | Shift+Command+J |
| 1711 | Re-input Pitches | Note Input tab | Option+Shift+N |
| 1720 | Fretboard | View tab | Option+Command+E |
| 1736 | Revoice Chord Diagram | Text tab | Option+Shift+Command+K |
| 1757 | Focus on Staves | Layout tab | Option+Command+F |
| 1759 | (unnamed) | — | Option+Command+O |
| 2763 | Video | View tab | Option+Command+V |
| 2765 | Transport | View tab | Option+Command+Y |
| 2766 | Move Playback Line to Start | Play tab | Command+[ |
| 2767 | Move Playback Line to End | Play tab | Command+] |
| 2768 | Hit points | Play tab | Option+Shift+P |
| 2769 | Select Graphic | Home tab | Option+G |
| 2771 | Parts | View tab | Option+Command+R |
| 2772 | Go to Playback Line | Play tab | Shift+Y |
| 2773 | Move Playback Line to Selection | Play tab | Y |
| 2774 | Replay | Play tab | Option+Space |
| 2781 | Go to selection start | Navigation | Shift+Home |
| 2782 | Go to selection end | Navigation | Shift+End |
| 2783 | Page up a small amount | Navigation | Option+Page Up |
| 2784 | Page down a small amount | Navigation | Option+Page Down |
| 2785 | Move screen left a small amount | Navigation | Option+Home |
| 2786 | Move screen right a small amount | Navigation | Option+End |
| 2795 | Zoom 100% | Zoom | Command+1 |
| 2804 | Zoom to fit page | Zoom | Command+0 |
| 2808 | Hide Tool Windows | View tab | Option+Command+X |
| 2809 | Reset to Score Design | Appearance tab | Option+Shift+Command+D |
| 2810 | Reset to Score Position | Appearance tab | Option+Shift+Command+P |
| 2811 | Switch Between Full Score, Score Subsets, and Parts | Parts tab | W |
| 2812 | Next Part | Parts tab | Option+Command+` |
| 2813 | Previous Part | Parts tab | Option+Shift+Command+` |
| 2815 | Play From Selection | Play tab | P |
| 3239 | Move forward a single frame | Play tab | Shift+] |
| 3240 | Move backward a single frame | Play tab | Shift+[ |
| 3241 | Paste as Cue | Home tab | Option+Shift+Command+V |
| 3242 | Ideas | View tab | Option+Command+I |
| 3243 | Capture Idea | Home tab | Shift+I |
| 3245 | Special Page Break | Layout tab | Shift+Command+Return |
| 3246 | Panorama | View tab | Shift+P |
| 3250 | Instrument Change | Home tab | Option+Shift+Command+I |
| 3253 | Delete Bar | Home tab | Command+Backspace; Command+Forward Delete |
| 3255 | Select Bars | Home tab | Option+Command+A |
| 3272 | Compare | View tab | Option+Command+C |
| 3282 | Accidentals | Keypad (all) | F12 |
| 3283 | Comment | Review tab | Option+Shift+C |
| 3316 | Equivalent Chord Text | Text tab | Shift+Command+K |
| 3327 | Keyboard | View tab | Option+Command+B |
| 3349 | D | Keyboard Window | S |
| 3356 | A | Keyboard Window | H |
| 3357 | Bb | Keyboard Window | U |
| 3358 | B | Keyboard Window | J |
| 3376 | (unnamed) | — | Shift+H |
| 3974 | Tempo Text | Text Styles | Option+Command+T |
| 3976 | Expression Text | Text Styles | Command+E |
| 3977 | Technique Text | Text Styles | Command+T |
| 3978 | Lyrics Text | Text Styles | Command+L |
| 3979 | Lyrics Verse 2 Text | Text Styles | Option+Command+L |
| 4564 | QWERTY Mode | Keyboard Window | Option+Shift+Q |
| 4581 | Close Tab | File tab | Command+W |
| 4582 | Select Previous Tab | View tab | Control+Shift+Tab |
| 4583 | Select Next Tab | View tab | Control+Tab |
| 5621 | Minimize/Expand Ribbon | Other | Command+F1 |
| 5628 | Minimize Window | View tab | Command+M |
| 5645 | Play at half-speed or snap line/lyric to previous note | Play tab | Shift+Space |
| 5646 | Loop | Play tab | Option+P ⚑ |
| 5648 | Next tie style | Other | Option+Return ⚑ |
| 5657 | Extend selection to start of score | Selection | Shift+Command+Home |
| 5658 | Extend selection to end of score | Selection | Shift+Command+End |
| 5662 | Select next matching object horizontally | Selection | Shift+Command+. |
| 5663 | Select previous matching object horizontally | Selection | Shift+Command+, |
| 5664 | Select next matching object vertically | Selection | Option+Shift+Command+. |
| 5665 | Select previous matching object vertically | Selection | Option+Shift+Command+, |

## 4. School set

### 4.1 Commands disabled in the School set

*exact*, School .sfs rows with Enabled = False.

| Cmd id | Command | Category |
|---|---|---|
| 5 | Find | Home tab |

### 4.2 School set hotkeys

| Cmd id | Command | Enabled | Shortcut(s) |
|---|---|---|---|
| 5 | Find | no | Command+F |
| 7 | Close Window | yes | Shift+Command+W |
| 9 | New | yes | Command+N |
| 10 | Open | yes | Command+O |
| 11 | Save | yes | Command+S |
| 12 | Print | yes | Command+P |
| 14 | Save As | yes | Shift+Command+S |
| 20 | Flexi-time Input | yes | Shift+Command+F |
| 21 | Timeline | yes | Option+Command+N |
| 22 | Full Screen | yes | Command+U |
| 27 | Inspector | yes | Shift+Command+I |
| 28 | Keypad | yes | Option+Command+K |
| 29 | Advanced Filter | yes | Option+Shift+Command+F |
| 36 | Cancel/Stop/Select None | yes | Esc; Command+. |
| 38 | Preferences | yes | Command+, |
| 44 | Move Up Chromatically | yes | Shift+Page Up; Control+Up Arrow |
| 45 | Move Down Chromatically | yes | Shift+Page Down; Control+Down Arrow |
| 49 | Pitch Spectrum | yes | Option+Command+P |
| 51 | Hidden Objects | yes | Option+Shift+H |
| 52 | Staff Rulers | yes | Option+Shift+Command+R |
| 53 | Object Rulers | yes | Option+Shift+R |
| 57 | %app Help | yes | Command+/; Help/Insert |
| 59 | End line | yes | Shift+L |
| 60 | Override pitch before duration | yes | Option+Shift+L |
| 62 | Hide or show accidentals | yes | Control+Option+H |
| 68 | All Notes Off | yes | Shift+O |
| 71 | Flexi-time Options | yes | Shift+Command+O |
| 79 | Filter Voice 1 | yes | Option+Shift+Command+1 |
| 80 | Filter Voice 2 | yes | Option+Shift+Command+2 |
| 81 | Filter Voice 3 | yes | Option+Shift+Command+3 |
| 82 | Filter Voice 4 | yes | Option+Shift+Command+4 |
| 105 | Undo | yes | Command+Z |
| 106 | Redo | yes | Command+Y |
| 110 | Fast-forward | yes | Option+] ⚑ |
| 111 | Rewind | yes | Option+[ ⚑ |
| 112 | Delete | yes | Forward Delete; Backspace |
| 113 | Document Setup | yes | Command+D |
| 114 | Bar at End | yes | Command+B |
| 115 | Undo History | yes | Shift+Command+Z |
| 118 | Copy | yes | Command+C |
| 119 | Cut | yes | Command+X |
| 120 | Go to Page | yes | Shift+Command+G |
| 123 | Symbol | yes | Z |
| 125 | Transpose | yes | Shift+T |
| 146 | Zoom Out | yes | Command+- (keypad); Command+- |
| 147 | Zoom In | yes | Command++ (keypad); Command+= |
| 148 | Time Signature | yes | T |
| 149 | Engraving Rules | yes | Shift+Command+E |
| 150 | Select All | yes | Command+A |
| 151 | Line | yes | L |
| 156 | Clef | yes | Q |
| 158 | Repeat | yes | R |
| 160 | Lock Format | yes | Shift+Command+L |
| 161 | Unlock Format | yes | Shift+Command+U |
| 162 | Make Into Page | yes | Option+Shift+Command+M |
| 164 | Hide Empty Staves | yes | Option+Shift+Command+H |
| 165 | Show Empty Staves | yes | Option+Shift+Command+S |
| 171 | Reset Note Spacing | yes | Shift+Command+N |
| 172 | Chord Symbol | yes | Command+K |
| 173 | Slide notes or rests right | yes | Option+Command+Right Arrow ⚑ |
| 174 | Slide notes or rests left | yes | Option+Command+Left Arrow ⚑ |
| 179 | Make Into System | yes | Option+Shift+M |
| 180 | System Break/Respell Accidental/Edit Text | yes | Return |
| 181 | Page Break | yes | Command+Return |
| 182 | Key Signature | yes | K |
| 184 | Transposing Score | yes | Shift+Command+T |
| 185 | Align in a Row | yes | Shift+Command+R |
| 186 | Align in a Column | yes | Shift+Command+C |
| 187 | Reset Position | yes | Shift+Command+P |
| 188 | Reset Design | yes | Shift+Command+D |
| 190 | End slur | yes | Shift+S |
| 193 | Move Up a Staff | yes | Shift+Command+Up Arrow |
| 194 | Move Down a Staff | yes | Shift+Command+Down Arrow |
| 195 | Play/Stop or snap line/lyric to next note | yes | Space |
| 198 | Single Bar | yes | Shift+Command+B |
| 200 | Go to Bar | yes | Option+Command+G |
| 201 | Use Multirests | yes | Shift+Command+M |
| 207 | Flip | yes | X |
| 210 | Other Bar | yes | Option+B |
| 211 | Instruments and Staves | yes | I |
| 212 | Rehearsal Mark (consecutive) | yes | Command+R |
| 213 | Hide or Show | yes | Shift+Command+H |
| 219 | Select More | yes | Shift+Command+A |
| 220 | Notehead 0 | yes | Option+Shift+0 |
| 221 | Notehead 1 | yes | Option+Shift+1 |
| 222 | Notehead 2 | yes | Option+Shift+2 |
| 223 | Notehead 3 | yes | Option+Shift+3 |
| 224 | Notehead 4 | yes | Option+Shift+4 |
| 225 | Notehead 5 | yes | Option+Shift+5 |
| 226 | Notehead 6 | yes | Option+Shift+6 |
| 227 | Notehead 7 | yes | Option+Shift+7 |
| 228 | Notehead 8 | yes | Option+Shift+8 |
| 229 | Notehead 9 | yes | Option+Shift+9 |
| 232 | Add interval 2nd below | yes | Shift+2 |
| 233 | Add interval 3rd below | yes | Shift+3 |
| 234 | Add interval 4th below | yes | Shift+4 |
| 235 | Add interval 5th below | yes | Shift+5 |
| 236 | Add interval 6th below | yes | Shift+6 |
| 237 | Add interval 7th below | yes | Shift+7 |
| 238 | Add interval an octave below | yes | Shift+8 |
| 239 | Add interval 9th below | yes | Shift+9 |
| 241 | Swap Voices 1 and 2 | yes | Shift+V |
| 357 | Input Notes | yes | N |
| 358 | Arrange | yes | Shift+Command+V |
| 359 | Paste | yes | Command+V |
| 371 | '/' (Windows) or '=' (Mac) on keypad | yes | = (keypad) |
| 372 | '*' (Windows) or '/' (Mac) on keypad | yes | / (keypad) |
| 373 | '-' (Windows) or '*' (Mac) on keypad | yes | * (keypad) |
| 374 | 7 on keypad | yes | Option+Q; 7 (keypad) |
| 375 | 8 on keypad | yes | Option+W; 8 (keypad) |
| 376 | 9 on keypad | yes | Option+E; 9 (keypad) |
| 377 | '-' (Mac only) on keypad | yes | - (keypad) |
| 378 | 4 on keypad | yes | 4 (keypad); Option+A |
| 379 | 5 on keypad | yes | 5 (keypad); Option+S |
| 380 | 6 on keypad | yes | Option+D; 6 (keypad) |
| 381 | '+' on keypad | yes | Option+F; + (keypad) |
| 382 | 1 on keypad | yes | Option+Z; 1 (keypad) |
| 383 | 2 on keypad | yes | Option+X; 2 (keypad) |
| 384 | 3 on keypad | yes | Option+C; 3 (keypad) |
| 385 | Enter on keypad | yes | Option+V; Enter (keypad) |
| 386 | 0 on keypad | yes | 0 (keypad) |
| 387 | '.' on keypad | yes | . (keypad) |
| 410 | Quarter sharp | yes | = |
| 464 | Voice 1 | yes | Option+1; Option+1 (keypad) |
| 465 | Voice 2 | yes | Option+2; Option+2 (keypad) |
| 466 | Voice 3 | yes | Option+3; Option+3 (keypad) |
| 467 | Voice 4 | yes | Option+4; Option+4 (keypad) |
| 488 | Scrub Forward | yes | ] |
| 489 | Scrub Backward | yes | [ |
| 981 | Appoggiatura | yes | . |
| 982 | Acciaccatura | yes | / |
| 1187 | Extend selection left | yes | Shift+Left Arrow |
| 1188 | Extend selection right | yes | Shift+Right Arrow |
| 1189 | Extend selection to start of bar | yes | Shift+Command+Left Arrow |
| 1190 | Extend selection to end of bar | yes | Shift+Command+Right Arrow |
| 1191 | Move stave up (relative) / Select part of object above | yes | Option+Up Arrow |
| 1192 | Move stave down (relative) / Select part of object below | yes | Option+Down Arrow |
| 1193 | Extend selection up | yes | Shift+Up Arrow |
| 1194 | Extend selection down | yes | Shift+Down Arrow |
| 1199 | Move object up | yes | Up Arrow |
| 1200 | Move object down | yes | Down Arrow |
| 1201 | Move object up a lot | yes | Command+Up Arrow |
| 1202 | Move object down a lot | yes | Command+Down Arrow |
| 1203 | Move object left / Select previous note | yes | Left Arrow |
| 1204 | Decrease spacing | yes | Option+Shift+Left Arrow |
| 1205 | Move object right / Select next note | yes | Right Arrow |
| 1206 | Increase spacing | yes | Option+Shift+Right Arrow |
| 1207 | Move object left a lot / Select start of bar | yes | Command+Left Arrow |
| 1208 | Decrease spacing a lot | yes | Option+Shift+Command+Left Arrow |
| 1209 | Move object right a lot / Select start of next bar | yes | Command+Right Arrow |
| 1210 | Increase spacing a lot | yes | Option+Shift+Command+Right Arrow |
| 1211 | Move up a screenful | yes | Page Up |
| 1212 | Move down a screenful | yes | Page Down |
| 1213 | Move left a screenful/page | yes | Home |
| 1214 | Move right a screenful/page | yes | End; Control+Shift+Home |
| 1215 | Move to first page | yes | Command+Home |
| 1216 | Move to last page | yes | Command+End |
| 1217 | Move to top of page | yes | Command+Page Up |
| 1218 | Move to bottom of page | yes | Command+Page Down |
| 1219 | Next notehead/bar rest type | yes | Shift+= |
| 1220 | Previous notehead/bar rest type | yes | Shift+- |
| 1221 | Select next object | yes | Tab |
| 1222 | Select previous object | yes | Shift+Tab |
| 1223 | Move staff up (absolute) / Select note in previous voice | yes | Option+Shift+Up Arrow |
| 1224 | Move staff down (absolute) / Select note in next voice | yes | Option+Shift+Down Arrow |
| 1225 | Move staff up a lot (absolute) | yes | Option+Shift+Command+Up Arrow |
| 1226 | Move staff down a lot (absolute) | yes | Option+Shift+Command+Down Arrow |
| 1229 | Move staff up a lot (relative) / Select note in staff above | yes | Option+Command+Up Arrow |
| 1230 | Move staff down a lot (relative) / Select note in staff below | yes | Option+Command+Down Arrow |
| 1232 | Duplet | yes | Command+2 |
| 1233 | Triplet | yes | Command+3 |
| 1234 | Quadruplet | yes | Command+4 |
| 1235 | Quintuplet | yes | Command+5 |
| 1236 | Sextuplet | yes | Command+6 |
| 1237 | Septuplet | yes | Command+7 |
| 1238 | Octopus | yes | Command+8 |
| 1239 | Nonuplet | yes | Command+9 |
| 1240 | Find Next | yes | Command+G |
| 1241 | Common notes | yes | F7 |
| 1242 | More notes | yes | F8 |
| 1243 | Beams/tremolos | yes | F9 |
| 1244 | Articulations | yes | F10 |
| 1245 | Jazz Articulations | yes | F11 |
| 1246 | Create C | yes | C |
| 1247 | Create D | yes | D |
| 1248 | Create E | yes | E |
| 1249 | Create F | yes | F |
| 1250 | Create G | yes | G |
| 1251 | Create A | yes | A |
| 1252 | Create B | yes | B |
| 1256 | Edit Text Styles | yes | Option+Shift+Command+T |
| 1260 | Add Pitch C | yes | Shift+C |
| 1261 | Add Pitch D | yes | Shift+D |
| 1262 | Add Pitch E | yes | Shift+E |
| 1263 | Add Pitch F | yes | Shift+F |
| 1264 | Add Pitch G | yes | Shift+G |
| 1265 | Add Pitch A | yes | Shift+A |
| 1266 | Add Pitch B | yes | Shift+B |
| 1571 | Filter Top Note or Single Notes (For Copying) | yes | Option+Command+1 |
| 1572 | Filter 2nd Note or Single Notes (For Copying) | yes | Option+Command+2 |
| 1573 | Filter 3rd Note or Single Notes (For Copying) | yes | Option+Command+3 |
| 1574 | Filter Bottom Note or Single Notes (For Copying) | yes | Option+Shift+Command+B |
| 1575 | Filter Dynamics | yes | Option+Shift+D |
| 1580 | Add unison | yes | 1 |
| 1581 | Add interval 2nd above | yes | 2 |
| 1582 | Add interval 3rd above | yes | 3 |
| 1583 | Add interval 4th above | yes | 4 |
| 1584 | Add interval 5th above | yes | 5 |
| 1585 | Add interval 6th above | yes | 6 |
| 1586 | Add interval 7th above | yes | 7 |
| 1587 | Add interval an octave above | yes | 8 |
| 1588 | Add interval 9th above | yes | 9 |
| 1592 | Select next part of object | yes | Option+Right Arrow |
| 1593 | Select previous part of object | yes | Option+Left Arrow |
| 1594 | Select System Passage | yes | Option+Shift+A |
| 1595 | Voice All | yes | Option+5; Option+5 (keypad) |
| 1597 | Turn note into gracenote | yes | ; |
| 1598 | Mixer | yes | M |
| 1599 | Toggle sticky tuplet | yes | Option+Shift+K |
| 1704 | Color | yes | Command+J |
| 1705 | Live Playback | yes | Option+Shift+Command+L |
| 1706 | Reapply Color | yes | Shift+Command+J |
| 1711 | Re-input Pitches | yes | Option+Shift+N |
| 1713 | Fret number 0 on tab | yes | 0 |
| 1720 | Fretboard | yes | Option+Command+E |
| 1736 | Revoice Chord Diagram | yes | Option+Shift+Command+K |
| 1757 | Focus on Staves | yes | Option+Command+F |
| 1759 | (unnamed) | yes | Option+Command+O |
| 2763 | Video | yes | Option+Command+V |
| 2765 | Transport | yes | Option+Command+Y |
| 2766 | Move Playback Line to Start | yes | Command+[ |
| 2767 | Move Playback Line to End | yes | Command+] |
| 2768 | Hit points | yes | Option+Shift+P |
| 2769 | Select Graphic | yes | Option+G |
| 2771 | Parts | yes | Option+Command+R |
| 2772 | Go to Playback Line | yes | Shift+Y |
| 2773 | Move Playback Line to Selection | yes | Y |
| 2774 | Replay | yes | Option+Space |
| 2781 | Go to selection start | yes | Shift+Home |
| 2782 | Go to selection end | yes | Shift+End |
| 2783 | Page up a small amount | yes | Option+Page Up |
| 2784 | Page down a small amount | yes | Option+Page Down |
| 2785 | Move screen left a small amount | yes | Option+Home |
| 2786 | Move screen right a small amount | yes | Option+End |
| 2795 | Zoom 100% | yes | Command+1 |
| 2804 | Zoom to fit page | yes | Command+0 |
| 2808 | Hide Tool Windows | yes | Option+Command+X |
| 2809 | Reset to Score Design | yes | Option+Shift+Command+D |
| 2810 | Reset to Score Position | yes | Option+Shift+Command+P |
| 2811 | Switch Between Full Score, Score Subsets, and Parts | yes | W |
| 2812 | Next Part | yes | Option+Command+` |
| 2813 | Previous Part | yes | Option+Shift+Command+` |
| 2815 | Play From Selection | yes | P |
| 3239 | Move forward a single frame | yes | Shift+] |
| 3240 | Move backward a single frame | yes | Shift+[ |
| 3241 | Paste as Cue | yes | Option+Shift+Command+V |
| 3242 | Ideas | yes | Option+Command+I |
| 3243 | Capture Idea | yes | Shift+I |
| 3245 | Special Page Break | yes | Shift+Command+Return |
| 3246 | Panorama | yes | Shift+P |
| 3250 | Instrument Change | yes | Option+Shift+Command+I |
| 3253 | Delete Bar | yes | Command+Backspace; Command+Forward Delete |
| 3255 | Select Bars | yes | Option+Command+A |
| 3272 | Compare | yes | Option+Command+C |
| 3282 | Accidentals | yes | F12 |
| 3283 | Comment | yes | Option+Shift+C |
| 3316 | Equivalent Chord Text | yes | Shift+Command+K |
| 3327 | Keyboard | yes | Option+Command+B |
| 3349 | D | yes | S |
| 3356 | A | yes | H |
| 3357 | Bb | yes | U |
| 3358 | B | yes | J |
| 3376 | (unnamed) | yes | Shift+H |
| 3974 | Tempo Text | yes | Option+Command+T |
| 3976 | Expression Text | yes | Command+E |
| 3977 | Technique Text | yes | Command+T |
| 3978 | Lyrics Text | yes | Command+L |
| 3979 | Lyrics Verse 2 Text | yes | Option+Command+L |
| 4564 | QWERTY Mode | yes | Option+Shift+Q |
| 4581 | Close Tab | yes | Command+W |
| 4582 | Select Previous Tab | yes | Control+Shift+Tab |
| 4583 | Select Next Tab | yes | Control+Tab |
| 5621 | Minimize/Expand Ribbon | yes | Command+F1 |
| 5628 | Minimize Window | yes | Command+M |
| 5645 | Play at half-speed or snap line/lyric to previous note | yes | Shift+Space |
| 5646 | Loop | yes | Option+P ⚑ |
| 5648 | Next tie style | yes | Option+Enter (keypad) ⚑ |
| 5657 | Extend selection to start of score | yes | Shift+Command+Home |
| 5658 | Extend selection to end of score | yes | Shift+Command+End |
| 5662 | Select next matching object horizontally | yes | Shift+Command+. |
| 5663 | Select previous matching object horizontally | yes | Shift+Command+, |
| 5664 | Select next matching object vertically | yes | Option+Shift+Command+. |
| 5665 | Select previous matching object vertically | yes | Option+Shift+Command+, |

## 5. Command index

*exact*: every entry of the binary command table (`COMM_*` symbol, numeric id, keyword used by ManuScript/command search, display name from the string table). Category names are *inferred* from the members of each numeric category (the internal IDS names are offset by one). "—" = no name string resolved (articulation commands take their names from the Keypad tooltips; see KEYPAD.md).

### View tab (53)

| Id | COMM symbol | Keyword | Display name | Laptop | School |
|---|---|---|---|---|---|
| 0 | COMM_TILEHORIZONTALLY | tile_horizontally | Tile Horizontally | not in set | not in set |
| 1 | COMM_TILEVERTICALLY | tile_vertically | Tile Vertically | not in set | not in set |
| 2 | COMM_CASCADE | cascade | Cascade | not in set | not in set |
| 13 | COMM_VIEW_ANNOTATIONS | show_annotations | View Annotations | not in set | not in set |
| 21 | COMM_SHOWTIMELINEWINDOW | timeline | Timeline | Option+Command+N | enabled: Option+Command+N |
| 22 | COMM_FULLSCREEN | full_screen | Full Screen | Command+U | enabled: Command+U |
| 28 | COMM_SHOWKEYPAD | keypad | Keypad | Option+Command+K | enabled: Option+Command+K |
| 30 | COMM_SHOWATTACHMENT | show_attachment_lines | Attachment Lines | not in set | not in set |
| 47 | COMM_VIEWNOTESOUTOFRANGE | color_out_of_range_notes | Notes out of Range | not in set | enabled |
| 48 | COMM_VIEW_NOTE_NO_COLOR | color_note_none | Note Colors None | not in set | enabled |
| 49 | COMM_VIEW_NOTE_PITCHES | color_note_pitches | Pitch Spectrum | not in set | enabled: Option+Command+P |
| 50 | COMM_VIEW_NOTE_VOICES | color_note_voices | Voice Colors | not in set | not in set |
| 51 | COMM_VIEW_HIDDENOBJECTS | show_hidden_objects | Hidden Objects | Option+Shift+H | enabled: Option+Shift+H |
| 52 | COMM_VIEW_DYNAMIC_RULERS | staff_rulers | Staff Rulers | Option+Shift+Command+R | enabled: Option+Shift+Command+R |
| 53 | COMM_VIEW_OBJECT_RULERS | object_rulers | Object Rulers | Option+Shift+R | enabled: Option+Shift+R |
| 54 | COMM_VIEW_SELECTION_RULERS | selection_rulers | Selection Rulers | not in set | enabled |
| 55 | COMM_VIEW_AUTOHIGHLIGHTS | show_highlights | Highlights | not in set | enabled |
| 56 | COMM_VIEWPAGEMARGINS | show_page_margins | Page Margins | not in set | enabled |
| 107 | COMM_NEWVIEW | new_window | New Window | not in set | not in set |
| 139 | COMM_VIEW_REPLAY_MARKER | show_replay_marker | Replay Line | not in set | enabled |
| 146 | COMM_ZOOMOUT | zoom_out | Zoom Out | Command+- (keypad); Command+- | enabled: Command+- (keypad); Command+- |
| 147 | COMM_ZOOMIN | zoom_in | Zoom In | Command++ (keypad); Command+= | enabled: Command++ (keypad); Command+= |
| 163 | COMM_SHOWBREAKS | show_layout_marks | Layout Marks | not in set | enabled |
| 361 | COMM_ZOOM | zoom_edit | Zoom | not in set | not in set |
| 1709 | COMM_VIEW_BARINFO | show_bar_numbers | Bar Numbers | not in set | not in set |
| 1720 | COMM_SHOW_FRETBOARD | fretboard_window | Fretboard | Option+Command+E | enabled: Option+Command+E |
| 2763 | COMM_SHOWVIDEOWINDOW | video_window | Video | Option+Command+V | enabled: Option+Command+V |
| 2765 | COMM_SHOWTRANSPORTWINDOW | transport | Transport | Option+Command+Y | enabled: Option+Command+Y |
| 2771 | COMM_SHOW_VIRTUAL_PARTS_WINDOW |  | Parts | Option+Command+R | enabled: Option+Command+R |
| 2808 | COMM_HIDE_TOOLWINDOWS | hide_all_panels | Hide Tool Windows | Option+Command+X | enabled: Option+Command+X |
| 2814 | COMM_VIEW_PART_POSITIONS | show_differences_in_parts | Differences In Parts | not in set | not in set |
| 2830 | COMM_SHOWPLAYBACKLINE | show_playback_line | Playback Line | not in set | not in set |
| 3242 | COMM_SHOWIDEASWINDOW | ideas_window | Ideas | Option+Command+I | enabled: Option+Command+I |
| 3246 | COMM_VIEW_PANORAMA | panorama_view | Panorama | Shift+P | enabled: Shift+P |
| 3272 | COMM_SHOW_DIFFERENCES_WINDOW | compare_window | Compare | Option+Command+C | enabled: Option+Command+C |
| 3275 | COMM_VIEW_HORIZONTAL_SPREADS | spreads_horizontally | Spreads Horizontally | not in set | not in set |
| 3276 | COMM_VIEW_VERTICAL_SPREADS | spreads_vertically | Spreads Vertically | not in set | not in set |
| 3277 | COMM_VIEW_VERTICAL_SINGLE_PAGES | single_pages_vertically | Single Pages Vertically | not in set | not in set |
| 3281 | COMM_VIEW_HORIZONTAL_SINGLE_PAGES | single_pages_horizontally | Single Pages Horizontally | not in set | not in set |
| 3291 | COMM_VIEW_DIFFERENCES | show_differences_between_versions | View Differences Between Versions | not in set | not in set |
| 3294 | COMM_VIEW_COMMENTS | show_comments | View Comments | not in set | not in set |
| 3327 | COMM_SHOWKEYBOARDWINDOW | keyboard_window | Keyboard | Option+Command+B | enabled: Option+Command+B |
| 3346 | COMM_VIEW_MAGNETICLAYOUTCOLLISIONS | show_magnetic_layout_collisions | Magnetic Layout Collisions | not in set | not in set |
| 4563 | COMM_VIEW_HANDLES | show_handles | Handles | not in set | not in set |
| 4576 | COMM_VIEW_MAGNETICLAYOUTGHOSTS | show_magnetic_layout_original_positions | View Magnetic Layout Original Positions | not in set | not in set |
| 4577 | COMM_VIEW_MAGNETICLAYOUTBUCKETS | show_magnetic_layout_groups | View Magnetic Layout Groups | not in set | not in set |
| 4582 | COMM_PREVIOUS_TAB | previous_window_tab | Select Previous Tab | Control+Shift+Tab | enabled: Control+Shift+Tab |
| 4583 | COMM_NEXT_TAB | next_window_tab | Select Next Tab | Control+Tab | enabled: Control+Tab |
| 5604 | COMM_TOGGLE_VISIBILITY_OF_HIDDEN_VIEW_OPTIONS | hide_all_invisibles | Hide All Invisibles | not in set | not in set |
| 5628 | COMM_MINIMIZEWINDOW | minimize_window | Minimize Window | Command+M | enabled: Command+M |
| 5629 | COMM_ZOOMWINDOW | zoom_to_fit_page | Zoom Window | not in set | not in set |
| 5640 | COMM_SHOWRADAR | navigator | Navigator | not in set | not in set |
| 5701 | COMM_HIDE_SHOW_STATUS_BAR | hide_show_status_bar | Show / Hide Status Bar | not in set | not in set |

### File tab (50)

| Id | COMM symbol | Keyword | Display name | Laptop | School |
|---|---|---|---|---|---|
| 4 | COMM_EXIT | exit_program | Exit | not in set | not in set |
| 7 | COMM_CLOSE | close_window | Close Window | Shift+Command+W | enabled: Shift+Command+W |
| 8 | COMM_CLOSEALL | close_all | Close All | not in set | not in set |
| 9 | COMM_NEW | new_file | New | Command+N | enabled: Command+N |
| 10 | COMM_OPEN | open_file | Open | Command+O | enabled: Command+O |
| 11 | COMM_SAVE | save | Save | Command+S | enabled: Command+S |
| 12 | COMM_PRINT | print | Print | Command+P | enabled: Command+P |
| 14 | COMM_SAVEAS | save_as | Save As | Shift+Command+S | enabled: Shift+Command+S |
| 18 | COMM_SAVE_GRAPHICS | export_as_graphic | Export Graphics | not in set | enabled |
| 19 | COMM_SAVEASAUDIOTRACK | export_as_audio | Export Audio | not in set | enabled |
| 24 | COMM_SAVEALL | save_all | Save All | not in set | enabled |
| 25 | COMM_SCORE_AND_FILE_INFO | score_info | Score Info | not in set | enabled |
| 32 | COMM_RELOADPLUGINS | reload_plugins | Reload Plug-ins | not in set | enabled |
| 33 | COMM_UNLOADPLUGINS | unload_plugins | Unload Plug-ins | not in set | enabled |
| 34 | COMM_EDITPLUGINS | edit_plugins | Edit Plug-ins | not in set | enabled |
| 35 | COMM_PLUGINTRACEDIALOG | show_plugin_trace | Show Plugin Trace Window | not in set | enabled |
| 37 | COMM_SAVEASTEMPLATE | export_as_manuscript_paper | Export Manuscript Paper | not in set | enabled |
| 38 | COMM_PREFERENCES | preferences | Preferences | Command+, | enabled: Command+, |
| 57 | COMM_HELP_TOPICS | sibelius_help | %app Help | Command+/; Help/Insert | enabled: Command+/; Help/Insert |
| 58 | COMM_PAGE_SETUP | page_setup | Page Setup | not in set | enabled |
| 101 | COMM_REGISTER | register | Register %app | not in set | enabled |
| 127 | COMM_SCAN | scan_with_photoscore | Scan with PhotoScore | not in set | enabled |
| 170 | COMM_IMPORT_BACKSTAGE | import_file | Import | not in set | enabled |
| 205 | COMM_APPENDSCORE | append_score | Append Score | not in set | enabled |
| 1739 | COMM_CHOOSETASK | quick_start | Quick Start | not in set | not in set |
| 2761 | COMM_UNREGISTER | unregister | Unregister Sibelius | not in set | enabled |
| 2775 | COMM_SAVE_AS_WORKSHEET | save_as_worksheet | Add to Worksheet Creator | not in set | enabled |
| 2778 | COMM_NEW_WORKSHEET | worksheet_creator | Worksheet Creator | not in set | enabled |
| 2823 | COMM_EXPORT_OLDVERSION | export_as_older_version | Export Previous Sibelius Version | not in set | not in set |
| 2825 | COMM_EXPORT_MIDIFILE | export_as_midi | Export MIDI File | not in set | not in set |
| 2832 | COMM_EDITWORKSHEETCONTENT | edit_worksheets | Edit Worksheets | not in set | enabled |
| 3258 | COMM_EXPORT_SIBELIUS4_ONLY | export_as_sib4 | Export Sibelius 4 file | not in set | not in set |
| 3264 | COMM_EXPORT_SIBELIUS_STUDENT | export_as_sib_student | Export Sibelius Student file | not in set | not in set |
| 3267 | COMM_LAB_CONTROL | classroom_control | Classroom Control | not in set | not in set |
| 3328 | COMM_MANUSCRIPT_DOCS | manuscript_language_reference | ManuScript Language Reference | not in set | not in set |
| 3329 | COMM_TUTORIAL_DOCS | sibelius_tutorials | Sibelius Tutorials | not in set | not in set |
| 3330 | COMM_WHATSNEW_DOCS | whats_new | What's New | not in set | not in set |
| 4569 | COMM_RECORD_WITH_AUDIOSCORE | record_with_audioscore | Record with AudioScore | not in set | not in set |
| 4575 | COMM_EXPORT_SIBELIUS5_ONLY | export_as_sib5 | Export Sibelius 5 file | not in set | not in set |
| 4578 | COMM_HELP_TOPICS_NO_SUBMENU | sibelius_help_no_submenu | %app Help | not in set | not in set |
| 4579 | COMM_CHECKOUTLICENCE | checkout_licence | Check out licence | not in set | not in set |
| 4580 | COMM_CHECKINLICENCE | checkin_licence | Check in licence | not in set | not in set |
| 4581 | COMM_CLOSE_TAB | close_tab | Close Tab | Command+W | enabled: Command+W |
| 5594 | COMM_EXPORT_MUSICXML | export_as_musicxml | Export MusicXML | not in set | not in set |
| 5631 | COMM_INSTALL_PLUGINS | install_plugins | Install Plug-ins | not in set | not in set |
| 5632 | COMM_EXPORT_PDFBACKSTAGE | export_as_pdf | Export PDF | not in set | not in set |
| 5633 | COMM_MAC_NATIVE_PRINT_DIALOG | print_dialog | OS Print Dialog | not in set | not in set |
| 5636 | COMM_EXPORT_FOR_IPAD | export_for_ipad | Export for IPad | not in set | not in set |
| 5637 | COMM_EXPORT_VIDEO_FILE | export_as_video | Export Video File | not in set | not in set |
| 5638 | COMM_PUBLISH_TO_SCORE_EXCHANGE | publish_to_score_exchange | Publish to Score Exchange | not in set | not in set |

### Home tab (117)

| Id | COMM symbol | Keyword | Display name | Laptop | School |
|---|---|---|---|---|---|
| 5 | COMM_EDIT_FIND | find | Find | Command+F | **disabled**: Command+F |
| 27 | COMM_SHOWINSPECTOR | show_inspector | Inspector | Shift+Command+I | enabled: Shift+Command+I |
| 29 | COMM_SELECTION_FILTER | advanced_filter | Advanced Filter | Option+Shift+Command+F | enabled: Option+Shift+Command+F |
| 36 | COMM_ESCAPE | cancel_stop_selectnone | Cancel/Stop/Select None | Esc; Command+.; § | enabled: Esc; Command+. |
| 73 | COMM_SELECTION_QUICKFILTER_NOTES | filter_notes_and_chords | Filter Notes and Chords | not in set | enabled |
| 74 | COMM_SELECTION_QUICKFILTER_EXPRESSIONTEXT | filter_expression_text | Filter Expression Text | not in set | enabled |
| 75 | COMM_SELECTION_QUICKFILTER_CHORDSYMBOLS | filter_chord_symbols | Filter Chord Symbols | not in set | enabled |
| 76 | COMM_SELECTION_QUICKFILTER_SLURS | filter_slurs | Filter Slurs | not in set | enabled |
| 77 | COMM_SELECTION_QUICKFILTER_LYRICTEXT | filter_lyrics | Filter Lyrics | not in set | enabled |
| 78 | COMM_SELECTION_QUICKFILTER_CRESCDIMLINES | filter_hairpins | Filter Hairpins | not in set | enabled |
| 79 | COMM_SELECTION_VOICE1 | filter_voice1 | Filter Voice 1 | Option+Shift+Command+1 | enabled: Option+Shift+Command+1 |
| 80 | COMM_SELECTION_VOICE2 | filter_voice2 | Filter Voice 2 | Option+Shift+Command+2 | enabled: Option+Shift+Command+2 |
| 81 | COMM_SELECTION_VOICE3 | filter_voice3 | Filter Voice 3 | Option+Shift+Command+3 | enabled: Option+Shift+Command+3 |
| 82 | COMM_SELECTION_VOICE4 | filter_voice4 | Filter Voice 4 | Option+Shift+Command+4 | enabled: Option+Shift+Command+4 |
| 83 | COMM_FILTER_BOTTOMNOTE | filter_bottom_note | Bottom Note | not in set | enabled |
| 84 | COMM_FILTER_TOPNOTE | filter_top_note | Top Note | not in set | enabled |
| 85 | COMM_FILTER_2NDNOTE | filter_2nd_note | 2nd from Top | not in set | enabled |
| 86 | COMM_FILTER_3RDNOTE | filter_3rd_note | 3rd from Top | not in set | enabled |
| 99 | COMM_BACKSPACE | backspace | Backspace | not in set | not in set |
| 105 | COMM_UNDO | undo | Undo | Command+Z | enabled: Command+Z |
| 106 | COMM_REDO | redo | Redo | Command+Y | enabled: Command+Y |
| 112 | COMM_DELETE | delete | Delete | Forward Delete; Backspace | enabled: Forward Delete; Backspace |
| 114 | COMM_ADDBAR | add_bar_at_end | Bar at End | Command+B | enabled: Command+B |
| 115 | COMM_UNDODIALOG | undo_dialog | Undo History | Shift+Command+Z | enabled: Shift+Command+Z |
| 116 | COMM_REDODIALOG | redo_dialog | Redo History | Shift+Command+Y | not in set |
| 118 | COMM_COPY | copy | Copy | Command+C | enabled: Command+C |
| 119 | COMM_CUT | cut | Cut | Command+X | enabled: Command+X |
| 120 | COMM_GOTOPAGE | goto_page | Go to Page | Shift+Command+G | enabled: Shift+Command+G |
| 150 | COMM_SELECTALL | select_all | Select All | Command+A | enabled: Command+A |
| 166 | COMM_ADDSTAVEABOVE | add_stave_above | Add Staff Above | not in set | not in set |
| 167 | COMM_ADDSTAVEBELOW | add_stave_below | Add Staff Below | not in set | not in set |
| 168 | COMM_ADDOSSIAABOVE | add_ossia_above | Add Ossia Above | not in set | enabled |
| 169 | COMM_ADDOSSIABELOW | add_ossia_below | Add Ossia Below | not in set | enabled |
| 184 | COMM_TRANSPOSING_SCORE | tranposing_score | Transposing Score | Shift+Command+T | enabled: Shift+Command+T |
| 192 | COMM_SELECTNONE | select_none | Select None | not in set | not in set |
| 198 | COMM_INSERTBAR | add_single_bar | Single Bar | Shift+Command+B | enabled: Shift+Command+B |
| 200 | COMM_GOTOBAR | goto_bar | Go to Bar | Option+Command+G | enabled: Option+Command+G |
| 207 | COMM_FLIP | flip | Flip | X | enabled: X |
| 210 | COMM_INSERTBARS | add_multiple_bars | Other Bar | Option+B | enabled: Option+B |
| 211 | COMM_NEWINSTRUMENT | instrument_and_stave_dialog | Instruments and Staves | I | enabled: I |
| 213 | COMM_SELECTION_HIDESHOW_HIDEORSHOW | hide_show_toggle | Hide or Show | Shift+Command+H | enabled: Shift+Command+H |
| 214 | COMM_SELECTION_HIDESHOW_SHOWINPARTS | show_in_parts | Show in Parts | not in set | enabled |
| 215 | COMM_SELECTION_HIDESHOW_SHOWINSCORE | show_in_score | Show in Score | not in set | enabled |
| 219 | COMM_SELECTMORE | select_more | Select More | Shift+Command+A | enabled: Shift+Command+A |
| 359 | COMM_PASTE | paste | Paste | Command+V | enabled: Command+V |
| 1240 | COMM_FINDNEXT_TOOL | find_next | Find Next | Command+G | enabled: Command+G |
| 1567 | COMM_VOICE1_ONLY | filter_voice1_only | Filter Voice 1 Only | not in set | enabled |
| 1568 | COMM_VOICE2_ONLY | filter_voice2_only | Filter Voice 2 Only | not in set | enabled |
| 1569 | COMM_VOICE3_ONLY | filter_voice3_only | Filter Voice 3 Only | not in set | enabled |
| 1570 | COMM_VOICE4_ONLY | filter_voice4_only | Filter Voice 4 Only | not in set | enabled |
| 1571 | COMM_FILTER_TOPNOTE_SN | filter_top_or_single_note | Filter Top Note or Single Notes (For Copying) | Option+Command+1 | enabled: Option+Command+1 |
| 1572 | COMM_FILTER_2NDNOTE_SN | filter_2nd_or_single_note | Filter 2nd Note or Single Notes (For Copying) | Option+Command+2 | enabled: Option+Command+2 |
| 1573 | COMM_FILTER_3RDNOTE_SN | filter_3rd_or_single_note | Filter 3rd Note or Single Notes (For Copying) | Option+Command+3 | enabled: Option+Command+3 |
| 1574 | COMM_FILTER_BOTTOMNOTE_SN | filter_bottom_or_single_note | Filter Bottom Note or Single Notes (For Copying) | Option+Shift+Command+B | enabled: Option+Shift+Command+B |
| 1575 | COMM_FILTER_DYNAMICS | filter_dynamics | Filter Dynamics | Option+Shift+D | enabled: Option+Shift+D |
| 1576 | COMM_FILTER_TUPLETS | filter_tuplets | Filter Tuplets | not in set | enabled |
| 1578 | COMM_FILTER_PLAYER1_DELETION | filter_player1 | Filter Player 1 | not in set | enabled |
| 1579 | COMM_FILTER_PLAYER2_DELETION | filter_player2 | Filter Player 2 | not in set | enabled |
| 1594 | COMM_SELECTSYSTEMPASSAGE | select_system_passage | Select System Passage | Option+Shift+A | enabled: Option+Shift+A |
| 1704 | COMM_COLOUR | color | Color | Command+J | enabled: Command+J |
| 1706 | COMM_REAPPLY_COLOUR | reapply_color | Reapply Color | Shift+Command+J | enabled: Shift+Command+J |
| 2769 | COMM_SELECTGRAPHIC | select_graphic | Select Graphic | Option+G | enabled: Option+G |
| 2777 | COMM_SELECTION_HIDESHOW_SHOWINALL | show_in_all | Show in All | not in set | not in set |
| 3241 | COMM_PASTE_AS_CUE | paste_as_cue | Paste as Cue | Option+Shift+Command+V | enabled: Option+Shift+Command+V |
| 3243 | COMM_COPYASIDEA | copy_as_idea | Capture Idea | Shift+I | enabled: Shift+I |
| 3244 | COMM_FILTER_BAR_NUMBERS | filter_bar_numbers | Filter Bar Numbers | not in set | enabled |
| 3249 | COMM_EDIT_INSTRUMENTS_AND_ENSEMBLES | edit_instruments | Edit Instruments | not in set | enabled |
| 3250 | COMM_CREATE_INSTRUMENTCHANGE | instrument_change | Instrument Change | Option+Shift+Command+I | enabled: Option+Shift+Command+I |
| 3253 | COMM_DELETEWHOLEBAR | delete_bar | Delete Bar | Command+Backspace; Command+Forward Delete | enabled: Command+Backspace; Command+Forward Delete |
| 3254 | COMM_FILTER_PAGE_NUMBERS | filter_page_numbers | Filter Page Number Changes | not in set | enabled |
| 3255 | COMM_SELECTBARS | select_bars | Select Bars | Option+Command+A | enabled: Option+Command+A |
| 3295 | COMM_FILTER_PEDAL_LINES | filter_pedal_lines | Filter Pedal Lines | not in set | not in set |
| 3296 | COMM_FILTER_TECHNIQUE | filter_technique_text | Filter Technique Text | not in set | not in set |
| 3297 | COMM_FILTER_STAFF_TEXT | filter_staff_text | Filter Staff Text | not in set | not in set |
| 3298 | COMM_FILTER_SYSTEM_TEXT | filter_system_text | Filter System Text | not in set | not in set |
| 3299 | COMM_FILTER_GRACE_NOTES | filter_grace_notes | Filter Grace Notes | not in set | not in set |
| 3300 | COMM_FILTER_REHEARSAL_MARKS | filter_rehearsal_marks | Filter Rehearsal Marks | not in set | not in set |
| 3301 | COMM_FILTER_SYMBOLS | filter_symbols | Filter Symbols | not in set | not in set |
| 3302 | COMM_FILTER_HIDDEN_OBJECTS | filter_hidden_objects | Filter Hidden Objects | not in set | not in set |
| 3303 | COMM_FILTER_INSTRUMENT_CHANGES | filter_instrument_changes | Filter Instrument Changes | not in set | not in set |
| 3307 | COMM_FILTER_COMMENT_ITEMS | filter_comments | Filter Comment items | not in set | not in set |
| 3326 | COMM_FILTER_REPEAT_BAR_RESTS | filter_repeat_bars | Filter Repeat Bars | not in set | not in set |
| 3333 | COMM_FILTER_RESTS | filter_rests | Filter Rests | not in set | not in set |
| 3334 | COMM_FILTER_BOTTOMNOTE_FOR_DELETION | filter_bottom_note_for_deletion | Filter Bottom Note (For Deletion) | not in set | not in set |
| 3335 | COMM_FILTER_TOPNOTE_FOR_DELETION | filter_top_note_for_deletion | Filter Top Note (For Deletion) | not in set | not in set |
| 3336 | COMM_FILTER_2NDNOTE_FOR_DELETION | filter_2nd_note_for_deletion | Filter 2nd from Top (For Deletion) | not in set | not in set |
| 3337 | COMM_FILTER_3RDNOTE_FOR_DELETION | filter_3rd_note_for_deletion | Filter 3rd from Top (For Deletion) | not in set | not in set |
| 3338 | COMM_FILTER_TOPNOTE_SN_FOR_DELETION | filter_top_or_single_note_for_deletion | Filter Top Note or Single Notes (For Deletion) | not in set | not in set |
| 3339 | COMM_FILTER_2NDNOTE_SN_FOR_DELETION | filter_2nd_or_single_note_for_deletion | Filter 2nd Note or Single Notes (For Deletion) | not in set | not in set |
| 3340 | COMM_FILTER_3RDNOTE_SN_FOR_DELETION | filter_3rd_or_single_note_for_deletion | Filter 3rd Note or Single Notes (For Deletion) | not in set | not in set |
| 3341 | COMM_FILTER_BOTTOMNOTE_SN_FOR_DELETION | filter_bottom_or_single_note_for_deletion | Filter Bottom Note or Single Notes (For Deletion) | not in set | not in set |
| 5642 | COMM_FILTER_SPECIAL_BARLINES | filter_special_barlines | Filter Special Barlines | not in set | not in set |
| 5643 | COMM_FILTER_NONSPECIAL_BARLINES | filter_nonspecial_barlines | Filter Non-Special Barlines | not in set | not in set |
| 5644 | COMM_FILTER_ALLBARLINES | filter_all_barlines | Filter All Barlines | not in set | not in set |
| 5649 | COMM_REMOVE_STAVES | remove_staves | Remove Staves | not in set | not in set |
| 5650 | COMM_MOVE_INSTRUMENTS_UP | move_instruments_up | Move Instruments Up | not in set | not in set |
| 5651 | COMM_MOVE_INSTRUMENTS_DOWN | move_instruments_down | Move Instruments Down | not in set | not in set |
| 5652 | COMM_INCREASE_INSTRUMENTSTAVE_SIZE | increase_instrument_stave_size | Increase Instrument Staff Size | not in set | not in set |
| 5653 | COMM_DECREASE_INSTRUMENTSTAVE_SIZE | decrease_instrument_stave_size | Decrease Instrument Staff Size | not in set | not in set |
| 5654 | COMM_TRIMBAR | make_into_bar | Make Into Bar | not in set | not in set |
| 5656 | COMM_FILTER_NON_TIED_NOTES | filter_non_tied_notes | Filter Non-tied Notes | not in set | not in set |
| 5659 | COMM_ADD_DYNAMIC_GUITAR_STAVE | add_dynamic_guitar_staff | Add Dynamic Guitar Staff | not in set | not in set |
| 5666 | COMM_TRACK_FILTER_VOICE_1 | staff_filter_voice_1 | Add Staff Filter: Show Voice 1 | not in set | not in set |
| 5667 | COMM_TRACK_FILTER_VOICE_2 | staff_filter_voice_2 | Add Staff Filter: Show Voice 2 | not in set | not in set |
| 5668 | COMM_TRACK_FILTER_VOICE_3 | staff_filter_voice_3 | Add Staff Filter: Show Voice 3 | not in set | not in set |
| 5669 | COMM_TRACK_FILTER_VOICE_4 | staff_filter_voice_4 | Add Staff Filter: Show Voice 4 | not in set | not in set |
| 5672 | COMM_ADD_DYNAMIC_STAVE_ABOVE | add_dynamic_staff_above | Add Dynamic Staff Above | not in set | not in set |
| 5673 | COMM_ADD_DYNAMIC_STAVE_BELOW | add_dynamic_staff_below | Add Dynamic Staff Below | not in set | not in set |
| 5674 | COMM_VIEW_DYNAMICSTAVESGROUPINDICATOR | show_dynamic_staves_group_indicator | Dynamic Stave Icons | not in set | not in set |
| 5680 | COMM_COPY_AS_MIDI | copy_midi_to_clipboard | Copy MIDI to Clipboard | not in set | not in set |
| 5681 | COMM_PASTE_FROM_MIDI | paste_midi_from_clipboard | Paste MIDI from Clipboard | not in set | not in set |
| 5685 | COMM_MIDI_OPTIONS_DIALOG | midi_import_options_dialog | Show MIDI Import Options Dialog | not in set | not in set |
| 5690 | COMM_TRACK_FILTER_PLAYER_1 | staff_filter_player_1 | Add Staff Filter: Show Player 1 | not in set | not in set |
| 5691 | COMM_TRACK_FILTER_PLAYER_2 | staff_filter_player_2 | Add Staff Filter: Show Player 2 | not in set | not in set |
| 5693 | COMM_ACTIVATE_DEACTIVATE_TRACK_FILTER | activate_deactivate_staff_filter | Activate or Deactivate Staff Filter | not in set | not in set |
| 5694 | COMM_UNLINK_DYNAMIC_STAVE | unlink_dynamic_stave | Unlink Dynamic Stave | not in set | not in set |
| 5705 | COMM_SELECTION_QUICKFILTER_TIES | filter_ties | Filter Ties | not in set | not in set |

### Other (67)

| Id | COMM symbol | Keyword | Display name | Laptop | School |
|---|---|---|---|---|---|
| 6 | COMM_EDIT_FINDNEXT |  | Find Next | not in set | enabled |
| 16 | COMM_SPECTRUM |  | Pitch Spectrum | not in set | enabled |
| 17 | COMM_HIGHLIGHT |  |   | not in set | not in set |
| 23 | COMM_ABOUT | about | About %app | not in set | not in set |
| 26 | COMM_SHOWTOOLBAR |  | Toolbar | not in set | enabled |
| 31 | COMM_SHOWSCRIPTDIALOG |  | View Script Dialog | not in set | not in set |
| 42 | COMM_SOUNDNOTES |  | — | not in set | not in set |
| 61 | COMM_CLOUD_SHARING_DASHBOARD |  | — | not in set | enabled |
| 63 | COMM_GOTO_PHOTOSCORE_SITE |  | PhotoScore Ultimate | not in set | enabled |
| 64 | COMM_CLOUD_SHARING_COPY_LINK |  | — | not in set | enabled |
| 65 | COMM_GOTO_EDUCATION_SUITE |  | Sibelius Education Suite | not in set | enabled |
| 66 | COMM_CLOUD_SHARING_COPY_EMBED_CODE |  | — | not in set | not in set |
| 67 | COMM_FOLLOW_SCORE |  | — | not in set | not in set |
| 69 | COMM_CLICKINRECORD |  | — | not in set | not in set |
| 70 | COMM_CLOUD_SHARING_PUSH |  | — | not in set | not in set |
| 100 | COMM_GOTOUPGRADEONLINE_WEB_SITE | online_help_center | Help Center | not in set | enabled |
| 102 | COMM_SHOWSCROLLBARS |  | Scroll Bars | not in set | enabled |
| 103 | COMM_CLOUD_SHARING_STOP |  | — | not in set | not in set |
| 104 | COMM_PROPERTIES |  | Properties | not in set | enabled |
| 109 | COMM_CLOUD_SHARING_SHARE |  | — | not in set | not in set |
| 121 | COMM_SAVETEXTEDIT |  | Save Text Edit | not in set | not in set |
| 122 | COMM_CANCELTEXTEDIT |  | Cancel Text Edit | not in set | not in set |
| 124 | COMM_ACTIVATE_RIBBON_SEARCH | command_search | Activate Command Search | not in set | enabled |
| 141 | COMM_PREFERENCES_ACCESSIBILITY_PAGE | accessibility_preferences | Accessibility Settings | not in set | enabled |
| 154 | COMM_EDIT_TEXT | edit_text | Edit Text | not in set | not in set |
| 175 | COMM_ADD_ARC |  | Extra Slur Arc | not in set | enabled |
| 191 | COMM_CONTEXTMENU | pop-up_menu | Pop-up menu | not in set | not in set |
| 202 | COMM_INSERTSPACE |  | Insert Space | not in set | not in set |
| 203 | COMM_INSERTHYPHEN |  | Insert Hyphen | not in set | not in set |
| 204 | COMM_WORDMENUS |  | Word Menus | not in set | enabled |
| 208 | COMM_SUBMITTOSCORCHMUSIC |  | Publish on SibeliusMusic.com | not in set | enabled |
| 352 | COMM_BOLD |  | Bold Text | not in set | not in set |
| 353 | COMM_ITALIC |  | Italic Text | not in set | not in set |
| 354 | COMM_UNDERLINE |  | Underline Text | not in set | not in set |
| 355 | COMM_FONTNAME |  | Font name | not in set | not in set |
| 356 | COMM_FONTSIZE |  | Font size | not in set | not in set |
| 360 | COMM_BLANK |  | Blank | not in set | not in set |
| 363 | COMM_SYMBOL |  | Symbol | not in set | not in set |
| 370 | COMM_NUMLOCK |  | Num Lock | not in set | not in set |
| 1183 | COMM_NAV_LEFT |  | (unused) | not in set | not in set |
| 1184 | COMM_NAV_RIGHT |  | (unused) | not in set | not in set |
| 1185 | COMM_LEFT_INBAR |  | — | not in set | not in set |
| 1186 | COMM_RIGHT_INBAR |  | — | not in set | not in set |
| 1577 | COMM_FILTER_CHORDSYMBOLS |  | Filter Chord Symbols | not in set | enabled |
| 1713 | COMM_FRETNUM_0_ON_TAB | tab_fret_number0 | Fret number 0 on tab | not in set | enabled: 0 |
| 2824 | COMM_EXPORT_TABFILE |  | Export ASCII Tab | not in set | enabled |
| 2826 | COMM_SET_SECTION_END | section_end | Section End | not in set | not in set |
| 2827 | COMM_GOTO_HELPCENTER | help_center | Goto Help Center | not in set | not in set |
| 2829 | COMM_HELP_VIDEO_TUTORIAL |  | Launch Tutorial Video | not in set | not in set |
| 2831 | COMM_SUBMITTO_SIB_EDU_WEB |  | Publish on Sibelius Education Web Site | not in set | not in set |
| 3260 | COMM_STUDENT_TRY_FULL_SIBELIUS |  | Try Full Sibelius | not in set | not in set |
| 3261 | COMM_STUDENT_UPGRADE_TO_FULL_SIBELIUS |  | Upgrade to Full Sibelius | not in set | not in set |
| 3263 | COMM_STUDENT_SIBELIUSMUSIC |  | Listen To and Share Music | not in set | not in set |
| 3265 | COMM_FIRST_UPGRADE_TO_FULL_SIBELIUS |  | Upgrade to full Sibelius | not in set | not in set |
| 3970 | COMM_TEXT_HEADER1 |  | Header 1 Text | (none) | enabled |
| 3971 | COMM_TEXT_HEADER2 |  | Header 2 Text | (none) | enabled |
| 3972 | COMM_TEXT_FOOTER1 |  | Footer 1 Text | (none) | enabled |
| 3973 | COMM_TEXT_FOOTER2 |  | Footer 2 Text | (none) | enabled |
| 4574 | COMM_AVOID_COLLISIONS_UNDER_SLUR_ARC | avoid_collisions_under_slur_arc | Avoid Collisions Under Slur Arc | not in set | not in set |
| 5621 | COMM_MINIMISE_OR_EXPAND_RIBBON | minimize_expand_ribbon | Minimize/Expand Ribbon | Command+F1 | enabled: Command+F1 |
| 5647 | COMM_CHANGE_TIE_LV | toggle_lv_tie | Toggle L.V. tie | not in set | not in set |
| 5648 | COMM_CHANGE_TIE_STYLE | change_tie_style | Next tie style | Option+Return ⚑ | enabled: Option+Enter (keypad) ⚑ |
| 5660 | COMM_ENABLE_KEYTIPS | enable_keytips | Enable KeyTips to access the ribbon using Alt on Windows or control on MacOS. | not in set | not in set |
| 5661 | COMM_DISABLE_KEYTIPS | disable_keytips | Disable KeyTips to access the ribbon using Alt on Windows or control on MacOS. | not in set | not in set |
| 5678 | COMM_UPDATE_SYSOBJ_POSITIONS_FROM_SELECTION | add_remove_system_object_position | Add or Remove System Object Position | not in set | not in set |
| 5679 | COMM_TOGGLE_BELOW_BOTTOM_STAFF_SYSOBJ_POSITION | add_remove_below_bottom_system_object_position | Add or Remove Below Bottom Staff System Object Position | not in set | not in set |
| 5704 | COMM_SWITCH_COLOR_THEME | switch_color_theme | Switch Color Theme | not in set | not in set |

### Note Input tab (70)

| Id | COMM symbol | Keyword | Display name | Laptop | School |
|---|---|---|---|---|---|
| 20 | COMM_RECORD | flexitime_input | Flexi-time Input | Shift+Command+F | enabled: Shift+Command+F |
| 44 | COMM_CHROMATIC_RAISE_NOTE | move_up_chromatically | Move Up Chromatically | Shift+Page Up; Control+Up Arrow | enabled: Shift+Page Up; Control+Up Arrow |
| 45 | COMM_CHROMATIC_LOWER_NOTE | move_down_chromatically | Move Down Chromatically | Shift+Page Down; Control+Down Arrow | enabled: Shift+Page Down; Control+Down Arrow |
| 71 | COMM_FLEXITIMEOPTIONS | flexitime_options | Flexi-time Options | Shift+Command+O | enabled: Shift+Command+O |
| 125 | COMM_TRANSPOSE | transpose | Transpose | Shift+T | enabled: Shift+T |
| 158 | COMM_COPYSELECTEDNOTE | repeat | Repeat | R | enabled: R |
| 173 | COMM_SWAP_WITH_NEXT_NOTEREST | slide_notes_or_rests_right | Slide notes or rests right | Option+Command+Right Arrow ⚑ | enabled: Option+Command+Right Arrow ⚑ |
| 174 | COMM_SWAP_WITH_PREV_NOTEREST | slide_notes_or_rests_left | Slide notes or rests left | Option+Command+Left Arrow ⚑ | enabled: Option+Command+Left Arrow ⚑ |
| 193 | COMM_CROSS_STAVE_ABOVE_OR_MOVE_LOTS_UP | cross_stave_move_up | Move Up a Staff | Shift+Command+Up Arrow | enabled: Shift+Command+Up Arrow |
| 194 | COMM_CROSS_STAVE_BELOW_OR_MOVE_LOTS_DOWN | cross_stave_move_down | Move Down a Staff | Shift+Command+Down Arrow | enabled: Shift+Command+Down Arrow |
| 199 | COMM_CROSS_STAVE_NOT | cross_stave_reset | Move to Original Staff | not in set | enabled |
| 230 | COMM_SHIFT_NUM_SELECT_0 | shift_num_select0 | Shift + 0 | not in set | not in set |
| 231 | COMM_SHIFT_NUM_SELECT_1 | shift_num_select1 | Shift + 1 | not in set | not in set |
| 232 | COMM_SHIFT_NUM_SELECT_2 | add_2nd_below | Add interval 2nd below | not in set | enabled: Shift+2 |
| 233 | COMM_SHIFT_NUM_SELECT_3 | add_3rd_below | Add interval 3rd below | not in set | enabled: Shift+3 |
| 234 | COMM_SHIFT_NUM_SELECT_4 | add_4th_below | Add interval 4th below | not in set | enabled: Shift+4 |
| 235 | COMM_SHIFT_NUM_SELECT_5 | add_5th_below | Add interval 5th below | not in set | enabled: Shift+5 |
| 236 | COMM_SHIFT_NUM_SELECT_6 | add_6th_below | Add interval 6th below | not in set | enabled: Shift+6 |
| 237 | COMM_SHIFT_NUM_SELECT_7 | add_7th_below | Add interval 7th below | not in set | enabled: Shift+7 |
| 238 | COMM_SHIFT_NUM_SELECT_8 | add_octave_below | Add interval an octave below | not in set | enabled: Shift+8 |
| 239 | COMM_SHIFT_NUM_SELECT_9 | add_9th_below | Add interval 9th below | not in set | enabled: Shift+9 |
| 241 | COMM_SWAP_1_2 | swap_voices_1_and_2 | Swap Voices 1 and 2 | Shift+V | enabled: Shift+V |
| 242 | COMM_SWAP_1_3 | swap_voices_1_and_3 | Swap Voices 1 and 3 | not in set | enabled |
| 243 | COMM_SWAP_1_4 | swap_voices_1_and_4 | Swap Voices 1 and 4 | not in set | enabled |
| 244 | COMM_SWAP_2_3 | swap_voices_2_and_3 | Swap Voices 2 and 3 | not in set | enabled |
| 245 | COMM_SWAP_2_4 | swap_voices_2_and_4 | Swap Voices 2 and 4 | not in set | enabled |
| 246 | COMM_SWAP_3_4 | swap_voices_3_and_4 | Swap Voices 3 and 4 | not in set | enabled |
| 247 | COMM_RESPELL | respell | Respell Accidental/Edit Text | not in set | not in set |
| 250 | COMM_TUPLET | tuplet | Tuplet | not in set | not in set |
| 251 | COMM_ARRANGE_OPTIONS | edit_arrange_styles | Edit Arrange Styles | not in set | enabled |
| 357 | COMM_ARROW | input_notes | Input Notes | N | enabled: N |
| 358 | COMM_ARRANGE_PASTE | arrange | Arrange | Shift+Command+V | enabled: Shift+Command+V |
| 464 | COMM_VOICE1 | voice1 | Voice 1 | Option+1; Option+1 (keypad) | enabled: Option+1; Option+1 (keypad) |
| 465 | COMM_VOICE2 | voice2 | Voice 2 | Option+2; Option+2 (keypad) | enabled: Option+2; Option+2 (keypad) |
| 466 | COMM_VOICE3 | voice3 | Voice 3 | Option+3; Option+3 (keypad) | enabled: Option+3; Option+3 (keypad) |
| 467 | COMM_VOICE4 | voice4 | Voice 4 | Option+4; Option+4 (keypad) | enabled: Option+4; Option+4 (keypad) |
| 1246 | COMM_KEYIN_C | create_pitch_c | Create C | C | enabled: C |
| 1247 | COMM_KEYIN_D | create_pitch_d | Create D | D | enabled: D |
| 1248 | COMM_KEYIN_E | create_pitch_e | Create E | E | enabled: E |
| 1249 | COMM_KEYIN_F | create_pitch_f | Create F | F | enabled: F |
| 1250 | COMM_KEYIN_G | create_pitch_g | Create G | G | enabled: G |
| 1251 | COMM_KEYIN_A | create_pitch_a | Create A | A | enabled: A |
| 1252 | COMM_KEYIN_B | create_pitch_b | Create B | B | enabled: B |
| 1260 | COMM_SHIFT_KEYIN_C | add_pitch_c | Add Pitch C | Shift+C | enabled: Shift+C |
| 1261 | COMM_SHIFT_KEYIN_D | add_pitch_d | Add Pitch D | Shift+D | enabled: Shift+D |
| 1262 | COMM_SHIFT_KEYIN_E | add_pitch_e | Add Pitch E | Shift+E | enabled: Shift+E |
| 1263 | COMM_SHIFT_KEYIN_F | add_pitch_f | Add Pitch F | Shift+F | enabled: Shift+F |
| 1264 | COMM_SHIFT_KEYIN_G | add_pitch_g | Add Pitch G | Shift+G | enabled: Shift+G |
| 1265 | COMM_SHIFT_KEYIN_A | add_pitch_a | Add Pitch A | Shift+A | enabled: Shift+A |
| 1266 | COMM_SHIFT_KEYIN_B | add_pitch_b | Add Pitch B | Shift+B | enabled: Shift+B |
| 1580 | COMM_DUPLICATE_UP_0 | add_unison | Add unison | Shift+1 | enabled: 1 |
| 1581 | COMM_DUPLICATE_UP_1 | add_2nd_above | Add interval 2nd above | Shift+2 | enabled: 2 |
| 1582 | COMM_DUPLICATE_UP_2 | add_3rd_above | Add interval 3rd above | Shift+3 | enabled: 3 |
| 1583 | COMM_DUPLICATE_UP_3 | add_4th_above | Add interval 4th above | Shift+4 | enabled: 4 |
| 1584 | COMM_DUPLICATE_UP_4 | add_5th_above | Add interval 5th above | Shift+5 | enabled: 5 |
| 1585 | COMM_DUPLICATE_UP_5 | add_6th_above | Add interval 6th above | Shift+6 | enabled: 6 |
| 1586 | COMM_DUPLICATE_UP_6 | add_7th_above | Add interval 7th above | Shift+7 | enabled: 7 |
| 1587 | COMM_DUPLICATE_UP_7 | add_octave_above | Add interval an octave above | Shift+8 | enabled: 8 |
| 1588 | COMM_DUPLICATE_UP_8 | add_9th_above | Add interval 9th above | Shift+9 | enabled: 9 |
| 1595 | COMM_SELECTION_VOICE_ALL | voice_all | Voice All | Option+5; Option+5 (keypad) | enabled: Option+5; Option+5 (keypad) |
| 1597 | COMM_TURN_NOTE_INTO_GRACENOTE | turn_note_into_grace_note | Turn note into gracenote | ; | enabled: ; |
| 1711 | COMM_REPITCH | repitch | Re-input Pitches | Option+Shift+N | enabled: Option+Shift+N |
| 3237 | COMM_REST_TOGGLE | toggle_notes/rests | Toggle Notes/Rests | not in set | not in set |
| 3238 | COMM_ADVANCE_CARET | advance_caret | Advance Caret | not in set | not in set |
| 5675 | COMM_REPEATWITHVARIATION | repeat_with_variation | Repeat with Variation | not in set | not in set |
| 5676 | COMM_ACCEPTREPEATWITHVARIATION | accept_repeat_with_variation | Accept Repeat with Variation | not in set | not in set |
| 5686 | COMM_INPUT_NOTES_AUDIO | input_notes_audio | Input Notes using Audio | not in set | not in set |
| 5695 | COMM_FILL_BETWEEN_NOTES_DIATONIC | notate_glissando_diatonic | Notate Glissando (diatonic) | not in set | not in set |
| 5696 | COMM_FILL_BETWEEN_NOTES_CHROMATIC | notate_glissando_chromatic | Notate Glissando (chromatic) | not in set | not in set |
| 5698 | COMM_PITCHRECOGNITION_FLEXI | pitch_recognition_flexi | Pitch-recognition Flexi-time. | not in set | not in set |

### Play tab (45)

| Id | COMM symbol | Keyword | Display name | Laptop | School |
|---|---|---|---|---|---|
| 39 | COMM_LIVE_TEMPO_TAP_POINTS | live_tempo_tap_points | Live Tempo Tap Points | not in set | enabled |
| 40 | COMM_CREATE_LIVE_TEMPO_TAP_POINT | create_live_tempo_tap_point | Create Live Tempo Tap Point | not in set | not in set |
| 41 | COMM_MIDIEQUIPMENT | playback_devices | Playback Devices | not in set | enabled |
| 68 | COMM_ALLNOTESOFF | playback_all_notes_off | All Notes Off | Shift+O | enabled: Shift+O |
| 72 | COMM_TIMECODE_SETTINGS | timecode_and_duration | Timecode and Duration | not in set | not in set |
| 108 | COMM_STOP | playback_stop | Stop | not in set | not in set |
| 110 | COMM_FASTFORWARD | fast_forward | Fast-forward | Option+] ⚑ | enabled: Option+] ⚑ |
| 111 | COMM_REWIND | rewind | Rewind | Option+[ ⚑ | enabled: Option+[ ⚑ |
| 140 | COMM_PERFORMANCE | performance_interpretation | Performance | not in set | not in set |
| 157 | COMM_MIDIKEYWORDS | playback_dictionary | Playback Dictionary | not in set | enabled |
| 195 | COMM_PLAYANDSTOP_EXTENDLINES | play/stop_or_extend_line | Play/Stop or snap line/lyric to next note | Space | enabled: Space |
| 196 | COMM_REWINDEND |  | Rewind End | not in set | not in set |
| 197 | COMM_FORWARDEND |  | Forward End | not in set | not in set |
| 488 | COMM_PLAY_STEPPLAY_FORWARD | scrub_forward | Scrub Forward | ] | enabled: ] |
| 489 | COMM_PLAY_STEPPLAY_BACKWARD | scrub_backwards | Scrub Backward | [ | enabled: [ |
| 1598 | COMM_SOUNDS_WINDOW | mixer | Mixer | M | enabled: M |
| 1705 | COMM_LIVE_MODE | live_playback | Live Playback | Option+Shift+Command+L | enabled: Option+Shift+Command+L |
| 1756 | COMM_VIEW_NOTEVELOCITIES | live_playback_velocities | Live Playback Velocities | not in set | enabled |
| 1758 | COMM_TRANSFORM_LIVE_DATA | transform_live_playback | Transform Live Playback | not in set | not in set |
| 2764 | COMM_ATTACHVIDEO | add_video | Add Video | not in set | not in set |
| 2766 | COMM_GOTOSTART | playback_line_to_start | Move Playback Line to Start | Command+[ | enabled: Command+[ |
| 2767 | COMM_GOTOEND | playback_line_to_end | Move Playback Line to End | Command+] | enabled: Command+] |
| 2768 | COMM_HITPOINTS | edit_hitpoints | Hit points | Option+Shift+P | enabled: Option+Shift+P |
| 2772 | COMM_SCROLL_TO_PLAY_LINE | goto_playback_line | Go to Playback Line | Shift+Y | enabled: Shift+Y |
| 2773 | COMM_SET_PLAY_LINE_TO_SELECTION | move_playback_to_selection | Move Playback Line to Selection | Y | enabled: Y |
| 2774 | COMM_PLAY_FROM_LAST_POS | replay | Replay | Option+Space | enabled: Option+Space |
| 2815 | COMM_PLAY_PLAYFROMSELECTION | play_from_selection | Play From Selection | P | enabled: P |
| 2816 | COMM_PLAYANDSTOP_ONLY | play/stop | Play/Stop | not in set | not in set |
| 2818 | COMM_VIDEO_SIZE_HALF | video_half_size | Half Size | not in set | not in set |
| 2819 | COMM_VIDEO_SIZE_NORMAL | video_normal_size | Full Size | not in set | not in set |
| 2820 | COMM_VIDEO_SIZE_DOUBLE | video_double_size | Double Size | not in set | not in set |
| 2821 | COMM_VIDEO_SIZE_FULLSCREEN | video_fullscreen | Full Screen | not in set | not in set |
| 2828 | COMM_CREATE_HITPOINT | create_hitpoint | Create Hit Point | not in set | not in set |
| 3239 | COMM_SINGLE_FRAME_FORWARD | playback_forward_one_frame | Move forward a single frame | Shift+] | enabled: Shift+] |
| 3240 | COMM_SINGLE_FRAME_BACKWARD | playback_backward_one_frame | Move backward a single frame | Shift+[ | enabled: Shift+[ |
| 3321 | COMM_CALIBRATE_LIVE_TEMPO | calibrate_live_tempo | Calibrate Live Tempo | not in set | not in set |
| 3322 | COMM_RECORD_LIVE_TEMPO | record_live_tempo | Record Live Tempo | not in set | not in set |
| 3323 | COMM_PLAY_LIVE_TEMPO | play_live_tempo | Live Tempo | not in set | not in set |
| 3324 | COMM_CLEAR_LIVE_TEMPO | clear_live_tempo | Clear Live Tempo | not in set | not in set |
| 3325 | COMM_VIEW_LIVE_TEMPO | view_live_tempo | View Live Tempo | not in set | not in set |
| 3345 | COMM_CONFIGURE_LIVE_TEMPO | configure_live_tempo | Configure Live Tempo | not in set | not in set |
| 4572 | COMM_PLAYREPEATS | repeat_interpretation | Repeats | not in set | not in set |
| 5645 | COMM_PLAY_HALF_SPEED_EXTEND_LINES | play_half_speed_extend_lines | Play at half-speed or snap line/lyric to previous note | Shift+Space | enabled: Shift+Space |
| 5646 | COMM_PLAY_TOGGLE_LOOP_MODE | toggle_loop_mode | Loop | Option+P ⚑ | enabled: Option+P ⚑ |
| 5655 | COMM_SELECTION_TO_PLAY_LINE | move_selection_to_playback | Move Selection to Playback Line | not in set | not in set |

### Selection (32)

| Id | COMM symbol | Keyword | Display name | Laptop | School |
|---|---|---|---|---|---|
| 59 | COMM_END_LINE | end_line | End line | Shift+L | enabled: Shift+L |
| 60 | COMM_OVERRIDE_PITCH_BEFORE_DURATION | override_pitch_before_duration | Override pitch before duration | Option+Shift+L | enabled: Option+Shift+L |
| 62 | COMM_HIDE_SHOW_ACCIDENTALS | hide_show_accidentals_toggle | Hide or show accidentals | Control+Option+H | enabled: Control+Option+H |
| 190 | COMM_END_SLUR | end_slur | End slur | Shift+S | enabled: Shift+S |
| 240 | COMM_SLURLEFT | snap_line_to_previous_note | Snap line/lyric to previous note | not in set | not in set |
| 1187 | COMM_EXTEND_LEFT | extend_selection_left | Extend selection left | Shift+Left Arrow | enabled: Shift+Left Arrow |
| 1188 | COMM_EXTEND_RIGHT | extend_selection_right | Extend selection right | Shift+Right Arrow | enabled: Shift+Right Arrow |
| 1189 | COMM_EXTEND_START_OF_BAR | extend_selection_to_start_of_bar | Extend selection to start of bar | Shift+Command+Left Arrow | enabled: Shift+Command+Left Arrow |
| 1190 | COMM_EXTEND_END_OF_BAR | extend_selection_to_end_of_bar | Extend selection to end of bar | Shift+Command+Right Arrow | enabled: Shift+Command+Right Arrow |
| 1193 | COMM_EXTEND_UP | extend_selection_up | Extend selection up | Shift+Up Arrow | enabled: Shift+Up Arrow |
| 1194 | COMM_EXTEND_DOWN | extend_selection_down | Extend selection down | Shift+Down Arrow | enabled: Shift+Down Arrow |
| 1195 | COMM_UP_END | select_top_note_of_chord | Select top note of chord | not in set | not in set |
| 1196 | COMM_DOWN_END | select_bottom_note_of_chord | Select bottom note of chord | not in set | not in set |
| 1197 | COMM_EXTEND_TOP | extend_selection_to_top_staff | Extend selection up to top staff | not in set | not in set |
| 1198 | COMM_EXTEND_BOTTOM | extend_selection_to_bottom_staff | Extend selection to bottom staff | not in set | not in set |
| 1199 | COMM_DRAG_UP | move_object_up | Move object up | Up Arrow | enabled: Up Arrow |
| 1200 | COMM_DRAG_DOWN | move_object_down | Move object down | Down Arrow | enabled: Down Arrow |
| 1203 | COMM_DRAG_LEFT | select_previous_note | Move object left / Select previous note | Left Arrow | enabled: Left Arrow |
| 1205 | COMM_DRAG_RIGHT | select_next_note | Move object right / Select next note | Right Arrow | enabled: Right Arrow |
| 1221 | COMM_NEXT_ITEM | select_next_object | Select next object | Tab | enabled: Tab |
| 1222 | COMM_PREV_ITEM | select_previous_object | Select previous object | Shift+Tab | enabled: Shift+Tab |
| 1592 | COMM_NEXTFRAGMENT | select_next_fragment | Select next part of object | Option+Right Arrow | enabled: Option+Right Arrow |
| 1593 | COMM_PREVFRAGMENT | select_previous_fragment | Select previous part of object | Option+Left Arrow | enabled: Option+Left Arrow |
| 2817 | COMM_EXTENDLINES_ONLY | snap_line_next_note | Snap line/lyric to next note | not in set | not in set |
| 2833 | COMM_NEXT_SYSOBJECT | select_next_system_object | Select next system object | not in set | not in set |
| 2834 | COMM_PREV_SYSOBJECT | select_previous_system_object | Select previous system object | not in set | not in set |
| 5657 | COMM_EXTEND_START_OF_SCORE | extend_selection_to_start_of_score | Extend selection to start of score | Shift+Command+Home | enabled: Shift+Command+Home |
| 5658 | COMM_EXTEND_END_OF_SCORE | extend_selection_to_end_of_score | Extend selection to end of score | Shift+Command+End | enabled: Shift+Command+End |
| 5662 | COMM_SELECT_NEXT_SIMILAR | select_next_similar_object | Select next matching object horizontally | Shift+Command+. | enabled: Shift+Command+. |
| 5663 | COMM_SELECT_PREVIOUS_SIMILAR | select_previous_similar_object | Select previous matching object horizontally | Shift+Command+, | enabled: Shift+Command+, |
| 5664 | COMM_SELECT_NEXT_SIMILAR_IN_SCORE | select_next_similar_object_in_score | Select next matching object vertically | Option+Shift+Command+. | enabled: Option+Shift+Command+. |
| 5665 | COMM_SELECT_PREVIOUS_SIMILAR_IN_SCORE | select_previous_similar_object_in_score | Select previous matching object vertically | Option+Shift+Command+, | enabled: Option+Shift+Command+, |

### Layout tab (35)

| Id | COMM symbol | Keyword | Display name | Laptop | School |
|---|---|---|---|---|---|
| 113 | COMM_FORMATOPTIONS | document_setup | Document Setup | Command+D | enabled: Command+D |
| 160 | COMM_FREEZELAYOUT | lock_format | Lock Format | Shift+Command+L | enabled: Shift+Command+L |
| 161 | COMM_REMOVEBREAKS | unlock_format | Unlock Format | Shift+Command+U | enabled: Shift+Command+U |
| 162 | COMM_MAKEINTOPAGE | make_into_page | Make Into Page | Option+Shift+Command+M | enabled: Option+Shift+Command+M |
| 164 | COMM_HIDESELECTION | hide_empty_staves | Hide Empty Staves | Option+Shift+Command+H | enabled: Option+Shift+Command+H |
| 165 | COMM_SHOWSELECTION | show_empty_staves | Show Empty Staves | Option+Shift+Command+S | enabled: Option+Shift+Command+S |
| 178 | COMM_MAKEGAPATBARLINE | split_system | Split System | not in set | enabled |
| 179 | COMM_MAKEINTOSYSTEM | make_into_system | Make Into System | Option+Shift+M | enabled: Option+Shift+M |
| 180 | COMM_SYSTEMBREAK | system_break_respell_edit_text | System Break/Respell Accidental/Edit Text | Return | enabled: Return |
| 181 | COMM_PAGEBREAK | page_break | Page Break | Command+Return | enabled: Command+Return |
| 201 | COMM_SHOWMULTIRESTS | use_multirests | Use Multirests | Shift+Command+M | enabled: Shift+Command+M |
| 206 | COMM_SPLITMULTIREST | split_multirest | Split Multirest | not in set | enabled |
| 490 | COMM_TOGGLE_AUTO_OPTIMIZE | toggle_auto_optimize | Toggle Auto-Optimize | not in set | not in set |
| 984 | COMM_SELECTION_RESET_SPACE_ABOVE_STAFF | reset_space_above_staff | Reset Space Above Staff | not in set | enabled |
| 985 | COMM_SELECTION_RESET_SPACE_BELOW_STAFF | reset_space_below_staff | Reset Space Below Staff | not in set | enabled |
| 986 | COMM_SELECTION_ALIGN_STAVES | align_staves | Align Staves | not in set | enabled |
| 1703 | COMM_KEEPBARSTOGETHER | keep_bars_together | Keep Bars Together | not in set | enabled |
| 1757 | COMM_FOCUS_ON_STAVES | focus_on_staves | Focus on Staves | Option+Command+F | enabled: Option+Command+F |
| 2780 | COMM_AUTOLAYOUT | auto_breaks | Auto Breaks | not in set | enabled |
| 2822 | COMM_SYSTEMBREAK_ONLY | system_break | System Break | not in set | not in set |
| 3245 | COMM_SPECIALPAGEBREAK | special_page_break | Special Page Break | Shift+Command+Return | enabled: Shift+Command+Return |
| 3256 | COMM_CREATE_TITLE_PAGE | create_title_page | Title Page | not in set | not in set |
| 3259 | COMM_STYLE_CHANGE_FONTS |  | Change Fonts... | not in set | not in set |
| 3266 | COMM_UNLOCK_FORMAT_NO_FORMAT_SUBMENU | unlock_format | Unlock Format | not in set | not in set |
| 3273 | COMM_SELECTION_RESOLVE_SPACE_AROUND_STAVES | optimize_staff_spacing | Optimize Staff Spacing | not in set | not in set |
| 3274 | COMM_SHOW_DODGER_DIALOG | magnetic_layout_options | Magnetic Layout Options | not in set | not in set |
| 3308 | COMM_SELECTION_MAGNETICLAYOUT_DEFAULT | reset_magnetic_layout | Use default Magnetic Layout settings | not in set | not in set |
| 3309 | COMM_SELECTION_MAGNETICLAYOUT_ON | magnetic_layout_on | Turn on Magnetic Layout for item | not in set | not in set |
| 3310 | COMM_SELECTION_MAGNETICLAYOUT_OFF | magnetic_layout_off | Turn off Magnetic Layout for item | not in set | not in set |
| 3320 | COMM_SELECTION_FREEZE_MAGNETIC_POSITIONS | freeze_magnetic_layout_positions | Freeze Magnetic Layout Positions | not in set | not in set |
| 3331 | COMM_TOGGLE_MAGNETIC_LAYOUT | toggle_magnetic_layout | Switch magnetic layout on / off | not in set | not in set |
| 3342 | COMM_COLLISIONS_FINDNEXT | find_next_collision | Find Next Collision | not in set | not in set |
| 3343 | COMM_COLLISIONS_FINDPREVIOUS | find_previous_collision | Find Previous Collision | not in set | not in set |
| 5639 | COMM_SHARED_STAVES | format_shared_staves | Format Shared Staves | not in set | not in set |
| 5699 | COMM_TOGGLE_AUTO_RESPACE | toggle_auto_respace | Toggle Auto-Respace | not in set | not in set |

### Dialog launchers (inferred name) (12)

| Id | COMM symbol | Keyword | Display name | Laptop | School |
|---|---|---|---|---|---|
| 117 | COMM_MARKETPLACE |  | Marketplace | not in set | not in set |
| 5595 | COMM_PREFERENCES_INPUT_DEVICES_PAGE |  | Set Up Input Devices | not in set | not in set |
| 5596 | COMM_PREFERENCES_NOTE_INPUT_PAGE |  | Note Input Settings | not in set | not in set |
| 5597 | COMM_ARRANGE_USING_MOST_RECENTLY_USED_STYLE |  | Arrange Using Most Recently Used Arrange Style | not in set | not in set |
| 5598 | COMM_ENGRAVING_RULES_BEAMS_AND_STEMS_PAGE |  | Edit Beam and Stem Engraving Rules | not in set | not in set |
| 5599 | COMM_ENGRAVING_RULES_BRACKETS_AND_BRACES_PAGE |  | Edit Bracket and Brace Engraving Rules | not in set | not in set |
| 5600 | COMM_ENGRAVING_RULES_REHEARSAL_MARKS_PAGE |  | Edit Rehearsal Marks | not in set | not in set |
| 5601 | COMM_ENGRAVING_RULES_BAR_NUMBERS_PAGE |  | Edit Bar Number Engraving Rules | not in set | not in set |
| 5603 | COMM_ENGRAVING_RULES_STAVES_PAGE |  | Edit Staves | not in set | not in set |
| 5627 | COMM_ENGRAVING_RULES_INSTRUMENTS_PAGE |  | Edit Instrument Engraving Rules | not in set | not in set |
| 5630 | COMM_BUY_SIBELIUS |  | Buy %app | not in set | not in set |
| 5635 | COMM_ENGRAVING_RULES_CHORD_SYMBOLS_PAGE |  | Edit Chord Symbol Engraving Rules | not in set | not in set |

### Notations tab (39)

| Id | COMM symbol | Keyword | Display name | Laptop | School |
|---|---|---|---|---|---|
| 123 | COMM_SYMBOLS | symbols | Symbol | Z | enabled: Z |
| 148 | COMM_TIMESIGNATURE | time_signatures | Time Signature | T | enabled: T |
| 151 | COMM_LINESTYLES | lines | Line | L | enabled: L |
| 155 | COMM_NOTESTYLES | noteheads | Edit Noteheads | not in set | enabled |
| 156 | COMM_CLEFSTYLES | clefs | Clef | Q | enabled: Q |
| 182 | COMM_KEYSIGNATURES | key_signatures | Key Signature | K | enabled: K |
| 218 | COMM_GRAPHIC | graphics | Graphic | not in set | not in set |
| 468 | COMM_NORMALBARLINE | barline_normal | Normal Barline | not in set | not in set |
| 469 | COMM_DOUBLEBARLINE | barline_double | Double Barline | not in set | not in set |
| 470 | COMM_STARTREPEATBARLINE | barline_start_repeat | Start Repeat Barline | not in set | not in set |
| 471 | COMM_ENDREPEATBARLINE | barline_end_repeat | End Repeat Barline | not in set | not in set |
| 472 | COMM_DASHEDBARLINE | barline_dashed | Dashed Barline | not in set | enabled |
| 473 | COMM_FINALBARLINE | barline_final | Final Barline | not in set | not in set |
| 474 | COMM_INVISIBLEBARLINE | barline_invisible | Invisible Barline | not in set | not in set |
| 475 | COMM_BETWEENSTAVESBARLINE | barline_between_staves | Between Staves Barline | not in set | enabled |
| 476 | COMM_TICKSBARLINE | barline_ticks | Tick Barline | not in set | enabled |
| 477 | COMM_SHORTBARLINE | barline_short | Short Barline | not in set | enabled |
| 478 | COMM_BRACE | brace | Brace | not in set | enabled |
| 479 | COMM_SUBBRACKET | subbracket | Sub-bracket | not in set | enabled |
| 480 | COMM_BRACKET | bracket | Bracket | not in set | enabled |
| 1254 | COMM_STYLE_LINESTYLES | edit_lines | Edit Lines | not in set | enabled |
| 1255 | COMM_STYLE_SYMBOLS | edit_symbols | Edit Symbols | not in set | enabled |
| 1710 | COMM_DOTTEDBARLINE | barline_dotted | Dotted Barline | not in set | enabled |
| 1716 | COMM_HEAVYBARLINE | barline_heavy | Thick barline | not in set | enabled |
| 1740 | COMM_TRIPLEBARLINE | barline_triple | Triple barline | not in set | enabled |
| 5585 | COMM_GRAPHIC_ADJUSTCOLOURS | graphic_adjust_color | Adjust Colours | not in set | not in set |
| 5586 | COMM_GRAPHIC_ROTATE180 | graphic_rotate_180 | Rotate 180 degrees | not in set | not in set |
| 5587 | COMM_GRAPHIC_ROTATE90 | graphic_rotate_90 | Rotate 90 degrees CW | not in set | not in set |
| 5588 | COMM_GRAPHIC_ROTATE270 | graphic_rotate_270 | Rotate 90 degrees CCW | not in set | not in set |
| 5589 | COMM_GRAPHIC_FLIPX | graphic_flip_horizontal | Flip Horizontal | not in set | not in set |
| 5590 | COMM_GRAPHIC_FLIPY | graphic_flip_vertical | Flip Vertical | not in set | not in set |
| 5591 | COMM_GRAPHIC_CHANGELINKSOURCE | graphic_change_link_source | Change Link Source | not in set | not in set |
| 5592 | COMM_GRAPHIC_ATTACHMENT | graphic_attachment | Attachment | not in set | not in set |
| 5622 | COMM_SHOW_CLEFS_DIALOG | clef_dialog | Show Clef dialog | not in set | not in set |
| 5623 | COMM_SHOW_TIME_SIGNATURE_DIALOG | time_signature_dialog | Show Time Signature dialog | not in set | not in set |
| 5624 | COMM_SHOW_KEY_SIGNATURE_DIALOG | key_signature_dialog | Show Key Signature dialog | not in set | not in set |
| 5625 | COMM_SHOW_LINES_DIALOG | lines_dialog | Show Lines dialog | not in set | not in set |
| 5626 | COMM_SHOW_SYMBOLS_DIALOG | symbols_dialog | Show symbols dialog | not in set | not in set |
| 5634 | COMM_NOTEHEADS_GALLERY | edit noteheads | Notehead type gallery | not in set | not in set |

### Review tab (13)

| Id | COMM symbol | Keyword | Display name | Laptop | School |
|---|---|---|---|---|---|
| 126 | COMM_TOGGLE_REVIEW_MODE | toggle_review_mode | Toggle Review Mode | not in set | enabled |
| 1258 | COMM_CREATEHIGHLIGHT | create_highlight | Highlight | not in set | enabled |
| 3268 | COMM_MANAGE_VERSIONS | versions_edit | Edit Versions | not in set | not in set |
| 3269 | COMM_SHOW_NEXT_VERSION | versions_show_next | Show Next Version | not in set | not in set |
| 3270 | COMM_SHOW_PREVIOUS_VERSION | versions_show_previous | Show Previous Version | not in set | not in set |
| 3283 | COMM_COMMENT_TOOL | comment | Comment | Option+Shift+C | enabled: Option+Shift+C |
| 3286 | COMM_SAVE_VERSION | versions_save | Save Version | not in set | not in set |
| 4570 | COMM_ANNOTATE_TOOL | annotate | Annotate | not in set | not in set |
| 5605 | COMM_FIND_NEXT_COMMENT | find_next_comment | Find Next Comment | not in set | not in set |
| 5606 | COMM_FIND_PREVIOUS_COMMENT | find_previous_comment | Find Previous Comment | not in set | not in set |
| 5607 | COMM_MAKE_VERSION_CURRENT_WORKING_COPY | versions_make_current | Make Current Version | not in set | not in set |
| 5608 | COMM_EXPORT_VERSION_LOG | versions_export_log | Export Version Log | not in set | not in set |
| 5609 | COMM_EXPORT_CURRENT_VERSION_AS_STANDALONE_SCORE | versions_export_current | Export Current Version | not in set | not in set |

### Text tab (20)

| Id | COMM symbol | Keyword | Display name | Laptop | School |
|---|---|---|---|---|---|
| 142 | COMM_BARNUMBERCHANGE | bar_number_change | Bar Number Change | not in set | enabled |
| 172 | COMM_GUITAR_FRAMES | chord_symbols | Chord Symbol | Command+K | enabled: Command+K |
| 212 | COMM_CONSECUTIVE_REHEARSAL_MARK | consecutive_rehearsal_mark | Rehearsal Mark (consecutive) | Command+R | enabled: Command+R |
| 217 | COMM_TEXTSTYLES | text | Text | not in set | enabled |
| 365 | COMM_TEXTSTYLE |  | Text Style | not in set | not in set |
| 1256 | COMM_STYLE_TEXTSTYLES | edit_text_styles | Edit Text Styles | Option+Shift+Command+T | enabled: Option+Shift+Command+T |
| 1712 | COMM_STYLE_TEXTANDMUSICFONTS | edit_all_fonts | Edit All Fonts | not in set | enabled |
| 1736 | COMM_CYCLE_CHORD_SHAPE | revoice_chord_diagram | Revoice Chord Diagram | Option+Shift+Command+K | enabled: Option+Shift+Command+K |
| 3247 | COMM_PAGENUMBERCHANGE | page_number_change | Page Number Change | not in set | not in set |
| 3252 | COMM_IMPORT_LYRICS | import_lyrics | Create Lyrics From Text File | not in set | not in set |
| 3287 | COMM_CREATESCALEDIAGRAM | guitar_scale_diagram | Guitar Scale Diagram | not in set | not in set |
| 3316 | COMM_CHANGE_CHORD_SYMBOL | equivalent_chord_text | Equivalent Chord Text | Shift+Command+K | enabled: Shift+Command+K |
| 3317 | COMM_ADD_OR_REMOVE_CHORD_SYMBOL | chord_text_toggle | Add/Remove Chord Text | not in set | not in set |
| 3318 | COMM_ADD_OR_REMOVE_CHORD_DIAGRAM | chord_diagram_toggle | Add/Remove Chord Diagram | not in set | not in set |
| 3319 | COMM_EDIT_CHORD_SYMBOLS | edit_chord_symbols | Edit Chord Symbols | not in set | not in set |
| 3332 | COMM_RESPELL_CHORD_SYMBOL | respell_chord_text | Respell Chord Text | not in set | not in set |
| 3344 | COMM_EDIT_CHORD_DIAGRAM | edit_chord_diagram | Edit Chord Diagram | not in set | not in set |
| 4573 | COMM_ADD_OR_REMOVE_CHORD_ROOT_AND_TYPE | chord_text_root_toggle | Add/Remove Chord Text Root | not in set | not in set |
| 5602 | COMM_SHOW_REHEARSAL_MARKS_DIALOG | restart_rehearsal_marks | Restart Rehearsal Marks | not in set | not in set |
| 5677 | COMM_TOGGLE_CHORD_SYMBOL_AI_AUTOCOMPLETION | toggle_chord_symbol_ai_autocompletion | Chord Symbol Suggestions | not in set | not in set |

### Appearance tab (22)

| Id | COMM symbol | Keyword | Display name | Laptop | School |
|---|---|---|---|---|---|
| 149 | COMM_HOUSESTYLE | engraving_rules | Engraving Rules | Shift+Command+E | enabled: Shift+Command+E |
| 152 | COMM_EXPORTSTYLES | export_house_style | Export House Style | not in set | enabled |
| 153 | COMM_IMPORTSTYLES | import_house_style | Import House Style | not in set | enabled |
| 171 | COMM_RESPACE_SELECTION | reset_note_spacing | Reset Note Spacing | Shift+Command+N | enabled: Shift+Command+N |
| 176 | COMM_SPACINGTABLE | note_spacing_rules | Note Spacing Rule | not in set | enabled |
| 177 | COMM_RESETSTEMS | reset_stems_and_beam_positions | Reset Stems and Beam Positions | not in set | enabled |
| 183 | COMM_FORMATSECTIONS | system_object_positions | System Object Positions | not in set | enabled |
| 185 | COMM_ALIGNVERTICALLY | align_vertically | Align in a Row | Shift+Command+R | enabled: Shift+Command+R |
| 186 | COMM_ALIGNHORIZONTALLY | align_horizontally | Align in a Column | Shift+Command+C | enabled: Shift+Command+C |
| 187 | COMM_RESET_POSITION | reset_position | Reset Position | Shift+Command+P | enabled: Shift+Command+P |
| 188 | COMM_SELECTION_RESETDESIGN | reset_design | Reset Design | Shift+Command+D | enabled: Shift+Command+D |
| 189 | COMM_RESPACE_ALL_SELECTION | reset_all_note_spacing | Reset All Note Spacing | not in set | not in set |
| 1257 | COMM_STYLE_DEFAULT_POSITIONS | default_positions | Default Positions | not in set | enabled |
| 1707 | COMM_BEAM_GROUPS | reset_beam_groups | Reset Beam Groups | not in set | enabled |
| 1737 | COMM_REFINGER | reset_tab_fingering | Reset Guitar Tab Fingering | not in set | enabled |
| 2809 | COMM_RESET_TO_SCORE_DESIGN | reset_to_score_design | Reset to Score Design | Option+Shift+Command+D | enabled: Option+Shift+Command+D |
| 2810 | COMM_RESET_TO_SCORE_POSITION | reset_to_score_position | Reset to Score Position | Option+Shift+Command+P | enabled: Option+Shift+Command+P |
| 3311 | COMM_ORDERING_MOVEFORWARD | ordering_move_forward | Bring Forward | not in set | not in set |
| 3312 | COMM_ORDERING_MOVEBACK | ordering_move_back | Send Back | not in set | not in set |
| 3313 | COMM_ORDERING_MOVETOFRONT | ordering_move_to_front | Bring to Front | not in set | not in set |
| 3314 | COMM_ORDERING_MOVETOBACK | ordering_move_to_back | Send to Back | not in set | not in set |
| 3315 | COMM_ORDERING_DEFAULT | ordering_reset_to_default | Reset to Default Order | not in set | not in set |

### Keypad (beams/tremolos) (16)

| Id | COMM symbol | Keyword | Display name | Laptop | School |
|---|---|---|---|---|---|
| 159 | COMM_REBEAM | rebeam | Re-beam | not in set | not in set |
| 434 | COMM_STARTSUBBEAM | start_sub_beam | Start secondary beam | not in set | not in set |
| 435 | COMM_STARTBEAM | start_beam | Start beam | not in set | not in set |
| 436 | COMM_MIDBEAM | mid_beam | Middle of beam | not in set | not in set |
| 437 | COMM_ENDBEAM | end_beam | End beam | not in set | not in set |
| 438 | COMM_NOBEAM | no_beam | No beam | not in set | not in set |
| 439 | COMM_DOUBLETREMOLO | tremolo_with_next_note | Tremolo with next note | not in set | not in set |
| 440 | COMM_TREMOLO1 | 2_tremolos | 2 tremolos | not in set | not in set |
| 441 | COMM_TREMOLO2 | 4_tremolos | 4 tremolos | not in set | not in set |
| 442 | COMM_TREMOLO3 | 8_tremolos | 8 tremolos | not in set | not in set |
| 443 | COMM_TREMOLO4 | 16_tremolos | 16 tremolos | not in set | not in set |
| 444 | COMM_TREMOLO5 | 32_tremolos | 32 tremolos | not in set | not in set |
| 445 | COMM_ZSTEM | buzz_roll | Buzz roll (Z on stem) | not in set | not in set |
| 3293 | COMM_STEMLET | stemlet | Stemlet | not in set | not in set |
| 3304 | COMM_FEATHERED_BEAM_ACCEL | feathered_beam_accel | Feathered beam accel. | not in set | not in set |
| 3305 | COMM_FEATHERED_BEAM_RIT | feathered_beam_rit | Feathered beam rit. | not in set | not in set |

### Noteheads (19)

| Id | COMM symbol | Keyword | Display name | Laptop | School |
|---|---|---|---|---|---|
| 220 | COMM_NUM_SELECT_0 | notehead_0 | Notehead 0 | Option+Shift+0 | enabled: Option+Shift+0 |
| 221 | COMM_NUM_SELECT_1 | notehead_1 | Notehead 1 | Option+Shift+1 | enabled: Option+Shift+1 |
| 222 | COMM_NUM_SELECT_2 | notehead_2 | Notehead 2 | Option+Shift+2 | enabled: Option+Shift+2 |
| 223 | COMM_NUM_SELECT_3 | notehead_3 | Notehead 3 | Option+Shift+3 | enabled: Option+Shift+3 |
| 224 | COMM_NUM_SELECT_4 | notehead_4 | Notehead 4 | Option+Shift+4 | enabled: Option+Shift+4 |
| 225 | COMM_NUM_SELECT_5 | notehead_5 | Notehead 5 | Option+Shift+5 | enabled: Option+Shift+5 |
| 226 | COMM_NUM_SELECT_6 | notehead_6 | Notehead 6 | Option+Shift+6 | enabled: Option+Shift+6 |
| 227 | COMM_NUM_SELECT_7 | notehead_7 | Notehead 7 | Option+Shift+7 | enabled: Option+Shift+7 |
| 228 | COMM_NUM_SELECT_8 | notehead_8 | Notehead 8 | Option+Shift+8 | enabled: Option+Shift+8 |
| 229 | COMM_NUM_SELECT_9 | notehead_9 | Notehead 9 | Option+Shift+9 | enabled: Option+Shift+9 |
| 429 | COMM_CROSSNOTEHEAD | cross_notehead | Cross notehead | not in set | not in set |
| 430 | COMM_DIAMONDNOTEHEAD | diamond_notehead | Diamond notehead | not in set | not in set |
| 431 | COMM_HEADLESS | headless_note | Headless note | not in set | not in set |
| 432 | COMM_BLACKDIAMONDNOTEHEAD | black_diamond_notehead | Slash (virgule) | not in set | not in set |
| 433 | COMM_SLASH | slash_notehead | Slash | not in set | not in set |
| 452 | COMM_NORMALNOTE | normal_notehead | Normal notehead | not in set | not in set |
| 453 | COMM_NORMALSTEM | normal_stem | Normal stem | not in set | not in set |
| 1219 | COMM_VALUE_UP | next_notehead_type | Next notehead/bar rest type | Shift+= | enabled: Shift+= |
| 1220 | COMM_VALUE_DOWN | previous_notehead_type | Previous notehead/bar rest type | Shift+- | enabled: Shift+- |

### Keypad (more notes) (15)

| Id | COMM symbol | Keyword | Display name | Laptop | School |
|---|---|---|---|---|---|
| 369 | COMM_BARREST | bar_rest | Bar Rest | not in set | not in set |
| 422 | COMM_SEMIHEMIDEMISEMIQUAVER | 128th_note | 128th note | not in set | not in set |
| 423 | COMM_HEMIDEMISEMIQUAVER | 64th_note | 64th note (hemidemisemiquaver) | not in set | not in set |
| 424 | COMM_BREVE | double_whole_note | Double whole note (breve) | not in set | not in set |
| 425 | COMM_LONG | long | Long | not in set | not in set |
| 427 | COMM_DOUBLEDOT | double_dot | Double dot | not in set | not in set |
| 428 | COMM_TRIPLEDOT | triple_dot | Triple dot | not in set | not in set |
| 447 | COMM_TOGGLECUESIZE | toggle_cue_size | Cue size (on/off) | not in set | not in set |
| 448 | COMM_256THNOTELENGTH | 256th_note | 256th note | not in set | not in set |
| 449 | COMM_512THNOTELENGTH | 512th_note | 512th note | not in set | not in set |
| 461 | COMM_SLIDE | slide | Slide | not in set | not in set |
| 462 | COMM_NOTEBRACKET | bracket_notehead | Bracket notehead | not in set | not in set |
| 463 | COMM_PREBEND | prebend_note | Pre-bend note | not in set | not in set |
| 981 | COMM_APPOGGIATURA | appoggiatura | Appoggiatura | not in set | enabled: . |
| 982 | COMM_ACCIACATURA | acciacatura | Acciaccatura | / | enabled: / |

### Keypad (all) (35)

| Id | COMM symbol | Keyword | Display name | Laptop | School |
|---|---|---|---|---|---|
| 371 | COMM_DIVIDE | keypad_/(windows)_=(mac) | '/' (Windows) or '=' (Mac) on keypad | = (keypad) | enabled: = (keypad) |
| 372 | COMM_MULTIPLY | keypad_*(windows)_/(mac) | '*' (Windows) or '/' (Mac) on keypad | / (keypad) | enabled: / (keypad) |
| 373 | COMM_SUBTRACT | keypad_-(windows)_*(mac) | '-' (Windows) or '*' (Mac) on keypad | * (keypad) | enabled: * (keypad) |
| 374 | COMM_NUMPAD7 | keypad7 | 7 on keypad | Option+Q; 7 (keypad); 7 | enabled: Option+Q; 7 (keypad) |
| 375 | COMM_NUMPAD8 | keypad8 | 8 on keypad | Option+W; 8 (keypad); 8 | enabled: Option+W; 8 (keypad) |
| 376 | COMM_NUMPAD9 | keypad9 | 9 on keypad | Option+E; 9 (keypad); 9 | enabled: Option+E; 9 (keypad) |
| 377 | COMM_NUMPADMAC | keypad_-(mac) | '-' (Mac only) on keypad | - (keypad); Option+R | enabled: - (keypad) |
| 378 | COMM_NUMPAD4 | keypad4 | 4 on keypad | Option+A; 4 (keypad); 4 | enabled: 4 (keypad); Option+A |
| 379 | COMM_NUMPAD5 | keypad5 | 5 on keypad | Option+S; 5 (keypad); 5 | enabled: 5 (keypad); Option+S |
| 380 | COMM_NUMPAD6 | keypad6 | 6 on keypad | Option+D; 6 (keypad); 6 | enabled: Option+D; 6 (keypad) |
| 381 | COMM_ADD | keypad_+ | '+' on keypad | Option+F; + (keypad) | enabled: Option+F; + (keypad) |
| 382 | COMM_NUMPAD1 | keypad1 | 1 on keypad | Option+Z; 1 (keypad); 1 | enabled: Option+Z; 1 (keypad) |
| 383 | COMM_NUMPAD2 | keypad2 | 2 on keypad | Option+X; 2 (keypad); 2 | enabled: Option+X; 2 (keypad) |
| 384 | COMM_NUMPAD3 | keypad3 | 3 on keypad | Option+C; 3 (keypad); 3 | enabled: Option+C; 3 (keypad) |
| 385 | COMM_NUMENTER | keypad_enter | Enter on keypad | Option+V; Enter (keypad) | enabled: Option+V; Enter (keypad) |
| 386 | COMM_NUMPAD0 | keypad0 | 0 on keypad | 0 (keypad); 0 | enabled: 0 (keypad) |
| 387 | COMM_DECIMAL | keypad_. | '.' on keypad | . (keypad); . | enabled: . (keypad) |
| 389 | COMM_PALETTECHANGE_1 | keypad_first_layout | First keypad layout | not in set | not in set |
| 390 | COMM_PALETTECHANGE_NEXT | keypad_next_layout | Next keypad layout | not in set | not in set |
| 491 | COMM_KEYPAD_CHORD_NOTE_ADDER | keypad_chordtool | Chord Input Tool | not in set | not in set |
| 492 | COMM_PITCH_CORRECTION_KEYPAD_DRAG | keypad_pitchcorrect | Pitch Correction Tool | not in set | not in set |
| 1241 | COMM_PALETTE1 | keypad_palette1 | Common notes | F7 | enabled: F7 |
| 1242 | COMM_PALETTE2 | keypad_palette2 | More notes | F8 | enabled: F8 |
| 1243 | COMM_PALETTE3 | keypad_palette3 | Beams/tremolos | F9 | enabled: F9 |
| 1244 | COMM_PALETTE4 | keypad_palette4 | Articulations | F10 | enabled: F10 |
| 1245 | COMM_PALETTE5 | keypad_palette5 | Jazz Articulations | F11 | enabled: F11 |
| 1721 | COMM_PALETTE_VOICE1 | keypad_voice1 | Voice 1 | not in set | not in set |
| 1722 | COMM_PALETTE_VOICE2 | keypad_voice2 | Voice 2 | not in set | not in set |
| 1723 | COMM_PALETTE_VOICE3 | keypad_voice3 | Voice 3 | not in set | not in set |
| 1724 | COMM_PALETTE_VOICE4 | keypad_voice4 | Voice 4 | not in set | not in set |
| 1725 | COMM_PALETTE_ALLVOICES | keypad_voice_all | All voices | not in set | not in set |
| 3282 | COMM_PALETTE6 | keypad_palette6 | Accidentals | F12 | enabled: F12 |
| 5682 | COMM_KEYPAD_SMALLER | keypad_smaller | Make Keypad Smaller | not in set | not in set |
| 5683 | COMM_KEYPAD_LARGER | keypad_larger | Make Keypad Larger | not in set | not in set |
| 5684 | COMM_KEYPAD_DEFAULT_SIZE | keypad_default_size | Reset Keypad Size | not in set | not in set |

### Keypad (articulations) (18)

| Id | COMM symbol | Keyword | Display name | Laptop | School |
|---|---|---|---|---|---|
| 391 | COMM_PAUSE | pause | — | not in set | not in set |
| 392 | COMM_ACCENT | accent | — | not in set | not in set |
| 393 | COMM_STACCATO | staccato | — | not in set | not in set |
| 394 | COMM_TENUTO | tenuto | — | not in set | not in set |
| 395 | COMM_WEDGE | wedge | — | not in set | not in set |
| 396 | COMM_MARCATO | marcato | — | not in set | not in set |
| 397 | COMM_STACCATISSIMO | staccatissimo | — | not in set | not in set |
| 398 | COMM_PLUS | plus | — | not in set | not in set |
| 399 | COMM_UPBOW | upbow | — | not in set | not in set |
| 400 | COMM_DOWNBOW | downbow | — | not in set | not in set |
| 401 | COMM_TRIPAUSE | tripause | — | not in set | not in set |
| 402 | COMM_SQUAREPAUSE | squarepause | — | not in set | not in set |
| 403 | COMM_HARMONICCIRCLE | harmonic_circle | — | not in set | not in set |
| 450 | COMM_NOARTICULATION | remove_articulation | Remove articulations | not in set | not in set |
| 458 | COMM_CUSTOMARTIC1 | custom_articulation1 | — | not in set | not in set |
| 459 | COMM_CUSTOMARTIC2 | custom_articulation2 | — | not in set | not in set |
| 460 | COMM_CUSTOMARTIC3 | custom_articulation3 | — | not in set | not in set |
| 932 | COMM_TIEINTO | tie_into | Tie Into | not in set | not in set |

### Keypad (common notes) (12)

| Id | COMM symbol | Keyword | Display name | Laptop | School |
|---|---|---|---|---|---|
| 404 | COMM_FLAT | flat | Flat | not in set | not in set |
| 405 | COMM_NATURAL | natural | Natural | not in set | not in set |
| 406 | COMM_SHARP | sharp | Sharp | not in set | not in set |
| 416 | COMM_CROTCHET | quarter_note | Quarter note (crotchet) | not in set | not in set |
| 417 | COMM_MINIM | half_note | Half note (minim) | not in set | not in set |
| 418 | COMM_SEMIBREVE | whole_note | Whole note (semibreve) | not in set | not in set |
| 419 | COMM_SEMIQUAVER | 16th_note | 16th note (semiquaver) | not in set | not in set |
| 420 | COMM_DEMISEMIQUAVER | 32nd_note | 32nd note (demisemiquaver) | not in set | not in set |
| 421 | COMM_QUAVER | 8th_note | Eighth note (quaver) | not in set | not in set |
| 426 | COMM_DOT | rhythm_dot | Rhythm dot | not in set | not in set |
| 446 | COMM_REST | rest | Rest | not in set | not in set |
| 457 | COMM_TIE | tie | Tie | not in set | not in set |

### Keypad (accidentals) (11)

| Id | COMM symbol | Keyword | Display name | Laptop | School |
|---|---|---|---|---|---|
| 407 | COMM_DOUBLESHARP | double_sharp | Double sharp | not in set | not in set |
| 408 | COMM_DOUBLEFLAT | double_flat | Double flat | not in set | not in set |
| 409 | COMM_NATURALSHARP | natural_sharp | Natural sharp | not in set | enabled |
| 410 | COMM_QUARTERSHARP | quarter_sharp | Quarter sharp | = | enabled: = |
| 411 | COMM_QUARTERFLAT | quarter_flat | Quarter flat | not in set | enabled |
| 412 | COMM_NATURALFLAT | natural_flat | Natural flat | not in set | enabled |
| 413 | COMM_THREEQUARTERSHARP | three_quarter_sharp | Three quarter sharp | not in set | enabled |
| 414 | COMM_THREEQUARTERFLAT | three_quarter_flat | Three quarter flat | not in set | enabled |
| 415 | COMM_ACCIDENTALBRACKET | bracket_accidental | Bracket accidental | not in set | not in set |
| 451 | COMM_NOACCIDENTAL | remove_accidental | Remove accidentals | not in set | not in set |
| 3306 | COMM_SUPPRESS_AUTO_CAUTIONARY | suppress_auto_cautionary_accidental | Suppress auto cautionary accidental | not in set | not in set |

### Moving (18)

| Id | COMM symbol | Keyword | Display name | Laptop | School |
|---|---|---|---|---|---|
| 1191 | COMM_NAV_UP | nav_up | Move stave up (relative) / Select part of object above | Option+Up Arrow | enabled: Option+Up Arrow |
| 1192 | COMM_NAV_DOWN | nav_down | Move stave down (relative) / Select part of object below | Option+Down Arrow | enabled: Option+Down Arrow |
| 1201 | COMM_DRAG_UP_LOTS | move_object_up_a_lot | Move object up a lot | Command+Up Arrow | enabled: Command+Up Arrow |
| 1202 | COMM_DRAG_DOWN_LOTS | move_object_down_a_lot | Move object down a lot | Command+Down Arrow | enabled: Command+Down Arrow |
| 1204 | COMM_DRAG_LEFT_FORCE | decrease_spacing | Decrease spacing | Option+Shift+Left Arrow | enabled: Option+Shift+Left Arrow |
| 1206 | COMM_DRAG_RIGHT_FORCE | increase_spacing | Increase spacing | Option+Shift+Right Arrow | enabled: Option+Shift+Right Arrow |
| 1207 | COMM_DRAG_LEFT_LOTS | move_object_left_a_lot | Move object left a lot / Select start of bar | Command+Left Arrow | enabled: Command+Left Arrow |
| 1208 | COMM_DRAG_LEFT_LOTS_FORCE | decrease_spacing_a_lot | Decrease spacing a lot | Option+Shift+Command+Left Arrow | enabled: Option+Shift+Command+Left Arrow |
| 1209 | COMM_DRAG_RIGHT_LOTS | move_object_right_a_lot | Move object right a lot / Select start of next bar | Command+Right Arrow | enabled: Command+Right Arrow |
| 1210 | COMM_DRAG_RIGHT_LOTS_FORCE | increase_spacing_a_lot | Increase spacing a lot | Option+Shift+Command+Right Arrow | enabled: Option+Shift+Command+Right Arrow |
| 1223 | COMM_DRAG_STAVES_UP | move_staff_up_select_note_previous_voice | Move staff up (absolute) / Select note in previous voice | Option+Shift+Up Arrow | enabled: Option+Shift+Up Arrow |
| 1224 | COMM_DRAG_STAVES_DOWN | move_staff_down_select_note_next voice | Move staff down (absolute) / Select note in next voice | Option+Shift+Down Arrow | enabled: Option+Shift+Down Arrow |
| 1225 | COMM_DRAG_STAVES_UP_LOTS | move_staff_up_a_lot | Move staff up a lot (absolute) | Option+Shift+Command+Up Arrow | enabled: Option+Shift+Command+Up Arrow |
| 1226 | COMM_DRAG_STAVES_DOWN_LOTS | move_staff_down_a_lot | Move staff down a lot (absolute) | Option+Shift+Command+Down Arrow | enabled: Option+Shift+Command+Down Arrow |
| 1227 | COMM_DRAG_STAVES_UP_RELATIVE | move_staff_up_relative | Move staff up (relative) | not in set | not in set |
| 1228 | COMM_DRAG_STAVES_DOWN_RELATIVE | move_staff_down_relative | Move staff down (relative) | not in set | not in set |
| 1229 | COMM_DRAG_STAVES_UP_RELATIVE_LOTS | move_staff_up_relative_a_lot | Move staff up a lot (relative) / Select note in staff above | Option+Command+Up Arrow | enabled: Option+Command+Up Arrow |
| 1230 | COMM_DRAG_STAVES_DOWN_RELATIVE_LOTS | move_staff_down_relative_a_lot | Move staff down a lot (relative) / Select note in staff below | Option+Command+Down Arrow | enabled: Option+Command+Down Arrow |

### Navigation (15)

| Id | COMM symbol | Keyword | Display name | Laptop | School |
|---|---|---|---|---|---|
| 1211 | COMM_PAGE_UP | page_up | Move up a screenful | Page Up | enabled: Page Up |
| 1212 | COMM_PAGE_DOWN | page_down | Move down a screenful | Page Down | enabled: Page Down |
| 1213 | COMM_PAGE_LEFT | page_left | Move left a screenful/page | Home | enabled: Home |
| 1214 | COMM_PAGE_RIGHT | page_right | Move right a screenful/page | End; Control+Shift+Home | enabled: End; Control+Shift+Home |
| 1215 | COMM_PAGE_HOME | page_first | Move to first page | Command+Home | enabled: Command+Home |
| 1216 | COMM_PAGE_END | page_last | Move to last page | Command+End | enabled: Command+End |
| 1217 | COMM_PAGE_TOP | page_top | Move to top of page | Command+Page Up | enabled: Command+Page Up |
| 1218 | COMM_PAGE_BOTTOM | page_bottom | Move to bottom of page | Command+Page Down | enabled: Command+Page Down |
| 2781 | COMM_GOTOSELECTIONSTART | goto_selection_start | Go to selection start | Shift+Home | enabled: Shift+Home |
| 2782 | COMM_GOTOSELECTIONEND | goto_selection_end | Go to selection end | Shift+End | enabled: Shift+End |
| 2783 | COMM_PAGE_UP_BIT | page_up_a_bit | Page up a small amount | Option+Page Up | enabled: Option+Page Up |
| 2784 | COMM_PAGE_DOWN_BIT | page_down_a_bit | Page down a small amount | Option+Page Down | enabled: Option+Page Down |
| 2785 | COMM_PAGE_HOME_BIT | move_screen_left_a_bit | Move screen left a small amount | Option+Home | enabled: Option+Home |
| 2786 | COMM_PAGE_END_BIT | move_screen_right_a_bit | Move screen right a small amount | Option+End | enabled: Option+End |
| 2787 | COMM_LOCK_VIEW | follow_selection | Follow selection | not in set | not in set |

### Tuplets (9)

| Id | COMM symbol | Keyword | Display name | Laptop | School |
|---|---|---|---|---|---|
| 1232 | COMM_TUPLET_2 | duplet | Duplet | Command+2 | enabled: Command+2 |
| 1233 | COMM_TUPLET_3 | triplet | Triplet | Command+3 | enabled: Command+3 |
| 1234 | COMM_TUPLET_4 | quadruplet | Quadruplet | Command+4 | enabled: Command+4 |
| 1235 | COMM_TUPLET_5 | quintuplet | Quintuplet | Command+5 | enabled: Command+5 |
| 1236 | COMM_TUPLET_6 | sextuplet | Sextuplet | Command+6 | enabled: Command+6 |
| 1237 | COMM_TUPLET_7 | septuplet | Septuplet | Command+7 | enabled: Command+7 |
| 1238 | COMM_TUPLET_8 | octuplet | Octopus | Command+8 | enabled: Command+8 |
| 1239 | COMM_TUPLET_9 | nonuplet | Nonuplet | Command+9 | enabled: Command+9 |
| 1599 | COMM_TOGGLE_STICKY_TUPLET | toggle_sticky_tuplet | Toggle sticky tuplet | Option+Shift+K | enabled: Option+Shift+K |

### Parts tab (19)

| Id | COMM symbol | Keyword | Display name | Laptop | School |
|---|---|---|---|---|---|
| 2770 | COMM_MAKE_INTO_SCORE_SUBSET | make_into_score_subset | Make Into Score Subset | not in set | not in set |
| 2779 | COMM_PRINT_VIRTUAL_PARTS | print_all_parts | Print All Parts | not in set | not in set |
| 2811 | COMM_TOGGLE_SCORE_AND_ALL_PARTS | switch_between_score_subsets_and_all_parts | Switch Between Full Score, Score Subsets, and Parts | W | enabled: W |
| 2812 | COMM_NEXT_PART | next_part | Next Part | Option+Command+` | enabled: Option+Command+` |
| 2813 | COMM_PREVIOUS_PART | previous_part | Previous Part | Option+Shift+Command+` | enabled: Option+Shift+Command+` |
| 3236 | COMM_MAKE_INTO_PART | make_into_part | Make Into Part | not in set | not in set |
| 3262 | COMM_DELETE_CURRENT_PART_OR_SUBSET | delete_current_part_or_subset | Delete Current Part/Subset | not in set | not in set |
| 5610 | COMM_CREATE_NEW_PART | create_new_part | Create New Part | not in set | not in set |
| 5611 | COMM_COPY_AND_CHANGE_INSTRUMENT_IN_PART | copy_and_change_instrument_in_part | Copy and Change Instrument | not in set | not in set |
| 5612 | COMM_EDIT_STAVES_IN_PART | edit_staves_in_part | Edit Staves in Part | not in set | not in set |
| 5613 | COMM_DELETE_PART | delete_part | Delete Part | not in set | not in set |
| 5614 | COMM_COPY_PART_LAYOUT | copy_part_layout | Copy Layout | not in set | not in set |
| 5615 | COMM_PRINT_SPECIFIC_NUMBER_OF_COPIES_OF_PARTS | print_copies_of_parts | Print Copies of Parts | not in set | not in set |
| 5616 | COMM_EXTRACT_PARTS | extract_parts | Extract Parts | not in set | not in set |
| 5617 | COMM_EDIT_CURRENT_PART_APPEARANCE | change_appearance_current_part | Change Current Part Appearance | not in set | not in set |
| 5618 | COMM_EDIT_APPEARANCE_OF_OPEN_PARTS | change_appearance_of_open_parts | Change Appearance of Open Parts | not in set | not in set |
| 5619 | COMM_EDIT_APPEARANCE_OF_ALL_PARTS | change_appearance_of_all_parts | Change Appearance of All Parts | not in set | not in set |
| 5697 | COMM_DECONDENSE_FOR_TWO_PLAYERS | decondense_for_two_players | Decondense into Parts for Two Players | not in set | not in set |
| 5700 | COMM_TOGGLE_SCORE_AND_PARTS | switch_between_full_score_and_parts | Switch Between Full Score and Part | not in set | not in set |

### Zoom (20)

| Id | COMM symbol | Keyword | Display name | Laptop | School |
|---|---|---|---|---|---|
| 2788 | COMM_ZOOM_12_5 | zoom_12.5% | Zoom 12.5% | not in set | not in set |
| 2789 | COMM_ZOOM_25 | zoom_25% | Zoom 25% | not in set | not in set |
| 2790 | COMM_ZOOM_37_5 | zoom_37.5% | Zoom 37.5% | not in set | not in set |
| 2791 | COMM_ZOOM_50 | zoom_50% | Zoom 50% | not in set | not in set |
| 2792 | COMM_ZOOM_62_5 | zoom_62.5% | Zoom 62.5% | not in set | not in set |
| 2793 | COMM_ZOOM_75 | zoom_75% | Zoom 75% | not in set | not in set |
| 2794 | COMM_ZOOM_87_5 | zoom_87.5% | Zoom 87.5% | not in set | not in set |
| 2795 | COMM_ZOOM_100 | zoom_100% | Zoom 100% | Command+1 | enabled: Command+1 |
| 2796 | COMM_ZOOM_125 | zoom_125% | Zoom 125% | not in set | not in set |
| 2797 | COMM_ZOOM_150 | zoom_150% | Zoom 150% | not in set | not in set |
| 2798 | COMM_ZOOM_200 | zoom_200% | Zoom 200% | not in set | not in set |
| 2799 | COMM_ZOOM_300 | zoom_300% | Zoom 300% | not in set | not in set |
| 2800 | COMM_ZOOM_400 | zoom_400% | Zoom 400% | not in set | not in set |
| 2801 | COMM_ZOOM_800 | zoom_800% | Zoom 800% | not in set | not in set |
| 2803 | COMM_ZOOM_PAGE_WIDTH | zoom_to_page_width | Zoom to fit page width | not in set | not in set |
| 2804 | COMM_ZOOM_PAGE | zoom_to_fit | Zoom to fit page | Command+0 | enabled: Command+0 |
| 2805 | COMM_ZOOM_TWO_PAGE | zoom_to_fit_two_pages | Zoom to fit 2 pages | not in set | not in set |
| 2806 | COMM_ZOOM_ACTUAL_SIZE | zoom_actual_size | Zoom to actual size | not in set | not in set |
| 2807 | COMM_ZOOM_FITSYSTEMWIDTH | zoom_to_system_width | Zoom to system width | not in set | not in set |
| 3248 | COMM_ZOOM_PAGE_HEIGHT | zoom_to_page_height | Zoom to page height | not in set | not in set |

### Keypad (jazz articulations) (10)

| Id | COMM symbol | Keyword | Display name | Laptop | School |
|---|---|---|---|---|---|
| 3278 | COMM_REPEAT_BARREST | repeat_bar | Repeat Bar | not in set | not in set |
| 3279 | COMM_2_BAR_REPEAT_BARREST | repeat_2_bars | 2 bar Repeat Bar | not in set | not in set |
| 3280 | COMM_4_BAR_REPEAT_BARREST | repeat_4_bars | 4 bar Repeat Bar | not in set | not in set |
| 3284 | COMM_SCOOP | scoop | Scoop | not in set | not in set |
| 3285 | COMM_FALL | fall | Fall | not in set | not in set |
| 3288 | COMM_NORMAL_ARPEGGIO | arpeggio | Arpeggio | not in set | not in set |
| 3289 | COMM_UP_ARPEGGIO | arpeggio_up | Arpeggio Up | not in set | not in set |
| 3290 | COMM_DOWN_ARPEGGIO | arpeggio_down | Arpeggio Down | not in set | not in set |
| 3292 | COMM_DOIT | doit | Doit | not in set | not in set |
| 4568 | COMM_PLOP | plop | Plop | not in set | not in set |

### Keyboard Window (19)

| Id | COMM symbol | Keyword | Display name | Laptop | School |
|---|---|---|---|---|---|
| 3347 | COMM_KEYBOARD_ENTER_C | enter_c | C | (none) | enabled |
| 3348 | COMM_KEYBOARD_ENTER_C_SHARP | enter_c_sharp | C# | (none) | enabled |
| 3349 | COMM_KEYBOARD_ENTER_D | enter_d | D | S | enabled: S |
| 3350 | COMM_KEYBOARD_ENTER_E_FLAT | enter_e_flat | Eb | (none) | enabled |
| 3351 | COMM_KEYBOARD_ENTER_E | enter_e | E | (none) | enabled |
| 3352 | COMM_KEYBOARD_ENTER_F | enter_f | F | (none) | enabled |
| 3353 | COMM_KEYBOARD_ENTER_F_SHARP | enter_f_sharp | F# | (none) | enabled |
| 3354 | COMM_KEYBOARD_ENTER_G | enter_g | G | (none) | enabled |
| 3355 | COMM_KEYBOARD_ENTER_A_FLAT | enter_a_flat | Ab | (none) | enabled |
| 3356 | COMM_KEYBOARD_ENTER_A | enter_a | A | H | enabled: H |
| 3357 | COMM_KEYBOARD_ENTER_B_FLAT | enter_b_flat | Bb | U | enabled: U |
| 3358 | COMM_KEYBOARD_ENTER_B | enter_b | B | J | enabled: J |
| 3359 | COMM_KEYBOARD_ENTER_HIGH_C | enter_high_c | C above | (none) | enabled |
| 3360 | COMM_KEYBOARD_OCTAVE_DOWN | keyboard_octave_down | Octave Down | (none) | enabled |
| 4562 | COMM_KEYBOARD_OCTAVE_UP | keyboard_octave_up | Octave Up  | (none) | enabled |
| 4564 | COMM_KEYBOARD_TOGGLE_QWERTY | keyboard_toggle_qwerty | QWERTY Mode | Option+Shift+Q | enabled: Option+Shift+Q |
| 4565 | COMM_KEYBOARD_TOGGLE_CHORD_MODE | keyboard_toggle_chord_mode | Chord Mode | not in set | not in set |
| 4566 | COMM_KEYBOARD_MOVE_RIGHT | keyboard_move_right | Right | not in set | not in set |
| 4567 | COMM_KEYBOARD_MOVE_LEFT | keyboard_move_left | Left | not in set | not in set |

### Text Styles (26)

| Id | COMM symbol | Keyword | Display name | Laptop | School |
|---|---|---|---|---|---|
| 3964 | COMM_TEXT_TITLE | text_title | Title Text | (none) | enabled |
| 3965 | COMM_TEXT_SUBTITLE | text_subtitle | Subtitle Text | (none) | enabled |
| 3966 | COMM_TEXT_DEDICATION | text_dedication | Dedication Text | (none) | enabled |
| 3967 | COMM_TEXT_COMPOSER | text_composer | Composer Text | (none) | enabled |
| 3968 | COMM_TEXT_LYRICIST | text_lyricist | Lyricist Text | (none) | enabled |
| 3969 | COMM_TEXT_COPYRIGHT | text_copyright | Copyright Text | (none) | enabled |
| 3974 | COMM_TEXT_TEMPO | text_tempo | Tempo Text | Option+Command+T | enabled: Option+Command+T |
| 3975 | COMM_TEXT_METRONOME | text_metronome | Metronome Text | (none) | enabled |
| 3976 | COMM_TEXT_EXPRESSION | text_expression | Expression Text | Command+E | enabled: Command+E |
| 3977 | COMM_TEXT_TECHNIQUE | text_technique | Technique Text | Command+T | enabled: Command+T |
| 3978 | COMM_TEXT_LYRICS | text_lyrics | Lyrics Text | Command+L | enabled: Command+L |
| 3979 | COMM_TEXT_LYRICS2 | text_lyrics2 | Lyrics Verse 2 Text | Option+Command+L | enabled: Option+Command+L |
| 3980 | COMM_TEXT_CHORDSYMBOL | text_chord_symbol | Chord Symbol Text | (none) | enabled |
| 3981 | COMM_TEXT_PAGENUMBERS | text_page_numbers | Page numbers text | (none) | enabled |
| 3982 | COMM_TEXT_BARNUMBERS | text_bar_numbers | Bar numbers text | (none) | enabled |
| 3983 | COMM_TEXT_TIMESIGNATURES | text_time_signatures | Time signatures text | (none) | enabled |
| 3985 | COMM_TEXT_INSTRUMENTNAMES | text_instrument_names | Instrument names text | (none) | enabled |
| 3986 | COMM_TEXT_TUPLETS | text_tuplets | Tuplets text | (none) | enabled |
| 3987 | COMM_TEXT_REHEARSALMARKS | text_rehearsal_marks | Rehearsal marks text | (none) | enabled |
| 3988 | COMM_TEXT_TIMESIGNATURESLARGE | text_time_signatures_large | Time signatures (large) text | (none) | enabled |
| 3989 | COMM_TEXT_TIMESIGNATURESHUGE | text_time_signatures_huge | Time signatures (huge) text | (none) | enabled |
| 3991 | COMM_TEXT_GUITARFRAMEFRET | text_chord_diagram_fret | Chord diagram fret text | (none) | enabled |
| 3992 | COMM_TEXT_TABLATURENUMBERS | text_tablature_numbers | Tablature numbers text | (none) | enabled |
| 3993 | COMM_TEXT_TABLATURELETTERS | text_tablature_letters | Tablature letters text | (none) | enabled |
| 3994 | COMM_TEXT_MULTIRESTS | text_multirests | Multirests text | (none) | enabled |
| 3995 | COMM_TEXT_INSTRNAMEATTOPLEFT | text_instrument_name_top_left | Instrument name at top left text | (none) | enabled |

### Ids present in .sfs files but not in the command table (224)

*inferred*: these ids (881–906, 1759, 3361+) are dynamically generated commands (text styles, note styles, plug-ins, word-menu items) that are registered at runtime, so they have no static name.

| Id | Laptop | School |
|---|---|---|
| 15 | — | enabled |
| 143 | — | enabled |
| 209 | — | enabled |
| 216 | — | enabled |
| 881 | (no hotkey) | enabled |
| 882 | (no hotkey) | enabled |
| 883 | (no hotkey) | enabled |
| 884 | (no hotkey) | enabled |
| 885 | (no hotkey) | enabled |
| 886 | (no hotkey) | enabled |
| 887 | (no hotkey) | enabled |
| 888 | (no hotkey) | enabled |
| 889 | (no hotkey) | enabled |
| 890 | (no hotkey) | enabled |
| 891 | (no hotkey) | enabled |
| 892 | (no hotkey) | enabled |
| 893 | (no hotkey) | enabled |
| 894 | (no hotkey) | enabled |
| 895 | (no hotkey) | enabled |
| 896 | (no hotkey) | enabled |
| 897 | (no hotkey) | enabled |
| 898 | (no hotkey) | enabled |
| 899 | (no hotkey) | enabled |
| 900 | (no hotkey) | enabled |
| 901 | (no hotkey) | enabled |
| 902 | (no hotkey) | enabled |
| 903 | (no hotkey) | enabled |
| 904 | (no hotkey) | enabled |
| 905 | (no hotkey) | enabled |
| 906 | (no hotkey) | enabled |
| 1702 | — | enabled |
| 1708 | — | enabled |
| 1759 | Option+Command+O | enabled: Option+Command+O |
| 3361 | (no hotkey) | enabled |
| 3362 | (no hotkey) | enabled |
| 3363 | (no hotkey) | enabled |
| 3364 | (no hotkey) | enabled |
| 3365 | (no hotkey) | enabled |
| 3366 | (no hotkey) | enabled |
| 3367 | (no hotkey) | enabled |
| 3368 | (no hotkey) | enabled |
| 3369 | (no hotkey) | enabled |
| 3370 | (no hotkey) | enabled |
| 3371 | (no hotkey) | enabled |
| 3372 | (no hotkey) | enabled |
| 3373 | (no hotkey) | enabled |
| 3374 | (no hotkey) | enabled |
| 3375 | (no hotkey) | enabled |
| 3376 | Shift+H | enabled: Shift+H |
| 3377 | (no hotkey) | enabled |
| 3378 | (no hotkey) | enabled |
| 3379 | (no hotkey) | enabled |
| 3380 | (no hotkey) | enabled |
| 3381 | (no hotkey) | enabled |
| 3382 | (no hotkey) | enabled |
| 3383 | (no hotkey) | enabled |
| 3384 | (no hotkey) | enabled |
| 3385 | (no hotkey) | enabled |
| 3386 | (no hotkey) | enabled |
| 3387 | (no hotkey) | enabled |
| 3388 | (no hotkey) | enabled |
| 3389 | (no hotkey) | enabled |
| 3390 | (no hotkey) | enabled |
| 3391 | (no hotkey) | enabled |
| 3392 | (no hotkey) | enabled |
| 3393 | (no hotkey) | enabled |
| 3394 | (no hotkey) | enabled |
| 3395 | (no hotkey) | enabled |
| 3396 | (no hotkey) | enabled |
| 3397 | (no hotkey) | enabled |
| 3398 | (no hotkey) | enabled |
| 3399 | (no hotkey) | enabled |
| 3400 | (no hotkey) | enabled |
| 3401 | (no hotkey) | enabled |
| 3402 | (no hotkey) | enabled |
| 3403 | (no hotkey) | enabled |
| 3404 | (no hotkey) | enabled |
| 3405 | (no hotkey) | enabled |
| 3406 | (no hotkey) | enabled |
| 3407 | (no hotkey) | enabled |
| 3408 | (no hotkey) | enabled |
| 3409 | (no hotkey) | enabled |
| 3410 | (no hotkey) | enabled |
| 3411 | (no hotkey) | enabled |
| 3412 | (no hotkey) | enabled |
| 3413 | (no hotkey) | enabled |
| 3414 | (no hotkey) | enabled |
| 3415 | (no hotkey) | enabled |
| 3416 | (no hotkey) | enabled |
| 3417 | (no hotkey) | enabled |
| 3418 | (no hotkey) | enabled |
| 3419 | (no hotkey) | enabled |
| 3420 | (no hotkey) | enabled |
| 3421 | (no hotkey) | enabled |
| 3422 | (no hotkey) | enabled |
| 3423 | (no hotkey) | enabled |
| 3424 | (no hotkey) | enabled |
| 3425 | (no hotkey) | enabled |
| 3426 | (no hotkey) | enabled |
| 3427 | (no hotkey) | enabled |
| 3428 | (no hotkey) | enabled |
| 3429 | (no hotkey) | enabled |
| 3430 | (no hotkey) | enabled |
| 3431 | (no hotkey) | enabled |
| 3432 | (no hotkey) | enabled |
| 3433 | (no hotkey) | enabled |
| 3434 | (no hotkey) | enabled |
| 3435 | (no hotkey) | enabled |
| 3436 | (no hotkey) | enabled |
| 3437 | (no hotkey) | enabled |
| 3438 | (no hotkey) | enabled |
| 3439 | (no hotkey) | enabled |
| 3440 | (no hotkey) | enabled |
| 3441 | (no hotkey) | enabled |
| 3442 | (no hotkey) | enabled |
| 3443 | (no hotkey) | enabled |
| 3444 | (no hotkey) | enabled |
| 3445 | (no hotkey) | enabled |
| 3446 | (no hotkey) | enabled |
| 3447 | (no hotkey) | enabled |
| 3448 | (no hotkey) | enabled |
| 3449 | (no hotkey) | enabled |
| 3450 | (no hotkey) | enabled |
| 3451 | (no hotkey) | enabled |
| 3452 | (no hotkey) | enabled |
| 3453 | (no hotkey) | enabled |
| 3454 | (no hotkey) | enabled |
| 3455 | (no hotkey) | enabled |
| 3456 | (no hotkey) | enabled |
| 3457 | (no hotkey) | enabled |
| 3458 | (no hotkey) | enabled |
| 3459 | (no hotkey) | enabled |
| 3460 | (no hotkey) | enabled |
| 3461 | (no hotkey) | enabled |
| 3462 | (no hotkey) | enabled |
| 3463 | (no hotkey) | enabled |
| 3464 | (no hotkey) | enabled |
| 3465 | (no hotkey) | enabled |
| 3466 | (no hotkey) | enabled |
| 3467 | (no hotkey) | enabled |
| 3468 | (no hotkey) | enabled |
| 3469 | (no hotkey) | enabled |
| 3470 | (no hotkey) | enabled |
| 3471 | (no hotkey) | enabled |
| 3472 | (no hotkey) | enabled |
| 3473 | (no hotkey) | enabled |
| 3474 | (no hotkey) | enabled |
| 3475 | (no hotkey) | enabled |
| 3476 | (no hotkey) | enabled |
| 3477 | (no hotkey) | enabled |
| 3478 | (no hotkey) | enabled |
| 3479 | (no hotkey) | enabled |
| 3480 | (no hotkey) | enabled |
| 3481 | (no hotkey) | enabled |
| 3482 | (no hotkey) | enabled |
| 3483 | (no hotkey) | enabled |
| 3484 | (no hotkey) | enabled |
| 3485 | (no hotkey) | enabled |
| 3486 | (no hotkey) | enabled |
| 3487 | (no hotkey) | enabled |
| 3488 | (no hotkey) | enabled |
| 3489 | (no hotkey) | enabled |
| 3961 | (no hotkey) | enabled |
| 3962 | (no hotkey) | enabled |
| 3963 | (no hotkey) | enabled |
| 3984 | (no hotkey) | enabled |
| 3990 | (no hotkey) | enabled |
| 3996 | (no hotkey) | enabled |
| 3997 | (no hotkey) | enabled |
| 3998 | (no hotkey) | enabled |
| 3999 | (no hotkey) | enabled |
| 4000 | (no hotkey) | enabled |
| 4001 | (no hotkey) | enabled |
| 4002 | (no hotkey) | enabled |
| 4003 | (no hotkey) | enabled |
| 4004 | (no hotkey) | enabled |
| 4005 | (no hotkey) | enabled |
| 4006 | (no hotkey) | enabled |
| 4007 | (no hotkey) | enabled |
| 4010 | (no hotkey) | enabled |
| 4011 | (no hotkey) | enabled |
| 4012 | (no hotkey) | enabled |
| 4013 | (no hotkey) | enabled |
| 4014 | (no hotkey) | enabled |
| 4015 | (no hotkey) | enabled |
| 4016 | (no hotkey) | enabled |
| 4017 | (no hotkey) | enabled |
| 4018 | (no hotkey) | enabled |
| 4019 | (no hotkey) | enabled |
| 4020 | (no hotkey) | enabled |
| 4021 | (no hotkey) | enabled |
| 4022 | (no hotkey) | enabled |
| 4023 | (no hotkey) | enabled |
| 4024 | (no hotkey) | enabled |
| 4025 | (no hotkey) | enabled |
| 4026 | (no hotkey) | enabled |
| 4027 | (no hotkey) | enabled |
| 4028 | (no hotkey) | enabled |
| 4029 | (no hotkey) | enabled |
| 4030 | (no hotkey) | enabled |
| 4031 | (no hotkey) | enabled |
| 4032 | (no hotkey) | enabled |
| 4033 | (no hotkey) | enabled |
| 4034 | (no hotkey) | enabled |
| 4035 | (no hotkey) | enabled |
| 4036 | (no hotkey) | enabled |
| 4037 | (no hotkey) | enabled |
| 4038 | (no hotkey) | enabled |
| 4039 | (no hotkey) | enabled |
| 4040 | (no hotkey) | enabled |
| 4041 | (no hotkey) | enabled |
| 4042 | (no hotkey) | enabled |
| 4043 | (no hotkey) | enabled |
| 4044 | (no hotkey) | enabled |
| 4045 | (no hotkey) | enabled |
| 4046 | (no hotkey) | enabled |
| 4047 | (no hotkey) | enabled |
| 4048 | (no hotkey) | enabled |
| 4049 | (no hotkey) | enabled |
| 4050 | (no hotkey) | enabled |
| 4051 | (no hotkey) | enabled |
| 4052 | (no hotkey) | enabled |
| 4053 | (no hotkey) | enabled |
| 4054 | (no hotkey) | enabled |

## 6. Conflicts and discrepancies

| Item | Detail | Tag |
|---|---|---|
| Navigator vs Timeline | Manual: Navigator (show/hide) = Command+Option+N (Reference p.779). Both .sfs sets bind Command+Option+N to command 21 "Timeline" (COMM_SHOWTIMELINEWINDOW) and leave command 5640 "Navigator" (COMM_SHOWRADAR) unbound. Inferred: in 26.x the Timeline took over the old Navigator shortcut and the manual table is stale. | exact (both sources), resolution inferred |
| Mixer | Mac = M, Windows = Control+Alt+M (Reference p.779) | exact |
| Back to first keypad layout | Mac "– (on keypad) / F7" vs Windows "F7 / Shift-+" (Reference p.780) | exact |
| Marquee | Mac Command-drag, Windows Shift-drag (Reference p.778) | exact |
| Keypad image labels | Reference p.237 labels layouts 1–3 with F10–F12 captions; mapping by content shows F7 Common notes … F12 Accidentals (see KEYPAD.md) | exact content, label error inferred |
