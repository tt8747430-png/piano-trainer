# Sibelius 26.8 — layout, themes, colours and motion

Static research only (Sibelius was not launched). Tags: **exact** = read from a named source; **inferred** = reasoned, reason given. "Reference p.N" = printed page of *Sibelius Reference.pdf*. "qrc rNNN" = Qt resource number N in the `MacOS/Sibelius` binary (zlib-compressed QSS, decompressed in a scratch dir; not copied here). Plist values are **observed** on one machine, not guaranteed factory defaults.

## 1. Themes

| Item | Value | Tag / source |
|---|---|---|
| Theme choice | Color Theme: Light or Dark (Preferences > Appearance page) | exact, Reference p.125 (File > Preferences > Appearance page, “Color Theme”) |
| Plist key | `ColorTheme`, observed value `light` | exact key name; observed value |
| Theme stylesheets (names) | `Sibelius_Mac_Base.qss`, `Sibelius_Mac_Light.qss`, `Sibelius_Mac_Dark.qss`, `Sibelius_Win_Base.qss`, `Sibelius_Win_Light.qss`, `Sibelius_Win_Dark.qss` | exact, `@import mac(...)`/`@import win(...)` lines in qrc r152 and r158 |
| Platform-conditional imports | QSS uses non-standard `@import mac(...)` / `@import win(...)`: one base sheet plus a light/dark overlay per OS | exact (qrc r152/r158); the preprocessing step itself is inferred (not standard Qt) |
| Quick Start sheets | `QuickStartStylesheet.qss` (light), `QuickStartStylesheet_Dark.qss` | exact, qrc r162/r163 labels |
| Score paper is independent of theme | Paper/desk textures and colours are set separately (Preferences > Textures); the UI theme only restyles chrome | inferred from separate Textures page and plist keys |
| Theme switch timing | not documented (whether a restart is needed is not stated) | — |

## 2. Key colour tokens (from the QSS stylesheets)

| Token (our name) | Dark | Light | Source (exact) |
|---|---|---|---|
| App/base background | #303030 | not set in light sheet (native) | r152 `#myAllEncompassingWidget` |
| Edit field background | #1e1e1e | native | r152 |
| Tooltip | bg #141414, text #F9F9F9 | bg #E6E6E6, text black | r152 / r158 `QToolTip` |
| Score tab selected / unselected | #4B4B4B / #393939 | native | r152 |
| Tab-bar tool button hover / pressed | #13375B / #3376B9 | #CFE9F6 / #A8D6EE | r152 / r158 |
| Visibility toggle checked | #278BBE | #0c8dff | r152 / r158 |
| Image button hover / checked / pressed | #23568A / #1B4672 / #13375B | checked: gradient #fff6c2→#ffe75d | r154 / r153 |
| Push button | bg #222222, border 1px #4B4B4B | bg white, border #727272; hover #e6e6e6; pressed #D3D3D3; disabled #f9f9f9 text #D3D3D3 | r154 / r153 |
| Combo/spin box | radius 4px, padding 1px 8px; hover #3376B9; open #23568A | radius 4px, border #ACACAC; hover #CFE9F6; open #A8D6EE | r154 / r153 |
| Spin buttons width | 15px | 15px | r154 / r153 |
| Popup panel | radius 10px; fill button #3376B9, pressed #13375B | bg rgba(236,236,236); fill button rgb(0,141,195), pressed rgb(0,100,140); text #292A32 | r154 / r153 |
| Popup title size | 20pt | 20pt | r154 / r153 |
| Scrollbar | track #1D1D1D, handle #ACACAC radius 3px, 16/18px | native | r154 |
| Quick Start background | #1D1D1D | gradient #fbfcfd→#e0e3e7 | r163 / r162 |
| Quick Start accent (slider handle / selected tab) | #278BBE | #4789B9 | r163 / r162 |
| Accent blue family | #3376B9 (base), #23568A, #1B4672, #13375B (darker) | #0c8dff, #4789B9, rgb(0,141,195) | inferred grouping of exact values |

