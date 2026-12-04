# Sibelius 26.8 - bundled plug-ins and ManuScript

Source: Avid Sibelius 26.8.0.12116 (`/Applications/Sibelius.app`), static analysis only. Plug-in metadata comes from
`Contents/Resources/en.lproj/Plugins/<category>/*.plg` (141 files, ManuScript text, UTF-16 big-endian) and the Russian copies in
`ru.lproj/Plugins`. Behaviour descriptions are own paraphrases of the Reference manual ("Reference p.N", N = PDF page marker;
printed page = N - 56). ManuScript facts cite "ManuScript p.N" (PDF page marker; printed page = N - 12).
Machine-readable data: [plugins.json](plugins.json). No plug-in code is reproduced here (Avid copyright; only names/descriptions).

Tags: **exact** = read from the `.plg` file or manual; **inferred** = deduced (stated where).

## 0. How plug-ins are organised (exact unless noted)

| Fact | Value | Source |
|---|---|---|
| Edition | Plug-ins are a Sibelius Ultimate feature; the manual says "nearly 150" are bundled | Reference p.176 |
| Bundled files (en) | 141 `.plg` in 13 category folders, plus `Language_Code` (contains `en`), `Opus Note Names.lib`, `Playback/Automation Presets.txt` | bundle listing |
| Other localisations shipping plug-in folders | de, es, fr, it, ja, pt, ru, zh (141 `.plg` each; folder names translated, file names identical; de/es/fr/it/ja/zh also ship `Finale guitar frames.txt`) | bundle listing |
| File format | `.plg` = ManuScript source text, UTF-16 BE; one top-level `{ ... }` block of `Name "value"` entries: methods are strings starting `"(params) {`, dialogs are `Name "Dialog"` blocks, everything else is a string data variable | `.plg` files |
| Menu registration | `Initialize` method calls `AddToPluginsMenu(<menu-name data var>, "Run")`; 117 files use `_PluginMenuName`; Repitch/Rerhythm have the call commented out (hidden); 4 helper libraries have no menu entry | `.plg` files |
| Undo | Plug-in edits are undoable with Edit > Undo; plug-ins can have keyboard shortcuts | Reference p.176 |
| Menus | File > Plug-ins > Install Plug-ins (download from Avid site, choose Location category), Edit Plug-ins (move category to another ribbon tab, Unload, Reload, Delete, New, Edit), Show Plug-in Trace Window, ManuScript Language Reference | Reference p.176-179 |
| Ribbon placement | Home: Batch Processing, Other. Note Input: Accidentals, Composing Tools, Notes and Rests, Simplify Notation, Tuplets (Transformations subfolder -> Note Input > Transformations > More). Text: Chord Symbols, Text. Play: Playback. Review: Analysis, Proof-reading. New categories go to Home | Reference p.177-178 |
| Gallery search | Every Plug-ins gallery has a Search field (by name) | Reference p.287 |
| User plug-in folder (mac) | `~/Library/Application Support/Avid/Sibelius/Plugins/<category>/<name>.plg` (new/edited copies always saved here, never into the bundle) | ManuScript p.20 |
| Version guards | 59 plug-ins compare `Sibelius.ProgramVersion` to a constant and refuse to run on older versions (legacy 4-digit e.g. 5000 = 5.0, or new date style e.g. 20230200) | `.plg` files |
| Interpreter options | Many plug-ins enable `TreatSingleCharacterAsString` and `SupportHalfSemitonePitchValues` when `ProgramVersion > 20200600` | `.plg` files; ManuScript p.19, p.216 |

## 1. Counts per category

| Category (en folder) | Russian folder (ru.lproj) | Default ribbon tab (Reference p.177-178) | Plug-ins | With dialog | Not in manual (incl. libraries) |
|---|---|---|---|---|---|
| Accidentals | Знаки альтерации | Note Input | 6 | 2 | 0 |
| Analysis | Анализ | Review | 4 | 4 | 0 |
| Batch Processing | Пакетная обработка | Home | 14 | 12 | 3 |
| Chord Symbols | Обозначения аккордов | Text | 5 | 5 | 0 |
| Composing Tools | Инструменты композитора | Note Input | 10 | 9 | 0 |
| Notes and Rests | Ноты и паузы | Note Input | 11 | 10 | 0 |
| Other | Другое | Home | 18 | 15 | 4 |
| Playback | Воспроизведение | Play | 6 | 6 | 0 |
| Proof-reading | Правка | Review | 13 | 10 | 0 |
| Simplify Notation | Упростить нотацию | Note Input | 10 | 7 | 2 |
| Text | Текст | Text | 18 | 15 | 0 |
| Transformations | Преобразования | Note Input > Transformations > More | 18 | 9 | 2 |
| Tuplets | Туплеты | Note Input | 8 | 2 | 0 |
| **Total** | | | **141** | **106** | **11** |

## 2. Plug-ins by category

Columns: menu name (exact, from `.plg`), Russian menu name (exact, ru.lproj), file, what it does (own paraphrase; "(Not in manual ...)" = inferred), Reference page (marker; printed = marker - 56), dialog (D = has a plug-in dialog), min. Sibelius version guard (exact constant from `ProgramVersion <` check, if any).

### 2.1 Accidentals (6) - Note Input tab

| Menu name | Russian | File | What it does | Reference | D | Min ver |
|---|---|---|---|---|---|---|
| Add Accidentals to All Notes | Доавить знаки альтерации ко всем нотам | ForceAccidentals.plg | Forces an accidental (naturals included) before every note, even when implied by key or a tie; for atonal music. | p.377 |  |  |
| Add Accidentals to All Sharp and Flat Notes | Добавить знаки альтерации для всех нот с диезами и бемолями | AddAccsToAllSharpFlatNotes.plg | Shows an accidental on every sharp/flat note, even if repeated in the bar, unless already in the key signature. | p.377 |  |  |
| Add Ficta Above Note | Добавить фикту над нотой | AddFicta.plg | Turns selected accidentals into small editorial (musica ficta) accidentals placed above the note. | p.377 | D |  |
| Respell Flats as Sharps | Переименовать бемоли в диезы | RespellFlatsAsSharps.plg | Respells all flats in the selection enharmonically as sharps. | p.377 |  |  |
| Respell Sharps as Flats | Переименовать диезы в бемоли | RespellSharpsAsFlats.plg | Respells all sharps in the selection enharmonically as flats. | p.377 |  |  |
| Simplify Accidentals | Оптимизировать знаки альтерации | SimplifyAccidentals.plg | Respells accidentals to match the prevailing key signature, removing stray ones left after transposition/key changes. | p.377 | D |  |

