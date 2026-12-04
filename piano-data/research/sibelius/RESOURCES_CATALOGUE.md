# Sibelius 26.8 resources catalogue: bundle, support folders, licences, localisations

This is a catalogue of everything Sibelius **26.8.0.12116** installs on this Mac:
- the app bundle `/Applications/Sibelius.app/Contents`
- `/Library/Application Support/Avid/Sibelius`
- the Sibelius fonts in `/Library/Fonts`
- the per-user folder (names only)

For each item: path, file count, size, format, what it is, licence, and whether Piano Trainer (a public repo) may reuse it.

**Method:** static only (`find`, `du`, `stat`, `file`, `plutil`, `otool -L`, `afinfo`, `strings`, Node scripts kept outside the repo). Sibelius was never launched. Nothing proprietary was copied: no .sib/.lib/.sfs/.plg/.sar/.ideas files, no fonts, sounds, images or PDFs.

**Tags:**
- **exact**: read from the file system or the files themselves.
- **inferred**: deduced, with the reason given.
- **Reference p.N**: the PDF page marker in the extracted manual (printed page = N − 56).

**Reuse summary.** Only two files in the bundle carry an open licence:
- `Resources/Licenses/ThirdParty/OFL.txt`: SIL Open Font License 1.1 for **Quicksand**. The font files themselves are in `/Library/Fonts`, not in the bundle.
- `Resources/Licenses/ThirdParty/libxml2-LICENSE.txt`: MIT, for libxml2.

The bundled **MusicXML 4.0 schemas** carry their own open licence, the W3C Community Final Specification Agreement (read in the file headers). Open-source libraries (Qt, onnxruntime, TagLib, Crashpad) are linked as binaries; their licences are their projects' licences, and no licence text for them ships in the bundle.

Everything else is Avid's proprietary content:
- sounds
- fonts
- templates
- plug-ins
- house styles
- worksheets
- Ideas
- impulses
- AI models

**Facts and data may be extracted** (names, numbers, IDs, structure). **The files may not be redistributed.**

## 1. Top level of `Contents/` (exact)