## 3. Music Color Presets

Full data: [`music-color-presets.json`](music-color-presets.json) (exact, from `Resources/en.lproj/Music Color Presets/*.xml`; colours `#AARRGGBB`).

| Preset | Object type | Base | Highlight |
|---|---|---|---|
| Grayscale | `note_voice_1` | #ff525252 | #ff808080 |
| Grayscale | `note_voice_2` | #ff888888 | #ff9d9d9d |
| Grayscale | `note_voice_3` | #ff9e9e9e | #ffb7b7b7 |
| Grayscale | `note_voice_4` | #ffadadad | #ffd2d2d2 |
| Grayscale | `note_voice_multi` | #ff000000 | #ffa9a9a9 |
| Grayscale | `note_professional_range` | #ffb39495 | #ffa49998 |
| Grayscale | `note_out_of_range` | #ff987172 | #ffe1a2a3 |
| Grayscale | `item_collision` | #fff6b4b5 |  |
| Grayscale | `selection_staff` | #ff000000 | #ffeaeaea |
| Grayscale | `selection_system` | #ff000000 | #ff9a9a9a |
| Monochromatic | `note_voice_1` | #ff0004ff | #ff3639ff |
| Monochromatic | `note_voice_2` | #ff3f42ff | #ff494cff |
| Monochromatic | `note_voice_3` | #ff7779ff | #ff9fa1ff |
| Monochromatic | `note_voice_4` | #ffa0a1ff | #ffc4c5ff |
| Monochromatic | `note_voice_multi` | #ff000000 | #ff7071a9 |
| Monochromatic | `note_professional_range` | #ffb39495 | #ffa48d8b |
| Monochromatic | `note_out_of_range` | #ff987172 | #ffe1a2a3 |
| Monochromatic | `item_collision` | #fff6b4b5 |  |
| Monochromatic | `selection_staff` | #ff000000 | #ffcbccea |
| Monochromatic | `selection_system` | #ff000000 | #ff9a9a9a |
| Vivid | `note_voice_1` | #ff0800ff | #ff54ddff |
| Vivid | `note_voice_2` | #ff37de00 | #ff48ff00 |
| Vivid | `note_voice_3` | #ffe59500 | #ffffb03a |
| Vivid | `note_voice_4` | #ffe000e4 | #ffff67f0 |
| Vivid | `note_voice_multi` | #ff000000 | #ff1ad9f2 |
| Vivid | `note_professional_range` | #ffcc0000 | #ffc56c62 |
| Vivid | `note_out_of_range` | #ffff0004 | #ffff7f81 |
| Vivid | `item_collision` | #ffff0004 |  |
| Vivid | `selection_staff` | #ff000000 | #fff8ffa9 |
| Vivid | `selection_system` | #ff000000 | #ffc680ff |
| Working Late | `note_voice_1` | #ff7931ff | #ff5724ff |
| Working Late | `note_voice_2` | #ff154b18 | #ff0f781f |
| Working Late | `note_voice_3` | #ffb24320 | #fff36e29 |
| Working Late | `note_voice_4` | #ff7e0b2a | #fffb4159 |
| Working Late | `note_voice_multi` | #ff000000 | #ffceb963 |
| Working Late | `note_professional_range` | #ff8c1c1c | #ff8f291e |
| Working Late | `note_out_of_range` | #ffbc2a28 | #ffea4533 |
| Working Late | `item_collision` | #ffbb2b2d |  |
| Working Late | `selection_staff` | #ff000000 | #ffcec79f |
| Working Late | `selection_system` | #ff000000 | #ffa87398 |

Voice colours in the score (exact, Reference p.296): voice 1 dark blue, voice 2 green, voice 3 orange, voice 4 pink. Keypad “All voices” colour light blue: inferred from Keypad voice buttons (see KEYPAD.md). The preset files above replace these per theme; the feature flag `/Sibelius/Application/EnableCustomColorPreset` (exact string in binary) gates custom presets (inferred meaning from name).