### 2.2 Analysis (4) - Review tab

| Menu name | Russian | File | What it does | Reference | D | Min ver |
|---|---|---|---|---|---|---|
| Add Schenkerian Scale Degrees | Добавить звукоряд Шенкера | AddScaleDegrees.plg | Analyses a single-key passage and writes Schenkerian scale-degree numbers above or below the staff. | p.795 | D |  |
| Compare Staves | Сравнить нотоносцы | CompareStaves.plg | Compares two staves and highlights where they differ. | p.796 | D |  |
| Find Motive | Найти мотив | FindMotif.plg | Finds and highlights passages matching the selected motive by intervals and/or rhythm. | p.796 | D |  |
| Find Range | Найти диапазон | FindRange.plg | Reports lowest/highest note, average pitch and most frequent pitches (concert pitch) of a selection. | p.797 | D |  |

### 2.3 Batch Processing (14) - Home tab

| Menu name | Russian | File | What it does | Reference | D | Min ver |
|---|---|---|---|---|---|---|
| Calculate Statistics | Рассчитать статистику | CalculateStatistics.plg | Counts bars, staves, pages and other objects in a score or a folder of scores; can write a text report. | p.287 | D | 4020 |
| Convert Folder of MIDI Files | Преобразовать папку с файлами MIDI | ConvertMIDIs.plg | Imports every MIDI file in a folder and saves each as a .sib score. | p.288 |  |  |
| Convert Folder of MusicXML Files | Преобразовать папку с файлами MusicXML | ConvertXMLs.plg | Imports every MusicXML file in a folder and saves each as a .sib score. | p.288 |  |  |
| Convert Folder of Scores to Earlier Sibelius Version | Преобразовать партитуры в папке в более раннюю версию Sibelius | ConvertFolderToEarlierSibeliusVersion.plg | Saves every score in a folder in a format for an earlier Sibelius version. | p.288 (fuzzy (manual title "Convert Folder of Scores to Earlier Version")) | D | 7500 |
| Convert Folder of Scores to Graphics | Преобразовать партитуры в папке в графические файлы | ConvertFolderToGraphics.plg | Exports every score in a folder as graphics in a chosen format. | p.288 | D |  |
| Convert Folder of Scores to MIDI | Преобразовать партитуры в папке в MIDI | ConvertFolderToMIDI.plg | Exports every score in a folder as a Standard MIDI file with the same name. | p.288 | D | 6800 |
| Convert Folder of Scores to MusicXML | Преобразовать партитуры в папке в MusicXML | ConvertFolderToMusicXML.plg | (Not in manual; inferred from menu name) Exports every score in a folder as MusicXML. | not in manual | D | 6800 |
| Convert Folder of Scores to Web Pages | Преобразовать партитуры в папке в веб-страницы | SaveFolderAsWeb.plg | (Not in manual; inferred from menu name and plg help string) Saves every score in a folder as web pages. | not in manual | D |  |
| Export Each Instrument as MIDI | Экспортировать все инструменты в MIDI | ExportEachInstrumentAsMIDI.plg | Exports each instrument (or each selected one) as its own MIDI file, e.g. for a DAW. | p.288 | D | 6100 |
| Export Each Staff as Audio | Экспортировать все нотоносцы как аудиофайлы | ExportEachStaffAsAudio.plg | Exports each staff (or each selected one) as a separate audio file (stems). | p.288 | D | 6000 |
| Export Folder of Scores As PDF | Экспортировать папку с партитурами в PDF | ExportFolderAsPDF.plg | (Not in manual; inferred from menu name) Exports every score in a folder as PDF. | not in manual | D | 7100 |
| Import House Style into Folder of Scores | Импортировать внутренний стиль в папку с партитурами | ApplyHouseStyleToFolder.plg | Imports a chosen house style into every score in a folder. | p.288 | D | 6000 |
| Print Multiple Copies | Печать нескольких копий  | PrintFolder.plg | Prints a chosen number of copies of several scores from a folder in one go. | p.143 | D |  |
| Rehearsal Recordings | Репетиционные записи | RehearsalRecordings.plg | Exports one audio track per singer/player with their line made louder than the rest, for section rehearsal. | p.145 | D | 6090 |

### 2.4 Chord Symbols (5) - Text tab

| Menu name | Russian | File | What it does | Reference | D | Min ver |
|---|---|---|---|---|---|---|
| Add Capo Chord Symbols | Добавить обозначения аккордов, извлекаемых с помощью каподастра | AddCapoChordSymbols.plg | Adds extra rows of chord symbols transposed for a guitarist playing with a capo on a given fret. | p.559 | D | 5500 |
| Add Chord Symbols | Добавить обозначения аккордов | AddChordSymbols.plg | Analyses the harmony of selected staves and writes matching chord symbols above a chosen staff. | p.560 | D | 5500 |
| Chord Symbols As Fractions | Обозначения аккордов в виде дроби | ChordSymbolFractions.plg | Converts slash chords (e.g. Fmaj7/G) into stacked "fraction" format. | p.561 | D | 6200 |
| Nashville Chord Numbers | Номера аккордов Nashville | NashvilleChordNumbers.plg | Converts standard chord symbols to/from Nashville numbers (scale-degree roots and basses). | p.561 | D | 7000 |
| Realize Chord Symbols | Реализовать обозначения аккордов | RealizeChordSymbols.plg | Generates a new guitar or piano accompaniment staff from chord symbols/diagrams in a chosen style. | p.562 | D | 4700 |

### 2.5 Composing Tools (10) - Note Input tab

