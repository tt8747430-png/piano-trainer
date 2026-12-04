# Sibelius 26.8 — UI flow, shortcuts, dialogs, layout and preferences

Static research of Avid Sibelius 26.8.0.12116 (macOS, `com.avid.sibelius`). Sibelius was never launched. This is a blueprint for Piano Trainer's editor UI.
Preferences are in [`../preferences/`](../preferences/).

## Files

| File | Lines | Content |
|---|---|---|
| [APP_FLOW.md](APP_FLOW.md) | 567 | Quick Start (tabs, footer, behaviour when the last score closes). New Score flow (12 manuscript categories, setup pane, Back/Create). Window layout and the 14 status-bar read-outs. A ribbon table for every tab (page refs machine-checked against the manual). Keyboard access, views/zoom, panels. 4 walkthroughs: piano score, step-time, Flexi-time, print/export parts. |
| [KEYPAD.md](KEYPAD.md) + [keypad.json](keypad.json) | 243 / 1181 | 6 Keypad layouts × 18 keys (command id, keyword, label). Grid, chrome, 12 behaviours, laptop mapping, manual discrepancies. |
| [SHORTCUTS.md](SHORTCUTS.md) + [shortcuts.json](shortcuts.json) | 2249 / 21558 | Manual default table (274 rows). `.sfs` format and HotKey bit encoding. Every decoded hotkey from Laptop (535 rows) and School (666 rows, 198 disabled). 1061-entry command index (844 binary command-table entries plus .sfs-only ids). Conflicts. |
| [DIALOGS.md](DIALOGS.md) | 6697 | 257 dialogs (from 305 Qt `.ui` resources) with "Opened from" paths. For every control: group path, type, object name, label, options/range, `.ui` design state. Engraving Rules as an index of 23 pages. Defaults documented in the manual. |
| [UX_PATTERNS.md](UX_PATTERNS.md) | 49 | 25 patterns with evidence and a Piano Trainer implication, plus 5 anti-patterns. |
| [LAYOUT_AND_MOTION.md](LAYOUT_AND_MOTION.md) | 494 | Light/Dark theme mechanism. Colour-token summary. Music Color Presets (4 × 10 object types). 66 textures. 20 zoom presets with internal ids. Zoom, translucency and motion facts. Every QSS rule (251 rules, 6 stylesheets). Window dimensions. |
| [music-color-presets.json](music-color-presets.json) | 225 | Grayscale, Monochromatic, Vivid, Working Late: base and highlight `#AARRGGBB` per object type. |
| [../preferences/PREFERENCES.md](../preferences/PREFERENCES.md) + [preferences.json](../preferences/preferences.json) | 737 / 4017 | 23 Preferences pages, 267 control rows: label, control, options, default, `.ui` object name, plist key, observed value, ref. Also plist-only groups (quantize, import/export, playing, keyboard/fret windows, colour scheme …). Personal data redacted. |

## Conventions

- **exact** = from a named source:
  - "Reference p.N" = printed page of *Sibelius Reference.pdf* (PDF page = N+56)
  - a bundle path
  - a Qt resource (`qrc rNNN`)
  - the binary command/string table
  - a decoded `.sfs` file
- **inferred** = reasoned; the reason is stated.
- **observed** = the value in one machine's plist. It may not be the factory default.
- **design state** = the checked/value attribute in a Qt `.ui` file. It may differ from the runtime default.
- **"not documented"** = the manual is silent and no static source was found.
- Shortcuts are given for Mac first; Windows where the manual lists it.
- Nothing proprietary is copied: no .sib/.lib/.sfs/.plg, images, fonts or stylesheet files. Facts are restated as tables or JSON. Manual text is paraphrased; only UI labels are quoted. Home paths are written `~`.

## Sources

| Source | Used for |
|---|---|
| `Resources/en.lproj/Sibelius Help/Sibelius Reference.pdf` (text-extracted) | All "Reference p.N" citations |
| `MacOS/Sibelius` | Strings: command table (`COMM_*` ids and keywords), ribbon captions, key tips, screen tips, feature flags `/Sibelius/Application/*`. Compressed Qt resources: 305 `.ui` dialogs and 6 QSS sheets |
| `Resources/en.lproj/Keyboard Shortcuts/*.sfs` | Decoded hotkeys (UTF-16BE strings; HotKey = keycode<<16 \| mods<<8 \| char) |
| `Resources/en.lproj/Music Color Presets/*.xml` | music-color-presets.json |
| `Components/Textures/` | Texture names |
| `~/Library/Preferences/com.avid.sibelius.plist` | Key names and non-personal observed values only |

## Not recovered (and why)

- **Animation durations and easing.** These are compiled constants with no strings. Known: only the property names (`geometry`, `windowOpacity`, `slideInIdx`) and the legacy 250 ms ribbon-delay flag.
- **Runtime defaults that the manual does not state.** `.ui` design states are given instead, labelled as such.
- **Factory default preference values.** There is no defaults file in the bundle; the plist reflects one machine.
- **Pixel layout and icons of the ribbon and galleries.** Images were not extracted (licence), and the app was not run.
- **Default states of the `/Sibelius/Application/*` feature flags.**
- **One ribbon page ref** ("Instrument and Staff Names"): not located in the manual.