## 4. Textures (`Components/Textures`, 66 .bmp files)

Names are exact file names (image content not copied). Localised names live in `Localisation_{de,en,es,fr,it,ja,zh}.txt` in the same folder (exact). Choice is made on the Textures page of File > Preferences, which has a Restore Defaults button (Reference p.143) for Score paper, Parts paper, Desk (score), Desk (parts), Version paper; each can be a texture or a plain colour (exact, `ui_dump.txt`).

| # | Family | Texture name |
|---|---|---|
| 1 | Granite | Granite, blue |
| 2 | Granite | Granite, brown |
| 3 | Leather | Leather, black |
| 4 | Leather | Leather, blue |
| 5 | Leather | Leather, green |
| 6 | Leather | Leather, purple |
| 7 | Leather | Leather, red |
| 8 | Other | Leaves |
| 9 | Other | Pebbles |
| 10 | Other | Purple gradient |
| 11 | Other | Sibelius First waves |
| 12 | Other | Sibelius blue waves |
| 13 | Other | Sibelius blue |
| 14 | Other | Sibelius stripe |
| 15 | Other | Tiger skin |
| 16 | Marble | Marble, Bordeaux |
| 17 | Marble | Marble, black Empire |
| 18 | Marble | Marble, blue Empire |
| 19 | Marble | Marble, light blue |
| 20 | Marble | Marble, rosy |
| 21 | Paper | Paper, blue fine laid |
| 22 | Paper | Paper, blue linen |
| 23 | Paper | Paper, brown |
| 24 | Paper | Paper, coffee-stained |
| 25 | Paper | Paper, cream filter |
| 26 | Paper | Paper, cream fine laid |
| 27 | Paper | Paper, graph |
| 28 | Paper | Paper, green filter |
| 29 | Paper | Paper, green fine laid |
| 30 | Paper | Paper, green linen |
| 31 | Paper | Paper, green recycled |
| 32 | Paper | Paper, lilac crumpled |
| 33 | Paper | Paper, lilac linen |
| 34 | Paper | Paper, papyrus |
| 35 | Paper | Paper, parchment |
| 36 | Paper | Paper, white Japanese |
| 37 | Paper | Paper, white bricks |
| 38 | Paper | Paper, white coarse laid |
| 39 | Paper | Paper, white contour |
| 40 | Paper | Paper, white cotton |
| 41 | Paper | Paper, white crumpled |
| 42 | Paper | Paper, white filter |
| 43 | Paper | Paper, white fine laid |
| 44 | Paper | Paper, white recycled |
| 45 | Paper | Paper, white silk |
| 46 | Slate | Slate, blue |
| 47 | Slate | Slate, red |
| 48 | Stone | Stone, Amarillo Eco |
| 49 | Stone | Stone, Crema Aurora |
| 50 | Washi | Washi, green |
| 51 | Washi | Washi, orange |
| 52 | Washi | Washi, pink |
| 53 | Washi | Washi, purple |
| 54 | Washi | Washi, red |
| 55 | Wood | Wood, Afromosia |
| 56 | Wood | Wood, Etimoe |
| 57 | Wood | Wood, Louro Preto |
| 58 | Wood | Wood, Tamo ash |
| 59 | Wood | Wood, bark |
| 60 | Wood | Wood, beech |
| 61 | Wood | Wood, blue-stained oak |
| 62 | Wood | Wood, figured Anigre |
| 63 | Wood | Wood, lacewood |
| 64 | Wood | Wood, myrtle burl |
| 65 | Wood | Wood, redwood burl |
| 66 | Wood | Wood, white oak |

Observed plist values (not necessarily defaults): score paper `Paper, white cotton`; parts paper `Paper, cream fine laid`; desks `Sibelius stripe`; version paper `Paper, white crumpled`; `ShowTexture` False (plain colours in use), score colour #FFE6E6E6 (stored as signed int -1644826). See `../preferences/PREFERENCES.md`.

## 5. Zoom, translucency and motion