| Menu name | Russian | File | What it does | Reference | D | Min ver |
|---|---|---|---|---|---|---|
| 12-Tone Matrix | 12-тоновая матрица | 12ToneMatrix.plg | Builds a 12-tone matrix from a typed or selected tone row. | p.378 | D |  |
| Add Drum Pattern | Добавить шаблон  ударных | AddDrumPatterns.plg | Creates a drum staff and writes a pattern in one of 24 predefined styles. | p.379 | D | 1800 |
| Add Hit Point Staff | Добавить нотоносец с контрольной точкой | AddHitPointStaff.plg | Adds a percussion staff with cross noteheads at the rhythmic positions nearest each film hit point. | p.380 |  | 4700 |
| Add Simple Harmony | Добавить простую гармонию | AddSimpleHarmony.plg | Harmonises a selected melody with a simple accompaniment (chords or Alberti bass), detecting the key. | p.380 | D | 3600 |
| Draw Free Rhythm Barline | Тактовая черта со свободным ритмом | DrawFreeRhythmBarline.plg | Inserts a barline at the selected note, splitting the bar, for free-rhythm writing. | p.380 | D |  |
| Explode | Разбить | Explode.plg | Distributes the notes of chords onto up to four staves (Arrange-style explode). | p.360 (manual override) | D | 5000 |
| Fit Selection To Time | Подровнять выделенную область под время | FitSelectionToTime.plg | Adjusts the tempo of a passage so it ends at a given timecode/hit point or lasts a given duration. | p.381 | D | 4700 |
| Insert Note or Rest | Вставить ноту или паузу | InsertNoteOrRest.plg | Inserts, re-times or deletes a note/chord/rest and shifts the following music accordingly. | p.381 | D |  |
| Reduce | Сократить | Reduce.plg | Reduces several staves onto fewer staves (e.g. a piano reduction), optionally onto an existing staff. | p.362 | D | 5500 |
| Show Handbells Required | Отображение требуемых колокольчиков | ShowHandbellsRequired.plg | Adds an opening bar showing every handbell needed to perform the piece. | p.383 | D |  |

### 2.6 Notes and Rests (11) - Note Input tab

| Menu name | Russian | File | What it does | Reference | D | Min ver |
|---|---|---|---|---|---|---|
| Apply Shape Notes | Применить форму нот | ApplyShapeNotes.plg | Changes noteheads by pitch to 4-note or 7-note shape-note conventions. | p.383 | D | 1800 |
| Boomwhacker® Note Colors | Boomwhacker® Цвета нот | BoomwhackerNoteColors.plg | Colours notes using the Boomwhackers tuned-tube colour scheme. | p.383 | D | 4700 |
| Color Pitches | Окрашивать тона | ColorPitches.plg | Colours notes by pitch class (educational colour coding). | p.383 | D |  |
| Convert Simple Time to Compound Time | Преобразовать простой размер в сложный размер | ConvertSimpleToCompound.plg | Rewrites simple-time music (4/4, 3/4) into compound time (12/8, 9/8) by lengthening odd eighth notes. | p.383 | D |  |
| Copy Articulations and Slurs | Копировать артикуляции и фразировочные лиги | CopyArticulationsAndSlurs.plg | Pastes articulations and slurs copied from one phrase onto other phrases with the same or similar rhythm. | p.384 | D |  |
| Divide Durations | Разделить длительности | DivideDurations.plg | Splits selected notes/chords/rests into smaller equal values, optionally tied. | p.384 | D | 6200 |
| Make Pitches Constant | Сделать высоту тонов постоянными | MakePitchesConstant.plg | Sets all selected notes to one pitch (optionally slash/other notehead) to show a rhythm. | p.386 | D |  |
| Paste Into Voice | Вставить в голос | PasteIntoVoice.plg | Pastes clipboard music into the selected passage in a specified voice. | p.386 | D | 5500 |
| Remove Dangling Ties | Удалить оборванные связующие лиги | RemoveDanglingTies.plg | Finds and removes ties that do not connect to a following note. | p.386 | D |  |
| Split Dotted Quarter Rests | Разделить четвертные с точкой паузы | SplitDottedQuarterRests.plg | Splits dotted-quarter rests in compound time into quarter + eighth rests. | p.386 |  |  |
| Straighten Written-Out Swing | Выпрямление свинговой записи | StraightenSwungEighths.plg | Converts written-out swing rhythms into even eighth notes, optionally adding "Swing" tempo text. | p.387 | D |  |

### 2.7 Other (18) - Home tab

| Menu name | Russian | File | What it does | Reference | D | Min ver |
|---|---|---|---|---|---|---|
| (none - library) (hidden) |  | tupletsplit.plg | Library (no menu item): helper methods for splitting nested tuplets. | library |  |  |
| (none - library) (hidden) |  | utils.plg | Library (no menu item): shared helper methods used by other plug-ins. | library |  | 8300 |
| Add Harp Pedaling | Добавить педализацию арфы | AddHarpDiagrams.plg | Adds harp pedal diagrams or pedal-change text and warns about impossible/too-close changes. | p.285 | D |  |
| Add Note Names To Noteheads | Добавить названия нот к нотным головкам | AddNoteNamesToNoteheads.plg | Writes the note name inside each notehead using the Opus Note Names font. | p.285 | D |  |
| Export Selection As Audio | Экспортировать выбор как аудио | ExportSelectionAsAudio.plg | Exports the selected passage as an audio file. | p.145 | D | 20230200 |
| Export Selection As Score | Экспортировать выбор как партитуру | ExportSelectionAsScore.plg | Exports the selected bars as a new separate score file. | p.135 | D | 7130 |
| Groovy Music Markup | Разметка Groovy Music | GroovyMusicMarkup.plg | (Not in manual; from plg help string) Adds MIDI-message annotations so exported MIDI imports into Sibelius Groovy Music. | not in manual | D |  |
| Make Layout Uniform | Собрать универсальный макет | MakeLayoutUniform.plg | Forces a fixed number of bars per system and systems per page (default 4 and 4). | p.285 | D |  |
| Make Piano Four Hands Layout | Создать разметку для фортепиано в четыре руки | MakePianoFourHandsLayout.plg | Turns a two-piano/two-keyboard score into a piano four-hands layout (secondo left page, primo right page). | p.286 | D | 6100 |
| Merge Bars | Объединить такты | MergeBars.plg | (Not in manual; from plg help string) Merges adjacent bars into one larger bar. | not in manual | D | 18400 |
| Preferences | Установки | Preferences.plg | Developer library that stores/retrieves plug-in preferences in a shared text database. | p.286 | D |  |
| Remove All Highlights | Убрать все выделенное | RemoveAllHighlights.plg | Removes every highlight from the score. | p.286 |  |  |
| Resize Bar | Изменить размер такта | ResizeBar.plg | Lengthens/shortens selected bars by a fixed amount, to the time signature, or to fit their contents. | p.286 | D | 18400 |
| Scales and Arpeggios | Гаммы и арпеджио | ScalesAndArpeggios.plg | Wizard that generates worksheets of scales/arpeggios (major, minor, modal, jazz...), incl. two-hand keyboard scales. | p.286 | D |  |
| Set Metronome Mark | Поставить метку метронома | TempoFinder.plg | Tap the pulse 12 times with the mouse to create a metronome mark at that tempo. | p.287 | D |  |
| Split Bar | Разделить такт | SplitBar.plg | Splits a bar before the selected note (manual documents the related built-in Home > Bars > Split). | p.257 (related built-in feature "Split Bars") | D | 18400 |
| Suggest Cue Locations | Предложить место склейки | SuggestCueLocations.plg | Marks suitable places for cue passages based on minimum bars of rest or seconds of silence. | p.287 | D |  |
| Tidy Appended Score | Оптимизировать присоединенную партитуру | TidyAppendedScore.plg | Cleans up the join after appending scores (duplicate headers, instrument names, etc.). | p.135 (mention) | D |  |