| Path | Files | Size (du kB) | Format | What it is |
|---|---|---|---|---|
| `Info.plist` | 1 | — | plist | Bundle id `com.avid.sibelius`; CFBundleShortVersionString `26.8.0.12116`; CFBundleVersion `26.8.0`; LSMinimumSystemVersion `10.15`; document type UTI `com.sibelius.score` |
| `MacOS/Sibelius` | 1 | 181,628 | Mach-O universal (x86_64 + arm64) | The application. It holds the embedded Qt resources: ONNX models, H3 effect presets, keypad icons, and 121 feature flags (see §9) |
| `MacOS/HelperTool` | 1 | 2,256 | Mach-O universal | Privileged helper (inferred from the name) |
| `MacOS/InstallTool` | 1 | 136 | Mach-O universal | Installer helper (inferred from the name) |
| `Frameworks/` | 30 items | 448 MB | frameworks + dylibs | §4 |
| `PlugIns/` | 10 folders | 105 MB | Qt plug-ins + Quick Look extension | §4 |
| `Library/Spotlight/SibeliusScore.mdimporter` | 5 | 42,652 | Spotlight importer | `com.avid.MDImporter.score`, version 26.8.0f12116, for UTI `com.sibelius.score`. This is the "macOS Spotlight Support" listed as new in 2026.8 (What's New p.5) |
| `Resources/` | — | — | — | §3 and §5 |
| `Components/` | — | — | — | §2 |
| `_CodeSignature/` | — | — | signature | Code signature |

## 2. `Components/` (exact counts; bytes = sum of file sizes)

| Folder | Files | Bytes | Formats | What it is | Documented in | Licence / reuse |
|---|---|---|---|---|---|---|
| Chord Symbols | 8 | 5,515,419 | `ChordTypeLibrary.xml` + `.bin` + `.dtd`, `LegacyChordTypeLibrary.xml`, `DefaultChordCustomisations.xml`, `ChordCustomisations.dtd`, `ChordTypePrioritySort.xsl`, `generateLegacyChordTypeLibraryForProTools.py` | Chord-type library: every chord suffix, its intervals and spellings | `../library-data/chord-types.json`, `../library-data/chord-diagrams.json`; §4 of `../piano-trainer-comparison/PIANO_TRAINER_VS_SIBELIUS.md` | Avid proprietary; extract facts only |
| Impulses | 6 | 5,050,042 | `.wav`, 24-bit stereo | Convolution-reverb impulse responses | `../playback-and-midi/AUDIO_ASSETS.md` §1 | Proprietary; no |
| Input Maps | 19 | 66,989 | 17 `.xml`, `InputMap.dtd`, `InputMap.xsl` | MIDI controller maps (CC/PC/NOTE → mixer and transport commands) | `../playback-and-midi/midi-input-maps.json`, `MIDI_INPUT.md` §8 | Proprietary data; facts extracted |
| MusicXML | 30 | 882,159 | `.dtd`, `.mod`, `.ent`, `.xsd`, `.xsl`, `sounds.xml`, `musicxml-index.xls` | **MusicXML 4.0** DTDs, schemas and XSLT converters (`to10/11/20/30.xsl`, `parttime.xsl`, `timepart.xsl`); `midixml.dtd` + `midixml.xsl`; `sounds.xml` = the standard MusicXML sound IDs (894 `<sound id>` entries, e.g. `brass.alphorn`) | — | **Open**: "Copyright © 2004-2021 the Contributors to the MusicXML Specification, published by the W3C Music Notation Community Group under the W3C Community Final Specification Agreement" (file header, exact). Get it upstream (w3c/musicxml on GitHub) rather than from the bundle |
| QuickStart Content | 69 | 20,524,168 | 43 `.mp3`, 20 `.png`, 6 `.xml`; subfolders `PersistentData/`, `common/` (`audio/`, `images/`) | Media for the QuickStart (start-up) window | `../ui-flow/` | Proprietary; no |
| Resources | 9 | 4,340,878 | 7 `.fxb` (XML plists), 2 `.wav` | Kontakt VI state presets; start-up sounds | `AUDIO_ASSETS.md` §2 | Proprietary; no |
| Score Starter Templates | 43 | 4,478,013 | `.sib` (`GSID_01_01.sib` …) | Starter scores for the QuickStart "Learn" tab (inferred from the `GSID` prefix = "Get Started In Detail"?) | — | Proprietary; no |
| Sounds | 52 | 9,037,657 | 49 `.xml`, `SoundSet.dtd`, `PlaybackConfiguration.dtd`, `SoundSet.xsl` | Sound sets (devices → patches → Sound IDs) | `../playback-and-midi/SOUND_SETS.md`, `sound-sets.json`, `sound-ids.json` | Proprietary data; facts extracted. GM/GM2 program lists are public standards |
| Syllabification Dictionaries | 8 | 41,068 | `.ssd` | Lyric hyphenation dictionaries: Common, English, French, German, Italian, Latin, Portuguese, Spanish (**no Russian**) | — | Proprietary; no |
| Textures | 73 | 23,659,551 | 66 `.bmp`, 7 `Localisation_<lang>.txt` (de, en, es, fr, it, ja, zh; tab-separated file → display name) | Paper and desk textures (Granite, Leather, Marble, Paper, Wood, Washi…) | `../ui-flow/` | Proprietary; no. **No `Localisation_ru.txt`**, so the texture names are not translated into Russian (inferred: the UI falls back to English) |
| Worksheet Creator | 1,761 | 71,745,531 | 1,760 `.sib` in `Templates/` and `Worksheets/`, plus `Worksheets/Worksheets.sww` (the index) | Teaching worksheets (Learn > Worksheet Creator) | Reference (Review/Learn chapters) | Proprietary; no. Topics are a useful syllabus list |

## 3. `Resources/` (excluding the .lproj folders, which are in §5)

| Path | Files | Size (du kB) | Format | What it is |
|---|---|---|---|---|
| Assets.car | 1 | 624 | asset catalog | App icons and images |
| Score.icns, SibeliusIcon.icns | 2 | 188 / 44 | icns | Document and app icons |
| qt.conf | 1 | 4 | text (`[Paths] Prefix = .`) | Qt path configuration |
| MP3.bundle | 4 | 1,008 | bundle `com.digidesign.plugin.MP3` 11.0.0 | MP3 encoder (AUDIO_ASSETS.md §4) |
| PlogueEngine.bundle | 10 | 18,644 | bundle `com.plogue.SibeliusPluginHostingEngine` 1.0.38f28 | Audio engine that hosts virtual instruments and effects (AUDIO_ASSETS.md §4) |
| Sibelius ReWire Device.bundle | 3 | 252 | bundle `com.avid.Sibelius-ReWireDevice` 1.0.3 | ReWire client |
| Licenses/License.pdf | 1 | 3,149 (3,224,947 bytes) | PDF | Avid end-user licence agreement (not reproduced) |
| Licenses/ThirdParty/OFL.txt | 1 | 4,445 bytes | text | SIL OFL 1.1 for Quicksand: "Copyright 2011 The Quicksand Project Authors (https://github.com/andrew-paglinawan/QuicksandFamily), with Reserved Font Name "Quicksand"" (read in full) |
| Licenses/ThirdParty/libxml2-LICENSE.txt | 1 | 1,314 bytes | text | MIT licence for libxml2: Copyright (C) 1998-2012 Daniel Veillard and the Libxml2 Contributors (read in full) |

## 4. Frameworks and plug-ins: versions and licences

`otool -L MacOS/Sibelius` (exact) shows the app links Qt **5.15.17** (current version 5.15.17 on every Qt framework; QtCore's string "Qt 5.15.17 … by Clang 15.0.0"). It also links libxml2 (18.3.0), taglib, crashpad_glue, FTF (1.9.0) and onnxruntime (1.14.1). QtWebEngineCore embeds **Chromium 87.0.4280.144** (user-agent string `QtWebEngine/5.15.17 Chrome/87.0.4280.144`) and ships `Helpers/QtWebEngineProcess.app`. The framework Info.plists give only "5.15".

**FTF** is Avid's Feature Toggle Framework (inferred from its exported strings: `FTF_Init`, `FTF_IsDynamic`, `FTF_DefaultValue`, `FTF_ModuleName`). It backs the `/Sibelius/...` flags in §9.

| Framework / library | Size (du kB) | Files | Bundle id | Version | Licence (inferred from project) | Reusable |
|---|---|---|---|---|---|---|
| FTF.framework | 4892 | 3 | com.avid.FTF | 1.9.1 | Avid proprietary | No |
| QtCore.framework | 12180 | 5 | org.qt-project.QtCore | 5.15 (binary: 5.15.17) | LGPL-3.0 (Qt open-source) | Not applicable (web app); never copy binaries |
| QtGui.framework | 13140 | 5 | org.qt-project.QtGui | 5.15 (binary: 5.15.17) | LGPL-3.0 (Qt open-source) | Not applicable (web app); never copy binaries |
| QtMacExtras.framework | 228 | 5 | org.qt-project.QtMacExtras | 5.15 (binary: 5.15.17) | LGPL-3.0 (Qt open-source) | Not applicable (web app); never copy binaries |
| QtMultimedia.framework | 1684 | 5 | org.qt-project.QtMultimedia | 5.15 (binary: 5.15.17) | LGPL-3.0 (Qt open-source) | Not applicable (web app); never copy binaries |
| QtMultimediaWidgets.framework | 368 | 5 | org.qt-project.QtMultimediaWidgets | 5.15 (binary: 5.15.17) | LGPL-3.0 (Qt open-source) | Not applicable (web app); never copy binaries |
| QtNetwork.framework | 2796 | 5 | org.qt-project.QtNetwork | 5.15 (binary: 5.15.17) | LGPL-3.0 (Qt open-source) | Not applicable (web app); never copy binaries |
| QtNetworkAuth.framework | 436 | 5 | org.qt-project.QtNetworkAuth | 5.15 (binary: 5.15.17) | LGPL-3.0 (Qt open-source) | Not applicable (web app); never copy binaries |
| QtOpenGL.framework | 772 | 5 | org.qt-project.QtOpenGL | 5.15 (binary: 5.15.17) | LGPL-3.0 (Qt open-source) | Not applicable (web app); never copy binaries |
| QtPdf.framework | 14636 | 4 | org.qt-project.QtPdf | 5.15 (binary: 5.15.17) | LGPL-3.0 (Qt open-source) | Not applicable (web app); never copy binaries |
| QtPrintSupport.framework | 712 | 5 | org.qt-project.QtPrintSupport | 5.15 (binary: 5.15.17) | LGPL-3.0 (Qt open-source) | Not applicable (web app); never copy binaries |
| QtQml.framework | 8000 | 5 | org.qt-project.QtQml | 5.15 (binary: 5.15.17) | LGPL-3.0 (Qt open-source) | Not applicable (web app); never copy binaries |
| QtQmlModels.framework | 1024 | 5 | org.qt-project.QtQmlModels | 5.15 (binary: 5.15.17) | LGPL-3.0 (Qt open-source) | Not applicable (web app); never copy binaries |
| QtQuick.framework | 9064 | 5 | org.qt-project.QtQuick | 5.15 (binary: 5.15.17) | LGPL-3.0 (Qt open-source) | Not applicable (web app); never copy binaries |
| QtQuickWidgets.framework | 312 | 5 | org.qt-project.QtQuickWidgets | 5.15 (binary: 5.15.17) | LGPL-3.0 (Qt open-source) | Not applicable (web app); never copy binaries |
| QtSql.framework | 548 | 5 | org.qt-project.QtSql | 5.15 (binary: 5.15.17) | LGPL-3.0 (Qt open-source) | Not applicable (web app); never copy binaries |
| QtSvg.framework | 760 | 5 | org.qt-project.QtSvg | 5.15 (binary: 5.15.17) | LGPL-3.0 (Qt open-source) | Not applicable (web app); never copy binaries |
| QtTest.framework | 720 | 5 | org.qt-project.QtTest | 5.15 (binary: 5.15.17) | LGPL-3.0 (Qt open-source) | Not applicable (web app); never copy binaries |
| QtWebChannel.framework | 408 | 5 | org.qt-project.QtWebChannel | 5.15 (binary: 5.15.17) | LGPL-3.0 (Qt open-source) | Not applicable (web app); never copy binaries |
| QtWebEngine.framework | 944 | 4 | org.qt-project.QtWebEngine | 5.15 (binary: 5.15.17) | LGPL-3.0 (Qt open-source) | Not applicable (web app); never copy binaries |
| QtWebEngineCore.framework | 314136 | 68 | org.qt-project.Qt.QtWebEngineCore | 5.15 (binary: 5.15.17) | LGPL-3.0 (Qt open-source) | Not applicable (web app); never copy binaries |
| QtWebEngineWidgets.framework | 932 | 4 | org.qt-project.QtWebEngineWidgets | 5.15 (binary: 5.15.17) | LGPL-3.0 (Qt open-source) | Not applicable (web app); never copy binaries |
| QtWebSockets.framework | 432 | 5 | org.qt-project.QtWebSockets | 5.15 (binary: 5.15.17) | LGPL-3.0 (Qt open-source) | Not applicable (web app); never copy binaries |
| QtWidgets.framework | 11520 | 5 | org.qt-project.QtWidgets | 5.15 (binary: 5.15.17) | LGPL-3.0 (Qt open-source) | Not applicable (web app); never copy binaries |
| QtXml.framework | 620 | 5 | org.qt-project.QtXml | 5.15 (binary: 5.15.17) | LGPL-3.0 (Qt open-source) | Not applicable (web app); never copy binaries |
| QtXmlPatterns.framework | 6348 | 5 | org.qt-project.QtXmlPatterns | 5.15 (binary: 5.15.17) | LGPL-3.0 (Qt open-source) | Not applicable (web app); never copy binaries |
| crashpad_glue.framework | 3048 | 35 | com.avid.sibelius.crashpad-glue | 1.0 | Avid glue around Google Crashpad (Apache-2.0) | No |
| libonnxruntime.1.14.1.dylib | 44192 | 1 | — | .1.14.1. | MIT (onnxruntime project; no licence text shipped in the bundle) | Upstream library yes (use onnxruntime-web); the embedded Avid models no |
| libxml2.16.dylib | 2412 | 1 | — | 2.16. | MIT (Resources/Licenses/ThirdParty/libxml2-LICENSE.txt, read) | Yes (MIT), but Piano Trainer does not need it |
| taglib.dylib | 1800 | 1 | — | . | LGPL-2.1 / MPL-1.1 (TagLib project; no text shipped) | Upstream yes; not needed |

| PlugIns item | Size (du kB) | What it is |
|---|---|---|
| QuickLookPreview.appex | 93,304 | Quick Look preview of .sib files (`com.avid.sibelius.QuickLookPreview` 1.0) |
| audio/libqtaudio_coreaudio.dylib | 260 | Qt Multimedia CoreAudio back end |
| bearer/libqgenericbearer.dylib | 196 | Qt network bearer |
| iconengines/libqsvgicon.dylib | 208 | SVG icons |
| imageformats/ (12 dylibs: gif, icns, ico, jpeg, macheif, macjp2, pdf, svg, tga, tiff, wbmp, webp) | 4,944 | Image codecs (graphics import/export) |
| mediaservice/ (libqavfcamera, libqavfmediaplayer, libqtmedia_audioengine) | 1,216 | Video window, audio |
| platforms/libqcocoa.dylib | 3,568 | Qt Cocoa platform |
| printsupport/libcocoaprintersupport.dylib | 152 | Printing |
| sqldrivers/libqsqlite.dylib | 3,004 | SQLite driver |
| styles/libqmacstyle.dylib | 488 | macOS widget style |

All Qt items are LGPL-3.0 as distributed by The Qt Company (inferred from the project). None is useful to a web app.

## 5. Localisations: `Resources/<lang>.lproj/` (exact counts)

All nine localisations share one folder layout. Each folder holds a `Language_Code` file containing the 2-letter code (ru: `ru`). Counts are files, `Language_Code` included.

| lproj | Size (du kB) | Arrange Styles (.sar) | House Styles (.lib) | Ideas (.ideas) | Keyboard Shortcuts (.sfs) | Manuscript Paper (.sib) | Music Color Presets (.xml) | Plugins (.plg + extras) | Sibelius Help (PDF) |
|---|---|---|---|---|---|---|---|---|---|
| de | 64,112 | 150 | 23 | 227 | 3 | 77 | — | 145 | 2 (Sibelius Reference.pdf only) |
| en | 125,816 | 150 | 23 | 227 | 3 | 77 | 4 (Grayscale, Monochromatic, Vivid, Working Late) | 144 | 5 (ManuScript Language, Sibelius Reference, Sibelius Tutorials, What's New) |
| es | 33,804 | 150 | 23 | 227 | 3 | 77 | — | 145 | — |
| fr | 33,640 | 150 | 23 | 227 | 3 | 77 | — | 145 | — |
| it | 33,596 | 150 | 23 | 227 | 3 | 77 | — | 145 | — |
| ja | 33,264 | 150 | 23 | 227 | 3 | 77 | — | 145 | — |
| pt | 34,664 | 150 | 23 | 227 | 3 | 77 | — | 143 | — |
| ru | 35,300 | 150 | 23 | 227 | 3 | 77 | — | 143 | — |
| zh | 33,052 | 150 | 23 | 227 | 3 | 77 | — | 145 | — |

**What each folder is** (formats are Avid-proprietary binaries unless stated):
- **Arrange Styles:** rules for Arrange™ (Notations tab).
- **House Styles:** engraving rule sets; see `../engraving/`.
- **Ideas:** the Ideas library.
- **Keyboard Shortcuts:** alternative shortcut sets; see `../ui-flow/SHORTCUTS.md`.
- **Manuscript Paper:** score templates; see `../library-data/`.
- **Music Color Presets:** XML; see `../ui-flow/music-color-presets.json`.
- **Plugins:** ManuScript `.plg` files; see `../plugins/`.
- **Sibelius Help:** the PDF manuals.

The user-interface strings themselves are not in the .lproj folders. They are compiled into `MacOS/Sibelius` (IDS_* resources; inferred, since no .strings or .qm files ship).

### 5.1 Russian (`ru.lproj`) compared with English (exact comparisons)

| Resource | Files en / ru | Names | Contents |
|---|---|---|---|
| Arrange Styles | 150 / 150 | **identical** file names (e.g. `BandStd(mixed)-notrumpets.sar`) | **All 150 differ in bytes** (`cmp`): translated inside (style names shown in the Arrange dialog), file names kept |
| Ideas | 227 / 227 | identical (`db (N).ideas`) | 226 byte-identical; only `Language_Code` differs. **Ideas are not translated** |
| House Styles | 23 / 23 | 18 identical (English font-based names); **4 translated** (below) | All binary .lib |
| Manuscript Paper | 77 / 77 | 63 translated, 13 kept in English (below) | Translated .sib (sizes differ: ru files are about 10–15% larger) |
| Keyboard Shortcuts | 3 / 3 | both sets translated (below) | — |
| Plugins | 144 / 143 | same 141 `.plg` names; category folders translated; en has `Playback/Automation Presets.txt`, which ru lacks | Menu names translated inside the .plg (`../plugins/plugins.json` field `menuNameRu`, 137 of 141) |
| Music Color Presets | 4 / 0 | — | **Not shipped for ru** (or any non-English language) |
| Sibelius Help | 5 / 0 | — | **No Russian manuals.** Only en (4 PDFs) and de (Reference) |
| Textures | `Localisation_ru.txt` absent | — | Texture names are not translated |
| Syllabification Dictionaries | no Russian.ssd | — | Russian lyrics are not hyphenated automatically (inferred) |

**House styles: the 4 translated names (exact ru names; the en pairing is inferred from meaning):**

| en | ru | Note |
|---|---|---|
| Jazz Reprise.lib | Джазовая реприза.lib | The font name "Reprise" was translated as the musical word "реприза" (a translation slip) |
| Keyboard Reprise.lib | Реприза клавишных.lib | same |
| Lead sheet Reprise.lib | Реприза основной партии.lib | same |
| Standard Reprise.lib | Обычная реприза.lib | same |

The other 18 house-style names are identical in ru: Handwritten, Jazz Inkpen2, Jazz Opus (Times), Keyboard Helsinki (Georgia), Keyboard Inkpen2, Keyboard Opus (Arial), Keyboard Opus (Georgia), Keyboard Opus (Times), Larger notes Opus (Times), Lead sheet Inkpen2, Lead sheet Opus (Times), Moderna, Podium, Standard Helsinki (Georgia), Standard Inkpen2, Standard Opus (Arial), Standard Opus (Georgia), Standard Opus (Times). By contrast, zh translates the style-type word in every name (主音页, 标准, 爵士, 较大音符, 键盘) and "Reprise" as 再现部; de, es, fr, it, ja and pt keep all English names.

**Keyboard shortcut sets:**

| en | ru |
|---|---|
| Notebook (laptop) shortcuts.sfs | Сочетания клавиш для ноутбука.SFS |
| School features.SFS | Компоненты для учебного заведения.SFS |

**Manuscript paper categories (folder names exact; pairing by file count and meaning):**

| en folder | ru folder | Files |
|---|---|---|
| Band | Ансамбль | 6 |
| Chamber Groups | Камерные ансамбли | 11 |
| Choral and Song | Хоралы и песни | 13 |
| Handbells | Колокольчики | 2 |
| Jazz | Джаз | 6 |
| Latin | Латино | 2 |
| Marching Band and Percussion | Брасс-бенд и ударные | 8 |
| Orchestral | Оркестр | 6 |
| Orff Instruments | Инструменты Орфа | 3 |
| Rock and Pop | Рок и поп | 2 |
| Solo Instruments | Сольные инструменты | 12 |
| (top level) | (top level) | 5 |

**Every manuscript paper, en → ru.** The ru names are exact; the pairing is inferred from meaning. Rows marked "?" are uncertain because the translation does not match the English directly.

| en | ru |
|---|---|
| Blank.sib | Пустой документ.sib |
| Treble staff.sib | Нотоносцы со скрипичным ключом.sib |
| Bass staff.sib | Нотоносец с басовым ключом.sib |
| Lead sheet.sib | Lead sheet.sib (untranslated) |
| Piano.sib | Piano.sib (untranslated) |
| Band/Brass band | Ансамбль/Духовой ансамбль |
| Band/Concert band | Ансамбль/Концертный ансамбль |
| Band/Concert band, small | Ансамбль/Концертный ансамбль, небольшой |
| Band/School band 6-8 | Ансамбль/Школьный оркестр 6-8 |
| Band/School band 9-12 | Ансамбль/Школьный оркестр 9-12 |
| Band/School band K-5 | Ансамбль/Школьный оркестр К-5 |
| Chamber Groups/Brass choir | Камерные ансамбли/Группа медных духовых |
| Chamber Groups/Brass quartet | Камерные ансамбли/Духовой квартет |
| Chamber Groups/Brass quintet | Камерные ансамбли/Духовой квинтет |
| Chamber Groups/Brass trio | Камерные ансамбли/Духовое трио |
| Chamber Groups/Saxophone quartet | Камерные ансамбли/Саксофонный квартет |
| Chamber Groups/String quartet | Камерные ансамбли/Струнный квартет |
| Chamber Groups/String trio | Камерные ансамбли/Струнное трио |
| Chamber Groups/Wind quartet | Камерные ансамбли/Квартет деревянных духовых |
| Chamber Groups/Wind quintet | Камерные ансамбли/Квинтет деревянных духовых |
| Chamber Groups/Woodwind choir | Камерные ансамбли/Группа деревянных духовых |
| Chamber Groups/Woodwind trio | Камерные ансамбли/Трио деревянных духовых |
| Choral and Song/Choir SATB | Хоралы и песни/Хор SATB |
| Choral and Song/Choir SATB + organ | Хоралы и песни/Хор SATB + орган |
| Choral and Song/Choir SATB + piano | Хоралы и песни/Хор SATB + фортепиано |
| Choral and Song/Choir SSA | Хоралы и песни/Хор SSA |
| Choral and Song/Choir SSA + piano | Хоралы и песни/Хор SSA + фортепиано |
| Choral and Song/Choir TTBB | Хоралы и песни/Хор TTBB |
| Choral and Song/Choir TTBB + piano | Хоралы и песни/Хор TTBB + фортепиано |
| Choral and Song/Choir barbershop | Хоралы и песни/Хор «барбершоп» |
| Choral and Song/Choir reduction | Хоралы и песни/Сокращенный состав хора |
| Choral and Song/Choir reduction + organ | Хоралы и песни/Сокращенный состав хора + орган |
| Choral and Song/Hymn | Хоралы и песни/Гимн |
| Choral and Song/Voice + keyboard | Хоралы и песни/Голос + клавишные |
| Choral and Song/Voice, Guitar, Piano | Хоралы и песни/Voice, Guitar, Piano (untranslated) |
| Handbells/Handbells (1 staff) | Колокольчики/Колокольчики (1 нотоносец) |
| Handbells/Handbells (2 staves) | Колокольчики/Колокольчики (2 нотоносца) |
| Jazz/Big band | Джаз/Биг-бенд |
| Jazz/Chamber Jazz Septet | Джаз/Chamber Jazz Septet (untranslated) |
| Jazz/Jazz combo, 2 horns | Джаз/Джазовый ансабль, 2 трубы ("horns" rendered as трубы = trumpets; "ансабль" is a typo for ансамбль) |
| Jazz/Jazz combo, 3 horns | Джаз/Джазовый ансабль, 3 трубы |
| Jazz/Jazz combo, 4 horns | Джаз/Джазовый ансабль, 4 трубы |
| Jazz/Jazz quartet | Джаз/Джазовый квартет |
| Latin/Mariachi band | Латино/Ансамбль мариачи |
| Latin/Salsa band | Латино/Сальса-ансамбль |
| Marching Band and Percussion/Marching band 1 | Брасс-бенд и ударные/Брасс-бенд 1 |
| Marching Band and Percussion/Marching band 2 | Брасс-бенд и ударные/Брасс-бенд 2 |
| Marching Band and Percussion/Military band | Брасс-бенд и ударные/Военный оркестр |
| Marching Band and Percussion/Percussion corps 1 | Брасс-бенд и ударные/Группа ударных 1 |
| Marching Band and Percussion/Percussion corps 2 | Брасс-бенд и ударные/Группа ударных 2 |
| Marching Band and Percussion/Drum corps, percussion | Брасс-бенд и ударные/Группа ударных, перкуссия |
| Marching Band and Percussion/Drum corps, battery | Брасс-бенд и ударные/Группа ударных, тарелки ? |
| Marching Band and Percussion/Drum corps, brass | Брасс-бенд и ударные/Группа ударных ? |
| Orchestral/Orchestra, Classical | Оркестр/Классический оркестр |
| Orchestral/Orchestra, Romantic | Оркестр/Романтический оркестр |
| Orchestral/Orchestra, concert | Оркестр/Концертный оркестр |
| Orchestral/Orchestra, film | Оркестр/Кинематографический оркестр |
| Orchestral/Orchestra, modern | Оркестр/Современный оркестр |
| Orchestral/String orchestra | Оркестр/Струнный оркестр |
| Orff Instruments/Orff body percussion | Инструменты Орфа/Ударные Орфа |
| Orff Instruments/Orff classroom 1 | Инструменты Орфа/Класс Орфа 1 |
| Orff Instruments/Orff classroom 2 | Инструменты Орфа/Класс Орфа 2 |
| Rock and Pop/Pop group | Рок и поп/Поп-группа |
| Rock and Pop/R & B band | Рок и поп/Ансамбль R&B |
| Solo Instruments/Guitar | Сольные инструменты/Гитара |
| Solo Instruments/Guitar + tab | Сольные инструменты/Гитара + табулатура |
| Solo Instruments/Guitar tab | Сольные инструменты/Гитарная табулатура |
| Solo Instruments/Lute tablature | Сольные инструменты/Лютневая табулатура |
| Solo Instruments/Accordion, Cello, Cowbell, Harp, Marimba, Organ, Ukulele, Violin (8 files) | the same 8 English names (untranslated) |

(All names end in `.sib`.)

**Plug-in categories (exact; pairing by identical file names inside, from `../plugins/plugins.json`):**

| en | ru |
|---|---|
| Accidentals | Знаки альтерации |
| Analysis | Анализ |
| Batch Processing | Пакетная обработка |
| Chord Symbols | Обозначения аккордов |
| Composing Tools | Инструменты композитора |
| Notes and Rests | Ноты и паузы |
| Other | Другое |
| Playback | Воспроизведение |
| Proof-reading | Правка |
| Simplify Notation | Упростить нотацию |
| Text | Текст |
| Transformations | Преобразования |
| Tuplets | Туплеты |

**For Piano Trainer's ru locale:**
- The terms Avid uses can serve as a glossary: нотоносец (staff), скрипичный / басовый ключ (treble/bass clef), табулатура, знаки альтерации (accidentals), туплеты (tuplets), обозначения аккордов (chord symbols), ноты и паузы (notes and rests), воспроизведение (playback), сочетания клавиш (keyboard shortcuts).
- Avoid its slips: font names translated as words ("реприза"), "ансабль", horns → трубы.
- Avid ships no Russian manuals, Ideas, textures, colour presets or hyphenation, so the bar for a fully Russian app is low.

## 6. Fonts in `/Library/Fonts` installed by Sibelius (exact, from each font's OpenType `name` table)

Of the 42 files, 37 are proprietary Avid fonts (Opus 17, Reprise 10, Inkpen2 6, Helsinki 4). None has a licence record (name ID 13), and their copyright lines read "Avid Technology … All rights reserved". **None may be reused or redistributed**; Piano Trainer uses Bravura/Leland via Verovio. The 5 Quicksand files are SIL OFL 1.1. They could be reused under the OFL's terms (keep the licence text and copyright; don't sell the font alone; Reserved Font Name "Quicksand" for modified versions), but Quicksand is also on Google Fonts.

| File | Bytes | Family | Version | Copyright (name ID 0) | Designer | Licence (name ID 13) | Reusable |
|---|---|---|---|---|---|---|---|
| OpusBigTimeStd.otf | 3032 | Opus Big Time Std | Version 1.40 | Copyright © 2011 Avid Technology Inc.. All rights reserved. | Daniel Spreadbury | none (no licence record) | **No** (proprietary Avid font) |
| OpusChordsSansCondensedStd.otf | 18848 | Opus Chords Sans Condensed Std | Version 6.90 | Copyright © Avid Technology, Inc. 1987-2011 | — | none (no licence record) | **No** (proprietary Avid font) |
| OpusChordsSansStd.otf | 16908 | Opus Chords Sans Std | Version 6.90 | Copyright © Avid Technology, Inc. 1987-2011 | — | none (no licence record) | **No** (proprietary Avid font) |
| OpusChordsStd.otf | 20908 | Opus Chords Std | Version 6.90 | Copyright © Avid Technology, Inc. 1987-2011 | Andrew Davis and Jonathan Finn | none (no licence record) | **No** (proprietary Avid font) |
| OpusFiguredBassExtrasStd.otf | 3532 | Opus Figured Bass Extras Std | Version 6.90 | Copyright © Avid Technology, Inc. 1987-2011 | Tage Mellgren | none (no licence record) | **No** (proprietary Avid font) |
| OpusFiguredBassStd.otf | 9604 | Opus Figured Bass Std | Version 6.92 | Copyright © Avid Technology, Inc. 1987-2011 | Tage Mellgren | none (no licence record) | **No** (proprietary Avid font) |
| OpusFunctionSymbolsStd.otf | 6168 | Opus Function Symbols Std | Version 6.90 | Copyright © Avid Technology, Inc. 2009-2011 | — | none (no licence record) | **No** (proprietary Avid font) |
| OpusMetronomeStd.otf | 4672 | Opus Metronome Std | Version 6.90 | Copyright © Avid Technology, Inc. 1987-2011 | Andrew Davis and Jonathan Finn | none (no licence record) | **No** (proprietary Avid font) |
| OpusNoteNamesStd.otf | 11676 | Opus Note Names Std | Version 6.90 | Copyright © Avid Technology, Inc. 2009-2011 | — | none (no licence record) | **No** (proprietary Avid font) |
| OpusOrnamentsStd.otf | 6384 | Opus Ornaments Std | Version 6.90 | Copyright © Avid Technology, Inc. 1987-2011 | Tage Mellgren | none (no licence record) | **No** (proprietary Avid font) |
| OpusPercussionStd.otf | 18736 | Opus Percussion Std | Version 6.90 | Copyright © Avid Technology, Inc. 1987-2011 | Andrew Davis and Jonathan Finn | none (no licence record) | **No** (proprietary Avid font) |
| OpusPlainChordsStd.otf | 20232 | Opus PlainChords Std | Version 6.91 | Copyright © Avid Technology, Inc. 1987-2011 | Andrew Davis and Jonathan Finn | none (no licence record) | **No** (proprietary Avid font) |
| OpusRomanChordsStd.otf | 9732 | Opus Roman Chords Std | Version 6.90 | Copyright © Avid Technology, Inc. 1987-2011 | Andrew Davis | none (no licence record) | **No** (proprietary Avid font) |
| OpusSpecialExtraStd.otf | 14328 | Opus Special Extra Std | Version 6.90 | Copyright © Avid Technology, Inc. 1987-2011 | Tage Mellgren | none (no licence record) | **No** (proprietary Avid font) |
| OpusSpecialStd.otf | 20472 | Opus Special Std | Version 7.00 | Copyright © Avid Technology, Inc. 1987-2011 | Jonathan Finn | none (no licence record) | **No** (proprietary Avid font) |
| OpusStd.otf | 10356 | Opus Std | Version 6.91 | Copyright © Avid Technology, Inc. 1987-2011 | Jonathan Finn | none (no licence record) | **No** (proprietary Avid font) |
| OpusTextStd.otf | 10176 | Opus Text Std | Version 7.00 | Copyright © Avid Technology, Inc. 1987-2012 | Jonathan Finn | none (no licence record) | **No** (proprietary Avid font) |
| RepriseBigTimeStd.otf | 4364 | Reprise Big Time Std | Version 6.40 | Copyright © Avid Technology, Inc. 2007-2011 | Phil Knights | none (no licence record) | **No** (proprietary Avid font) |
| RepriseChordsStd.otf | 37012 | Reprise Chords Std | Version 6.90 | Copyright © Avid Technology, Inc. 2007-2011 | Phil Knights | none (no licence record) | **No** (proprietary Avid font) |
| RepriseMetronomeStd.otf | 5576 | Reprise Metronome Std | Version 6.90 | Copyright © Avid Technology, Inc. 2007-2011 | Phil Knights | none (no licence record) | **No** (proprietary Avid font) |
| RepriseRehearsalStd.otf | 15924 | Reprise Rehearsal Std | Version 6.90 | Copyright © Avid Technology, Inc. 2007-2011 | Phil Knights | none (no licence record) | **No** (proprietary Avid font) |
| RepriseScriptStd.otf | 31604 | Reprise Script Std | Version 6.90 | Copyright © Avid Technology, Inc. 2007-2011 | Phil Knights | none (no licence record) | **No** (proprietary Avid font) |
| RepriseSpecialStd.otf | 29704 | Reprise Special Std | Version 6.90 | Copyright © Avid Technology, Inc. 2007-2011 | Phil Knights | none (no licence record) | **No** (proprietary Avid font) |
| RepriseStampStd.otf | 142824 | Reprise Stamp Std | Version 6.90 | Copyright © Avid Technology, Inc. 2007-2011 | Phil Knights | none (no licence record) | **No** (proprietary Avid font) |
| RepriseStd.otf | 14656 | Reprise Std | Version 6.92 | Copyright © Avid Technology, Inc. 2007-2011 | Phil Knights | none (no licence record) | **No** (proprietary Avid font) |
| RepriseTextStd.otf | 13612 | Reprise Text Std | Version 6.90 | Copyright © Avid Technology, Inc., 2007-2011 | Phil Knights | none (no licence record) | **No** (proprietary Avid font) |
| RepriseTitleStd.otf | 434664 | Reprise Title Std | Version 6.90 | Copyright © Avid Technology, Inc. 2007-2011 | Phil Knights | none (no licence record) | **No** (proprietary Avid font) |
| Inkpen2ChordsStd.otf | 26300 | Inkpen2 Chords Std | Version 6.90 | Copyright © Avid Technology, Inc. 1987-2010 | Andrew Davis, Jonathan Finn | none (no licence record) | **No** (proprietary Avid font) |
| Inkpen2MetronomeStd.otf | 5128 | Inkpen2 Metronome Std | Version 6.90 | Copyright © Avid Technology, Inc. 1987-2011 | Andrew Davis | none (no licence record) | **No** (proprietary Avid font) |
| Inkpen2ScriptStd.otf | 24564 | Inkpen2 Script Std | Version 6.90 | Copyright © Avid Technology, Inc. 1987-2011 | Andrew Davis | none (no licence record) | **No** (proprietary Avid font) |
| Inkpen2SpecialStd.otf | 26120 | Inkpen2 Special Std | Version 6.91 | Copyright © Avid Technology, Inc. 1987-2011 | Andrew Davis, Jonathan Finn | none (no licence record) | **No** (proprietary Avid font) |
| Inkpen2Std.otf | 13684 | Inkpen2 Std | Version 6.93 | Copyright © Avid Technology, Inc. 1987-2012 | Andrew Davis, Jonathan Finn | none (no licence record) | **No** (proprietary Avid font) |
| Inkpen2TextStd.otf | 12080 | Inkpen2 Text Std | Version 6.90 | Copyright © Avid Technology, Inc. 1987-2011 | Andrew Davis, Jonathan Finn | none (no licence record) | **No** (proprietary Avid font) |
| HelsinkiMetronomeStd.otf | 4740 | Helsinki Metronome Std | Version 6.90 | Copyright © Avid Technology, Inc. 1987-2011 | Andrew Davis | none (no licence record) | **No** (proprietary Avid font) |
| HelsinkiSpecialStd.otf | 20900 | Helsinki Special Std | Version 6.90 | Copyright © Avid Technology, Inc.1987-2011 | Andrew Davis | none (no licence record) | **No** (proprietary Avid font) |
| HelsinkiStd.otf | 10856 | Helsinki Std | Version 6.91 | Copyright © Avid Technology, Inc. 2007-2011 | Andrew Davis | none (no licence record) | **No** (proprietary Avid font) |
| HelsinkiTextStd.otf | 10508 | Helsinki Text Std | Version 6.90 | Copyright © Avid Technology, Inc. 1987-2011 | Andrew Davis | none (no licence record) | **No** (proprietary Avid font) |
| Quicksand-Bold.ttf | 78596 | Quicksand | Version 3.006 | Copyright 2019 The Quicksand Project Authors (https://github.com/andrew-paglinawan/QuicksandFamily.git), with Reserved Font Name "Quicksand" | Andrew Paglinawan | SIL OFL 1.1 | **Yes** (OFL 1.1; Reserved Font Name "Quicksand") |
| Quicksand-Light.ttf | 78660 | Quicksand Light | Version 3.006 | Copyright 2019 The Quicksand Project Authors (https://github.com/andrew-paglinawan/QuicksandFamily.git), with Reserved Font Name "Quicksand" | Andrew Paglinawan | SIL OFL 1.1 | **Yes** (OFL 1.1; Reserved Font Name "Quicksand") |
| Quicksand-Medium.ttf | 78948 | Quicksand Medium | Version 3.006 | Copyright 2019 The Quicksand Project Authors (https://github.com/andrew-paglinawan/QuicksandFamily.git), with Reserved Font Name "Quicksand" | Andrew Paglinawan | SIL OFL 1.1 | **Yes** (OFL 1.1; Reserved Font Name "Quicksand") |
| Quicksand-Regular.ttf | 78936 | Quicksand | Version 3.006 | Copyright 2019 The Quicksand Project Authors (https://github.com/andrew-paglinawan/QuicksandFamily.git), with Reserved Font Name "Quicksand" | Andrew Paglinawan | SIL OFL 1.1 | **Yes** (OFL 1.1; Reserved Font Name "Quicksand") |
| Quicksand-SemiBold.ttf | 78820 | Quicksand SemiBold | Version 3.006 | Copyright 2019 The Quicksand Project Authors (https://github.com/andrew-paglinawan/QuicksandFamily.git), with Reserved Font Name "Quicksand" | Andrew Paglinawan | SIL OFL 1.1 | **Yes** (OFL 1.1; Reserved Font Name "Quicksand") |

## 7. `/Library/Application Support/Avid/Sibelius/` (machine-wide)

| Path | Size (bytes) | Format | What it is |
|---|---|---|---|
| `_manuscript/ACr2` | 604 | opaque data (`file`: data; looks encrypted) | Probably plug-in entitlement or access data (inferred). Not readable |
| `_manuscript/Plugins_v2` | 668 | opaque data | Same |

Sibelius also has sibling folders under `/Library/Application Support/Avid/` (AvidLink, Common, CustomDataAppMan, GrooveCell, Licenses, PlayCell). These belong to Avid Link and licensing and were not inspected.

## 8. Per-user folder `~/Library/Application Support/Avid/Sibelius/` (names only, contents not read)

AutoSave, Graphic Files, Ideas, Manuscript Paper, ManuscriptPaperThumbnails, MissingFontReplacements.xml, Playback Configurations (one file: `General MIDI (basic).xml`), PlaybackConfig.xml, PlogueEngine, PluginWindowPos.xml. Preferences are stored in `~/Library/Preferences/com.avid.sibelius.plist`; see `../preferences/`.

## 9. Feature flags compiled into `MacOS/Sibelius` (exact strings; 121 flags)

These are the flag paths and descriptions read by the FTF feature-toggle framework (§4). Their default states could not be recovered statically. The audio, AI and MIDI flags are discussed in `../playback-and-midi/AUDIO_ASSETS.md` §5–6.

| # | Flag | Description (binary string) |
|---|---|---|
| 1 | `/Sibelius/Application/ADueSoundIDSupport` | Enables 'a due' soundID parsing |
| 2 | `/Sibelius/Application/AnalyticsSDKDevMode` | Configures AnalyticsSDK with shorter timer delays for quicker analytics event lifecycle. Useful for development. |
| 3 | `/Sibelius/Application/AnnotateWhileLocked` | Controls support for Annotation, Comments and Highlighting on scores in Review Mode |
| 4 | `/Sibelius/Application/AppearancePreferencesDialog` | Show the 'Apearance' Preferences Dialog. |
| 5 | `/Sibelius/Application/ArrangeTechniqueCancellation` | Turns on a limited number of restorative technique markings during arrange |
| 6 | `/Sibelius/Application/ArrangeWithTuplets` | Activate logic to properly arrange with tuplets |
| 7 | `/Sibelius/Application/AutoRespaceControl` | Exposes the ability to inhibit automatic respacing after each transaction |
| 8 | `/Sibelius/Application/AvoidCrossStaffBeamCornersRule` | Enable the visibility of the engraving rule to avoid cross-staff beam corners. |
| 9 | `/Sibelius/Application/CloudSharingPartsAndSubsets` | Enables the Allow Parts & Subsets toggle in the Cloud Sharing dashboard. |
| 10 | `/Sibelius/Application/CopyMIDIAndSib` | Overloads the copy command by also copying midi data to the clipboard |
| 11 | `/Sibelius/Application/CopyPasteMIDI` | Unlocks commands to copy & paste MIDI data to the system clipboard |
| 12 | `/Sibelius/Application/CrepeliusPitchDetection` | Allows the pitch-detection model (CrepeLius) to run for audio note entry |
| 13 | `/Sibelius/Application/CrossStaffAccidentalsRules` | Enable the visibility of the engraving rules for cross-staff accidentals |
| 14 | `/Sibelius/Application/CrossStaffTiesRules` | Toggles the visibility of the engraving rule for cross-staff ties. |
| 15 | `/Sibelius/Application/CrossStaffVoiceRules` | Toggles the visibility of the engraving rule for voice position rules to apply to cross-staff notes. |
| 16 | `/Sibelius/Application/DisableSustainInLVDefinitionsFromPbDict` | Disable sustain in LV definitions from the playback dictionary |
| 17 | `/Sibelius/Application/DisableThickTripleDottedBarlines` | Deactivates the thick, dotted and triple special barlines |
| 18 | `/Sibelius/Application/DraggableSingleTremolo` | Enables dragging single-note tremolo (and Z-stem buzz) strokes vertically to set a custom offset. |
| 19 | `/Sibelius/Application/DynamicGuitarStaves` | Activates the command for dynamic guitar staves |
| 20 | `/Sibelius/Application/DynamicMarkingsSubstitution` | Activates the automatic font substitution for dynamic markings |
| 21 | `/Sibelius/Application/DynamicStaves` | Activates the commands for dynamic staves (any instrument) |
| 22 | `/Sibelius/Application/DynamicStavesGroupIndicator` | Draws the dynamic staves group indicators |
| 23 | `/Sibelius/Application/DynamicStavesRibbonUI` | Activates the Ribbon UI for dynamic staves |
| 24 | `/Sibelius/Application/DynamicTiersShowDisabledRibbonControls` | Show all Ribbon controls in First and Artist, and with a disabled *appearance only* if unavailable in current tier |
| 25 | `/Sibelius/Application/EmbeddedTemplates` | Use internally embedded template papers instead of legacy manuscript paper files |
| 26 | `/Sibelius/Application/EnableAccessibilitySettings` | Enable the Accessibility preferences dialog |
| 27 | `/Sibelius/Application/EnableAutoOptimize` | Enable the Auto-Optimize (automatic intra-stave dodge) feature |
| 28 | `/Sibelius/Application/EnableBackstageImport` | Enable the 'Import' option in the backstage menu |
| 29 | `/Sibelius/Application/EnableCustomColorPreset` | Enable the Color Preset options in Accessibility preferences |
| 30 | `/Sibelius/Application/EnableEnhancedLassoSelection` | Enables adding length of last selected note in lasso selection |
| 31 | `/Sibelius/Application/EnableFullScreenWorkarounds` | Re-enable workarounds in past versions that were introduced to avoid crashes with full screen on mac. |
| 32 | `/Sibelius/Application/EnableLVTies` | Enable the ability to use LV ties |
| 33 | `/Sibelius/Application/EnableLoopMode` | Enables loop mode |
| 34 | `/Sibelius/Application/EnableMappedSibImport` | BackStageImportContentDriver |
| 35 | `/Sibelius/Application/EnableMetronomeMarksRounding` | Enable option to round metronome marks |
| 36 | `/Sibelius/Application/EnableNewStaveFocus` | Enables the dropdown UI for the Focus On Staves feature |
| 37 | `/Sibelius/Application/EnablePlaybackDataExport` | Enables Playback Data Export (per-stave JSON export + debounced auto-export trigger) for playback-data consumers such as CantAI. When off, the auto-export trigger is never constructed, so users without a PlaybackDataExport sound set incur no per-edit / per-view-switch overhead. |
| 38 | `/Sibelius/Application/EnableStepTimePlayback` | Enables step-time playback |
| 39 | `/Sibelius/Application/EnableSysObjectNavigation` | Allow navigating system objects on the score with keyboard commands |
| 40 | `/Sibelius/Application/EnableTieStyles` | Enable the ability to change tie styles |
| 41 | `/Sibelius/Application/EnableTiesIntoNotes` | Enable the ability to add native lhs ties to any note |
| 42 | `/Sibelius/Application/FillBetweenNotes` | Allow command to fill a scale in between two notes |
| 43 | `/Sibelius/Application/FixFilteredUnisonAccidentals` | Ensure we show accidentals on unisons even when there's a filter present |
| 44 | `/Sibelius/Application/ForcedReviewModeEnable` | Force review mode on for scores too large for current tier of Sibelius |
| 45 | `/Sibelius/Application/GlobalTieHeightRule` | Enables the global tie height engravement rule. |
| 46 | `/Sibelius/Application/HarmonyAsAServiceCtrlK` | Allows the harmony service to operate when running Ctrl+K on a ranged selection |
| 47 | `/Sibelius/Application/HideBarRestsCrossStaffRule` | Enables the visibility of the engraving to hide bar rests in cross-staff passages |
| 48 | `/Sibelius/Application/HideIndividualNotes` | Allows individual notes to be hidden |
| 49 | `/Sibelius/Application/HybridKeypad` | Mobelius keypad on Desktop |
| 50 | `/Sibelius/Application/KeypadCustomArticulations` | Display custom articulation symbols in keypad buttons |
| 51 | `/Sibelius/Application/KeypadSwipeNoteInput` | Implements the ability to click and drag the keypad to place notes |
| 52 | `/Sibelius/Application/LegacyKeypad` | Enable legacy keypad |
| 53 | `/Sibelius/Application/LegacyLoadRepairRespace` | Enables an unconditional call to TestAndFixSpacingProblems when loading files |
| 54 | `/Sibelius/Application/MakeIntoPart` | Implements the ability to create new part from selection |
| 55 | `/Sibelius/Application/MakeIntoScoreSubset` | Implements the ability to create new Score Subset from selection |
| 56 | `/Sibelius/Application/ManuscriptExecute` | Allows ManuScript to run any command in the SibeliusCommandGallery |
| 57 | `/Sibelius/Application/ManuscriptExecuteStyleCommands` | Allows ManuScript Execute to run any Style command and adds all of the Style Commands to the CommandGallery |
| 58 | `/Sibelius/Application/MelodicAIUX` | Unlocks sandbox commands for generative AI melody features |
| 59 | `/Sibelius/Application/MidiMapping` | Allows midi tracks to mapped onto Sibelius Staves |
| 60 | `/Sibelius/Application/MobileAutoSave` | Adds the Auto-Save toggle to Mobile Sibelius |
| 61 | `/Sibelius/Application/MobileDebugCrash` | Adds a menu option that executes the Crash manuscript command, for testing crash reporting |
| 62 | `/Sibelius/Application/MobilePlayOptions` | Enable mobile play options |
| 63 | `/Sibelius/Application/MobilePlayOptionsShowOnlyImplemented` | Show Only Implemented Features of the mobile play options |
| 64 | `/Sibelius/Application/MobileScoreParts` | Implements the ability to display score and parts in mobile menu |
| 65 | `/Sibelius/Application/MobileTranspose` | Adds the Transpose dialog to Mobile Sibelius |
| 66 | `/Sibelius/Application/NestedTupletsCopyParent` | Copies the parent of nested tuplets on copy operations |
| 67 | `/Sibelius/Application/NewBarSpacingManuscriptCommand` | Allow new Bar spacing manuscript command |
| 68 | `/Sibelius/Application/NewStyleCommandEnableDisable` | Selects refactored implementation of commands enablind/disabling during playback, plugin, read-only, etc. |
| 69 | `/Sibelius/Application/NoteMovingFix` | Enables the fix that ensures the up/down keys always move notes when they are in a multi-item selection |
| 70 | `/Sibelius/Application/NotePerformerExportAudioTrim` | When exporting audio with a playback configuration using NotePerformer, trim one second at the start to compensate the one-second NotePerformer playback delay |
| 71 | `/Sibelius/Application/NoteTrackFilters` | Allow note track filters to be created from the UI |
| 72 | `/Sibelius/Application/OnDeviceAppleReceiptValidation` | Validates Apple Store receipts on the device rather than through the web service |
| 73 | `/Sibelius/Application/OverrideViewOptions` | Implements the ability to override the view option base on the current modeotes |
| 74 | `/Sibelius/Application/PercussionDrag` | Implements the percussion stave drag gestures for note input |
| 75 | `/Sibelius/Application/PitchRecognitionFlexi` | Allows the pitch-recognition AI to be used for flexi-time input |
| 76 | `/Sibelius/Application/PitchRecognitionFlexiExportTrainingData` | Allows the pitch-recognition AI to export training data |
| 77 | `/Sibelius/Application/PreserveCustomBeamingInArrange` | (no description: the adjacent string is unrelated) |
| 78 | `/Sibelius/Application/RePitchGraceNotes` | Allows grace notes to be re-pitched |
| 79 | `/Sibelius/Application/RedoLastCommand` | Redo triggers last command when redo stack is empty |
| 80 | `/Sibelius/Application/RefingerNegativeFrets` | Refinger strategy that avoids negative frets (i.e. Question Marks) |
| 81 | `/Sibelius/Application/RehearsalMarkValidation` | Performs input validation when restarting Rehearsal Mark sequences. |
| 82 | `/Sibelius/Application/RemoveScalingForFixedHeightText` | Removes staff size scaling while preserving cue and grace note size for fixed height text items. |
| 83 | `/Sibelius/Application/ResetRibbonNavigationRowIndexWhenSwitchingPage` | Reset the current row index when switching page. |
| 84 | `/Sibelius/Application/ResetVStavesToScoreDesign` | Allows linked Vstaves to be reset when the source is being reset to score design |
| 85 | `/Sibelius/Application/ResizableKeypad` | Allow (new) keypad to be resized |
| 86 | `/Sibelius/Application/RevertRibbonDrawDelay` | Revert to legacy 250ms delay during some Ribbon redraws |
| 87 | `/Sibelius/Application/SelectSimilar` | Expose 4 the Select Similar Items commands |
| 88 | `/Sibelius/Application/SharedUserID` | Enables the Shared User ID (Y_b) resolution for analytics in Desktop and Mobile |
| 89 | `/Sibelius/Application/ShowBackstageAvidLinkMenu` | Show the Avid Link Menu in the Backstage |
| 90 | `/Sibelius/Application/ShowScoreStarterInUltimate` | Allows the ScoreStarter tab to be shown in Sibelius Ultimate |
| 91 | `/Sibelius/Application/ShowStatusBarPreferences` | Shows the pane in the Preferences dialog for customizing the Sibelius status bar. |
| 92 | `/Sibelius/Application/ShowTrackFilterInInspector` | Show the track filter section in the Inspector |
| 93 | `/Sibelius/Application/SibeliusSearch` | Adds non-ribbon commands to the former Find in Ribbon search feature |
| 94 | `/Sibelius/Application/SkipEraseBackgroundInGalleryPreview` | When drawing a StyledString with Erase Background set in galleries, skip drawing the custom background. |
| 95 | `/Sibelius/Application/StaffNames` | Individual staff names alongside instrument names |
| 96 | `/Sibelius/Application/StartingFret` | Enables the starting fret property for tabbed instruments. |
| 97 | `/Sibelius/Application/StatusBarTierMenu` | Displays a pop-up menu for switching Sibelius tiers dynamically |
| 98 | `/Sibelius/Application/TextStyleRepeatUntilNextSectionEnd` | Implements the ability of system text style to Repeat until next section end |
| 99 | `/Sibelius/Application/TextWildscardsAssignments` | Implements the ability to assign the wildcards within text |
| 100 | `/Sibelius/Application/TieredFeaturesManagement` | Enables tiered feature management (max shared scores enforcement, etc.) in the Cloud Sharing dashboard. |
| 101 | `/Sibelius/Application/TrackFilters` | Implements the ability to create track filters in the score, which can dynamically hide musical data |
| 102 | `/Sibelius/Application/TreatCreateBarsAsInView` | Treats creating bars as score being in view (suppressing Selection Offscreen dialog) |
| 103 | `/Sibelius/Application/TrimBar` | Activates the Trim Selection to Irregular Bar command |
| 104 | `/Sibelius/Application/UnlinkDynamicStave` | Allow command to unlink a selected VStave from its source |
| 105 | `/Sibelius/Application/UseAnalyticsSDK` | Enables analytics tracking. |
| 106 | `/Sibelius/Application/UseDedicatedTierlimitationDialog` | Show the dedicated TierLimitationDialog when tier limitation is triggered. |
| 107 | `/Sibelius/Application/VSTPlayPosFix` | Outputs the actual position of the playback cursor rather then our internal playback position counter |
| 108 | `/Sibelius/Application/ZappaDesktopSupport` | Desktop improvements that also support Zappa |
| 109 | `/Sibelius/BugFixes/SCRC-13102` | (no description: the adjacent string is unrelated) |
| 110 | `/Sibelius/BugFixes/SCRC-13228` | (no description: the adjacent string is unrelated) |
| 111 | `/Sibelius/BugFixes/SCRC-7082` | (no description: the adjacent string is unrelated) |
| 112 | `/Sibelius/Dashboard/BypassAvidLink` | (no description: the adjacent string is unrelated) |
| 113 | `/Sibelius/Licensing/DirectLogin` | Controls direct login, activation wizard, etc. |
| 114 | `/Sibelius/Licensing/LaunchLinkAutomatically` | Will launch AvidLink if activation about to expire. |
| 115 | `/Sibelius/Licensing/LegacyAuthStack` | When true, uses my.avid for  authentication |
| 116 | `/Sibelius/RemoteControl/ExecuteCommand` | Allow commands to be sent over websocket connection |
| 117 | `/Sibelius/RemoteControl/ExecuteManuScript` | Allow execution of arbitrary ManuScript |
| 118 | `/Sibelius/RemoteControl/InvokePlugin` | Allow ManuScript plugins to be called over websocket connection |
| 119 | `/Sibelius/RemoteControl/SecureWebSocket` | Use secure websockets |
| 120 | `/Sibelius/RemoteControl/SkipHandshake` | Do not require initial connection message |
| 121 | `/Sibelius/RemoteControl/UserPreferencesUI` | Show Conductor user prefs on Input Devices page |