| Item | Value | Tag / source |
|---|---|---|
| View > Zoom > Zoom menu item 1 | 12.5% (id `zoom_12_5`) | exact, ribbon strings in `MacOS/Sibelius` (RIBBON_ZOOM_MENU_*); menu described Reference p.754 |
| View > Zoom > Zoom menu item 2 | 25% (id `zoom_25`) | exact, ribbon strings in `MacOS/Sibelius` (RIBBON_ZOOM_MENU_*); menu described Reference p.754 |
| View > Zoom > Zoom menu item 3 | 37.5% (id `zoom_37_5`) | exact, ribbon strings in `MacOS/Sibelius` (RIBBON_ZOOM_MENU_*); menu described Reference p.754 |
| View > Zoom > Zoom menu item 4 | 50% (id `zoom_50`) | exact, ribbon strings in `MacOS/Sibelius` (RIBBON_ZOOM_MENU_*); menu described Reference p.754 |
| View > Zoom > Zoom menu item 5 | 62.5% (id `zoom_62_5`) | exact, ribbon strings in `MacOS/Sibelius` (RIBBON_ZOOM_MENU_*); menu described Reference p.754 |
| View > Zoom > Zoom menu item 6 | 75% (id `zoom_75`) | exact, ribbon strings in `MacOS/Sibelius` (RIBBON_ZOOM_MENU_*); menu described Reference p.754 |
| View > Zoom > Zoom menu item 7 | 87.5% (id `zoom_87_5`) | exact, ribbon strings in `MacOS/Sibelius` (RIBBON_ZOOM_MENU_*); menu described Reference p.754 |
| View > Zoom > Zoom menu item 8 | 100% (id `zoom_100`) | exact, ribbon strings in `MacOS/Sibelius` (RIBBON_ZOOM_MENU_*); menu described Reference p.754 |
| View > Zoom > Zoom menu item 9 | 125% (id `zoom_125`) | exact, ribbon strings in `MacOS/Sibelius` (RIBBON_ZOOM_MENU_*); menu described Reference p.754 |
| View > Zoom > Zoom menu item 10 | 150% (id `zoom_150`) | exact, ribbon strings in `MacOS/Sibelius` (RIBBON_ZOOM_MENU_*); menu described Reference p.754 |
| View > Zoom > Zoom menu item 11 | 200% (id `zoom_200`) | exact, ribbon strings in `MacOS/Sibelius` (RIBBON_ZOOM_MENU_*); menu described Reference p.754 |
| View > Zoom > Zoom menu item 12 | 300% (id `zoom_300`) | exact, ribbon strings in `MacOS/Sibelius` (RIBBON_ZOOM_MENU_*); menu described Reference p.754 |
| View > Zoom > Zoom menu item 13 | 400% (id `zoom_400`) | exact, ribbon strings in `MacOS/Sibelius` (RIBBON_ZOOM_MENU_*); menu described Reference p.754 |
| View > Zoom > Zoom menu item 14 | 800% (id `zoom_800`) | exact, ribbon strings in `MacOS/Sibelius` (RIBBON_ZOOM_MENU_*); menu described Reference p.754 |
| View > Zoom > Zoom menu item 15 | Fit System Width (id `fit_system_width`) | exact, ribbon strings in `MacOS/Sibelius` (RIBBON_ZOOM_MENU_*); menu described Reference p.754 |
| View > Zoom > Zoom menu item 16 | Fit Page Width (id `fit_page_width`) | exact, ribbon strings in `MacOS/Sibelius` (RIBBON_ZOOM_MENU_*); menu described Reference p.754 |
| View > Zoom > Zoom menu item 17 | Fit Page Height (id `fit_page_height`) | exact, ribbon strings in `MacOS/Sibelius` (RIBBON_ZOOM_MENU_*); menu described Reference p.754 |
| View > Zoom > Zoom menu item 18 | Fit Page (id `fit_page`) | exact, ribbon strings in `MacOS/Sibelius` (RIBBON_ZOOM_MENU_*); menu described Reference p.754 |
| View > Zoom > Zoom menu item 19 | Fit Two Pages (id `fit_two_pages`) | exact, ribbon strings in `MacOS/Sibelius` (RIBBON_ZOOM_MENU_*); menu described Reference p.754 |
| View > Zoom > Zoom menu item 20 | Actual Size (id `actual_size` — screen tip: approximation of printed size assuming 72dpi) | exact, ribbon strings in `MacOS/Sibelius` (RIBBON_ZOOM_MENU_*); menu described Reference p.754 |
| Zoom slider (status bar, bottom right) | read-out of current zoom; − / + buttons change zoom by 10% increments | exact, Reference p.754 |
| Zoom shortcuts (Mac) | Command+= or keypad + (in), Command+– or keypad – (out), Command+1 = 100%, Command+0 = Fit page; Command + scroll wheel zooms | exact, Reference p.754 and p.777 |
| Zoom during playback | by default switches to Fit page width during playback (changeable on Preferences > Score Position) | exact, Reference p.754 |
| Default zoom when opening scores | set on Preferences > Files | exact, Reference p.754 (pointer to p.142) |
| Zoom tool | View > Zoom > Zoom (split button): click or drag a rectangle on the score; Esc stops zooming | exact, binary screen tip RIBBON_VIEW_ZOOM_SPLIT_BUTTON_SCREEN_TIP |
| Numeric vs Fit levels | the manual recommends numeric factors because they keep staff lines equally spaced; 100% is an editing size, not print size | exact, Reference p.754 (paraphrase) |
| Panel translucency | slider 0–99 in the .ui file, labelled 0–100% in the manual; observed plist value 10 | Translucent tool windows checkbox, Except video window checkbox, Translucency slider on Preferences > Display; 0% opaque, 100% invisible (Reference p.143); slider range from `ui_dump.txt`; value observed |
| Translucency applies to | panels shown via View > Panels when undocked; manual says translucency usually speeds up redraw | exact, Reference p.143 |
| Ribbon redraw delay | 250 ms legacy delay; flag `/Sibelius/Application/RevertRibbonDrawDelay` with description “Revert to legacy 250ms delay during some Ribbon redraws” | exact string in binary; current (non-legacy) delay not recoverable |
| Quick Start animation | Qt property animations on `geometry` and `windowOpacity`, slot `animationDoneSlot()`, index property `slideInIdx` (slide-in of tab pages + fade) | exact symbol names; behaviour (slide+fade) inferred from property names |
| Quick Start animation duration / easing | not recoverable (compiled constants, no strings) | — |
| Other animation hooks | `AnimationFinished()`, `PerformAnimationStep()` slots | exact symbol names; target widget not identified |
| Playback line | moved by playback and by the Transport window slider; animation frame rate not documented | exact, Reference p.538 |
| Score scrolling | continuous (Panorama) or page view; scrolling animation not documented | — |

## 6. QSS stylesheets

Sibelius styles its Qt widgets with 6 compressed QSS resources in the binary (251 rules: a base sheet plus light and dark overlays for each OS). This repo is public, so the stylesheets are not reproduced rule by rule. The colour and size tokens they use are in §2.

## 7. Window layout dimensions

| Item | Value | Tag / source |
|---|---|---|
| Minimum screen width for the full ribbon | at least 1920 px wide so no group on any tab is shown collapsed | exact, Reference p.11 |
| Ribbon minimise | command 5621 “Minimize/Expand Ribbon”, laptop .sfs binding Command+F1; can be saved minimised as part of custom window layout | exact, SHORTCUTS.md §3 (decoded .sfs) and Reference p.142 |
| Keypad sizes | Make Keypad Smaller / Make Keypad Larger / Reset Keypad Size (commands 5682/5683/5684) | exact, command table |
| Panel docking | Keypad, Mixer, Ideas, Properties etc. are QDockWidgets with close/float title-bar icons | exact (r158 `QDockWidget` titlebar-close-icon / titlebar-normal-icon) |
| Font sizes of chrome | not documented except popup titles 20pt | partial |