### 2.8 Playback (6) - Play tab

| Menu name | Russian | File | What it does | Reference | D | Min ver |
|---|---|---|---|---|---|---|
| Add Continuous Control Changes | Добавить непрерывное изменение контроллера | AddContinuousControlChanges.plg | Generates MIDI controller messages (waveform shapes) along lines in the score. | p.676 | D | 4100 |
| Cresc./Dim. Playback | Воспроизведение Cresc./Dim. | CrescAndDim.plg | Simulates crescendo/diminuendo on sustained notes for devices that cannot do it themselves. | p.677 | D |  |
| Harmonics Playback | Воспроизведение флажолетов | HarmonicsPlayback.plg | Makes string harmonics play back at their sounding pitch via Live Playback/MIDI messages. | p.677 | D | 5000 |
| Ornament Playback | Воспроизведение орнаментики | OrnamentPlayback.plg | Legacy: extra control over mordent/turn playback and symbols (built-in playback now covers ornaments). | p.677 | D |  |
| Quarter-tone Playback | Воспроизведение четвертьтоновых нот | QuartertoneMidi.plg | Inserts pitch-bend MIDI messages so quarter-tone accidentals play back. | p.678 | D |  |
| Strummer | Бой | Strummer.plg | Staggers the Live Playback start times of chord notes to simulate strumming. | p.678 | D |  |

### 2.9 Proof-reading (13) - Review tab

| Menu name | Russian | File | What it does | Reference | D | Min ver |
|---|---|---|---|---|---|---|
| Check Attachments | Проверить приложения | CheckAttachments.plg | Finds objects attached to the wrong staff (e.g. a dynamic attached to the staff above). | p.797 | D | 3600 |
| Check Clefs | Проверить ключи | CheckClefs.plg | Warns where a clef is repeated unnecessarily (part of Proof-read). | p.797 (mention) |  |  |
| Check Cues | Проверить склейки | CheckCues.plg | Checks that cue passages still match the staves they were copied from. | p.798 | D |  |
| Check First Species Counterpoint | Проверить контрапункт первого рода | CheckFirstSpeciesCounterpoint.plg | Checks two staves against the rules of first-species counterpoint (Fux). | p.799 | D |  |
| Check for Parallel 5ths/8ves | Проверить на параллельные квинты и октавы | Parallel5ths&8ves.plg | Finds parallel (and hidden) fifths and octaves between any voices/staves. | p.801 | D |  |
| Check Harp Pedaling | Проверить педализацию арфы | CheckHarpPedaling.plg | Warns about notes unplayable with a given harp pedal setting (part of Proof-read). | p.797 (mention) | D |  |
| Check Lyrics Hyphenation | Проверить переносы в вокальных текстах? | CheckLyricsHyphenation.plg | Checks lyric hyphenation against the built-in syllabifier. | p.801 | D |  |
| Check Multiple Stops | Проверять множественные паузы | CheckMultipleStopping.plg | Marks string chords that are difficult or impossible as multiple stops. | p.802 | D |  |
| Check Pizzicatos | Проверить пиццикато | CheckPizzicato.plg | Warns where "pizz."/"arco" seems missing or redundant (part of Proof-read). | p.797 (mention) |  |  |
| Check Redundancies | Проверка на избыточность | CheckRedundancies.plg | Finds redundant clefs, keys, time signatures, instrument changes and rehearsal marks; can select/hide/delete them. | p.803 | D |  |
| Check Repeat Barlines | Проверить тактовые черты реприз | CheckRepeats.plg | Warns where start/end repeat barlines do not match (part of Proof-read). | p.797 (mention) |  |  |
| Proof-read | Корректура | ProofRead.plg | Runs any combination of the clef, cue, parallels, harp, pizzicato and repeat checks in one go. | p.797 | D |  |
| What Is Where | Где что находится | WhatIsWhere.plg | Produces statistics of which object types are in the selection, optionally colouring or logging them. | p.803 | D | 5000 |

### 2.10 Simplify Notation (10) - Note Input tab

| Menu name | Russian | File | What it does | Reference | D | Min ver |
|---|---|---|---|---|---|---|
| (none - library) (hidden) |  | SelectionLib.plg | Library (no menu item): selection helper methods. | library |  | 4000 |
| (none - library) (hidden) |  | StreamLib.plg | Library (no menu item): helper methods used by Simplify Notation plug-ins. | library |  |  |
| Change Split Point | Изменить точку раздела | ChangeSplitPoint.plg | Moves notes between the two staves of a piano at a new split point (cleans up MIDI/Flexi-time input). | p.387 | D | 5050 |
| Combine Tied Notes and Rests | Связывание лигованных нот и пауз | CombineTiedNotesAndRests.plg | Merges tied notes and runs of rests into longer, beat-aligned values. | p.387 | D | 5800 |
| Duplicates In Staves | Дубли в нотоносцах | DuplicatesInStaves.plg | Colours notes sounding at the same pitch at the same time in two staves. | p.387 | D | 4000 |
| Move to Other Staff | Перенести ноту на другой нотоносец | MoveToOtherStaff.plg | Moves one selected note/chord to the other staff of a grand staff. | p.388 |  |  |
| Remove Overlapping Notes | Удалить перекрывающиеся ноты | RemoveOverlappingNotes.plg | Cuts off notes that are still sounding when the next note starts (MIDI clean-up). | p.388 | D |  |
| Remove Rests | Удалить паузы | RemoveRests.plg | Removes unwanted rests by extending the preceding notes (MIDI/Flexi-time clean-up). | p.388 | D | 3000 |
| Remove Unison Notes | Удаление унисонов | RemoveUnisonNotes.plg | Deletes duplicate unison noteheads on one stem or across voices. | p.389 | D |  |
| Renotate Performance | Переписать исполнение | Renotate.plg | Rewrites Flexi-time/MIDI-imported notation more legibly by analysing the whole performance. | p.346 | D |  |

### 2.11 Text (18) - Text tab

| Menu name | Russian | File | What it does | Reference | D | Min ver |
|---|---|---|---|---|---|---|
| Add Brackets To Reprise Script | Скрипт «Добавить скобки  к репризам» | AddBracketsToRepriseScript.plg | Adds handwritten-style brackets (Reprise Script) showing which staff text belongs to. | p.579 | D | 4500 |
| Add Brass Fingering | Добавить аппликатуру для духовых | AddBrassFingering.plg | Adds valve fingerings for common brass instruments (trumpets, horns, euphoniums). | p.579 | D |  |
| Add Dynamics From Live Playback | Добавить динамику из «живого воспроизведения» | AddDynamicsFromLivePlayback.plg | Writes Expression-text dynamics derived from notes' Live Playback velocities. | p.579 | D | 4700 |
| Add Fingering To Notes | Добавить к нотам аппликатуру | AddFingeringToNotes.plg | Adds fingering text (or other text) next to each notehead in a selection, chords low to high. | p.580 | D | 7110 |
| Add Note Names | Добавить названия нот | AddNoteNames.plg | Writes note names (English, French or German conventions) above/below each note. | p.581 | D | 4700 |
| Add Slurs to Lyrics | Добавить лиги к вокальному тексту | AddSlursToMelismas.plg | Adds slurs over notes sung to one syllable (melismas). | p.581 | D |  |
| Add String Fingering | Добавить аппликатуру для струнных | AddStringFingering.plg | Adds fingering for violin, viola, cello and double bass. | p.581 | D |  |
| Add Tonic Sol-Fa | Добавить тональное Соль-Фа | AddTonicSolFa.plg | Adds tonic sol-fa (do-re-mi) syllables below notes. | p.582 | D |  |
| Add Verse Numbers | Добавить номер куплета | AddVerseNumbers.plg | Adds aligned verse numbers at the start of each lyric verse. | p.582 |  |  |
| Align Lyrics | Выровнять вокальный текст | RespaceVerses.plg | Evenly aligns and spaces multiple verses of lyrics vertically. | p.583 |  |  |
| Change Dynamics | Изменение динамики | ScaleDynamics.plg | Shifts all dynamics up/down a step (mp to p etc.) or by a custom mapping. | p.583 | D |  |
| Export Lyrics | Экспорт вокального текста | SaveLyrics.plg | Exports the score's lyrics as a plain text file. | p.583 | D |  |
| Find and Replace Text | Найти и заменить текст | FindAndReplaceText.plg | Finds and replaces text across text objects in the score. | p.584 | D | 5000 |
| Number Bars | Нумерация тактов | NumberPassage.plg | Numbers bars (e.g. repeated bars), every Nth bar, above the staff. | p.584 | D |  |
| Number Beats | Нумерация долей такта | NumberBeats.plg | Writes beat numbers in each bar of a passage (beat from the time signature). | p.585 |  |  |
| Reposition Text | Изменить расположение текста | RepositionText.plg | Repositions staff text precisely, e.g. keyboard fingering text. | p.585 | D |  |
| Smarten Quotes | Красивые кавычки | SmartenQuotes.plg | Converts straight quotes/apostrophes in text to curly ones, in a score or a folder of scores. | p.586 | D | 4700 |
| Traditional Lyrics Beaming | Традиционные вязки в вокальном тексте | TraditionalLyricsBeaming.plg | Breaks beams at each new syllable/word (traditional vocal beaming). | p.586 | D |  |

### 2.12 Transformations (18) - Note Input > Transformations > More tab

| Menu name | Russian | File | What it does | Reference | D | Min ver |
|---|---|---|---|---|---|---|
| Augment Intervals | Увеличенные интервалы | AugmentIntervals.plg | Widens intervals between successive notes by a chosen amount. | p.375 | D |  |
| Diminish Intervals | Уменьшить интервалы | DiminishIntervals.plg | Narrows intervals between successive notes by a chosen amount. | p.375 | D |  |
| Double Note Values | Удвоить длительности нот | DoubleNoteValues.plg | Doubles all note values of the selection (result copied into a new score per plg string). | p.372 | D | 5900 |
| Halve Note Values | Сократить вдвое длительности нот | HalveNoteValues.plg | Halves all note values of the selection. | p.372 |  |  |
| Invert | Инвертировать | Invert.plg | Inverts the selection around a chosen pitch (overwrites the original). | p.375 | D | 4000 |
| Pitch Mapping | Отображение тонов | PitchMapping.plg | Maps each chromatic degree to a new pitch (e.g. turn major into minor). | p.375 | D | 5050 |
| Randomize Pitches | Расположить тона в случайном порядке | RandomizePitches.plg | Replaces pitches with random ones. | p.375 |  |  |
| Repitch (hidden) | Перетонировать | Repitch.plg | (Not in manual; hidden: menu registration commented out) Changes pitches of selected notes by chosen options; likely backs Transformations gallery. | not in manual | D | 4700 |
| Rerhythm (hidden) | Изменить ритм | Rerhythm.plg | (Not in manual; hidden: menu registration commented out) Rewrites rhythms of selected notes; likely backs Transformations gallery. | not in manual | D | 5000 |
| Retrograde | Обратный порядок | Retrograde.plg | Reverses the selection (pitches and rhythms) into a new score, per plg string. | p.374 | D | 5900 |
| Retrograde Pitches | Ракоходные тона | RetrogradePitches.plg | Reverses pitch order, keeping durations. | p.374 |  |  |
| Retrograde Rhythms | Обратный порядок ритмов | RetrogradeRhythms.plg | Reverses rhythm order, keeping pitches. | p.374 |  | 5250 |
| Retrograde Rhythms And Pitches | Обратный порядок ритмов и тонов | RetrogradeRhythmsAndPitches.plg | Reverses both pitch and rhythm order in place. | p.374 |  | 5250 |
| Rotate Pitches | Чередовать тона  | RotatePitches.plg | Shifts pitches one note to the right (last becomes first), keeping rhythms. | p.376 |  |  |
| Rotate Rhythms | Чередовать ритм | RotateRhythms.plg | Shifts durations one note to the right, keeping pitches. | p.376 |  | 5250 |
| Rotate Rhythms And Pitches | Чередовать ритм и тона | RotateRhythmsAndPitches.plg | Shifts whole notes (pitch+duration) one place to the right. | p.376 |  | 5250 |
| Shuffle Pitches | Смешать тона | ShufflePitches.plg | Randomly redistributes the existing pitches. | p.376 |  |  |
| Transform Scale | Преобразовать гамму | TransformScale.plg | Maps pitches from one scale to another (e.g. major to minor, pentatonic to whole-tone). | p.376 | D | 3600 |

### 2.13 Tuplets (8) - Note Input tab

| Menu name | Russian | File | What it does | Reference | D | Min ver |
|---|---|---|---|---|---|---|
| Add Notes to Tuplet | Добавить ноту в туплет | AddNotesToTuplet.plg | Adds notes to an existing tuplet keeping its total duration (raises its ratio). | p.389 |  |  |
| Change Tuplet Ratio | Сменить вид туплета | ChangeTupletRatio.plg | Doubles or halves either side of a tuplet ratio (3:2 to 6:4 etc.) at same duration. | p.389 |  |  |
| Lengthen Tuplet | Увеличение туплета | LengthenTuplet.plg | Absorbs neighbouring notes into a tuplet. | p.390 |  |  |
| Make Into Tuplet | Скомпоновать туплет | MakeIntoTuplet.plg | Turns selected notes into a tuplet of a chosen ratio. | p.390 |  |  |
| Remove Notes from Tuplet | Удаление нот из туплета | RemoveNotesFromTuplet.plg | Removes notes from a tuplet keeping its total duration (lowers its ratio). | p.390 |  |  |
| Shorten Tuplet | Укорачивание туплета | ShortenTuplet.plg | Moves notes out of a tuplet and rewrites them outside the bracket. | p.390 |  |  |
| Split or Join Tuplets | Разделение или объединение туплетов | SplitJoinTuplets.plg | Splits one tuplet into two, or joins adjacent tuplets into one. | p.390 | D | 5000 |
| Tuplet Preferences | Предпочтения по туплетам | TupletLib.plg | Preferences shared by all Tuplets plug-ins (also via Options in their dialogs); holds tuplet helper methods. | p.390 | D | 4930 |

## 3. ManuScript language overview

All paraphrased from the ManuScript Language Guide (Sibelius Ultimate, REV A 6/2026; 218 PDF pages). "p.N" below = ManuScript p.N.

### 3.1 Plug-in structure

| Item | Notes | Cite |
|---|---|---|
| Three kinds of content | **Methods** (functions), **Dialogs** (layouts), **Data** (global string variables, remembered between runs; also used for translatable UI strings) | p.18 |
| `Initialize` | Called at Sibelius startup; normally just `AddToPluginsMenu("menu text","Run")`; may set default data; only one menu item per plug-in (later calls ignored) | p.19, p.51 |
| `Run` | Entry point when the user picks the menu item (like `main()`); other methods must be called from it | p.19 |
| Creating | File > Plug-ins > Edit Plug-ins > New: internal name (= file name), menu name, category (= ribbon placement); editor has a Check syntax button | p.16-20 |
| Calling other plug-ins | Every plug-in is an object; one plug-in can call another's methods (Proof-read calls the check plug-ins); libraries (utils, TupletLib) are used this way | p.33 |
| Remote control | "Sibelius Connect": localhost websocket (default port 1898) accepting `connect`, `invokeCommands` (command IDs) and `invokePlugin` (plug-in file name + method + args) messages | p.178-179 |

### 3.2 Syntax

| Construct | Form / rule | Cite |
|---|---|---|
| Statements | End with `;`; free line breaks; `//` and `/* */` comments | p.20-21 |
| Variables | Untyped (int, float, string, object); local to method; Data variables are global | p.21 |
| Strings | Double quotes; `\'`, `\n`, `\\` escapes; concatenate with `&` (never `+`, which adds numbers: "2"+"2" = 4); auto number/text conversion, non-numeric text counts as 0 | p.21, p.48 |
| Styled text strings | Backslash commands for score text: `\n\` paragraph, `\N\` line, `\B\ \b\` bold, `\I\ \i\` italic, `\U\ \u\` underline, `\f<font>\`, `\s<size>\` (1/32 space), `\$Title\` etc. substitutes Score Info fields | p.47-48 |
| if / else | `if (cond) { ... } else { ... }` - parentheses and braces mandatory, block must have at least one statement | p.22-23 |
| while | `while (cond) { ... }` | p.22 |
| for | `for x = 1 to 5 [step n] { }` - stops one step before end value | p.22, p.46 |
| for each | `for each s in score` (next level down), `for each NoteRest n in score` (skips levels, chronological top-to-bottom then left-to-right); `for each Bar b in selection` | p.27-28, p.46 |
| switch | `switch (expr) { case (v) { } ... default { } }` | p.45 |
| return | `return expr;` - no return yields null | p.46 |
| Operators | `+ - * / %`, unary `-`; comparisons `= < > <= >= !=` (use `=` not `==`); `and or not`. **No precedence: strictly left to right** (2+3*4 = 20); no `+=` / `++` | p.23, p.49 |
| Numbers | Integers and floats; `RoundUp`, `RoundDown`, `Round` | p.23-24, p.52 |
| Indirection | `@name` uses a string as a variable/method name (pseudo-arrays) | p.29 |
| Collections | `CreateSparseArray(...)` (zero-based, `Length`, `Push`, `Pop`, `ValidIndices`, negative indices, `Concat/Join/Reverse/Slice`); `CreateDictionary(k,v,...)` (bracket access, `SetMethod` to attach plug-in methods, `CallMethod`, `MethodExists`); legacy `CreateArray`/`CreateHash` | p.29-32, p.69, p.122 |
| User properties | `obj._property:name = v` on any object (not Sibelius, legacy arrays/hashes, primitives); `obj._propertyNames`; properties on `Self` persist between runs | p.30-33 |
| Self / null | `Self` = the running plug-in; `null` literal | p.47 |
| Pitfalls | Do not add/remove bar objects while iterating (collect first); avoid recursive cycles of arrays/dictionaries (crash) | p.28, p.33 |

### 3.3 Object model (main types)

Hierarchy: Score -> Staff (+ SystemStaff for titles/tempo/rehearsal marks/special barlines) -> Bar -> BarObject (NoteRest, Clef, Text, Line, KeySignature, ...) -> Note. Bars and staves numbered from 1 (bar index ignores bar-number changes; hidden staves counted). Positions/durations in 1/256 of a quarter (quarter = 256, constants `Quarter`, `Crotchet`, `DottedQuarter`...). (p.25-26)

| Object | Key methods | Key variables | Cite |
|---|---|---|---|
| Sibelius (global) | `MessageBox`, `YesNoMessageBox`, `ShowDialog(dlg, Self)`, `CreateProgressDialog(caption,min,max)` / `UpdateProgressDialog` (returns 0 on Cancel) / `DestroyProgressDialog`, `New`, `Open`, `Execute(Cmd("..."))`, `GetNotesForChord(name)`, `CalculateInterval/CalculateDegree`, `GetSyllabifier`, `SelectFolder`, `CreateTextFile`, `ReadTextFile`, `Play`, `Stop`, `RandomNumber`, `ShowTraceWindow` | `ActiveScore`, `ProgramVersion`, `ApplicationLanguage`, `Plugins`, `HouseStyles`, `FontFamilies`, `Playing`, `View*` toggles (note colors, hidden objects...) | p.110-120 |
| Score | `NthStaff`, `CreateInstrument(...)` / `...ReturnStave`, `AddBars`, `InsertBars`, `ApplyStyle`, `Save`, `SaveAs`, `ExportScoreAsPDF`, `SaveAsAudio`, `ExtractParts`, `RemoveAllHighlights`, `HideEmptyStaves` | `Selection`, `SystemStaff`, `StaffCount`, `Title`, `Composer`, `TransposingScore`, `PageCount`, `ScoreDuration`, `DocumentSetup`, `EngravingRules`, `HitPoints`, `DynamicParts` | p.98-107 |
| Staff | `NthBar`, `AddNote(pos,pitch,dur,...)`, `AddClef`, `AddLine`, `AddSymbol`, `CurrentKeySignature`, `SetSound` | `BarCount`, `InstrumentName`, `FullStaffName`, `InitialClefStyle`, `InitialKeySignature`, `InitialInstrumentType`, `IsSystemStaff`, `IsVocalStaff`, `StaffNum`, `Small`, `Volume`, `Pan` | p.123-127 |
| Bar | `AddNote`, `AddText(pos,text,style)`, `AddChordSymbolFromPitches`, `AddLyric`, `AddClef`, `AddKeySignature`, `AddTimeSignature`, `AddTuplet`, `AddRehearsalMark`, `AddSpecialBarline`, `NthBarObject`, `GetClefAt`, `GetKeySignatureAt`, `Clear`, `Delete`, `Respace` | `BarNumber`, `ExternalBarNumberString`, `Length`, `BarObjectCount`, `ParentStaff`, `OnNthPage`, `OnNthSystem`, `Time`, `Selected`, `BreakType` | p.53-61 |
| BarObject (base) | `Select`, `Deselect`, `Delete`, `NextItem`, `PreviousItem`, `SetVoice`, `ShowInScore/ShowInParts`, `ResetPosition` | `Position`, `Time`, `ParentBar`, `VoiceNumber`, `Type`, `Hidden`, `Color`/`ColorRed..`, `Dx`, `Dy`, `CueSize`, `CurrentTempo` | p.61-65 |
| NoteRest (0 notes = rest, 1 = note, 2+ = chord) | `AddNote(pitch,...)`, `RemoveNote`, `Delete`, `Transpose`, `FlipStem`, `SetArticulation`/`GetArticulation`, `AddAcciaccaturaBefore`, `AddAppoggiaturaBefore` | `NoteCount`, `Duration`, `Highest`, `Lowest`, `Beam`, `GraceNote`, `Articulations`, `CrossStaff`, `ArpeggioType`, `SingleTremolos`, `ParentTupletIfAny` | p.88-92 |
| Note | `Delete`, `Transpose(degree, intervalType)` | `Pitch` (MIDI, 60 = middle C; float quarter-tones with option), `Name` ("C4"), `DiatonicPitch`, `WrittenPitch`, `WrittenName`, `Accidental`, `AccidentalStyle` (Normal/Hidden/Cautionary/Bracketed), `Tied`, `NoteStyle`, `Color` (per-note since 8.3), `StringNum`, `OriginalVelocity` | p.92-95 |
| Selection | `SelectPassage`, `SelectSystemPassage`, `Clear`, `Copy`, `Paste`, `PasteToPosition`, `Transpose`, `IncludeStaff/ExcludeStaff`, `StoreCurrentSelection/RestoreSelection`; `for each` yields BarObjects | `IsPassage`, `IsSystemPassage`, `TopStaff`, `BottomStaff`, `FirstBarNumber`, `LastBarNumber`, `FirstBarSr`, `LastBarSr` | p.107-110 |
| Tuplet | `AddNote`, `AddNestedTuplet` | `Left`, `Right`, `Unit`, `Style`, `Bracket`, `PlayedDuration`, `FullDuration` | p.132 |
| Text / Line / Clef / KeySignature / TimeSignature / LyricItem | (BarObjects) | `Text`, `StyleId`, `TextWithFormatting`; Line `Duration`, `EndPosition`, `StyleId`; Clef `ClefStyle`; KeySignature `Sharps`, `Major`, `AsText`; TimeSignature `Numerator`, `Denominator`; LyricItem `SyllableType`, `NumNotes` | p.66, p.87-88, p.130-131 |
| InstrumentType | - | includes `ProfessionalRangeLow/High` (p.87; usable for range checks), `ShortName`, `TransposingClefStyleId` | p.85-87 |
| Syllabifier | `Syllabify`, `GetNthSyllable`, `NthSyllableEndsWord` | `AvailableLanguages`, `NumberOfSyllables` | p.127 |
| Utils (`utils.`) | String/array/fraction helpers: `Replace`, `Pos`, `UpperCase/LowerCase`, `SortArray`, `IsInArray`, `MakeFraction`, `AddFractions`, `GreatestCommonDivisor`, `bwAND/bwOR`, `SplitTuplet`, `GetSibMajorVersion`, `FormatTime` | - | p.133-138 |
| Others | Barline(s), Bracket, Comment, DateTime, DocumentSetup, DynamicPart(Collection), EngravingRules, File, Folder, GuitarFrame, GuitarScaleDiagram, HitPoint(List), InstrumentChange, PageNumberChange, Plugin(List), RehearsalMark, SoundInfo, SpecialBarline, SymbolItem, SystemObjectPositions, TreeNode, Version(History) | | p.5-10 (contents) |

### 3.4 Global functions (available on all objects)

`AddToPluginsMenu`, `Asc`, `Chr`, `CharAt`, `Length`, `Substring`, `SplitString`, `JoinStrings`, `Cmd`/`StyleCmd` (command-ID lookup for `Sibelius.Execute`), `CreateArray`, `CreateHash`, `IsObject`, `IsValid`, `Round*`, `Trace`, `StopPlugin([msg])`, `ExitPlugin()`, `ValidationChecking`, `GetValidationError`, `Set/GetInterpreterOption`, `InterpreterOptionExists`. (p.50-53). Command IDs for `Execute` are listed in chapter 5 (p.140-177); global constants (note values, accidentals, articulations, text/line/clef style ids, instrument types...) in chapter 7 (p.181-216).

### 3.5 Dialogs

| Aspect | Notes | Cite |
|---|---|---|
| Show | `Sibelius.ShowDialog(name, Self)`; modal, returns True/False | p.33, p.117 |
| Editor | Drag controls from a palette; dialog properties Name, Title, Size, Position; align/space shortcuts, grid with snap, undo/redo, Test mode (Cmd+T) | p.33-35 |
| Creation order | Equals tab order and defines radio groups | p.36, p.38 |
| Control properties | ID, Text, Position, Size, Variable storing value (a Data variable), Method called when clicked, Click closes dialog (returning True/False), Give focus | p.37 |
| Control types | Static text (left/right aligned), edit, button (default button flag), checkbox, radio (Start a new radio group), combo box and list box (items from a Data list variable; list box single or multi-select returning array), plus progress dialog via Sibelius object | p.38 |
| Runtime control | `EnableControlById`, `SetFocusToControl`, `RefreshDialog`, `CloseDialog` | p.110-120 |

### 3.6 Debugging, persistence, limits

| Topic | Notes | Cite |
|---|---|---|
| Trace window | `trace(string)`; function-call tracing; arrays/hashes need `WriteToString()` | p.39 |
| Errors | Runtime errors open the editor at the failing line; `ValidationChecking(true)` and `IsValid()` catch deleted objects; tiny undo buffer exposes illegal edits | p.39 |
| Stop | A "Stop Plug-in" window appears while any plug-in runs | p.18 |
| Persistence 1 | Data variables keep values while loaded; user properties on `Self` persist between invocations | p.21, p.32 |
| Persistence 2 | `Preferences.plg` library (Sibelius 4+): key/value and string-array database in the user app-data folder; `Open(name,"020000")`, `GetKey/SetKey`, `GetArray/SetArray`, scopes, `Close()` | p.40-44 |
| Limits | Untyped interpreter, no operator precedence, no `+=`, no bitwise operators (use `utils.bw*`), braces mandatory, cannot mutate a bar while iterating it, one menu item per plug-in, no special debugger | p.20-28, p.39, p.93 |

## 4. Takeaways for Piano Trainer

Which plug-in features are worth building natively into a piano learning score editor (React + Verovio). Priority is own judgement (inferred); the behaviour reference is the Sibelius plug-in cited.

| # | Feature for Piano Trainer | Sibelius model | Why it matters for piano learners |
|---|---|---|---|
| 1 | **Fingering**: add/edit finger numbers 1-5 per note, chords low-to-high, above RH/below LH; later auto-suggest | Add Fingering to Notes (Reference p.580), Reposition Text (p.585) | Fingering is the core annotation of piano pedagogy; Sibelius only places text, an auto-fingering suggestion would beat it |
| 2 | **Note names** on/in noteheads, with en (C D E) / ru (До Ре Ми) / German (H) / solfege variants | Add Note Names (p.581), Add Note Names to Noteheads (p.285), Add Tonic Sol-Fa (p.582) | Beginners read names; RU users expect solfege; must be a view toggle, not baked-in text |
| 3 | **Colour by pitch** (Boomwhacker-like palette) | Color Pitches, Boomwhacker Note Colors (p.383) | Visual aid for children; map to per-note colour in Verovio (Note.Color is per-note since 8.3, ManuScript p.93) |
| 4 | **Range / playability check**: notes outside a chosen hand span or keyboard range, too-wide chords per hand | Find Range (p.797), Check Multiple Stops (p.802) as analogue, InstrumentType ProfessionalRangeLow/High (ManuScript p.87) | Flag stretches > octave for small hands; grade-level difficulty |
| 5 | **Simplify / clean up imported MIDI**: combine tied notes and rests, remove overlaps/unisons/rests, renotate | Simplify Notation category (p.387-389), Renotate Performance (p.346) | Users will import MIDI; readable notation is a prerequisite |
| 6 | **Hand split**: change split point between RH/LH, move single note to other staff | Change Split Point (p.387), Move to Other Staff (p.388) | Essential for grand staff from MIDI and for "practice one hand" modes |
| 7 | **Reduction / simplified arrangement**: reduce several staves to two-stave piano; easier versions (drop inner voices, simplify rhythms) | Reduce (p.362), Explode (p.360), Simplify Accidentals (p.377) | Turn ensemble/lead sheets into playable piano parts at graded difficulty |
| 8 | **Chord symbols from notation and accompaniment from chords** | Add Chord Symbols (p.560), Realize Chord Symbols (p.562), Add Simple Harmony (p.380) | Lead-sheet learning: show harmony; generate LH patterns (block, Alberti) |
| 9 | **Scale and arpeggio generator** (keys, octaves, contrary motion, hands together) | Scales and Arpeggios (p.286-287) | Daily technique practice; exam requirements |
| 10 | **Beat/count numbering** (1 & 2 &) and bar numbers | Number Beats (p.585), Number Bars (p.584) | Rhythm reading aid |
| 11 | **Proof-reading for learners**: dangling ties, redundant clefs/keys, parallel 5ths for theory students | Remove Dangling Ties (p.386), Check Redundancies (p.803), Parallel 5ths/8ves (p.801) | Cheap, deterministic checks with clear user value |
| 12 | **Transformations for ear/theory training**: transpose, invert, retrograde, change mode | Transformations (p.372-376), Transform Scale (p.376) | Practise a piece in other keys/modes |
| 13 | **Export selection** as new score / audio; tap-tempo metronome mark | Export Selection as Score (p.135), Export Selection as Audio (p.145), Set Metronome Mark (p.287) | Practice excerpts; tempo setting by tapping |

Design notes (inferred): implement these as pure TypeScript transforms over the internal score model (selection in, patch out, undoable), registered in a category -> toolbar-group map like Sibelius' category -> ribbon tab (Reference p.177-178); keep en/ru menu names in i18n tables (Russian names in plugins.json are a ready terminology reference); avoid Sibelius' anti-patterns (text-based annotations instead of semantic properties, no operator precedence, modal dialogs for everything).
