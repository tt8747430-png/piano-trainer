# Sibelius 26.8 — Dialogs

Every Qt Designer dialog embedded in the Sibelius 26.8.0.12116 binary (305 `.ui` files decompressed from the Qt resource blocks), with every control.

**Sources and tags**
- Control types, object names, labels, combo items, ranges and enabled states are *exact* (`.ui` XML). `&` mnemonic markers are removed.
- **Design state** = the checked / value / currentIndex saved in the `.ui` file. Sibelius sets the real value at runtime from the score or preferences, so this is NOT a proven default (*inferred* at best). Where the manual states a default it is given in "Manual defaults" under the dialog.
- Combos with no items listed are filled at runtime (*not documented* statically).
- "Opened from" uses ribbon paths and shortcuts from APP_FLOW.md / SHORTCUTS.md and cites "Reference p.N" (printed page; PDF page = N+56).
- Preferences pages are in [../preferences/PREFERENCES.md](../preferences/PREFERENCES.md). Engraving Rules pages are listed as an index only (§2).

## Contents

1. Dialog index (257 dialogs and panes)
2. Engraving Rules index (23 pages)
3. Manual defaults for key dialogs
4. Every dialog, control by control
5. Preferences pages (pointer)

## 1. Dialog index

| # | Window title | Class | Controls | Opened from |
|---|---|---|---|---|
| 1 | [Upload to Foo] | [`ExportUploadMediaDialog`](#exportuploadmediadialog) | 31 | not documented |
| 2 | %app License Agreement | [`IDD_MACLICENCEAGREEMENTDIALOG`](#idd_maclicenceagreementdialog) | 2 | not documented |
| 3 | About Sibelius | [`IDD_ABOUTDIALOG`](#idd_aboutdialog) | 1 | not documented |
| 4 | Add Category | [`IDD_WORKSHEETADDCATEGORYDIALOG`](#idd_worksheetaddcategorydialog) | 3 | not documented |
| 5 | Add Comment | [`IDD_ADD_COMMENT_DIALOG`](#idd_add_comment_dialog) | 3 | not documented |
| 6 | Add Keyboard Shortcut | [`KEYBINDINGDIALOG`](#keybindingdialog) | 5 | not documented |
| 7 | Add or Remove Instruments | [`CREATEINSTRUMENTDIALOG`](#createinstrumentdialog) | 18 | Home > Instruments > Add or Remove (I) — Reference p.168 |
| 8 | Add to Worksheet Creator | [`IDD_SAVEWORKSHEETDIALOG`](#idd_saveworksheetdialog) | 52 | not documented |
| 9 | Align Staves | [`ALIGN_STAVES_DIALOG`](#align_staves_dialog) | 11 | not documented |
| 10 | (embedded pane, no title) | [`ALIGNMENTTEXTSTYLEDIALOG`](#alignmenttextstyledialog) | 22 | not documented |
| 11 | Arrange Style | [`ARRANGESTYLEDIALOG`](#arrangestyledialog) | 18 | not documented |
| 12 | Arrange Styles | [`ARRANGEDIALOG`](#arrangedialog) | 9 | not documented |
| 13 | Audio Engine Options | [`IDD_PLUGINOPTIONSDIALOG`](#idd_pluginoptionsdialog) | 27 | not documented |
| 14 | Auto Breaks | [`AUTOLAYOUTDIALOG`](#autolayoutdialog) | 45 | Layout > Breaks > Auto Breaks — Reference p.666 |
| 15 | Bar and Page Numbers | [`GUITAR_BARANDPAGENUMBERS_DIALOG`](#guitar_barandpagenumbers_dialog) | 8 | not documented |
| 16 | Bar Number Change | [`BARNUMBERDIALOG`](#barnumberdialog) | 11 | Text > Numbering > Bar Number Change — Reference p.517 |
| 17 | (embedded pane, no title) | [`BASICLISTDIALOG`](#basiclistdialog) | 3 | not documented |
| 18 | Beam Groups | [`BEAMGROUPSDIALOG`](#beamgroupsdialog) | 22 | not documented |
| 19 | (embedded pane, no title) | [`BORDERTEXTSTYLEDIALOG`](#bordertextstyledialog) | 22 | not documented |
| 20 | Calibrate Live Tempo | [`IDD_LIVETEMPOCALIBRATIONDIALOG`](#idd_livetempocalibrationdialog) | 12 | not documented |
| 21 | Change Order of Parts and Subsets | [`Dialog`](#dialog) | 8 | not documented |
| 22 | Check Out Licence | [`IDD_CHECKOUTLICENCEDIALOG`](#idd_checkoutlicencedialog) | 4 | not documented |
| 23 | Choose Chord Diagram | [`IDD_CHOOSECHORDDIAGRAMDIALOG`](#idd_choosechorddiagramdialog) | 13 | not documented |
| 24 | Choose Font | [`IDD_CHOOSEFONTNAME`](#idd_choosefontname) | 2 | not documented |
| 25 | Choose Fonts | [`IDD_CHANGEFONTSDIALOG`](#idd_changefontsdialog) | 6 | not documented |
| 26 | Choose Installation Type | [`IDD_LICENCESERVERORSTANDALONEDIALOG`](#idd_licenceserverorstandalonedialog) | 6 | not documented |
| 27 | Choose Licence Server | [`IDD_CHOOSE_SERVER_DIALOG`](#idd_choose_server_dialog) | 3 | not documented |
| 28 | Choose Scale Diagram | [`IDD_CHOOSESCALEDIAGRAMDIALOG`](#idd_choosescalediagramdialog) | 14 | not documented |
| 29 | Choose Syllabification | [`CHOOSESYLLABIFICATIONDIALOG`](#choosesyllabificationdialog) | 4 | not documented |
| 30 | Chord Diagram | [`IDD_CHOOSECHORDDIAGRAMDIALOGSIMPLE`](#idd_choosechorddiagramdialogsimple) | 12 | not documented |
| 31 | Chord Diagrams | [`GUITAR_CHORDDIAGRAMS_DIALOG`](#guitar_chorddiagrams_dialog) | 40 | not documented |
| 32 | Classroom Control | [`IDD_LAB_CONTROL_DIALOG`](#idd_lab_control_dialog) | 24 | not documented |
| 33 | Clef | [`CLEFSTYLESDIALOG`](#clefstylesdialog) | 7 | not documented |
| 34 | Clef | [`CLEFSTYLESSINGLELISTDIALOG`](#clefstylessinglelistdialog) | 4 | not documented |
| 35 | Click Settings | [`CLICKDIALOG`](#clickdialog) | 9 | not documented |
| 36 | Control Properties | [`BUTTONPROPERTIESDIALOG`](#buttonpropertiesdialog) | 25 | not documented |
| 37 | Control Properties | [`CONTROLPROPERTIESDIALOG`](#controlpropertiesdialog) | 24 | not documented |
| 38 | Control Properties | [`LISTPROPERTIESDIALOG`](#listpropertiesdialog) | 30 | not documented |
| 39 | Controls | [`Dialog`](#dialog) | 8 | not documented |
| 40 | Copy and Change Instrument | [`Dialog`](#dialog) | 8 | not documented |
| 41 | Copy Layout | [`copyPartLayoutDialog`](#copypartlayoutdialog) | 8 | not documented |
| 42 | Create Bars | [`CREATEBARSDIALOG`](#createbarsdialog) | 7 | Home > Bars > Add > Add Multiple or Irregular Bars (Option+B) — Reference p.199 |
| 43 | Create Lyrics From Text File | [`IMPORTLYRICSDIALOG`](#importlyricsdialog) | 15 | not documented |
| 44 | Create Title Page | [`CREATETITLEPAGEDIALOG`](#createtitlepagedialog) | 8 | not documented |
| 45 | Customize Score for Avid Scorch | [`CustomiseOptimisationForiPadDialog`](#customiseoptimisationforipaddialog) | 25 | not documented |
| 46 | Cut Pages | [`CUTPAGESDIALOG`](#cutpagesdialog) | 9 | not documented |
| 47 | Debug Options | [`DEBUGOPTIONSDIALOG`](#debugoptionsdialog) | 17 | not documented |
| 48 | Default Positions | [`IDD_DEFAULT_POSITIONS_DIALOG`](#idd_default_positions_dialog) | 49 | not documented |
| 49 | Device Not Found | [`MIDIFAILEDDIALOG`](#midifaileddialog) | 4 | not documented |
| 50 | Dialog | [`TextStyleDialog`](#textstyledialog) | 131 | not documented |
| 51 | Dialog Properties | [`DIALOGPROPERTIESDIALOG`](#dialogpropertiesdialog) | 16 | not documented |
| 52 | Dictionary | [`MIDIKEYWORDSDIALOG`](#midikeywordsdialog) | 11 | not documented |
| 53 | Document Setup | [`PAGEPROPERTIES`](#pageproperties) | 51 | Layout > Document Setup dialog launcher (Command+D) — Reference p.650 |
| 54 | Duplex Options | [`DuplexSettingsDialog`](#duplexsettingsdialog) | 14 | not documented |
| 55 | Edit All Fonts | [`TEXTSTYLESCOREFONTSDIALOG`](#textstylescorefontsdialog) | 13 | not documented |
| 56 | Edit Chord Diagram | [`IDD_EDITCHORDDIAGRAMDIALOG`](#idd_editchorddiagramdialog) | 18 | not documented |
| 57 | Edit Chord Diagram Libraries | [`IDD_CHORDLIBRARYDIALOG`](#idd_chordlibrarydialog) | 7 | not documented |
| 58 | Edit Chord Symbols | [`IDD_EDITCHORDNAMESDIALOG`](#idd_editchordnamesdialog) | 7 | not documented |
| 59 | Edit Chord Symbols | [`IDD_EDIT_CHORD_SYMBOLS_DIALOG`](#idd_edit_chord_symbols_dialog) | 34 | not documented |
| 60 | Edit Chord Text Suffix | [`IDD_EDIT_CHORD_SUFFIX`](#idd_edit_chord_suffix) | 23 | not documented |
| 61 | Edit Comment | [`IDD_EDIT_COMMENT_DIALOG`](#idd_edit_comment_dialog) | 3 | not documented |
| 62 | Edit Graphic Colors | [`Dialog`](#dialog) | 14 | not documented |
| 63 | Edit Instruments | [`EDIT_INSTRUMENTS_AND_ENSEMBLES_DIALOG`](#edit_instruments_and_ensembles_dialog) | 28 | Home > Instruments launcher — Reference p.185 |
| 64 | Edit Noteheads | [`NOTESTYLESDIALOG`](#notestylesdialog) | 5 | not documented |
| 65 | Edit Plugins | [`EDITPLUGINSDIALOG`](#editpluginsdialog) | 12 | not documented |
| 66 | Edit Text Styles | [`TEXTSTYLESDIALOG`](#textstylesdialog) | 7 | not documented |
| 67 | Edit Versions | [`IDD_MANAGE_VERSIONS_DIALOG`](#idd_manage_versions_dialog) | 22 | not documented |
| 68 | Edit Worksheets | [`IDD_EDITWORKSHEETEXERCISEDIALOG`](#idd_editworksheetexercisedialog) | 26 | not documented |
| 69 | Enter Serial Number | [`IDD_ENTERSERIALNUMBERDIALOGVISTA`](#idd_enterserialnumberdialogvista) | 5 | not documented |
| 70 | Enter Serial Number | [`IDD_ENTERSERIALNUMBERDIALOG`](#idd_enterserialnumberdialog) | 4 | not documented |
| 71 | Enter Server Details | [`IDD_CHOOSELICENCESERVERDIALOG`](#idd_chooselicenceserverdialog) | 3 | not documented |
| 72 | EPS Diagnostics | [`EPS_RESULTS_DLG`](#eps_results_dlg) | 3 | not documented |
| 73 | Export Categories | [`IDD_WORKSHEET_EXPORT_DIALOG`](#idd_worksheet_export_dialog) | 6 | not documented |
| 74 | Export Differences | [`IDD_EXPORT_DIFFERENCES_DIALOG`](#idd_export_differences_dialog) | 24 | not documented |
| 75 | Export House Style | [`IDD_EXPORTHOUSESTYLE`](#idd_exporthousestyle) | 3 | not documented |
| 76 | Export Worksheet | [`IDD_SAVEWORKSHEETDIALOG_REDUCED`](#idd_saveworksheetdialog_reduced) | 44 | not documented |
| 77 | (embedded pane, no title) | [`ExportVideoWindow`](#exportvideowindow) | 53 | File > Export > Video — Reference p.89 |
| 78 | Extract Part / Score Subset | [`IDD_VIRTUAL_PART_EXTRACT_DIALOG`](#idd_virtual_part_extract_dialog) | 15 | not documented |
| 79 | File Already Exists | [`REPLACEOPTIONSDIALOG`](#replaceoptionsdialog) | 5 | not documented |
| 80 | (embedded pane, no title) | [`FILEPROPERTIESDIALOG`](#filepropertiesdialog) | 16 | not documented |
| 81 | Filter | [`IDD_FILTERDIALOG`](#idd_filterdialog) | 25 | Home > Select > Advanced (Command+Option+Shift+F) — Reference p.207 |
| 82 | Finale Guitar Frames | [`GUITAR_FRAME_MAP`](#guitar_frame_map) | 14 | not documented |
| 83 | Foo | [`EXTENDEDMESSAGEBOX`](#extendedmessagebox) | 5 | not documented |
| 84 | Fretboard Options | [`FRETWINDOWOPTIONSDIALOG`](#fretwindowoptionsdialog) | 14 | not documented |
| 85 | Frozen | [`IDD_FROZEN_DIALOG`](#idd_frozen_dialog) | 2 | not documented |
| 86 | (embedded pane, no title) | [`GENERALSTAVETYPEDIALOG`](#generalstavetypedialog) | 23 | not documented |
| 87 | (embedded pane, no title) | [`GENERALTEXTSTYLEDIALOG`](#generaltextstyledialog) | 52 | not documented |
| 88 | Go to Bar | [`GOTOBARDIALOG`](#gotobardialog) | 3 | not documented |
| 89 | Go to Page | [`GOTOPAGEDIALOG`](#gotopagedialog) | 3 | not documented |
| 90 | GPO Playback Settings | [`GPOPLAYBACKSETTINGSDIALOG`](#gpoplaybacksettingsdialog) | 66 | not documented |
| 91 | Grid Settings | [`DIALOGEDITORGRIDDIALOG`](#dialogeditorgriddialog) | 11 | not documented |
| 92 | Group of Instruments | [`ARRANGESECTIONDIALOG`](#arrangesectiondialog) | 17 | not documented |
| 93 | Hit Points | [`IDD_HITPOINTDIALOG`](#idd_hitpointdialog) | 10 | not documented |
| 94 | (embedded pane, no title) | [`IDD_BASICABOUTDIALOG`](#idd_basicaboutdialog) | 3 | not documented |
| 95 | (embedded pane, no title) | [`IDD_DOCSETUP`](#idd_docsetup) | 7 | Quick Start > New Score setup pane — Reference p.26 |
| 96 | (embedded pane, no title) | [`IDD_FILTER_CLEFS`](#idd_filter_clefs) | 4 | not documented |
| 97 | (embedded pane, no title) | [`IDD_FILTER_LINES`](#idd_filter_lines) | 6 | not documented |
| 98 | (embedded pane, no title) | [`IDD_FILTER_NOTES_AND_CHORDS`](#idd_filter_notes_and_chords) | 66 | not documented |
| 99 | (embedded pane, no title) | [`IDD_FILTER_SYMBOLS`](#idd_filter_symbols) | 4 | not documented |
| 100 | (embedded pane, no title) | [`IDD_FILTER_TEXT`](#idd_filter_text) | 9 | not documented |
| 101 | (embedded pane, no title) | [`IDD_FLEXITIMEPAGE`](#idd_flexitimepage) | 24 | Note Input > Flexi-time launcher (Command+Shift+O) — Reference p.292 |
| 102 | (embedded pane, no title) | [`IDD_GENERICINPUTDIALOG`](#idd_genericinputdialog) | 4 | not documented |
| 103 | (embedded pane, no title) | [`IDD_IDEASEDITDIALOG`](#idd_ideaseditdialog) | 21 | not documented |
| 104 | (embedded pane, no title) | [`IDD_LOGVIEWPANE`](#idd_logviewpane) | 2 | not documented |
| 105 | (embedded pane, no title) | [`IDD_MIDIEXPORTOPTIONSDIALOG`](#idd_midiexportoptionsdialog) | 20 | File > Export > MIDI — Reference p.98 |
| 106 | (embedded pane, no title) | [`IDD_MIDIFILEPAGE`](#idd_midifilepage) | 24 | not documented |
| 107 | (embedded pane, no title) | [`IDD_MULTIPLEFOLDERSELECTIONDIALOG`](#idd_multiplefolderselectiondialog) | 6 | not documented |
| 108 | (embedded pane, no title) | [`IDD_NEWRENAME_DIALOG`](#idd_newrename_dialog) | 3 | not documented |
| 109 | (embedded pane, no title) | [`IDD_NOTATIONPAGE`](#idd_notationpage) | 46 | not documented |
| 110 | (embedded pane, no title) | [`IDD_PLAYBACKDICTIONARY_ARTICULATIONS`](#idd_playbackdictionary_articulations) | 27 | not documented |
| 111 | (embedded pane, no title) | [`IDD_PLAYBACKDICTIONARY_NOTEHEADS`](#idd_playbackdictionary_noteheads) | 13 | not documented |
| 112 | (embedded pane, no title) | [`IDD_PLAYBACKDICTIONARY_STAFFLINES`](#idd_playbackdictionary_stafflines) | 31 | not documented |
| 113 | (embedded pane, no title) | [`IDD_PLAYBACKDICTIONARY_STAFFTEXT`](#idd_playbackdictionary_stafftext) | 21 | not documented |
| 114 | (embedded pane, no title) | [`IDD_PLAYBACKDICTIONARY_SYMBOLS`](#idd_playbackdictionary_symbols) | 34 | not documented |
| 115 | (embedded pane, no title) | [`IDD_PLAYBACKDICTIONARY_SYSTEMTEXT`](#idd_playbackdictionary_systemtext) | 16 | not documented |
| 116 | (embedded pane, no title) | [`IDD_PLAYBACKDICTIONARY_TEXT_CONTROLCHANGE`](#idd_playbackdictionary_text_controlchange) | 4 | not documented |
| 117 | (embedded pane, no title) | [`IDD_PLAYBACKDICTIONARY_TEXT_DYNAMIC`](#idd_playbackdictionary_text_dynamic) | 8 | not documented |
| 118 | (embedded pane, no title) | [`IDD_PLAYBACKDICTIONARY_TEXT_DYNAMICCHANGE`](#idd_playbackdictionary_text_dynamicchange) | 10 | not documented |
| 119 | (embedded pane, no title) | [`IDD_PLAYBACKDICTIONARY_TEXT_DYNAMICENVELOPE`](#idd_playbackdictionary_text_dynamicenvelope) | 9 | not documented |
| 120 | (embedded pane, no title) | [`IDD_PLAYBACKDICTIONARY_TEXT_METRONOME`](#idd_playbackdictionary_text_metronome) | 2 | not documented |
| 121 | (embedded pane, no title) | [`IDD_PLAYBACKDICTIONARY_TEXT_PROGRAMCHANGE`](#idd_playbackdictionary_text_programchange) | 10 | not documented |
| 122 | (embedded pane, no title) | [`IDD_PLAYBACKDICTIONARY_TEXT_REPEAT`](#idd_playbackdictionary_text_repeat) | 2 | not documented |
| 123 | (embedded pane, no title) | [`IDD_PLAYBACKDICTIONARY_TEXT_RHYTHMICFEEL`](#idd_playbackdictionary_text_rhythmicfeel) | 23 | not documented |
| 124 | (embedded pane, no title) | [`IDD_PLAYBACKDICTIONARY_TEXT_RITACCEL`](#idd_playbackdictionary_text_ritaccel) | 6 | not documented |
| 125 | (embedded pane, no title) | [`IDD_PLAYBACKDICTIONARY_TEXT_SOUNDIDCHANGE`](#idd_playbackdictionary_text_soundidchange) | 5 | not documented |
| 126 | (embedded pane, no title) | [`IDD_PLAYBACKDICTIONARY_TEXT_TEMPO`](#idd_playbackdictionary_text_tempo) | 3 | not documented |
| 127 | (embedded pane, no title) | [`IDD_PLAYBACKDICTIONARY_TEXT_TEMPOSCALE`](#idd_playbackdictionary_text_temposcale) | 3 | not documented |
| 128 | (embedded pane, no title) | [`IDD_PROPERTIES_BARS`](#idd_properties_bars) | 9 | not documented |
| 129 | (embedded pane, no title) | [`IDD_PROPERTIES_GENERAL`](#idd_properties_general) | 18 | not documented |
| 130 | (embedded pane, no title) | [`IDD_PROPERTIES_GUITAR`](#idd_properties_guitar) | 10 | not documented |
| 131 | (embedded pane, no title) | [`IDD_PROPERTIES_LINES`](#idd_properties_lines) | 28 | not documented |
| 132 | (embedded pane, no title) | [`IDD_PROPERTIES_NOTES`](#idd_properties_notes) | 27 | not documented |
| 133 | (embedded pane, no title) | [`IDD_PROPERTIES_PLAYBACK`](#idd_properties_playback) | 76 | not documented |
| 134 | (embedded pane, no title) | [`IDD_PROPERTIES_TEXT`](#idd_properties_text) | 9 | not documented |
| 135 | (embedded pane, no title) | [`IDD_RESTS`](#idd_rests) | 19 | not documented |
| 136 | (embedded pane, no title) | [`IDD_SCOREINFOSETUP`](#idd_scoreinfosetup) | 11 | Quick Start > New Score setup pane — Reference p.26 |
| 137 | (embedded pane, no title) | [`IDD_SHEET_DEVICES`](#idd_sheet_devices) | 8 | not documented |
| 138 | (embedded pane, no title) | [`IDD_SHEET_EFFECT`](#idd_sheet_effect) | 41 | not documented |
| 139 | (embedded pane, no title) | [`IDD_SHEET_PREFSOUNDS`](#idd_sheet_prefsounds) | 10 | not documented |
| 140 | (embedded pane, no title) | [`IDD_SHEET_VSTSOUNDS`](#idd_sheet_vstsounds) | 28 | not documented |
| 141 | (embedded pane, no title) | [`IDD_SOUNDSDIALOG`](#idd_soundsdialog) | 42 | not documented |
| 142 | (embedded pane, no title) | [`IDD_TIMESETUP`](#idd_timesetup) | 13 | Quick Start > New Score setup pane — Reference p.26 |
| 143 | (embedded pane, no title) | [`IDD_TIMING_TRANSFORM_PAGE`](#idd_timing_transform_page) | 22 | not documented |
| 144 | (embedded pane, no title) | [`IDD_VELOCITY_TRANSFORM_PAGE`](#idd_velocity_transform_page) | 30 | not documented |
| 145 | (embedded pane, no title) | [`IDD_VIRTUALPARTAPPDOCSETUPDIALOG`](#idd_virtualpartappdocsetupdialog) | 17 | not documented |
| 146 | (embedded pane, no title) | [`IDD_VIRTUALPARTAPPHOUSESTYLEDIALOG`](#idd_virtualpartapphousestyledialog) | 31 | not documented |
| 147 | (embedded pane, no title) | [`IDD_VIRTUALPARTAPPLAYOUTDIALOG`](#idd_virtualpartapplayoutdialog) | 35 | not documented |
| 148 | (embedded pane, no title) | [`IDD_WORKSHEET_PAGE_EXERCISE_DETAILS`](#idd_worksheet_page_exercise_details) | 23 | not documented |
| 149 | (embedded pane, no title) | [`IDD_WORKSHEET_PAGE_NARROW_SEARCH`](#idd_worksheet_page_narrow_search) | 6 | not documented |
| 150 | (embedded pane, no title) | [`IDD_WORKSHEET_PAGE_PREVIEW`](#idd_worksheet_page_preview) | 2 | not documented |
| 151 | (embedded pane, no title) | [`IDD_WORKSHEET_PAGE_SEARCH_CRITERIA`](#idd_worksheet_page_search_criteria) | 17 | not documented |
| 152 | (embedded pane, no title) | [`IDD_WORKSHEET_PAGE_TEMPLATE`](#idd_worksheet_page_template) | 6 | not documented |
| 153 | (embedded pane, no title) | [`IDD_WORKSHEET_PAGE_TYPE_DOCSETUP`](#idd_worksheet_page_type_docsetup) | 18 | not documented |
| 154 | (embedded pane, no title) | [`IDD_WORKSHEET_PAGE_WORKSHEET_DETAILS`](#idd_worksheet_page_worksheet_details) | 19 | not documented |
| 155 | Ideas | [`ideasOrganiserWindow`](#ideasorganiserwindow) | 18 | not documented |
| 156 | Ideas (temporary GUI) | [`IDD_IDEASLISTDIALOG`](#idd_ideaslistdialog) | 14 | not documented |
| 157 | Import Chord Library | [`IDD_IMPORT_CHORD_LIBRARY_DIALOG`](#idd_import_chord_library_dialog) | 26 | not documented |
| 158 | Import House Style | [`IMPORTDIALOG`](#importdialog) | 19 | not documented |
| 159 | (embedded pane, no title) | [`ImportFileWindow`](#importfilewindow) | 68 | File > Import — Reference p.31 |
| 160 | (embedded pane, no title) | [`ImportMidiFileWindow`](#importmidifilewindow) | 55 | opening a .mid file — Reference p.34 |
| 161 | (embedded pane, no title) | [`INFORMATIONPROPERTIESDIALOG`](#informationpropertiesdialog) | 39 | not documented |
| 162 | (embedded pane, no title) | [`InspectorGadget`](#inspectorgadget) | 261 | Home > Edit > Inspector (Command+Shift+I) — Reference p.212 |
| 163 | Install Plug-ins | [`InstallPluginsDialog`](#installpluginsdialog) | 14 | not documented |
| 164 | Instrument Change | [`INSTRUMENTCHANGEDIALOG`](#instrumentchangedialog) | 12 | not documented |
| 165 | Instrument Names | [`GUITAR_INSTRUMENTNAMES_DIALOG`](#guitar_instrumentnames_dialog) | 14 | not documented |
| 166 | Instruments | [`CHOOSEINSTRUMENTDIALOG`](#chooseinstrumentdialog) | 11 | not documented |
| 167 | Instruments | [`OPTINSTRUMENTDIALOG`](#optinstrumentdialog) | 14 | not documented |
| 168 | Instruments and Staves | [`EDITINSTRUMENTSDIALOG`](#editinstrumentsdialog) | 19 | not documented |
| 169 | Key Signature | [`KEYSIGNATUREDIALOG`](#keysignaturedialog) | 9 | Notations > Common > Key Signature > More Options (K) — Reference p.342 |
| 170 | Keyword Name | [`IDD_ENTERKEYWORDNAME`](#idd_enterkeywordname) | 2 | not documented |
| 171 | Line | [`LINESTYLEDIALOG`](#linestyledialog) | 62 | not documented |
| 172 | Lines | [`LINESTYLESDIALOG`](#linestylesdialog) | 9 | not documented |
| 173 | Link Source | [`Dialog`](#dialog) | 8 | not documented |
| 174 | Live Tempo Options | [`IDD_LIVETEMPOCONFIGURATIONDIALOG`](#idd_livetempoconfigurationdialog) | 14 | not documented |
| 175 | Live Tempo Tap Points | [`IDD_LIVETEMPOTAPPOINTS`](#idd_livetempotappoints) | 14 | not documented |
| 176 | Log-in | [`IDD_TEACHER_LOG_IN_DIALOG`](#idd_teacher_log_in_dialog) | 5 | not documented |
| 177 | Low Memory Warning | [`SoundLoadingLowMemoryDialog`](#soundloadinglowmemorydialog) | 7 | not documented |
| 178 | Magnetic Layout Options | [`IDD_DODGER_DIALOG`](#idd_dodger_dialog) | 45 | Layout > Magnetic Layout launcher — Reference p.664 |
| 179 | Mail To | [`IDD_ENTEREMAILRECIPIENTDIALOG`](#idd_enteremailrecipientdialog) | 11 | not documented |
| 180 | ManuScript Data | [`PLUGINDATADIALOG`](#plugindatadialog) | 3 | not documented |
| 181 | ManuScript Method | [`PLUGINMETHODDIALOG`](#pluginmethoddialog) | 7 | not documented |
| 182 | ManuScript Plug-in | [`EDITPLUGINDIALOG`](#editplugindialog) | 14 | not documented |
| 183 | Menu and Shortcut Sets | [`IDD_EDITCOMMANDSETSDIALOG`](#idd_editcommandsetsdialog) | 5 | not documented |
| 184 | Message | [`ARRANGEWARNINGDIALOG`](#arrangewarningdialog) | 3 | not documented |
| 185 | MIDI Export Options | [`IDD_MIDIEXPORTOPTIONSDIALOG`](#idd_midiexportoptionsdialog) | 15 | File > Export > MIDI — Reference p.98 |
| 186 | Missing Fonts | [`Dialog`](#dialog) | 5 | not documented |
| 187 | Missing Graphic Files | [`Dialog`](#dialog) | 6 | not documented |
| 188 | More Update Score Options | [`IDD_USO_APPEARANCE_OPTIONS_DLG`](#idd_uso_appearance_options_dlg) | 20 | Update Score > More Options... — Reference p.28 |
| 189 | New Chord Diagram Library | [`IDD_NEWCHORDLIBRARYDIALOG`](#idd_newchordlibrarydialog) | 3 | not documented |
| 190 | New ManuScript Plug-in | [`NEWPLUGINDIALOG`](#newplugindialog) | 8 | not documented |
| 191 | New Part / Score Subset | [`IDD_VIRTUALPARTEDITDIALOG`](#idd_virtualparteditdialog) | 9 | not documented |
| 192 | New Version | [`IDD_CREATE_VERSION_DIALOG_NO_COMMENT_ON_CLOSE`](#idd_create_version_dialog_no_comment_on_close) | 6 | not documented |
| 193 | New Version | [`IDD_CREATE_VERSION_DIALOG_NO_COMMENT`](#idd_create_version_dialog_no_comment) | 3 | not documented |
| 194 | New Version | [`IDD_CREATE_VERSION_DIALOG_WITH_COMMENT_ON_CLOSE`](#idd_create_version_dialog_with_comment_on_close) | 8 | not documented |
| 195 | New Version | [`IDD_CREATE_VERSION_DIALOG_WITH_COMMENT`](#idd_create_version_dialog_with_comment) | 5 | not documented |
| 196 | New Voicing | [`IDD_NEW_EDIT_VOICING_DIALOG`](#idd_new_edit_voicing_dialog) | 11 | not documented |
| 197 | (embedded pane, no title) | [`NEW_EDIT_INSTRUMENT_DIALOG`](#new_edit_instrument_dialog) | 75 | not documented |
| 198 | Note Spacing Rule | [`SPACINGTABLEDIALOG`](#spacingtabledialog) | 81 | not documented |
| 199 | Notehead | [`NOTESTYLEDIALOG`](#notestyledialog) | 34 | not documented |
| 200 | (embedded pane, no title) | [`NOTESSTAVETYPEDIALOG`](#notesstavetypedialog) | 40 | not documented |
| 201 | (embedded pane, no title) | [`OKNOTAGAINDIALOG`](#oknotagaindialog) | 3 | not documented |
| 202 | Open MusicXML File | [`MXMLIMPORTDIALOG`](#mxmlimportdialog) | 14 | opening a MusicXML file — Reference p.45 |
| 203 | Open PhotoScore or AudioScore File | [`OPTIMPORTDIALOG`](#optimportdialog) | 12 | not documented |
| 204 | Page Number Change | [`PAGENUMBERCHANGEDIALOG`](#pagenumberchangedialog) | 9 | not documented |
| 205 | (embedded pane, no title) | [`PERCUSSIONSTAVETYPEDIALOG`](#percussionstavetypedialog) | 17 | not documented |
| 206 | Performance | [`PERFORMANCEDIALOG`](#performancedialog) | 49 | Play > Interpretation > Performance — Reference p.585 |
| 207 | Play in Background | [`DEVICEOWNERSHIPDIALOG`](#deviceownershipdialog) | 7 | not documented |
| 208 | Playback Devices | [`IDD_PLAYBACKCONFIGSDIALOG_SIMPLE`](#idd_playbackconfigsdialog_simple) | 12 | not documented |
| 209 | Playback Devices | [`IDD_PLAYBACKCONFIGSDIALOG`](#idd_playbackconfigsdialog) | 13 | not documented |
| 210 | (embedded pane, no title) | [`PLUGINTRACEDIALOG`](#plugintracedialog) | 4 | not documented |
| 211 | (embedded pane, no title) | [`PrintFullScoreOrPartsTable`](#printfullscoreorpartstable) | 6 | not documented |
| 212 | (embedded pane, no title) | [`PROGRESSDIALOG`](#progressdialog) | 3 | not documented |
| 213 | Proof-reading Notes | [`RESULTSDIALOG`](#resultsdialog) | 4 | not documented |
| 214 | (embedded pane, no title) | [`PROPERTYSHEET_DIALOG`](#propertysheet_dialog) | 5 | not documented |
| 215 | (embedded pane, no title) | [`PROPERTYSHEET_LIST_DIALOG`](#propertysheet_list_dialog) | 2 | not documented |
| 216 | (embedded pane, no title) | [`PROPERTYSHEET_LISTBOX_DIALOG`](#propertysheet_listbox_dialog) | 4 | not documented |
| 217 | Radio Button Properties | [`RADIOPROPERTIESDIALOG`](#radiopropertiesdialog) | 25 | not documented |
| 218 | Redo History | [`REDODIALOG`](#redodialog) | 3 | not documented |
| 219 | Rehearsal Mark | [`REHEARSALMARKDIALOG`](#rehearsalmarkdialog) | 10 | not documented |
| 220 | Rename Dialog | [`IDD_WORKSHEET_RENAME_DIALOG`](#idd_worksheet_rename_dialog) | 3 | not documented |
| 221 | Repeats | [`IDD_PLAYREPEATSDIALOG`](#idd_playrepeatsdialog) | 8 | Play > Interpretation > Repeats — Reference p.604 |
| 222 | (embedded pane, no title) | [`REPEATTEXTSTYLEDIALOG`](#repeattextstyledialog) | 6 | not documented |
| 223 | Run Script | [`SCRIPTDIALOG`](#scriptdialog) | 3 | not documented |
| 224 | (embedded pane, no title) | [`SAVEAUDIODIALOG`](#saveaudiodialog) | 48 | File > Export > Audio — Reference p.88 |
| 225 | (embedded pane, no title) | [`SAVEGRAPHICSDIALOG`](#savegraphicsdialog) | 44 | File > Export > Graphics — Reference p.93 |
| 226 | (embedded pane, no title) | [`SaveManuscriptPaperWindow`](#savemanuscriptpaperwindow) | 18 | not documented |
| 227 | (embedded pane, no title) | [`SCORCHPROPERTIESDIALOG`](#scorchpropertiesdialog) | 72 | not documented |
| 228 | Select Bars | [`SELECTBARSDIALOG`](#selectbarsdialog) | 8 | not documented |
| 229 | Set Idea Destination | [`IDD_SETIDEADESTINATIONDIALOG`](#idd_setideadestinationdialog) | 6 | not documented |
| 230 | Shift Hit Points | [`IDD_HITPOINT_SHIFT`](#idd_hitpoint_shift) | 3 | not documented |
| 231 | Show Empty Staves | [`SHOWSTAVESDIALOG`](#showstavesdialog) | 4 | not documented |
| 232 | Special Page Break | [`IDD_SPECIALPAGEBREAKDIALOG`](#idd_specialpagebreakdialog) | 8 | Layout > Breaks > Special Page Break (Command+Shift+Return) — Reference p.671 |
| 233 | Summary of Differences | [`IDD_SUMMARY_OF_DIFFERENCES`](#idd_summary_of_differences) | 2 | not documented |
| 234 | Symbol | [`SYMBOLDIALOG`](#symboldialog) | 35 | Notations > Symbols > More (Z) — Reference p.378 |
| 235 | Symbol | [`SYMBOLSDIALOG`](#symbolsdialog) | 16 | not documented |
| 236 | System Object Positions | [`FORMATSECTIONSDIALOG`](#formatsectionsdialog) | 3 | not documented |
| 237 | Tab | [`GUITAR_TAB_DIALOG`](#guitar_tab_dialog) | 5 | not documented |
| 238 | (embedded pane, no title) | [`TABBEDSTAVETYPEDIALOG`](#tabbedstavetypedialog) | 13 | not documented |
| 239 | Text | [`LINESTYLECAPTIONDIALOG`](#linestylecaptiondialog) | 7 | not documented |
| 240 | Text Properties | [`TEXTPROPERTIESDIALOG`](#textpropertiesdialog) | 27 | not documented |
| 241 | (embedded pane, no title) | [`TierLimitationDialog`](#tierlimitationdialog) | 5 | not documented |
| 242 | Time Signature | [`TIMESIGNATUREDIALOG`](#timesignaturedialog) | 17 | Notations > Common > Time Signature > More Options (T) — Reference p.347 |
| 243 | Timecode and Duration | [`TIMECODESETTINGSDIALOG`](#timecodesettingsdialog) | 34 | Play > Video > Timecode — Reference p.615 |
| 244 | Transpose | [`TRANSPOSEDIALOG`](#transposedialog) | 17 | Note Input > Note Input > Transpose (Shift+T) — Reference p.275 |
| 245 | Tuplet | [`ID_TUPLET_DIALOG`](#id_tuplet_dialog) | 14 | Note Input > Note Input > Triplets > Other — Reference p.267 |
| 246 | Type of Material | [`IDD_WORKSHEET_SEARCH_CRITERIA_DIALOG`](#idd_worksheet_search_criteria_dialog) | 13 | not documented |
| 247 | Undo History | [`UNDODIALOG`](#undodialog) | 3 | not documented |
| 248 | Update Plug-in | [`dlgUpdatePluginOptions`](#dlgupdatepluginoptions) | 11 | not documented |
| 249 | Update Score | [`IDD_UPDATE_SCORE_DIALOG`](#idd_update_score_dialog) | 12 | opening a Sibelius 5-or-earlier score — Reference p.27 |
| 250 | (embedded pane, no title) | [`UploadToScoreExchangeBackStageWindow`](#uploadtoscoreexchangebackstagewindow) | 53 | not documented |
| 251 | (embedded pane, no title) | [`VERTICALTEXTSTYLEDIALOG`](#verticaltextstyledialog) | 22 | not documented |
| 252 | (embedded pane, no title) | [`WelcomeMessage`](#welcomemessage) | 3 | not documented |
| 253 | Word Menus | [`MUSICTERMSLISTDIALOG`](#musictermslistdialog) | 8 | not documented |
| 254 | Worksheet Creator | [`IDD_WORKSHEET_EXERCISE_WIZARD`](#idd_worksheet_exercise_wizard) | 6 | not documented |
| 255 | XF Channel Selection | [`IDD_XFIMPORTCHANNELSDIALOG`](#idd_xfimportchannelsdialog) | 4 | not documented |
| 256 | (embedded pane, no title) | [`YESNONOTAGAINDIALOG`](#yesnonotagaindialog) | 3 | not documented |
| 257 | (embedded pane, no title) | [`YESNONOTAGAINDIALOG`](#yesnonotagaindialog) | 3 | not documented |

## 2. Engraving Rules index

Appearance > House Style > Engraving Rules (Command+Shift+E), Reference p.684. Each page is a `.ui` with class `HS_*` (*exact*). Group-box titles below summarise each page (*exact*). Per the brief, individual controls are not listed; they are in the `.ui` dump of the scratch analysis and are covered by the engraving research.

| Class | Group boxes on the page (exact titles) | Controls |
|---|---|---|
| `HS_ARTICULATION_DIALOG` | Horizontal Position · Vertical Position | 110 |
| `HS_BARLINE_DIALOG` | Appearance | 51 |
| `HS_BARNUMBER_DIALOG` | Appearance · Show on Staves · Text Style · Horizontal Position · Vertical Position | 51 |
| `HS_BRACKET_DIALOG` | Bracket · Sub-bracket · Brace | 25 |
| `HS_CHORD_SYMBOLS_DIALOG` | Appearance · Suffix Elements · Parentheses | 65 |
| `HS_FRAMES_DIALOG` | Chord and Scale Diagram Design · Fret Number · Chord Text · Fingering Text · Horizontal Chord and Scale Diagrams · Tab | 63 |
| `HS_INSTRUMENT_DIALOG` | Instrument and Staff Names · Instrument Changes · Formatting · System Separators | 42 |
| `HS_JAZZ_SYMBOLS` | Scoops · Plops · Falls and Doits | 48 |
| `HS_KEYSIGNATURE_DIALOG` | Clefs · Key Signatures | 28 |
| `HS_LINE_DIALOG` | Hairpins · Split Lines · Arpeggio Lines | 37 |
| `HS_MULTIREST_DIALOG` | Multirests · Repeat Bars · Cross-staff passages | 31 |
| `HS_NOTE2_DIALOG` | Notes · Note Spacings · Two-Note Tremolos | 33 |
| `HS_NOTESTEMSANDBEAMS_DIALOG` | Beam Positions · Beam Appearance · Stems · Beamed Rests | 72 |
| `HS_NOTE_DIALOG` | Accidentals in Chords · Rhythm Dots · Cautionary Accidentals · Cross-staff Accidentals | 35 |
| `HS_REHEARSALMARK_DIALOG` | — | 7 |
| `HS_RESTS_DIALOG` | Grouping of rests in vertical space in multiple voices · Group vertical alignment of rests according to: | 7 |
| `HS_SLURSANDTIES_DIALOG` | Direction · Ends · Magnetic Layout · Height · Shape · Thickness | 81 |
| `HS_SYSTEMBREAKDIALOG` | Layout · Justification · Staff Design · Optimize Staff Spacing Settings | 39 |
| `HS_TEXT_DIALOG` | Lyrics | 21 |
| `HS_TIES2_DIALOG` | Ties Above/Below on Stem Side · Ties Between Notes · Ties in Spaces · Cross-staff Ties | 38 |
| `HS_TIES_DIALOG` | Shape · Thickness · Height · Ties Above/Below on Notehead Side · Tie Styles | 72 |
| `HS_TIMESIGNATURE_DIALOG` | Courtesy Time Signatures | 16 |
| `HS_TUPLETDIALOG` | Position on Notes · Number Angle · Auto Bracket · Vertical Distance from Notes · Horizontal Distance from Notes | 39 |

## 3. Manual defaults for key dialogs

| Dialog | Option | Manual default | Source |
|---|---|---|---|
| Update Score | Create dynamic parts | recommended on | exact, Reference p.28 |
| Update Score | Play repeats | normally disabled (already on) | exact, Reference p.28 |
| Update Score | Keep custom beam groupings | leave on | exact, Reference p.28 |
| Update Score | Use Magnetic Layout | leave on (recommended) | exact, Reference p.28 |
| Renotate Performance | Quantization unit / Notate using triplets / two voices per staff / arpeggio lines / grace notes / Create new instrument | not documented | exact, Reference p.291 |
| Flexi-time (count-in) | click before recording | one full bar of clicks (default) | exact, Reference p.289 |
| Flexi-time (click) | click sounds | high woodblock on beat 1, low woodblock on other beats; compound meters subdivided | exact, Reference p.290 |
| New Feature Set | Base on default set | on | exact, Reference p.146 |
| Print | Print parts | on only when printing from a part tab | exact, Reference p.81 |
| Print | Printer | system default printer | exact, Reference p.81 |
| Print | Scale | 100% | exact, Reference p.81 |
| Export PDF | Filename | score filename + part name | exact, Reference p.93 |
| Parts > Copies | Copies column | 0–99 per part | exact, Reference p.706 |
| Paste as Cue (pref) | Show bar rests with cue (in parts) | on | exact, Reference p.157 |

## 4. Every dialog, control by control

### ExportUploadMediaDialog

Window title: **[Upload to Foo]** · file `r454_3d9b3f7.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `successIcon` | — | — | — |
| — | Label | `warningIcon` | — | — | — |
| — | Label | `errorIcon` | — | — | — |
| — | Label | `lblInfo` | [Exporting foo...] | — | — |
| — | Label | `lblErrorInfo` | [Error goes here] | — | — |
| — | ProgressBar | `progressBar` | — | — | value 0 |
| — | LineEdit | `edURL` | — | — | — |
| — | PushButton | `btnCancel` | [Cancel Export] | — | — |
| — | PushButton | `btnCopyLink` | Copy Link | — | — |
| — | PushButton | `btnWatch` | [Watch on foo] | — | — |
| — | Label | `label` | File size: | — | — |
| — | Label | `lblFileSize` | [xxx MB] | — | — |
| — | Label | `label_3` | Uploaded: | — | — |
| — | Label | `lblTimeRemaining` | [x mins yy secs] | — | — |
| — | Label | `label_5` | Estimated time remaining: | — | — |
| — | Label | `lblUploaded` | [xxx MB] | — | — |
| — | Label | `label_7` | Upload speed: | — | — |
| — | Label | `lblUploadSpeed` | [xxKB/sec] | — | — |
| — | Label | `lblTitleHeading` | Title: | — | — |
| — | Label | `lblTitle` | [The Magnificent Foo] | — | — |
| — | Label | `lblDurationHeading` | Duration: | — | — |
| — | Label | `lblFormat` | [480p] | — | — |
| — | Label | `lblFormatHeading` | Format: | — | — |
| — | Label | `lblDuration` | [x mins yy secs] | — | — |
| — | Label | `lblCategoryHeading` | Category: | — | — |
| — | Label | `lblCategory` | [Music] | — | — |
| — | Label | `lblTypeHeading` | Type: | — | — |
| — | Label | `lblLicenceHeading` | License type: | — | — |
| — | Label | `lblLicence` | [Keep your filthy mitts off] | — | — |
| — | Label | `lblType` | [Original] | — | — |
| — | PushButton | `btnHideOrClose` | [Hide/Close] | — | — |

### IDD_MACLICENCEAGREEMENTDIALOG

Window title: **%app License Agreement** · file `r367_3d6742d.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | PlainTextEdit | `—` | — | — | — |
| — | DialogButtonBox | `—` | — | — | — |

### IDD_ABOUTDIALOG

Window title: **About Sibelius** · file `r384_3d71366.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `ID_BITMAPCONTROL` | — | — | — |

### IDD_WORKSHEETADDCATEGORYDIALOG

Window title: **Add Category** · file `r477_3dab1c2.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `label` | New category name: | — | — |
| — | LineEdit | `IDC_WORKSHEET_ADD_CATEGORY_NAME_EDIT` | — | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### IDD_ADD_COMMENT_DIALOG

Window title: **Add Comment** · file `r282_3d28db0.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_COMMENT_STATIC` | Enter your comment below: | — | — |
| — | PlainTextEdit | `IDC_COMMENT_EDIT` | — | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### KEYBINDINGDIALOG

Window title: **Add Keyboard Shortcut** · file `r241_3d0bef3.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `ID_KEYKEYPROMPT2` | Feature: | — | — |
| — | Label | `IDC_COMMANDDESC` | — | — | — |
| — | Label | `ID_KEYKEYPROMPT` | Key: | — | — |
| — | SibHotKeyLineEditQWidget | `ID_KEYKEY` | — | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### CREATEINSTRUMENTDIALOG

Window title: **Add or Remove Instruments** · file `r324_3d47d71.txt` (exact). Opened from: Home > Instruments > Add or Remove (I) — Reference p.168.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `IDC_CUSTOM2` | Add Instrument | — | — |
| Add Instrument | Label | `findLabel` | Find: | — | — |
| Add Instrument | LineEdit | `CREATEINSTRUMENT_FIND` | — | — | — |
| Add Instrument | Label | `ensemblesLabel` | Choose from: | — | — |
| Add Instrument | ComboBox | `CREATEINSTRUMENT_ENSEMBLES` | — | — | — |
| Add Instrument | TreeView | `CREATEINSTRUMENT_INSTRUMENTS` | — | — | — |
| — | Label | `CREATEINSTRUMENT_STAVE_TITLE` | Staves in score: | — | — |
| — | PushButton | `CREATEINSTRUMENT_ADD` | Add to Score | — | — |
| — | PushButton | `CREATEINSTRUMENT_REMOVE` | Delete from Score | — | — |
| — | Label | `IDC_STATIC1` | Move | — | — |
| — | PushButton | `EDITINSTRUMENTS_MOVEUP` | Up | — | — |
| — | PushButton | `EDITINSTRUMENTS_MOVEDOWN` | Down | — | — |
| — | Label | `IDC_EXTRA_STAFF_CAPTION` | Extra staff | — | — |
| — | PushButton | `EDITINSTRUMENTS_ADDSTAFFABOVE` | Above | — | — |
| — | PushButton | `EDITINSTRUMENTS_ADDSTAFFBELOW` | Below | — | — |
| — | TableView | `CREATEINSTRUMENT_TO` | — | — | — |
| — | CheckBox | `ID_DISPLAY_IN_ENGLISH` | Display instrument names in English | — | unchecked |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### IDD_SAVEWORKSHEETDIALOG

Window title: **Add to Worksheet Creator** · file `r320_3d44aea.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `IDC_SAVEASWORKSHEET_INFOSEPARATOR` | Details | — | — |
| Details | Label | `IDC_SAVEASWORKSHEET_SAVEASLABEL` | Type: | — | — |
| Details | RadioButton | `IDC_SAVEASWORKSHEET_WORKSHEETRADIO` | Teaching and learning materials | — | unchecked |
| Details | RadioButton | `IDC_SAVEASWORKSHEET_TEMPLATERADIO` | Template | — | unchecked |
| Details | Label | `IDC_SAVEASWORKSHEET_NAMELABEL` | Name (in dialog) | — | — |
| Details | LineEdit | `IDC_SAVEASWORKSHEET_NAME` | — | — | — |
| Details | Label | `IDC_SAVEASWORKSHEET_TITLELABEL` | Title (in score) | — | — |
| Details | LineEdit | `IDC_SAVEASWORKSHEET_TITLE` | — | — | — |
| Details | Label | `IDC_SAVEASWORKSHEET_DESCLABEL` | Description (for teacher) | — | — |
| Details | PlainTextEdit | `IDC_SAVEASWORKSHEET_DESCR` | — | — | — |
| Details | Label | `IDC_SAVEASWORKSHEET_INSTLABEL` | Instructions (for student) | — | — |
| Details | PlainTextEdit | `IDC_SAVEASWORKSHEET_INSTR` | — | — | — |
| Details | Label | `IDC_SAVEASWORKSHEET_DIFFLABEL` | Curriculum level | — | — |
| Details | LineEdit | `IDC_SAVEASWORKSHEET_DIFFICULTY` | — | — | — |
| Details | Label | `IDC_SAVEASWORKSHEET_COMPLABEL` | Can be completed | — | — |
| Details | CheckBox | `IDC_SAVEASWORKSHEET_PAPERCHECK` | On paper | — | unchecked |
| Details | Label | `IDC_SAVEASWORKSHEET_SIZELABEL` | Size of group | — | — |
| Details | RadioButton | `IDC_SAVEASWORKSHEET_INDIVRADIO` | Individuals | — | unchecked |
| Details | CheckBox | `IDC_SAVEASWORKSHEET_ATCOMPUTERCHECK` | At the computer | — | unchecked |
| Details | RadioButton | `IDC_SAVEASWORKSHEET_LIMITEDSIZERADIO` | Small groups | — | unchecked |
| Details | CheckBox | `IDC_SAVEASWORKSHEET_PERFORMCHECK` | By performing | — | unchecked |
| Details | RadioButton | `IDC_SAVEASWORKSHEET_ANYSIZERADIO` | Groups of any size | — | unchecked |
| Details | Label | `IDC_SAVEASWORKSHEET_TEACHERACTIONLABEL` | Teacher involvement | — | — |
| Details | CheckBox | `IDC_SAVEASWORKSHEET_TEACHERINVOLVEDLABEL` | Involved | — | unchecked |
| Details | CheckBox | `IDC_SAVEASWORKSHEET_TEACHERACCESS_TO_SIBELIUS_LABEL` | Needs access to Sibelius | — | unchecked |
| — | GroupBox | `IDC_SAVEASWORKSHEET_SETUPSEPARATOR` | Options | — | — |
| Options | Label | `IDC_SAVEASWORKSHEET_THISLABEL` | Contains: | — | — |
| Options | RadioButton | `IDC_SAVEASWORKSHEET_DATASCORERADIO` | Random questions | — | unchecked |
| Options | RadioButton | `IDC_SAVEASWORKSHEET_UNIQUESCORERADIO` | Fixed questions | — | unchecked |
| Options | Label | `IDC_SAVEASWORKSHEET_BARSLABEL` | Bars per question: | — | — |
| Options | LineEdit | `IDC_BARS_PER_QUESTION` | — | — | — |
| Options | Label | `IDC_SAVEASWORKSHEET_QUESTIONSLABEL` | Questions per system: | — | — |
| Options | ComboBox | `IDC_QUESTIONS_PER_SYSTEM_COMBO` | — | — | — |
| Options | CheckBox | `IDC_SAVEASWORKSHEET_SOURCEBOXCHECK` | Bar 1 is a box of possible answers | — | unchecked |
| Options | Label | `IDC_SAVEASWORKSHEET_STUDENTLABEL` | Voices shown on student sheet | — | — |
| Options | CheckBox | `IDC_SAVEASWORKSHEET_STUV1CHECK` | 1 | — | unchecked |
| Options | CheckBox | `IDC_SAVEASWORKSHEET_STUV2CHECK` | 2 | — | unchecked |
| Options | CheckBox | `IDC_SAVEASWORKSHEET_STUV3CHECK` | 3 | — | unchecked |
| Options | CheckBox | `IDC_SAVEASWORKSHEET_STUV4CHECK` | 4 | — | unchecked |
| Options | CheckBox | `IDC_SAVEASWORKSHEET_ANSWERSHEET_CHECK` | Answer sheet | — | unchecked |
| Options | Label | `IDC_SAVEASWORKSHEET_ANSWERSLABEL` | Voices shown on answer sheet | — | — |
| Options | CheckBox | `IDC_SAVEASWORKSHEET_ANSV1CHECK` | 1 | — | unchecked |
| Options | CheckBox | `IDC_SAVEASWORKSHEET_ANSV2CHECK` | 2 | — | unchecked |
| Options | CheckBox | `IDC_SAVEASWORKSHEET_ANSV3CHECK` | 3 | — | unchecked |
| Options | CheckBox | `IDC_SAVEASWORKSHEET_ANSV4CHECK` | 4 | — | unchecked |
| — | GroupBox | `IDC_SAVEASWORKSHEET_SAVESEPARATOR` | Category | — | — |
| Category | PlainTextEdit | `IDC_SAVEWORKSHEET_CATEGORYPATH_DISPLAY` | — | — | — |
| Category | ListWidget | `IDC_SAVEASWORKSHEET_CATEGORYLISTBOX` | — | — | — |
| Category | PushButton | `IDB_SAVEASWORKSHEET_LIST_NEXT` | Choose | — | — |
| Category | PushButton | `IDB_SAVEASWORKSHEET_LIST_PREV` | Back | — | — |
| Category | PushButton | `IDB_SAVEASWORKSHEET_EDIT_CATEGORIES` | Edit... | — | — |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### ALIGN_STAVES_DIALOG

Window title: **Align Staves** · file `r414_3d84805.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_STATIC` | This operation affects all pages in the current selection, not individual staves or systems. It is advisable to lock the format so that the changes don't affect other pages. | — | — |
| — | CheckBox | `IDC_LOCK_FORMAT` | Lock format before making changes | — | unchecked |
| — | Label | `IDC_STATIC` | Reset position of staves: | — | — |
| — | CheckBox | `IDC_RESET_TOP` | At top of page | — | unchecked |
| — | CheckBox | `IDC_RESET_BOTTOM` | At bottom of page | — | unchecked |
| — | CheckBox | `IDC_ALIGN_STAVES` | Align staves on selected pages | — | unchecked |
| — | RadioButton | `IDC_FIRST_PAGE` | With first selected page | — | unchecked |
| — | RadioButton | `IDC_LAST_PAGE` | With last selected page | — | unchecked |
| — | RadioButton | `IDC_RIGHT_PAGE` | Right pages with facing left pages | — | unchecked |
| — | RadioButton | `IDC_LEFT_PAGE` | Left pages with facing right pages | — | unchecked |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### ALIGNMENTTEXTSTYLEDIALOG

Window title: **(none: embedded pane/page)** · file `r298_3d34ee1.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `IDC_CUSTOM1` | Horizontal Alignment | — | — |
| Horizontal Alignment | RadioButton | `TSPD_ALIGNTOPAGE` | Align to note: | — | unchecked |
| Horizontal Alignment | RadioButton | `TSPD_ALIGNTONOTE_LEFT` | Left | — | unchecked |
| Horizontal Alignment | RadioButton | `TSPD_ALIGNTONOTE_RIGHT` | Right | — | unchecked |
| Horizontal Alignment | RadioButton | `TSPD_ALIGNTONOTE_CENTER` | Centered | — | unchecked |
| Horizontal Alignment | RadioButton | `TSPD_ALIGNTOPAGE_LEFT` | Left | — | unchecked |
| Horizontal Alignment | RadioButton | `TSPD_ALIGNTONOTE` | Align to page: | — | unchecked |
| Horizontal Alignment | RadioButton | `TSPD_ALIGNTOPAGE_RIGHT` | Right | — | unchecked |
| Horizontal Alignment | RadioButton | `TSPD_ALIGNTOPAGE_CENTER` | Centered | — | unchecked |
| Horizontal Alignment | RadioButton | `TSPD_ALIGNTOPAGE_INSIDE` | Inside edge | — | unchecked |
| Horizontal Alignment | RadioButton | `TSPD_ALIGNTOPAGE_OUTSIDE` | Outside edge | — | unchecked |
| Horizontal Alignment | CheckBox | `TSPD_ALIGNTOPAGE_ALIGNTOSTAFFMARGINS` | At left of page, align to 'No Names' staff margin | — | unchecked |
| Horizontal Alignment | CheckBox | `TSPD_ALIGNTOPAGE_SNAPTOMARGIN` | Snap to margin | — | unchecked |
| Horizontal Alignment | CheckBox | `TSPD_FIRST_PAGE_MARGINS_ONLY_HORIZ` | Relative to first page margins only | — | unchecked |
| Horizontal Alignment | Label | `firstLineIndentStatic` | Indent of first lines: | — | — |
| Horizontal Alignment | LineEdit | `IDC_INDENT_OF_FIRST_LINE` | — | — | — |
| Horizontal Alignment | Label | `spacesStatic` | spaces | — | — |
| Horizontal Alignment | Label | `nextLinesIndentStatic` | Indent of subsequent lines: | — | — |
| Horizontal Alignment | LineEdit | `IDC_INDENT_AFTER_FIRST_LINE` | — | — | — |
| Horizontal Alignment | Label | `spacesStatic2` | spaces | — | — |
| Horizontal Alignment | Label | `label_5` | Tracking: | — | — |
| Horizontal Alignment | LineEdit | `IDC_GENERAL_TRACKING` | — | — | — |

### ARRANGESTYLEDIALOG

Window title: **Arrange Style** · file `r270_3d23170.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_STATIC_NAME` | Name: | — | — |
| — | LineEdit | `IDC_STYLENAME` | — | — | — |
| — | Label | `IDC_STATIC_DESCRIPTION` | Description: | — | — |
| — | PlainTextEdit | `IDC_STYLEDESCRIPTION` | — | — | — |
| — | GroupBox | `IDC_CUSTOM1` | Groups of Instruments | — | — |
| Groups of Instruments | Label | `IDC_STATIC_ARRANGE_BLURB` | Arrange divides the source music into 'lines' of notes and pastes these into 'groups' of similar instruments. | — | — |
| Groups of Instruments | Label | `IDC_STATIC_ARRANGE_BLURB2` | You can define these groups and how the lines are assigned to them, e.g. highest line(s) to the first listed group, lowest line(s) to the last listed group. | — | — |
| Groups of Instruments | Label | `IDC_STATIC_ARRANGE_BLURB3` | Consult Sibelius Reference for full details. | — | — |
| Groups of Instruments | Label | `IDC_STATIC_TYPE_OF_MUSIC` | Which lines go into the first group: | — | — |
| Groups of Instruments | ComboBox | `IDC_SORTSECTIONS` | — | — | — |
| Groups of Instruments | TableView | `IDC_SECTIONLIST` | — | — | — |
| Groups of Instruments | PushButton | `IDC_EDITSECTION` | Edit... | — | — |
| Groups of Instruments | PushButton | `IDC_NEWSECTION` | New... | — | — |
| Groups of Instruments | PushButton | `IDC_DELETE` | Delete | — | — |
| Groups of Instruments | PushButton | `IDC_MOVEUP` | Move Up | — | — |
| Groups of Instruments | PushButton | `IDC_MOVEDOWN` | Move Down | — | — |
| Groups of Instruments | Label | `IDC_STATIC` | Use these buttons to add or edit groups and change their order. | — | — |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### ARRANGEDIALOG

Window title: **Arrange Styles** · file `r264_3d1b074.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | ListWidget | `IDC_ARRANGESTYLE` | — | — | — |
| — | Label | `IDC_ARRANGEDESC` | — | — | — |
| — | Label | `IDC_STATIC` | Arrange works like an intelligent copy and paste. | — | — |
| — | Label | `IDC_STATIC` | 1. Select a passage you want to arrange and choose Copy. | — | — |
| — | Label | `IDC_STATIC` | 2. Find or create the staves you want to arrange into, select a passage and choose Arrange. | — | — |
| — | PushButton | `IDC_EDITSTYLE` | Edit... | — | — |
| — | PushButton | `IDC_NEWSTYLE` | New... | — | — |
| — | PushButton | `IDC_DELETESTYLE` | Delete | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### IDD_PLUGINOPTIONSDIALOG

Window title: **Audio Engine Options** · file `r554_4bacd4b.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | CheckBox | `IDC_USE_ENGINE` | Use virtual instruments and effects (requires restart of Sibelius) | — | unchecked |
| — | GroupBox | `IDC_AUDIO_GROUP` | Audio Interface | — | — |
| Audio Interface | Label | `IDC_STATIC` | Outputs: | — | — |
| Audio Interface | Label | `IDC_STATIC` | Latency: | — | — |
| Audio Interface | ComboBox | `IDC_AUDIO_INTERFACE` | — | — | — |
| Audio Interface | Label | `IDC_STATIC` | Hz | — | — |
| Audio Interface | Label | `IDC_STATIC` | ms | — | — |
| Audio Interface | LineEdit | `IDC_LATENCY` | — | — | — |
| Audio Interface | Label | `IDC_STATIC` | Interface: | — | — |
| Audio Interface | ComboBox | `IDC_AUDIO_OUTPUTS` | — | — | — |
| Audio Interface | PushButton | `IDC_ASIO_BUTTON` | ASIO Setup... | — | — |
| Audio Interface | Label | `IDC_STATIC` | Buffer size: | — | — |
| Audio Interface | ComboBox | `IDC_BUFFER_SIZE` | — | — | — |
| Audio Interface | Label | `IDC_STATIC` | samples | — | — |
| Audio Interface | Label | `IDC_STATIC` | Sample rate: | — | — |
| Audio Interface | ComboBox | `IDC_SAMPLE_RATE` | — | — | — |
| Audio Interface | CheckBox | `IDC_RELEASE_IN_BACKGROUND` | Release device when %app is in the background | — | — |
| — | GroupBox | `IDC_VIEF_GROUP` | Virtual Instruments and Effects Folder | — | — |
| Virtual Instruments and Effects Folder | PushButton | `IDC_BROWSE` | Folders... | — | — |
| Virtual Instruments and Effects Folder | Label | `IDC_RESCAN_STATIC` | If you have added or removed virtual instruments or effects, click Rescan to check the folder next time Sibelius runs (requires restart of Sibelius). | — | — |
| Virtual Instruments and Effects Folder | PushButton | `IDC_RESCAN_PLUGINS` | Rescan | — | — |
| — | GroupBox | `IDC_REWIRE_GROUP` | ReWire | — | — |
| ReWire | Label | `IDC_REWIRE_STATIC` | %app integrates with ReWire hosts. If you experience problems with communication between your ReWire host and %app, click Repair to restore the ReWire association. | — | — |
| ReWire | PushButton | `IDC_REWIRE_FIX` | Repair | — | — |
| ReWire | Label | `IDS_REWIRE_CLEANUP` | If %app is starting up in ReWire mode when it shouldn't, click Clean Up to fix this. | — | — |
| ReWire | PushButton | `IDC_REWIRE_CLEANUP` | Clean Up | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### AUTOLAYOUTDIALOG

Window title: **Auto Breaks** · file `r382_3d6f615.txt` (exact). Opened from: Layout > Breaks > Auto Breaks — Reference p.666.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `IDC_CUSTOM4` | System Breaks | — | — |
| System Breaks | CheckBox | `IDC_USE_AUTO_SYSTEM_BREAKS` | Use auto system breaks | — | unchecked |
| System Breaks | RadioButton | `IDC_REGULAR_AUTO_SYSTEM_BREAKS` | Every | — | unchecked |
| System Breaks | LineEdit | `IDC_AUTO_SYSTEM_BREAK_GROUP_SIZE` | — | — | — |
| System Breaks | Label | `IDC_AUTO_SYSTEM_BREAK_BARS_STATIC` | bars | — | — |
| System Breaks | CheckBox | `IDC_AUTO_SYSTEM_BREAKS_ACT_AS_SOON_AS_POSSIBLE` | If exceeded due to locked formatting, break as soon as possible | — | unchecked |
| System Breaks | RadioButton | `IDC_SPECIFIC_AUTO_SYSTEM_BREAKS` | At or before: | — | unchecked |
| System Breaks | CheckBox | `IDC_AUTO_SYSTEM_BREAK_AT_REHEARSAL_MARK` | Rehearsal marks | — | unchecked |
| System Breaks | CheckBox | `IDC_AUTO_SYSTEM_BREAK_AT_TEMPO_TEXT` | Tempo text | — | unchecked |
| System Breaks | CheckBox | `IDC_AUTO_SYSTEM_BREAK_AT_DOUBLE_BARLINES` | Double barlines | — | unchecked |
| System Breaks | CheckBox | `IDC_AUTO_SYSTEM_BREAK_AT_KEY_CHANGES` | Key changes | — | unchecked |
| System Breaks | CheckBox | `IDC_AUTO_SYSTEM_BREAK_AT_MULTIRESTS` | Multirests of | — | unchecked |
| System Breaks | LineEdit | `IDC_AUTO_SYSTEM_BREAK_AT_MULTIRESTS_SIZE` | — | — | — |
| System Breaks | Label | `IDC_AUTO_SYSTEM_BREAK_AT_MULTIRESTS_BARS_STATIC` | bars or more | — | — |
| System Breaks | Label | `IDC_AUTO_SYSTEM_BREAKS_MAX_JUSTIFICATION_STATIC` | System must be | — | — |
| System Breaks | LineEdit | `IDC_AUTO_SYSTEM_BREAKS_MAX_JUSTIFICATION` | — | — | — |
| System Breaks | Label | `IDC_AUTO_SYSTEM_BREAKS_MAX_JUSTIFICATION_STATIC2` | % full | — | — |
| — | GroupBox | `IDC_CUSTOM3` | Multirests | — | — |
| Multirests | CheckBox | `IDC_USE_MULTIRESTS` | Use multirests | — | unchecked |
| Multirests | CheckBox | `IDC_USE_TACET` | Empty sections between final barlines: | — | unchecked |
| Multirests | LineEdit | `IDC_TACET_TEXT` | — | — | — |
| Multirests | CheckBox | `IDC_AUTO_SPLIT_MULTIRESTS` | Automatically split multirests: | — | unchecked |
| Multirests | RadioButton | `IDC_SPLIT_MULTIRESTS_INTO_GROUPS` | Split into groups of | — | unchecked |
| Multirests | LineEdit | `IDC_MULTIREST_SPLIT_GROUP_SIZE` | — | — | — |
| Multirests | Label | `IDC_BARS_STATIC` | bars | — | — |
| Multirests | RadioButton | `IDC_SPLIT_MULTIRESTS_AT_MULTIPLES` | Split where bar numbers are multiples of | — | unchecked |
| Multirests | LineEdit | `IDC_MULTIREST_SPLIT_MULTIPLE` | — | — | — |
| — | GroupBox | `IDC_CUSTOM2` | Page Breaks | — | — |
| Page Breaks | CheckBox | `USE_AUTO_PAGE_BREAKS` | Use auto page breaks | — | unchecked |
| Page Breaks | CheckBox | `IDC_PAGE_BREAKS_AT_FINAL_BARLINES` | At final barlines | — | unchecked |
| Page Breaks | CheckBox | `IDC_PAGE_BREAKS_AT_BAR_RESTS` | At bar rests | — | unchecked |
| Page Breaks | RadioButton | `AUTO_EVERY_PAGE` | After every page | — | unchecked |
| Page Breaks | RadioButton | `AUTO_EVERY_2_PAGES` | After right-hand pages | — | unchecked |
| Page Breaks | Label | `AUTO_AFTER` | After | — | — |
| Page Breaks | LineEdit | `AUTO_MIN_BARS` | — | — | — |
| Page Breaks | Label | `AUTO_BARS_REST` | or more bar rests | — | — |
| Page Breaks | CheckBox | `IDC_PAGE_BREAKS_PREFER_LONGER` | Prefer longer rest before page break | — | unchecked |
| Page Breaks | Label | `AUTO_PAGE_MUST_BE` | Page must be | — | — |
| Page Breaks | LineEdit | `AUTO_MIN_FULL` | — | — | — |
| Page Breaks | Label | `AUTO_OR_MORE_FULL` | % full | — | — |
| Page Breaks | CheckBox | `AUTO_PRINT_WARNINGS` | Add warnings at difficult page turns | — | unchecked |
| Page Breaks | RadioButton | `AUTO_SYMBOL` | Spectacles | — | unchecked |
| Page Breaks | RadioButton | `AUTO_TEXT_RADIO` | Text: | — | unchecked |
| Page Breaks | LineEdit | `AUTO_BAD_PAGE_BREAK_TEXT` | — | — | — |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### GUITAR_BARANDPAGENUMBERS_DIALOG

Window title: **Bar and Page Numbers** · file `r453_3d9aaf9.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | ListWidget | `—` | — | — | — |
| — | Label | `—` | First page number: | — | — |
| — | LineEdit | `—` | — | — | — |
| — | CheckBox | `—` | Show page numbers | — | unchecked |
| — | CheckBox | `—` | Show on first page | — | unchecked |
| — | DialogButtonBox | `—` | — | — | — |
| — | PushButton | `—` | OK | — | — |
| — | PushButton | `—` | Cancel | — | — |

### BARNUMBERDIALOG

Window title: **Bar Number Change** · file `r446_3d96aa3.txt` (exact). Opened from: Text > Numbering > Bar Number Change — Reference p.517.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | RadioButton | `IDC_NEW_BAR_NUMBER` | New bar number: | — | unchecked |
| — | SpinBox | `IDC_BARNUMBERSPIN` | — | range 0–99999 step 1 | value 1 |
| — | RadioButton | `IDC_FORMAT_CHANGE_ONLY` | Follow previous bar numbers | — | unchecked |
| — | RadioButton | `IDC_SKIP_BAR` | No bar number (and don't count bar) | — | unchecked |
| — | ComboBox | `IDC_ADDITIONAL_TEXT_COMBO` | — | — | — |
| — | Label | `IDC_BAR_NUMBER_TEXT_STATIC` | bar numbers | — | — |
| — | CheckBox | `IDC_NEW_FORMAT` | Change format: | — | unchecked |
| — | ComboBox | `IDC_BAR_NUMBER_FORMAT_COMBO` | — | — | — |
| — | LineEdit | `IDC_ADDITIONAL_TEXT_EDIT` | — | — | — |
| — | CheckBox | `IDC_ADD_TEXT` | Add text | — | unchecked |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### BASICLISTDIALOG

Window title: **(none: embedded pane/page)** · file `r538_4ad0fce.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `ID_LISTDIALOG_PROMPT` | — | — | — |
| — | ComboBox | `IDC_LISTDIALOG_CONTROL` | — | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### BEAMGROUPSDIALOG

Window title: **Beam Groups** · file `r447_3d973f1.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `ID_BEAMGROUPS_SIBSEP_NOTES` | Groups | — | — |
| Groups | Label | `ID_NUM_NOTES_PER_GROUP_MESSAGE` | Here you can specify how beamed notes and rests are grouped after this time signature. | — | — |
| Groups | Label | `ID_NUM_NOTES_PER_GROUP` | No. of Notes/Rests in Each Group | — | — |
| Groups | Label | `ID_TOTAL_IN_BAR` | Total in Bar | — | — |
| Groups | Label | `ID_QUAVER_TEXT` | Group 8ths (quavers) as: | — | — |
| Groups | LineEdit | `ID_BEAMGROUPSDLG_EDIT_QUAVERGROUPS` | — | — | — |
| Groups | Label | `ID_TOTAL_QUAVER` | — | — | — |
| Groups | CheckBox | `ID_BEAMGROUPSDLG_EDIT_SEMIGROUPS_CHECK` | Group 16ths (semiquavers) differently: | — | unchecked |
| Groups | LineEdit | `ID_BEAMGROUPSDLG_EDIT_SEMIGROUPS` | — | — | — |
| Groups | Label | `ID_TOTAL_SEMIQUAVER` | — | — | — |
| Groups | CheckBox | `ID_BEAMGROUPSDLG_EDIT_SEMISUBGROUPS_CHECK` | Subdivide their secondary beams: | — | unchecked |
| Groups | LineEdit | `ID_BEAMGROUPSDLG_EDIT_SEMISUBGROUPS` | — | — | — |
| Groups | Label | `ID_TOTAL_SEMIQUAVER_SUB` | — | — | — |
| Groups | CheckBox | `ID_BEAMGROUPSDLG_EDIT_DEMISEMIGROUPS_CHECK` | Group 32nds (demisemiquavers) differently: | — | unchecked |
| Groups | LineEdit | `ID_BEAMGROUPSDLG_EDIT_DEMISEMIGROUPS` | — | — | — |
| Groups | Label | `ID_TOTAL_DEMISEMIQUAVER` | — | — | — |
| Groups | CheckBox | `ID_BEAMGROUPSDLG_EDIT_DEMISEMISUBGROUPS_CHECK` | Subdivide their secondary beams: | — | unchecked |
| Groups | LineEdit | `ID_BEAMGROUPSDLG_EDIT_DEMISEMISUBGROUPS` | — | — | — |
| Groups | Label | `ID_TOTAL_DEMISEMIQUAVER_SUB` | — | — | — |
| — | GroupBox | `ID_BEAMGROUPS_SIBSEP_TUPLETS` | Beams Over Tuplets | — | — |
| Beams Over Tuplets | CheckBox | `ID_BEAMGROUPSDLG_TUPLETS_SEPARATEGROUP` | Separate tuplets from adjacent notes | — | unchecked |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### BORDERTEXTSTYLEDIALOG

Window title: **(none: embedded pane/page)** · file `r274_3d2585e.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `IDC_CUSTOM2` | Border Shape | — | — |
| Border Shape | CheckBox | `TSD_CIRCLED` | Circled | — | unchecked |
| Border Shape | CheckBox | `TSD_BOXED` | Boxed | — | unchecked |
| Border Shape | CheckBox | `TSD_WHITEBACKGROUND` | Erase background | — | unchecked |
| Border Shape | PushButton | `IDC_CHOOSE_BACKGROUND_COLOUR` | Color... | — | — |
| — | GroupBox | `IDC_CUSTOM1` | Position (%age of height) | — | — |
| Position (%age of height) | Label | `TSD_STATIC_BOXED_LEFT` | Left of text: | — | — |
| Position (%age of height) | LineEdit | `TSD_BOXED_LEFT` | — | — | — |
| Position (%age of height) | Label | `TSD_STATIC_BOXED_RIGHT` | Right of text: | — | — |
| Position (%age of height) | LineEdit | `TSD_BOXED_RIGHT` | — | — | — |
| Position (%age of height) | Label | `TSD_STATIC_BOXED_ABOVE` | Above text: | — | — |
| Position (%age of height) | LineEdit | `TSD_BOXED_ABOVE` | — | — | — |
| Position (%age of height) | Label | `TSD_STATIC_BOXED_BELOW` | Below text: | — | — |
| Position (%age of height) | LineEdit | `TSD_BOXED_BELOW` | — | — | — |
| — | GroupBox | `groupBox` | Frame | — | — |
| Frame | Label | `IDC_FRAME_VERTICAL_ALIGNMENT_STATIC` | Vertical alignment: | — | — |
| Frame | ComboBox | `IDC_FRAME_VERTICAL_ALIGNMENT_COMBO` | — | — | — |
| Frame | CheckBox | `IDC_HAS_FRAME` | Newly-created text has a fixed size frame | — | — |
| Frame | Label | `IDC_FRAME_WIDTH_STATIC` | Width: | — | — |
| Frame | Label | `IDC_FRAME_HEIGHT_STATIC` | Height: | — | — |
| Frame | LineEdit | `IDC_FRAME_WIDTH` | — | — | — |
| Frame | LineEdit | `IDC_FRAME_HEIGHT` | — | — | — |

### IDD_LIVETEMPOCALIBRATIONDIALOG

Window title: **Calibrate Live Tempo** · file `r243_3d0d78e.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_CALIBRATE_LIVE_TEMPO_DESCRIPTION1` | In order for Live Tempo to follow your beat, %app needs to measure the time lapse between a sound being played and input in response to it. | — | — |
| — | Label | `IDS_TAP_DEVICE_TEXT` | Select the input device you intend to use for Live Tempo: | — | — |
| — | RadioButton | `IDC_RADIO_QWERTY` | Computer (QWERTY) keyboard | — | unchecked |
| — | RadioButton | `IDC_RADIO_MIDI_KB` | MIDI keyboard | — | unchecked |
| — | RadioButton | `IDC_RADIO_MIDI_PEDAL` | MIDI foot pedal | — | unchecked |
| — | Label | `IDC_CALIBRATE_LIVE_TEMPO_DESCRIPTION2` | When you click 'Start Calibration' %app will click at 100 beats per minute. Tap on your chosen input device in time to the click until the click stops. | — | — |
| — | PushButton | `IDB_START_CALIBRATION` | Start Calibration | — | — |
| — | Label | `IDC_FEEDBACK` | — | — | — |
| — | PushButton | `IDB_STOP_CALIBRATION` | Stop Calibration | — | — |
| — | ProgressBar | `IDC_PROGRESS` | — | range 0–100 | value -1 |
| — | Label | `IDS_DEBUG_DATA` | — | — | — |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### Dialog

Window title: **Change Order of Parts and Subsets** · file `r468_3da5534.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | CheckBox | `useCustomOrderCheckBox` | Use Custom Order of Parts and Subsets | — | — |
| — | PushButton | `resetToDefaultButton` | Reset to Default Order | — | — |
| — | Label | `label` | Choose the parts or subsets you want to move up or down from the list below, then click OK. | — | — |
| — | ListWidget | `partsListWidget` | — | — | — |
| — | PushButton | `moveUpButton` | Move Up | — | — |
| — | PushButton | `moveDownButton` | Move Down | — | — |
| — | PushButton | `cancelButton` | Cancel | — | — |
| — | PushButton | `okButton` | OK | — | — |

### IDD_CHECKOUTLICENCEDIALOG

Window title: **Check Out Licence** · file `r462_3da1443.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_STATIC` | Check out licence for: | — | — |
| — | SpinBox | `IDC_NUMDAYS_SPIN` | — | range 1–365 step 1 | value 1 |
| — | Label | `IDC_STATIC` | days | — | — |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### IDD_CHOOSECHORDDIAGRAMDIALOG

Window title: **Choose Chord Diagram** · file `r482_3dad68b.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `IDC_CHORD_DIAGRAMS_LISTED_GROUPBOX` | Chord Diagrams Listed | — | — |
| Chord Diagrams Listed | CheckBox | `IDC_DEFAULT` | Default chord diagrams | — | unchecked |
| Chord Diagrams Listed | CheckBox | `IDC_USER` | User-defined chord diagrams | — | unchecked |
| Chord Diagrams Listed | CheckBox | `IDC_AUTO` | Auto-generated chord diagrams | — | unchecked |
| Chord Diagrams Listed | Label | `IDC_MAX_STRETCH_STATIC` | Max. stretch: | — | — |
| Chord Diagrams Listed | ComboBox | `IDC_MAX_SEPARATION` | — | — | — |
| Chord Diagrams Listed | Label | `IDC_FRETS_STATIC` | frets | — | — |
| — | GroupBox | `IDC_CHOOSE_CHORD_DIAGRAM_GROUPBOX` | Choose a Chord Diagram | — | — |
| Choose a Chord Diagram | TableView | `IDC_FRAMES_LIST` | — | — | — |
| Choose a Chord Diagram | PushButton | `IDC_NEW` | New... | — | — |
| Choose a Chord Diagram | PushButton | `IDC_EDIT` | Edit... | — | — |
| Choose a Chord Diagram | PushButton | `IDC_DELETE` | Delete... | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### IDD_CHOOSEFONTNAME

Window title: **Choose Font** · file `r475_3da940b.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | ComboBox | `IDC_FONTDROPDOWN` | — | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### IDD_CHANGEFONTSDIALOG

Window title: **Choose Fonts** · file `r244_3d0e0fd.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDS_HOUSE_STYLE_CAPTION` | House Style: | — | — |
| — | ListWidget | `ID_CHOOSESTYLES` | — | — | — |
| — | Label | `ID_STATIC_360` | Main text font: | — | — |
| — | ComboBox | `ID_BASEFONT` | — | — | — |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### IDD_LICENCESERVERORSTANDALONEDIALOG

Window title: **Choose Installation Type** · file `r293_3d30001.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_STATIC` | You have entered a serial number for a multi-user license. You must now choose the appropriate installation type you are using for this license in your specific institution: | — | — |
| — | RadioButton | `IDC_USELICENCESERVER` | Network installation using the Sibelius License Server | — | unchecked |
| — | Label | `IDC_LSTEXT1` | Choose this option if you have installed, or are planning to install, the Sibelius License Server on your institution's network. The Sibelius License Server allows you to administer all of your %app licenses from a single server or workstation. | — | — |
| — | RadioButton | `IDC_STANDALONE` | Stand-alone installation | — | unchecked |
| — | Label | `IDC_LSTEXT2` | Choose this option if you want to register each copy of your multi-user license individually, on each machine on which %app is installed. | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### IDD_CHOOSE_SERVER_DIALOG

Window title: **Choose Licence Server** · file `r533_4a76cc5.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_NUM_SERVERS_STATIC` | The following Licence Servers have been found on your network. Please select the correct Licence Server from the list, then click OK. | — | — |
| — | ListWidget | `IDC_SERVERS_LISTBOX` | — | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### IDD_CHOOSESCALEDIAGRAMDIALOG

Window title: **Choose Scale Diagram** · file `r303_3d3a262.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_STATIC` | Instrument: | — | — |
| — | ComboBox | `IDC_TUNINGS` | — | — | — |
| — | Label | `IDC_STATIC` | Show: | — | — |
| — | CheckBox | `IDC_SHOWDEFAULT` | Default scale diagrams | — | unchecked |
| — | CheckBox | `IDC_SHOWUSERCREATED` | User-created scale diagrams | — | unchecked |
| — | ComboBox | `IDC_KEY` | — | — | — |
| — | Label | `IDC_STATIC` | Type: | — | — |
| — | ComboBox | `IDC_TYPE` | — | — | — |
| — | Label | `IDC_STATIC` | Key: | — | — |
| — | TableView | `IDC_FRAMES_LIST` | — | — | — |
| — | PushButton | `IDC_NEW` | New... | — | — |
| — | PushButton | `IDC_EDIT` | Edit... | — | — |
| — | PushButton | `IDC_DELETE` | Delete | — | — |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### CHOOSESYLLABIFICATIONDIALOG

Window title: **Choose Syllabification** · file `r444_3d957d6.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_CHOOSEWORDS` | Please choose the syllabification you would like to use for each ambiguous word in the text. | — | — |
| — | CheckBox | `IDC_SYLLABIFYCONSISTENTLY` | Syllabify similar words consistently | — | unchecked |
| — | Label | `IDC_CURRENTSTATE` | Static | — | — |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### IDD_CHOOSECHORDDIAGRAMDIALOGSIMPLE

Window title: **Chord Diagram** · file `r441_3d93ff2.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `IDC_CUSTOM1` | Choose a Chord Diagram | — | — |
| Choose a Chord Diagram | Label | `ID_STATIC` | Chord: | — | — |
| Choose a Chord Diagram | ComboBox | `ID_CHORD_NAME` | — | — | — |
| Choose a Chord Diagram | ComboBox | `ID_CHORD_TYPES` | — | — | — |
| Choose a Chord Diagram | Label | `-1` | Bass: | — | — |
| Choose a Chord Diagram | ComboBox | `ID_BASS_NOTE` | — | — | — |
| Choose a Chord Diagram | TableView | `ID_FRAMES_LIST` | — | — | — |
| Choose a Chord Diagram | CheckBox | `IDC_SHOWFINGERING` | Show fingering text | — | unchecked |
| Choose a Chord Diagram | CheckBox | `IDC_SHOWCHORDSYMBOL` | Show chord symbol | — | unchecked |
| — | DialogButtonBox | `—` | — | — | — |
| — | PushButton | `—` | OK | — | — |
| — | PushButton | `—` | Cancel | — | — |

### GUITAR_CHORDDIAGRAMS_DIALOG

Window title: **Chord Diagrams** · file `r455_3d9bc3c.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `—` | Number of frets: | — | — |
| — | ComboBox | `—` | — | — | — |
| — | Label | `—` | Chord name position: | — | — |
| — | LineEdit | `—` | — | — | — |
| — | CheckBox | `—` | Thicker top line (nut) | — | unchecked |
| — | Label | `—` | O radius: | — | — |
| — | LineEdit | `—` | — | — | — |
| — | Label | `—` | Thickness: | — | — |
| — | LineEdit | `—` | — | — | — |
| — | Label | `—` | O thickness: | — | — |
| — | LineEdit | `—` | — | — | — |
| — | Label | `—` | Line thickness: | — | — |
| — | LineEdit | `—` | — | — | — |
| — | Label | `—` | X diagonal: | — | — |
| — | LineEdit | `—` | — | — | — |
| — | Label | `—` | Cell height: | — | — |
| — | LineEdit | `—` | — | — | — |
| — | Label | `—` | X thickness: | — | — |
| — | LineEdit | `—` | — | — | — |
| — | Label | `—` | Cell width: | — | — |
| — | LineEdit | `—` | — | — | — |
| — | CheckBox | `—` | Extend strings | — | unchecked |
| — | Label | `—` | Draw fingering text: | — | — |
| — | Label | `—` | below diagram | — | — |
| — | RadioButton | `—` | Above diagram | — | unchecked |
| — | LineEdit | `—` | — | — | — |
| — | RadioButton | `—` | Below diagram | — | unchecked |
| — | Label | `—` | Fingering text: | — | — |
| — | Label | `—` | Spaces from diagram: | — | — |
| — | LineEdit | `—` | — | — | — |
| — | Label | `—` | Size: | — | — |
| — | Label | `—` | Text: | — | — |
| — | LineEdit | `—` | — | — | — |
| — | ComboBox | `—` | — | — | — |
| — | Label | `—` | (rel. to 7mm staff) | — | — |
| — | RadioButton | `—` | At left | — | unchecked |
| — | RadioButton | `—` | At right | — | unchecked |
| — | DialogButtonBox | `—` | — | — | — |
| — | PushButton | `—` | OK | — | — |
| — | PushButton | `—` | Cancel | — | — |

### IDD_LAB_CONTROL_DIALOG

Window title: **Classroom Control** · file `r460_3da029b.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_LAB_CONTROL_INFO_STATIC` | This dialog allows you to interact with other computers in your classroom. Select one or more computers from the list below to freeze or unfreeze students' copies of Sibelius. | — | — |
| — | Label | `IDC_LAB_CONTROL_MORE_INFO_STATIC` | You can also send and retrieve files or tell students to save a new version of their score. | — | — |
| — | Label | `IDC_STUDENTS_STATIC` | Students: | — | — |
| — | TableView | `IDC_STUDENTS_TABLE` | — | — | — |
| — | Label | `IDC_TIP_STATIC` | Tip: Hold down Ctrl/Cmd or Shift to select multiple students. | — | — |
| — | PushButton | `IDC_SELECT_ALL_BUTTON` | Select All | — | — |
| — | GroupBox | `IDC_FREEZING_GROUPBOX` | Freezing | — | — |
| Freezing | Label | `IDC_STOP_STUDENTS_STATIC` | Stop students from working in Sibelius: | — | — |
| Freezing | PushButton | `IDC_FREEZE_BUTTON` | Freeze... | — | — |
| Freezing | PushButton | `IDC_UNFREEZE_BUTTON` | Unfreeze | — | — |
| Freezing | CheckBox | `IDC_CUSTOM_MESSAGE_CHECKBOX` | Send custom message when freezing | — | unchecked |
| Freezing | Label | `IDC_FREEZING_INFO_STATIC` | (This allows you to write your own message to send to students when freezing their copies of Sibelius.) | — | — |
| — | GroupBox | `IDC_FILES_GROUPBOX` | Files | — | — |
| Files | PushButton | `IDC_GET_SCORE_BUTTON` | Get Score | — | — |
| Files | RadioButton | `IDC_SAVE_RETRIEVED_SCORES_RADIO` | Save retrieved scores | — | unchecked |
| Files | RadioButton | `IDC_OPEN_RETRIEVED_SCORES_RADIO` | Open retrieved scores | — | unchecked |
| Files | RadioButton | `IDC_SAVE_AND_OPEN_RETRIEVED_SCORES_RADIO` | Save and open retrieved scores | — | unchecked |
| Files | PushButton | `IDC_SEND_CURRENT_SCORE_BUTTON` | Send Current Score | — | — |
| Files | PushButton | `IDC_SEND_SCORE_BUTTON` | Send Other Score... | — | — |
| — | GroupBox | `IDC_VERSIONS_GROUPBOX` | Versions | — | — |
| Versions | Label | `IDC_PROMPT_TO_MAKE_VERSION_STATIC` | Prompt students to save a version of their score: | — | — |
| Versions | PushButton | `IDC_MAKE_VERSION_BUTTON` | Make Version | — | — |
| — | PushButton | `IDC_LOG_OUT_BUTTON` | Log Out and Close | — | — |
| — | PushButton | `IDC_CLOSE_BUTTON` | Close | — | — |

### CLEFSTYLESDIALOG

Window title: **Clef** · file `r252_3d12ba3.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `ID_STATIC_CONCERT_CLEF` | Sounding pitch clef: | — | — |
| — | TableView | `CLEF_STYLES` | — | — | — |
| — | CheckBox | `ID_CHECKBOX_TRANSPOSING_CLEF` | Transposed clef: | — | unchecked |
| — | TableView | `ID_LIST_TRANSPOSING_CLEF_STYLES` | — | — | — |
| — | Label | `IDC_STATIC_CLEFSTYLE_NAME` | — | — | — |
| — | CheckBox | `DRAW_SUBSEQUENTLY_CHECK` | Draw on subsequent staves | — | unchecked |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### CLEFSTYLESSINGLELISTDIALOG

Window title: **Clef** · file `r371_3d6a289.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | TableView | `CLEF_STYLES` | — | — | — |
| — | Label | `IDC_STATIC_CLEFSTYLE_NAME` | Static | — | — |
| — | CheckBox | `DRAW_SUBSEQUENTLY_CHECK` | Draw on subsequent staves | — | unchecked |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### CLICKDIALOG

Window title: **Click Settings** · file `r419_3d868a3.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | CheckBox | `IDC_SOUNDOPTIONS_CHECK_OFFBEATS` | Subdivide beats | — | unchecked |
| — | CheckBox | `IDC_SOUNDOPTIONS_CHECK_BEATGROUPS` | Stress irregular beat groups | — | unchecked |
| — | Label | `SOUNDOPTIONS_PROMPT_HIGHPITCH` | First beat of bar: | — | — |
| — | LineEdit | `IDC_EDIT_ONBEAT` | — | — | — |
| — | PushButton | `IDC_BUTTON_ONBEAT` | ... | — | — |
| — | Label | `SOUNDOPTIONS_PROMPT_LOWPITCH` | Other beats: | — | — |
| — | LineEdit | `IDC_EDIT_OFFBEAT` | — | — | — |
| — | PushButton | `IDC_BUTTON_OFFBEAT` | ... | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### BUTTONPROPERTIESDIALOG

Window title: **Control Properties** · file `r268_3d21bfe.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_ID_STATIC` | ID: | — | — |
| — | Label | `ID_STATIC_22` | Text: | — | — |
| — | LineEdit | `IDC_ID_EDIT` | — | — | — |
| — | LineEdit | `ID_DLGEDTITLE` | — | — | — |
| — | GroupBox | `IDC_CUSTOM1` | Position | — | — |
| Position | Label | `ID_STATIC_24` | X: | — | — |
| Position | LineEdit | `ID_DLGEDX` | — | — | — |
| Position | Label | `ID_STATIC_25` | Y: | — | — |
| Position | LineEdit | `ID_DLGEDY` | — | — | — |
| — | GroupBox | `IDC_CUSTOM2` | Size | — | — |
| Size | Label | `ID_STATIC_27` | Width: | — | — |
| Size | LineEdit | `ID_DLGEDWIDTH` | — | — | — |
| Size | Label | `ID_STATIC_28` | Height: | — | — |
| Size | LineEdit | `ID_DLGEDHEIGHT` | — | — | — |
| — | GroupBox | `IDC_CUSTOM3` | Action | — | — |
| Action | Label | `ID_STATIC_29` | Variable storing control's value: | — | — |
| Action | LineEdit | `ID_DLGEDVALUE` | — | — | — |
| Action | Label | `ID_STATIC_30` | Method called if clicked: | — | — |
| Action | LineEdit | `ID_DLGEDMETHOD` | — | — | — |
| Action | CheckBox | `ID_DLGEDENDDIALOG` | Click closes dialog, returning... | — | unchecked |
| Action | RadioButton | `RD_TRUE` | True | — | unchecked |
| Action | RadioButton | `RD_FALSE` | False | — | unchecked |
| Action | CheckBox | `ID_DLGEDFOCUS` | Give this control focus | — | unchecked |
| Action | CheckBox | `ID_DLGEDDEFAULTBUTTON` | Default button for dialog | — | unchecked |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### CONTROLPROPERTIESDIALOG

Window title: **Control Properties** · file `r267_3d20c2b.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_ID_STATIC` | ID: | — | — |
| — | LineEdit | `IDC_ID_EDIT` | — | — | — |
| — | Label | `ID_STATIC_22` | Text: | — | — |
| — | LineEdit | `ID_DLGEDTITLE` | — | — | — |
| — | GroupBox | `IDC_CUSTOM2` | Size | — | — |
| Size | Label | `ID_STATIC_27` | Width: | — | — |
| Size | LineEdit | `ID_DLGEDWIDTH` | — | — | — |
| Size | Label | `ID_STATIC_28` | Height: | — | — |
| Size | LineEdit | `ID_DLGEDHEIGHT` | — | — | — |
| — | GroupBox | `IDC_CUSTOM1` | Position | — | — |
| Position | Label | `ID_STATIC_24` | X: | — | — |
| Position | LineEdit | `ID_DLGEDX` | — | — | — |
| Position | Label | `ID_STATIC_25` | Y: | — | — |
| Position | LineEdit | `ID_DLGEDY` | — | — | — |
| — | GroupBox | `IDC_CUSTOM3` | Action | — | — |
| Action | Label | `ID_STATIC_29` | Variable storing control's value: | — | — |
| Action | LineEdit | `ID_DLGEDVALUE` | — | — | — |
| Action | Label | `ID_STATIC_30` | Method called if clicked: | — | — |
| Action | LineEdit | `ID_DLGEDMETHOD` | — | — | — |
| Action | CheckBox | `ID_DLGEDENDDIALOG` | Click closes dialog, returning... | — | unchecked |
| Action | CheckBox | `ID_DLGEDFOCUS` | Give this control focus | — | unchecked |
| Action | RadioButton | `RD_TRUE` | True | — | unchecked |
| Action | RadioButton | `RD_FALSE` | False | — | unchecked |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### LISTPROPERTIESDIALOG

Window title: **Control Properties** · file `r269_3d226ac.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_ID_STATIC` | ID: | — | — |
| — | Label | `ID_STATIC_22` | Text: | — | — |
| — | LineEdit | `IDC_ID_EDIT` | — | — | — |
| — | LineEdit | `ID_DLGEDTITLE` | — | — | — |
| — | GroupBox | `IDC_CUSTOM1` | Position | — | — |
| Position | Label | `ID_STATIC_24` | X: | — | — |
| Position | LineEdit | `ID_DLGEDX` | — | — | — |
| Position | Label | `ID_STATIC_25` | Y: | — | — |
| Position | LineEdit | `ID_DLGEDY` | — | — | — |
| — | GroupBox | `IDC_CUSTOM2` | Size | — | — |
| Size | Label | `ID_STATIC_27` | Width: | — | — |
| Size | LineEdit | `ID_DLGEDWIDTH` | — | — | — |
| Size | Label | `ID_STATIC_28` | Height: | — | — |
| Size | LineEdit | `ID_DLGEDHEIGHT` | — | — | — |
| — | GroupBox | `IDC_CUSTOM3` | Action | — | — |
| Action | Label | `ID_STATIC_29` | Variable storing control's value: | — | — |
| Action | LineEdit | `ID_DLGEDVALUE` | — | — | — |
| Action | Label | `ID_DLGEDLISTVAR_PROMPT` | Variable storing list of values: | — | — |
| Action | LineEdit | `ID_DLGEDLISTVAR` | — | — | — |
| Action | Label | `ID_STATIC_30` | Method called if clicked: | — | — |
| Action | LineEdit | `ID_DLGEDMETHOD` | — | — | — |
| Action | CheckBox | `ID_DLGEDENDDIALOG` | Click closes dialog, returning... | — | unchecked |
| Action | RadioButton | `RD_TRUE` | True | — | unchecked |
| Action | RadioButton | `RD_FALSE` | False | — | unchecked |
| Action | CheckBox | `ID_DLGEDFOCUS` | Give this control focus | — | unchecked |
| — | GroupBox | `gbSelections` | Selections | — | — |
| Selections | RadioButton | `rbSingleSelection` | Allow single selection only | — | — |
| Selections | RadioButton | `rbMultipleSelection` | Allow multiple selections | — | — |
| Selections | Label | `lblBlurbAboutSelections` | The variable storing the control's value is a single string for single-selection lists and an array of strings for lists that allow multiple selections. | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### Dialog

Window title: **Controls** · file `r254_3d13ccc.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | PushButton | `dragbutton0` | — | — | — |
| — | PushButton | `dragbutton1` | — | — | — |
| — | PushButton | `dragbutton2` | — | — | — |
| — | PushButton | `dragbutton3` | — | — | — |
| — | PushButton | `dragbutton4` | — | — | — |
| — | PushButton | `dragbutton5` | — | — | — |
| — | PushButton | `dragbutton6` | — | — | — |
| — | PushButton | `dragbutton7` | — | — | — |

### Dialog

Window title: **Copy and Change Instrument** · file `r407_3d7fea4.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `infoLabel` | To create a copy of the current part for a different instrument, select the new instrument from the list below, and click OK. | — | — |
| — | Label | `moreInfoLabel` | To find a particular instrument quickly, type part of its name into the box below and use the arrow keys to choose the one you want. | — | — |
| — | Label | `findLabel` | Find: | — | — |
| — | LineEdit | `COPYPARTCHANGEINST_FIND` | — | — | — |
| — | Label | `ensemblesLabel` | Choose from: | — | — |
| — | ComboBox | `COPYPARTCHANGEINST_ENSEMBLES` | — | — | — |
| — | TreeView | `COPYPARTCHANGEINST_INSTRUMENTS` | — | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### copyPartLayoutDialog

Window title: **Copy Layout** · file `r508_3dbbb56.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `infoText` | Choose the layout you want to copy from the Source list, then the Destination(s) into which you want to copy the layout, and click OK. | — | — |
| — | Label | `sourceLabel` | Source: | — | — |
| — | ListWidget | `sourceListWidget` | — | — | — |
| — | Label | `destinationLabel` | Destination: | — | — |
| — | ListWidget | `destinationListWidget` | — | — | — |
| — | PushButton | `btnSelectAll` | Select All | — | — |
| — | PushButton | `btnSelectNone` | Select None | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### CREATEBARSDIALOG

Window title: **Create Bars** · file `r287_3d2c5f8.txt` (exact). Opened from: Home > Bars > Add > Add Multiple or Irregular Bars (Option+B) — Reference p.199.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `ID_STATIC_32` | Number of bars: | — | — |
| — | SpinBox | `CBD_NUMBARS` | — | range ?–9999 | value 1 |
| — | GroupBox | `IDC_CUSTOM1` | Bar Length | — | — |
| Bar Length | RadioButton | `CBD_USEDEFAULTLENGTH` | Same as time signature | — | unchecked |
| Bar Length | RadioButton | `CBD_CUSTOM` | Irregular: | — | unchecked |
| Bar Length | ComboBox | `CBD_BARLENGTH` | — | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### IMPORTLYRICSDIALOG

Window title: **Create Lyrics From Text File** · file `r474_3da8a62.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `IDC_TEXTFILEGROUPBOX` | Text file | — | — |
| Text file | Label | `ID_CLICKBROWSEBUTTON` | Click Browse to choose the text file containing the lyrics you want to add to the score: | — | — |
| Text file | PlainTextEdit | `ID_FILENAME` | — | — | — |
| Text file | PushButton | `ID_BROWSEBUTTON` | Browse... | — | — |
| — | GroupBox | `IDC_LANGUAGEGROUPBOX` | Language | — | — |
| Language | Label | `IDC_SETLANGUAGE` | Lyrics are in: | — | — |
| Language | ComboBox | `IDC_LANGUAGESCOMBO` | — | — | — |
| Language | CheckBox | `IDC_SYLLABIFYINTELLIGENTLY` | Automatically syllabify ambiguous words | — | unchecked |
| — | GroupBox | `IDC_APPEARANCEGROUPBOX` | Appearance | — | — |
| Appearance | Label | `IDC_CHOOSETEXTSTYLE` | Lyrics text style: | — | — |
| Appearance | ComboBox | `IDC_TEXTSTYLECOMBO` | — | — | — |
| Appearance | CheckBox | `IDC_DELETEEXISTINGLYRICS` | Delete existing lyrics first | — | unchecked |
| Appearance | CheckBox | `IDC_NOTATEPSEUDODIPTHTHONGS` | Use apostrophes to show combined syllables | — | unchecked |
| — | CheckBox | `IDC_WARNWHENLYRICSDONOTFITMUSIC` | Warn when lyrics won't fit the music | — | unchecked |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### CREATETITLEPAGEDIALOG

Window title: **Create Title Page** · file `r439_3d92ac7.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `numBlankPagesStatic` | Number of blank pages: | — | — |
| — | SpinBox | `IDC_NUM_BLANK_PAGES_SPIN` | — | range 1–99 step 1 | value 1 |
| — | Label | `IDC_TITLE_STATIC` | Title: | — | — |
| — | LineEdit | `IDC_TITLE_EDIT` | — | — | — |
| — | Label | `IDC_COMPOSER_STATIC` | Composer/Songwriter: | — | — |
| — | LineEdit | `IDC_COMPOSER_EDIT` | — | — | — |
| — | CheckBox | `IDC_INCLUDE_PART_NAME` | Include part name | — | unchecked |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### CustomiseOptimisationForiPadDialog

Window title: **Customize Score for Avid Scorch** · file `r387_3d7252e.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `portraitSettingsGroupBox` | Settings | — | — |
| Settings | Label | `label_9` | Page margins: | — | — |
| Settings | Label | `label_10` | Vertical: | — | — |
| Settings | Label | `label_11` | Horizontal: | — | — |
| Settings | DoubleSpinBox | `seHorizontalMarginsPortrait` | — | — | — |
| Settings | DoubleSpinBox | `seVerticalMarginsPortrait` | — | — | — |
| Settings | Label | `label_12` | Staff height: | — | — |
| Settings | DoubleSpinBox | `seStaffHeightPortrait` | — | — | — |
| Settings | PushButton | `btnResetPortrait` | Reset to Defaults | — | — |
| — | GroupBox | `landscapeSettingsGroupBox` | Settings | — | — |
| Settings | Label | `label` | Page margins: | — | — |
| Settings | Label | `label_3` | Vertical: | — | — |
| Settings | Label | `label_2` | Horizontal: | — | — |
| Settings | DoubleSpinBox | `seHorizontalMarginsLandscape` | — | — | — |
| Settings | DoubleSpinBox | `seVerticalMarginsLandscape` | — | — | — |
| Settings | Label | `label_5` | Staff height: | — | — |
| Settings | DoubleSpinBox | `seStaffHeightLandscape` | — | — | — |
| Settings | PushButton | `btnResetLandscape` | Reset to Defaults | — | — |
| Settings | PushButton | `btnPreviousPage` | — | — | — |
| Settings | Label | `label_6` | Page | — | — |
| Settings | LineEdit | `edPageNumber` | — | — | — |
| Settings | Label | `label_7` | of | — | — |
| Settings | Label | `lblNumPagesReadOut` | %d | — | — |
| Settings | PushButton | `btnNextPage` | — | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### CUTPAGESDIALOG

Window title: **Cut Pages** · file `r406_3d7f905.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `ID_STATIC000001` | Number of pages to cut: | — | — |
| — | RadioButton | `ID_ALL_EXCEPT` | All except the first | — | unchecked |
| — | LineEdit | `ID_ALL_EXCEPT_PAGES` | — | — | — |
| — | Label | `ID_STATIC000002` | pages | — | — |
| — | RadioButton | `ID_THE_LAST` | The last | — | unchecked |
| — | LineEdit | `ID_THE_LAST_PAGES` | — | — | — |
| — | Label | `ID_STATIC000003` | pages | — | — |
| — | CheckBox | `ID_CUT_AT_LEAST1` | Cut at least 1 page | — | unchecked |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### DEBUGOPTIONSDIALOG

Window title: **Debug Options** · file `r484_3daea03.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `IDC_STATIC` | Debug logging options | — | — |
| Debug logging options | Label | `IDC_STATIC` | Log these libraries: | — | — |
| Debug logging options | CheckBox | `IDC_USEDEBUGLOG` | Use Debug Log | — | unchecked |
| Debug logging options | ListWidget | `IDC_LIBLIST` | — | — | — |
| Debug logging options | PushButton | `IDC_ALL` | All | — | — |
| Debug logging options | PushButton | `IDC_NONE` | None | — | — |
| Debug logging options | Label | `IDS_DEBUGLEVEL` | Debug Level: | — | — |
| Debug logging options | Slider | `IDC_DEBUGLEVEL` | — | range 0–99 step 1 | value 0 |
| Debug logging options | Label | `IDC_STATIC` | Low | — | — |
| Debug logging options | Label | `IDC_STATIC` | High | — | — |
| — | GroupBox | `IDC_STATIC` | Error & Assertion options | — | — |
| Error & Assertion options | CheckBox | `IDC_LOGASSERTS` | Log assertions | — | unchecked |
| Error & Assertion options | CheckBox | `IDC_SHOWASSERTDIALOG` | Show Assert dialog (persists for this session only) | — | unchecked |
| Error & Assertion options | CheckBox | `IDC_HEAPCHECKING` | Heap checking | — | unchecked |
| Error & Assertion options | CheckBox | `IDC_MASKFPEXCEPTIONS` | Mask FP exceptions | — | unchecked |
| — | TableView | `IDC_DEBUGOPTIONS` | — | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### IDD_DEFAULT_POSITIONS_DIALOG

Window title: **Default Positions** · file `r343_3d543f9.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | RadioButton | `ID_SHOW_TEXT_STYLES` | Text styles | — | unchecked |
| — | RadioButton | `ID_SHOW_LINES` | Lines | — | unchecked |
| — | RadioButton | `ID_SHOW_ITEMS` | Other objects | — | unchecked |
| — | ListWidget | `ID_ITEM_TYPE` | — | — | — |
| — | GroupBox | `IDC_CUSTOM2` | Creating With Keyboard | — | — |
| Creating With Keyboard | Label | `IDC_STATIC` | Horizontal position relative to note: | — | — |
| Creating With Keyboard | LineEdit | `ID_DEFAULT_DX` | — | — | — |
| Creating With Keyboard | LineEdit | `ID_DEFAULT_DX_IN_PARTS` | — | — | — |
| Creating With Keyboard | Label | `IDC_STATIC` | Vertical position relative to staff: | — | — |
| Creating With Keyboard | CheckBox | `ID_VOCAL_STAVE_DIFF_POS_CHECK` | Different default position on vocal staves | — | unchecked |
| Creating With Keyboard | Label | `ID_DIFF_VOCAL_POS_STATIC` | Vertical position above top of staff: | — | — |
| Creating With Keyboard | LineEdit | `ID_DEFAULT_DIFF_VOCAL_POS_SCORE` | — | — | — |
| Creating With Keyboard | LineEdit | `ID_DEFAULT_DIFF_VOCAL_POS_PARTS` | — | — | — |
| Creating With Keyboard | Label | `ID_DIFF_VOCAL_POS_SPACES_STATIC` | spaces | — | — |
| Creating With Keyboard | Label | `IDC_SCORE_STATIC2` | Parts | — | — |
| Creating With Keyboard | Label | `IDC_SCORE_STATIC` | Score | — | — |
| Creating With Keyboard | Label | `IDC_STATIC` | spaces | — | — |
| Creating With Keyboard | Label | `IDC_STATIC` | spaces | — | — |
| Creating With Keyboard | LineEdit | `ID_DEFAULT_DY_IN_PARTS` | — | — | — |
| Creating With Keyboard | LineEdit | `ID_DEFAULT_DY` | — | — | — |
| Creating With Keyboard | Label | `IDC_STATIC` | Instrumental staves: | — | — |
| — | GroupBox | `IDC_CUSTOM6` | Creating With Mouse | — | — |
| Creating With Mouse | CheckBox | `ID_SNAP_HORIZONTAL` | Create at default horizontal position | — | unchecked |
| Creating With Mouse | CheckBox | `ID_SNAP_VERTICAL` | Create at default vertical position | — | unchecked |
| — | GroupBox | `IDC_CUSTOM3` | Moving Object | — | — |
| Moving Object | Label | `IDC_STATIC` | Arrows move | — | — |
| Moving Object | LineEdit | `ID_DRAG_STEP` | — | — | — |
| Moving Object | Label | `IDC_STATIC` | spaces | — | — |
| Moving Object | Label | `IDC_STATIC` | Ctrl+arrows move | — | — |
| Moving Object | LineEdit | `ID_DRAG_LARGE_STEP` | — | — | — |
| Moving Object | Label | `IDC_STATIC` | spaces | — | — |
| Moving Object | Label | `IDC_STATIC` | Mouse drag threshold | — | — |
| Moving Object | LineEdit | `ID_DRAG_THRESHOLD` | — | — | — |
| Moving Object | Label | `IDC_STATIC` | spaces | — | — |
| — | GroupBox | `IDC_CUSTOM4` | Creating Lines | — | — |
| Creating Lines | Label | `IDC_STATIC` | Horizontal position of right hand end | — | — |
| Creating Lines | LineEdit | `ID_LINE_RHS_DX` | — | — | — |
| Creating Lines | Label | `IDC_STATIC` | spaces right of note | — | — |
| — | GroupBox | `IDC_CUSTOM5` | Creating Text | — | — |
| Creating Text | Label | `IDC_STATIC` | Vertical position: | — | — |
| Creating Text | RadioButton | `ID_TEXT_ABOVE_STAFF_TOP` | Above top of staff | — | unchecked |
| Creating Text | RadioButton | `ID_TEXT_BELOW_STAFF_BOTTOM` | Below bottom of staff | — | unchecked |
| Creating Text | RadioButton | `ID_TEXT_ABOVE_STAFF_MIDDLE` | Above middle of staff | — | unchecked |
| Creating Text | RadioButton | `ID_TEXT_BELOW_STAFF_MIDDLE` | Below middle of staff | — | unchecked |
| Creating Text | Label | `IDC_STATIC` | Lyric-style input: | — | — |
| Creating Text | CheckBox | `ID_TEXT_HYPHEN_TO_NEXT` | Hyphen moves to next note | — | unchecked |
| Creating Text | CheckBox | `ID_TEXT_SPACE_TO_NEXT` | Space moves to next note | — | unchecked |
| Creating Text | CheckBox | `ID_TEXT_SPACE_NEXT_BEAT` | Space moves to next beat | — | unchecked |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### MIDIFAILEDDIALOG

Window title: **Device Not Found** · file `r448_3d97c99.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `—` | — | — | — |
| — | CheckBox | `—` | Don't say this again | — | unchecked |
| — | DialogButtonBox | `—` | — | — | — |
| — | PushButton | `—` | OK | — | — |

### TextStyleDialog

Window title: **Dialog** · file `r397_3d78ed1.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `label` | Name: | — | — |
| — | LineEdit | `styleNameEdit` | — | — | — |
| — | Label | `parentStyleLabel` | Based on: | — | — |
| — | ComboBox | `parentStyleCombo` | — | — | — |
| — | TabWidget | `ID_TABCONTROL` | — | — | index 0 |
| ID_TABCONTROL | GroupBox | `basicFormatsGroup` | Basic Formats | — | — |
| ID_TABCONTROL › Basic Formats | CheckBox | `overrideFont` | Font: | — | — |
| ID_TABCONTROL › Basic Formats | CheckBox | `overrideSizeInScore` | Size in score: | — | — |
| ID_TABCONTROL › Basic Formats | Label | `label_3` | (rel. to 7mm staff) | — | — |
| ID_TABCONTROL › Basic Formats | DoubleSpinBox | `sizeInScoreRelSpin` | — | range ?–1024.000000000000000 step 0.500000000000000 pt (1 dp) | value 12.000000000000000 |
| ID_TABCONTROL › Basic Formats | Label | `label_4` | (absolute) | — | — |
| ID_TABCONTROL › Basic Formats | DoubleSpinBox | `sizeInScoreAbsSpin` | — | range ?–1024.000000000000000 step 0.500000000000000 pt (1 dp) | value 12.000000000000000 |
| ID_TABCONTROL › Basic Formats | CheckBox | `overrideSizeInParts` | Size in parts: | — | — |
| ID_TABCONTROL › Basic Formats | Label | `label_5` | (rel. to 7mm staff) | — | — |
| ID_TABCONTROL › Basic Formats | Label | `label_6` | (absolute) | — | — |
| ID_TABCONTROL › Basic Formats | DoubleSpinBox | `sizeInPartsRelSpin` | — | range ?–1024.000000000000000 step 0.500000000000000 pt (1 dp) | value 12.000000000000000 |
| ID_TABCONTROL › Basic Formats | DoubleSpinBox | `sizeInPartsAbsSpin` | — | range ?–1024.000000000000000 step 0.500000000000000 pt (1 dp) | value 12.000000000000000 |
| ID_TABCONTROL › Basic Formats | CheckBox | `underlineTri` | Underline | — | — |
| ID_TABCONTROL › Basic Formats | CheckBox | `keepAbsoluteScore` | Keep absolute | — | — |
| ID_TABCONTROL › Basic Formats | CheckBox | `keepAbsoluteParts` | Keep absolute | — | — |
| ID_TABCONTROL › Basic Formats | ComboBox | `fontFamilyCombo` | — | — | — |
| ID_TABCONTROL › Basic Formats | ComboBox | `fontStyleCombo` | — | — | — |
| ID_TABCONTROL › Basic Formats | Label | `originalFontName` | Original family | — | — |
| ID_TABCONTROL › Basic Formats | Label | `originalStyleName` | Original style | — | — |
| ID_TABCONTROL › Basic Formats | CheckBox | `overrideStyle` | Style: | — | — |
| ID_TABCONTROL | GroupBox | `advancedFormatsGroup` | Advanced Formats | — | — |
| ID_TABCONTROL › Advanced Formats | CheckBox | `overrideLineSpacing` | Line spacing: | — | — |
| ID_TABCONTROL › Advanced Formats | DoubleSpinBox | `lineSpacingSpin` | — | range ?–250.000000000000000 % (0 dp) | value 100.000000000000000 |
| ID_TABCONTROL › Advanced Formats | CheckBox | `overrideTracking` | Tracking: | — | — |
| ID_TABCONTROL › Advanced Formats | DoubleSpinBox | `trackingSpin` | — | range -999.000000000000000–999.000000000000000 (0 dp) | value 0.000000000000000 |
| ID_TABCONTROL › Advanced Formats | CheckBox | `overrideHorizScale` | Horizontal scale: | — | — |
| ID_TABCONTROL › Advanced Formats | DoubleSpinBox | `horizScaleSpin` | — | range ?–999.000000000000000 % (0 dp) | value 100.000000000000000 |
| ID_TABCONTROL › Advanced Formats | CheckBox | `overrideVertScale` | Vertical scale: | — | — |
| ID_TABCONTROL › Advanced Formats | DoubleSpinBox | `vertScaleSpin` | — | range ?–999.000000000000000 % (0 dp) | value 100.000000000000000 |
| ID_TABCONTROL › Advanced Formats | CheckBox | `overrideAngle` | Angle: | — | — |
| ID_TABCONTROL › Advanced Formats | DoubleSpinBox | `angleSpin` | — | range ?–359.000000000000000 ° (0 dp) | value 0.000000000000000 |
| ID_TABCONTROL › Advanced Formats | CheckBox | `overrideGapAfterParagraph` | Gap after paragraph: | — | — |
| ID_TABCONTROL › Advanced Formats | DoubleSpinBox | `gapAfterParaSpin` | — | — | — |
| ID_TABCONTROL › Advanced Formats | CheckBox | `overrideForegroundColor` | Text color: | — | — |
| ID_TABCONTROL › Advanced Formats | CheckBox | `overrideBaseline` | Baseline | — | — |
| ID_TABCONTROL › Advanced Formats | ComboBox | `baselineCombo` | — | — | — |
| ID_TABCONTROL › Advanced Formats | PushButton | `foregroundColorSet` | Set... | — | — |
| ID_TABCONTROL | GroupBox | `previewGroup` | Preview | — | — |
| ID_TABCONTROL › Preview | GroupBox | `otherGroup` | Other | — | — |
| ID_TABCONTROL › Preview › Other | CheckBox | `transposeChordNamesTri` | Transpose chord/note names | — | — |
| ID_TABCONTROL › Preview › Other | CheckBox | `interpretDuringPlaybackTri` | Interpret during playback | — | — |
| ID_TABCONTROL › Preview › Other | CheckBox | `interpretTextDirectivesTri` | Interpret text directives | — | — |
| ID_TABCONTROL › Preview › Other | CheckBox | `overrideWordMenu` | Word menu: | — | — |
| ID_TABCONTROL › Preview › Other | ComboBox | `wordMenuCombo` | — | — | — |
| ID_TABCONTROL | GroupBox | `shapeGroupBox` | Shape | — | — |
| ID_TABCONTROL › Shape | CheckBox | `circledTri` | Circled | — | — |
| ID_TABCONTROL › Shape | CheckBox | `boxedTri` | Boxed | — | — |
| ID_TABCONTROL › Shape | CheckBox | `eraseBackgroundTri` | Erase background | — | — |
| ID_TABCONTROL › Shape | Label | `backgroundColorLabel` | Background color: | — | — |
| ID_TABCONTROL › Shape | PushButton | `backgroundColorSet` | Set... | — | — |
| ID_TABCONTROL | GroupBox | `sizeGroupBox` | Size | — | — |
| ID_TABCONTROL › Size | DoubleSpinBox | `leftOfTextSpin` | — | range ?–999.000000000000000 % (0 dp) | value 100.000000000000000 |
| ID_TABCONTROL › Size | Label | `label_7` | Left of text: | — | — |
| ID_TABCONTROL › Size | Label | `label_8` | Right of text: | — | — |
| ID_TABCONTROL › Size | Label | `label_9` | Above text: | — | — |
| ID_TABCONTROL › Size | Label | `label_10` | Below text: | — | — |
| ID_TABCONTROL › Size | DoubleSpinBox | `rightOfTextSpin` | — | range ?–999.000000000000000 % (0 dp) | value 100.000000000000000 |
| ID_TABCONTROL › Size | DoubleSpinBox | `aboveTextSpin` | — | range ?–999.000000000000000 % (0 dp) | value 100.000000000000000 |
| ID_TABCONTROL › Size | DoubleSpinBox | `belowTextSpin` | — | range ?–999.000000000000000 % (0 dp) | value 100.000000000000000 |
| ID_TABCONTROL | GroupBox | `defaultFrameGroupBox` | Default Frame Size | — | — |
| ID_TABCONTROL › Default Frame Size | CheckBox | `UseFixedSizeFrameTri` | Use fixed-size text frame | — | — |
| ID_TABCONTROL › Default Frame Size | Label | `label_11` | Width: | — | — |
| ID_TABCONTROL › Default Frame Size | Label | `label_12` | Height: | — | — |
| ID_TABCONTROL › Default Frame Size | DoubleSpinBox | `fixedSizeFrameWidthSpin` | — | range ?–999.000000000000000 step 0.500000000000000 mm (1 dp) | value 150.000000000000000 |
| ID_TABCONTROL › Default Frame Size | DoubleSpinBox | `fixedSizeFrameHeightSpin` | — | range ?–999.000000000000000 step 0.500000000000000 mm (1 dp) | value 150.000000000000000 |
| ID_TABCONTROL › Default Frame Size | Label | `label_16` | Vertical alignment: | — | — |
| ID_TABCONTROL › Default Frame Size | ComboBox | `verticalAlignmentCombo` | — | — | — |
| ID_TABCONTROL | GroupBox | `groupBox_5` | Paragraph | — | — |
| ID_TABCONTROL › Paragraph | CheckBox | `overrideFirstLineIndent` | First line indent: | — | — |
| ID_TABCONTROL › Paragraph | CheckBox | `overrideSubsequentIndent` | Subsequent indent: | — | — |
| ID_TABCONTROL › Paragraph | DoubleSpinBox | `firstLineIndentSpin` | — | — | — |
| ID_TABCONTROL › Paragraph | DoubleSpinBox | `subsequentIndentSpin` | — | — | — |
| ID_TABCONTROL | GroupBox | `groupBox` | Horizontal Alignment | — | — |
| ID_TABCONTROL › Horizontal Alignment | RadioButton | `alignToPageRightRadio` | Right | — | — |
| ID_TABCONTROL › Horizontal Alignment | RadioButton | `alignToPageCenteredRadio` | Centered | — | — |
| ID_TABCONTROL › Horizontal Alignment | CheckBox | `snapToMargin` | Snap to margin | — | — |
| ID_TABCONTROL › Horizontal Alignment | CheckBox | `horizRelativeToFirstPageMargins` | Relative to first page margins only | — | — |
| ID_TABCONTROL › Horizontal Alignment | CheckBox | `overrideHorizPosn` | Specify horizontal alignment of text frame | — | — |
| ID_TABCONTROL › Horizontal Alignment | CheckBox | `alignToNoNamesMargin` | At left of page, align to 'No names' staff margin | — | — |
| ID_TABCONTROL › Horizontal Alignment | RadioButton | `alignToPageInsideRadio` | Inside edge | — | — |
| ID_TABCONTROL › Horizontal Alignment | RadioButton | `alignToPageOutsideRadio` | Outside edge | — | — |
| ID_TABCONTROL › Horizontal Alignment | RadioButton | `alignToNoteRightRadio` | Right | — | — |
| ID_TABCONTROL › Horizontal Alignment | RadioButton | `alignToNoteCenteredRadio` | Centered | — | — |
| ID_TABCONTROL › Horizontal Alignment | RadioButton | `alignToPageLeftRadio` | Left | — | — |
| ID_TABCONTROL › Horizontal Alignment | RadioButton | `alignToPageRadio` | Align to page | — | — |
| ID_TABCONTROL › Horizontal Alignment | RadioButton | `alignToNoteLeftRadio` | Left | — | — |
| ID_TABCONTROL › Horizontal Alignment | RadioButton | `alignToNoteRadio` | Align to note | — | — |
| ID_TABCONTROL › Horizontal Alignment | CheckBox | `overrideHorizTextAlignment` | Specify horizontal text alignment | — | — |
| ID_TABCONTROL › Horizontal Alignment | RadioButton | `alignTextLeft` | Left | — | — |
| ID_TABCONTROL › Horizontal Alignment | RadioButton | `alignTextCenter` | Centered | — | — |
| ID_TABCONTROL › Horizontal Alignment | RadioButton | `alignTextRight` | Right | — | — |
| ID_TABCONTROL › Horizontal Alignment | RadioButton | `alignTextJustified` | Justified | — | — |
| ID_TABCONTROL | GroupBox | `groupBox_3` | Vertical Alignment | — | — |
| ID_TABCONTROL › Vertical Alignment | RadioButton | `multipleSystemPositionsRadio` | Multiple system object positions | — | — |
| ID_TABCONTROL › Vertical Alignment | CheckBox | `sysobj4thPos` | 4th position | — | — |
| ID_TABCONTROL › Vertical Alignment | CheckBox | `sysobj9thPos` | 9th position | — | — |
| ID_TABCONTROL › Vertical Alignment | RadioButton | `snapToMarginsRadio` | Snap to top or bottom of page: | — | — |
| ID_TABCONTROL › Vertical Alignment | RadioButton | `allowAnywhereRadio` | Allow anywhere on the page | — | — |
| ID_TABCONTROL › Vertical Alignment | CheckBox | `sysobj7thPos` | 7th position | — | — |
| ID_TABCONTROL › Vertical Alignment | CheckBox | `sysobj2ndPos` | 2nd position | — | — |
| ID_TABCONTROL › Vertical Alignment | CheckBox | `sysobj8thPos` | 8th position | — | — |
| ID_TABCONTROL › Vertical Alignment | RadioButton | `sysobjAllStavesRadio` | All staves | — | — |
| ID_TABCONTROL › Vertical Alignment | CheckBox | `sysobjAboveTop` | Top staff | — | — |
| ID_TABCONTROL › Vertical Alignment | CheckBox | `overrideVertPosn` | Specify vertical alignment | — | — |
| ID_TABCONTROL › Vertical Alignment | CheckBox | `sysobj3rdPos` | 3rd position | — | — |
| ID_TABCONTROL › Vertical Alignment | CheckBox | `sysobj6thPos` | 6th position | — | — |
| ID_TABCONTROL › Vertical Alignment | Label | `label_14` | Score | — | — |
| ID_TABCONTROL › Vertical Alignment | DoubleSpinBox | `vertSnapScoreSpin` | — | range -999.000000000000000–999.000000000000000 mm (0 dp) | — |
| ID_TABCONTROL › Vertical Alignment | DoubleSpinBox | `vertSnapPartsSpin` | — | range -999.000000000000000–999.000000000000000 mm (0 dp) | — |
| ID_TABCONTROL › Vertical Alignment | RadioButton | `fromTopMarginRadio` | from top margin | — | — |
| ID_TABCONTROL › Vertical Alignment | RadioButton | `fromBottomMarginRadio` | from bottom margin | — | — |
| ID_TABCONTROL › Vertical Alignment | Label | `label_15` | Parts | — | — |
| ID_TABCONTROL › Vertical Alignment | CheckBox | `vertRelativeToFirstPageMargins` | Relative to first page margins only | — | — |
| ID_TABCONTROL › Vertical Alignment | RadioButton | `sysobjSomeStavesRadio` | Some staves only: | — | — |
| ID_TABCONTROL › Vertical Alignment | CheckBox | `sysobj10thPos` | 10th position | — | — |
| ID_TABCONTROL › Vertical Alignment | CheckBox | `sysobj5thPos` | 5th position | — | — |
| ID_TABCONTROL › Vertical Alignment | CheckBox | `sysobjBelowBottom` | Bottom staff | — | — |
| ID_TABCONTROL | GroupBox | `groupBox_2` | Repeat on Multiple Pages | — | — |
| ID_TABCONTROL › Repeat on Multiple Pages | CheckBox | `repeatOnPages` | Repeat on | — | — |
| ID_TABCONTROL › Repeat on Multiple Pages | CheckBox | `hiddenOnFirstPage` | Hidden on first page | — | — |
| ID_TABCONTROL › Repeat on Multiple Pages | CheckBox | `repeatUntilNextSectionEnd` | Repeat until next section end | — | — |
| ID_TABCONTROL › Repeat on Multiple Pages | RadioButton | `repeatLeftPagesRadio` | Left pages | — | — |
| ID_TABCONTROL › Repeat on Multiple Pages | RadioButton | `repeatRightPagesRadio` | Right pages | — | — |
| ID_TABCONTROL › Repeat on Multiple Pages | RadioButton | `repeatAllPagesRadio` | All pages | — | — |
| ID_TABCONTROL › Repeat on Multiple Pages | CheckBox | `overrideRepeat` | Specify repeat behavior | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### DIALOGPROPERTIESDIALOG

Window title: **Dialog Properties** · file `r391_3d74f29.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `ID_STATIC_42` | Name: | — | — |
| — | LineEdit | `ID_DLGEDNAME` | — | — | — |
| — | Label | `ID_STATIC_43` | Title: | — | — |
| — | LineEdit | `ID_DLGEDTITLE` | — | — | — |
| — | GroupBox | `IDC_CUSTOM2` | Size | — | — |
| Size | Label | `ID_STATIC_48` | Width: | — | — |
| Size | LineEdit | `ID_DLGEDWIDTH` | — | — | — |
| Size | Label | `ID_STATIC_49` | Height: | — | — |
| Size | LineEdit | `ID_DLGEDHEIGHT` | — | — | — |
| — | GroupBox | `IDC_CUSTOM1` | Position | — | — |
| Position | Label | `ID_STATIC_45` | X: | — | — |
| Position | LineEdit | `ID_DLGEDX` | — | — | — |
| Position | Label | `ID_STATIC_46` | Y: | — | — |
| Position | LineEdit | `ID_DLGEDY` | — | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### MIDIKEYWORDSDIALOG

Window title: **Dictionary** · file `r463_3da18cc.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `—` | This allows you to edit words which affect playback. | — | — |
| — | RadioButton | `—` | System text (affects all staves) | — | unchecked |
| — | RadioButton | `—` | Staff text (affects one staff) | — | unchecked |
| — | TableView | `—` | — | — | — |
| — | PushButton | `—` | New | — | — |
| — | PushButton | `—` | Delete | — | — |
| — | PushButton | `—` | Move Up | — | — |
| — | PushButton | `—` | Move Down | — | — |
| — | DialogButtonBox | `—` | — | — | — |
| — | PushButton | `—` | OK | — | — |
| — | PushButton | `—` | Cancel | — | — |

### PAGEPROPERTIES

Window title: **Document Setup** · file `r319_3d432e1.txt` (exact). Opened from: Layout > Document Setup dialog launcher (Command+D) — Reference p.650.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | RadioButton | `ID_INCHES` | Inches | — | unchecked |
| — | RadioButton | `ID_MILLEMETERS` | Millimeters | — | unchecked |
| — | RadioButton | `ID_POINTS` | Points | — | unchecked |
| — | GroupBox | `IDC_CUSTOM1` | Size | — | — |
| Size | Label | `ID_STATIC_360` | Page size: | — | — |
| Size | ComboBox | `ID_PAPERSIZE` | — | — | — |
| Size | RadioButton | `ID_PORTRAIT` | Portrait | — | unchecked |
| Size | RadioButton | `ID_LANDSCAPE` | Landscape | — | unchecked |
| Size | Label | `ID_STATIC_362` | Width: | — | — |
| Size | LineEdit | `ID_PAGEWIDTH` | — | — | — |
| Size | Label | `ID_STATIC_363` | Height: | — | — |
| Size | LineEdit | `ID_PAGEHEIGHT` | — | — | — |
| Size | Label | `ID_STATIC_369` | Staff size: | — | — |
| Size | DoubleSpinBox | `ID_SPIN_STAVEHEIGHT` | — | range 1.000000000000000–100.000000000000000 | — |
| — | GroupBox | `IDC_CUSTOM2` | Page Margins | — | — |
| Page Margins | RadioButton | `ID_MARGINS_IDENTICAL` | Same | — | unchecked |
| Page Margins | RadioButton | `ID_MARGINS_MIRRORED` | Mirrored | — | unchecked |
| Page Margins | RadioButton | `ID_MARGINS_INDEPENDENT` | Different | — | unchecked |
| Page Margins | Label | `ID_STATIC_366` | Left Pages: | — | — |
| Page Margins | LineEdit | `ID_PAGELEFT` | — | — | — |
| Page Margins | LineEdit | `ID_PAGETOP` | — | — | — |
| Page Margins | LineEdit | `ID_PAGERIGHT` | — | — | — |
| Page Margins | LineEdit | `ID_PAGEBOTTOM` | — | — | — |
| Page Margins | GroupBox | `IDC_LEFTPAGEFRAME` | — | — | — |
| Page Margins | Label | `ID_STATIC_367` | Right Pages: | — | — |
| Page Margins | LineEdit | `ID_RIGHT_PAGE_LEFT` | — | — | — |
| Page Margins | LineEdit | `ID_RIGHT_PAGE_TOP` | — | — | — |
| Page Margins | LineEdit | `ID_RIGHT_PAGE_RIGHT` | — | — | — |
| Page Margins | LineEdit | `ID_RIGHT_PAGE_BOTTOM` | — | — | — |
| Page Margins | GroupBox | `IDC_RIGHTPAGEFRAME` | — | — | — |
| — | GroupBox | `IDC_CUSTOM3` | Staff Margins | — | — |
| Staff Margins | Label | `ID_STATIC_372` | This is the default distance of the staves inside the page margins. | — | — |
| Staff Margins | CheckBox | `IDC_AFTER_FIRST_PAGE` | After first page: | — | unchecked |
| Staff Margins | LineEdit | `ID_STAFF_FULL_NAME` | — | — | — |
| Staff Margins | Label | `ID_STATIC_365` | Full names: | — | — |
| Staff Margins | Label | `ID_STATIC_370` | Short names: | — | — |
| Staff Margins | LineEdit | `ID_STAFF_SHORT_NAME` | — | — | — |
| Staff Margins | Label | `ID_STATIC_371` | No names: | — | — |
| Staff Margins | LineEdit | `ID_STAFF_NO_NAME` | — | — | — |
| Staff Margins | LineEdit | `ID_STAFF_TOP` | — | — | — |
| Staff Margins | LineEdit | `ID_STAFF_RIGHT` | — | — | — |
| Staff Margins | GroupBox | `IDC_PAGEMARGINS_FIRSTPAGE` | — | — | — |
| Staff Margins | LineEdit | `ID_STAFF_BOTTOM` | — | — | — |
| Staff Margins | LineEdit | `ID_STAFF_TOP_AFTER_FIRST_PAGE` | — | — | — |
| Staff Margins | GroupBox | `IDC_PAGEMARGINS_AFTERFIRSTPAGE` | — | — | — |
| Staff Margins | LineEdit | `ID_STAFF_BOTTOM_AFTER_FIRST_PAGE` | — | — | — |
| Staff Margins | Label | `ID_PAGE_SETUP_CHANGE_PAGE` | Change page: | — | — |
| Staff Margins | PushButton | `ID_PREVPAGE` | << | — | — |
| Staff Margins | PushButton | `ID_NEXTPAGE` | >> | — | — |
| — | PushButton | `ID_GOTO_PAGESETUP` | Page Setup... | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### DuplexSettingsDialog

Window title: **Duplex Options** · file `r571_53b20c5.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `manualDuplexGroupBox` | Manual Duplex Options | — | — |
| Manual Duplex Options | Label | `label_3` | When re-inserting sheets of paper into the printer that have already been printed on one side, the printer expects the stack of sheets to be: | — | — |
| Manual Duplex Options | RadioButton | `rbReverseInwardPagesWhenDuplexingManually` | Facing the same way as they ended up on the tray | — | — |
| Manual Duplex Options | RadioButton | `rbDoNotReverseInwardPagesWhenDuplexingManually` | Turned over, so the most recently printed page is at the bottom | — | — |
| — | GroupBox | `automaticDuplexGroupBox` | Automatic Duplex Options | — | — |
| Automatic Duplex Options | Label | `label_2` | Landscape orientation: | — | — |
| Automatic Duplex Options | RadioButton | `rbPortraitFlipOnLongEdge` | Flip on long edge | — | — |
| Automatic Duplex Options | RadioButton | `rbPortraitFlipOnShortEdge` | Flip on short edge | — | — |
| Automatic Duplex Options | Label | `label_5` | If you find the reverse side of each physical printed sheet is upside down when printing portrait scores, you should change this option. | — | — |
| Automatic Duplex Options | Label | `label_6` | If you find the reverse side of each physical printed sheet is upside down when printing landscape scores or booklets, you should change this option. | — | — |
| Automatic Duplex Options | RadioButton | `rbLandscapeFlipOnLongEdge` | Flip on long edge | — | — |
| Automatic Duplex Options | RadioButton | `rbLandscapeFlipOnShortEdge` | Flip on short edge | — | — |
| Automatic Duplex Options | Label | `label` | Portrait orientation: | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### TEXTSTYLESCOREFONTSDIALOG

Window title: **Edit All Fonts** · file `r470_3da62d1.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_STATIC_TS_EXPLAIN1` | This allows you to change all the text and music fonts in this score at once. To change individual text styles, use Edit Text Styles. | — | — |
| — | GroupBox | `IDC_CUSTOM2` | Main Text Font | — | — |
| Main Text Font | ComboBox | `TS_BASEFONT` | — | — | — |
| — | GroupBox | `IDC_CUSTOM1` | Main Music Font | — | — |
| Main Music Font | Label | `HS_FONT_FOR_DYNAMICS2` | This font is used for common music symbols: | — | — |
| Main Music Font | ComboBox | `TS_MUSICFONT` | — | — | — |
| — | GroupBox | `IDC_CUSTOM3` | Music Text Font | — | — |
| Music Text Font | Label | `HS_FONT_FOR_DYNAMICS` | This font is used for dynamics and other musical text characters: | — | — |
| Music Text Font | ComboBox | `TS_MUSICTEXTFONT` | — | — | — |
| Music Text Font | CheckBox | `HS_BOLD` | Bold | — | unchecked |
| Music Text Font | CheckBox | `HS_ITALIC` | Italic | — | unchecked |
| Music Text Font | CheckBox | `IDC_TSREAPPLY` | Change existing text | — | unchecked |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### IDD_EDITCHORDDIAGRAMDIALOG

Window title: **Edit Chord Diagram** · file `r307_3d3c6fd.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_BLURB1_STATIC` | Click to add a dot to a string. Shift-click to cycle through the available shapes. Right-click to remove the dot. | — | — |
| — | Label | `IDC_BLURB2_STATIC` | Click at the top or the left to add an O (for open string). Shift-click to switch between the O and X (for silent). Right-click at the same position to remove the symbol. | — | — |
| — | Label | `IDC_BLURB3_STATIC` | To add or edit a letter or number on a dot, double-click it. | — | — |
| — | Label | `IDC_BLURB4_STATIC` | To change the fret position of the top or left of the diagram, use the arrows at the right-hand side of the diagram. | — | — |
| — | Label | `IDC_BARRE_STATIC` | To make a barré, click and drag across the strings at the appropriate fret position. To add fingering at the bottom of a vertical diagram, double-click the gray number at the end of a string. | — | — |
| — | Label | `IDC_DRAW_DIAGRAM_STATIC` | Draw diagram: | — | — |
| — | RadioButton | `IDC_HORIZONTAL_RADIO` | Horizontally | — | unchecked |
| — | RadioButton | `IDC_VERTICAL_RADIO` | Vertically | — | unchecked |
| — | ComboBox | `IDC_NUMFRETSCOMBO` | — | — | — |
| — | Label | `IDC_FRETS_FOR_THIS_FRAME_STATIC` | frets for this diagram | — | — |
| — | CheckBox | `IDC_OVERRIDE_FRET_COUNT` | Always display | — | unchecked |
| — | PushButton | `IDC_FRET_UP` | ^ | — | — |
| — | PushButton | `IDC_FRET_DOWN` | v | — | — |
| — | Label | `IDC_KEY_STATIC` | Key: | — | — |
| — | ComboBox | `IDC_KEY` | — | — | — |
| — | Label | `IDC_TYPE_STATIC` | Type: | — | — |
| — | ComboBox | `IDC_TYPE` | — | — | — |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### IDD_CHORDLIBRARYDIALOG

Window title: **Edit Chord Diagram Libraries** · file `r310_3d3ea15.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | ListWidget | `—` | — | — | — |
| — | PushButton | `—` | Duplicate | — | — |
| — | PushButton | `—` | Rename | — | — |
| — | PushButton | `—` | Delete | — | — |
| — | DialogButtonBox | `—` | — | — | — |
| — | PushButton | `—` | OK | — | — |
| — | PushButton | `—` | Cancel | — | — |

### IDD_EDITCHORDNAMESDIALOG

Window title: **Edit Chord Symbols** · file `r315_3d40977.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_STATIC` | Chord: | — | — |
| — | ComboBox | `IDC_CHORDTYPE` | — | — | — |
| — | Label | `IDC_STATIC` | Chord Symbol: | — | — |
| — | LineEdit | `IDC_CHORDNAME` | — | — | — |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |
| — | PushButton | `pushButton` | OK | — | — |
| — | PushButton | `pushButton` | Cancel | — | — |

### IDD_EDIT_CHORD_SYMBOLS_DIALOG

Window title: **Edit Chord Symbols** · file `r263_3d199ef.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | LineEdit | `IDC_GOTO_EDIT` | — | — | — |
| — | PushButton | `IDC_GOTO_BUTTON` | Go To | — | — |
| — | TreeView | `IDC_CHORD_TYPES_TREE` | — | — | — |
| — | HeaderView | `headerView` | — | — | — |
| — | GroupBox | `IDC_TEXT_INPUT_GROUPBOX` | Text Input | — | — |
| Text Input | Label | `IDC_TEXT_INPUT_NAME_STATIC` | Text input name: | — | — |
| Text Input | LineEdit | `IDC_TEXT_INPUT_NAME_EDIT` | — | — | — |
| Text Input | PushButton | `IDC_APPLY_BUTTON` | Apply | — | — |
| — | GroupBox | `IDC_CHORD_SYMBOL_GROUPBOX` | Chord Text | — | — |
| Chord Text | GroupBox | `IDC_CHORD_TEXT_DISPLAY` | — | — | — |
| Chord Text | PushButton | `IDC_EDIT_SUFFIX_BUTTON` | Edit Suffix... | — | — |
| — | GroupBox | `IDC_CHORD_DIAGRAM_GROUPBOX` | Chord Diagram | — | — |
| Chord Diagram | Label | `IDC_CHOOSE_INSTRUMENT_STATIC` | Choose an instrument tuning, root note and optional alternate bass note to see a corresponding chord diagram. | — | — |
| Chord Diagram | Label | `IDC_INSTRUMENT_STATIC` | Instrument: | — | — |
| Chord Diagram | Label | `IDC_ROOT_STATIC` | Root: | — | — |
| Chord Diagram | ComboBox | `IDC_ROOT_COMBO` | — | — | — |
| Chord Diagram | Label | `IDC_BASS_STATIC` | Bass: | — | — |
| Chord Diagram | ComboBox | `IDC_BASS_COMBO` | — | — | — |
| Chord Diagram | ComboBox | `IDC_INSTRUMENT_COMBO` | — | — | — |
| Chord Diagram | GroupBox | `IDC_PREFERRED_DIAGRAM_DISPLAY` | — | — | — |
| Chord Diagram | PushButton | `IDC_CHOOSE_PREFERRED_BUTTON` | Choose Preferred... | — | — |
| — | GroupBox | `IDC_MIDI_INPUT_GROUPBOX` | MIDI Input | — | — |
| MIDI Input | Label | `IDC_VOICINGS_STATIC` | Voicings (for a chord built on root of C): | — | — |
| MIDI Input | GroupBox | `IDC_KEYBOARD_CONTROL` | — | — | — |
| MIDI Input | ListWidget | `IDC_VOICINGS_LISTBOX` | — | — | — |
| MIDI Input | Label | `IDC_C1_STATIC` | Bah | — | — |
| MIDI Input | Label | `IDC_C2_STATIC` | Meh | — | — |
| MIDI Input | PushButton | `IDC_OCTAVE_UP_2` | > | — | — |
| MIDI Input | PushButton | `IDC_OCTAVE_DOWN_2` | < | — | — |
| MIDI Input | PushButton | `IDC_NEW_VOICING_BUTTON` | New Voicing... | — | — |
| MIDI Input | PushButton | `IDC_EDIT_VOICING_BUTTON` | Edit Voicing... | — | — |
| MIDI Input | PushButton | `IDC_DELETE_VOICING_BUTTON` | Delete Voicing... | — | — |
| — | PushButton | `IDC_IMPORT_BUTTON` | Import... | — | — |
| — | PushButton | `IDC_CLOSE_BUTTON` | Close | — | — |

### IDD_EDIT_CHORD_SUFFIX

Window title: **Edit Chord Text Suffix** · file `r520_3dc1478.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_SUFFIX_ELEMENT_STATIC` | Suffix element: | — | — |
| — | ComboBox | `IDC_ELEMENT_COMBO` | — | — | — |
| — | GroupBox | `IDC_SUFFIX_APPEARANCE_GROUPBOX` | Suffix Element Appearance | — | — |
| Suffix Element Appearance | CheckBox | `IDC_OVERRIDE_APPEARANCE_CHECK` | Override appearance | — | unchecked |
| Suffix Element Appearance | TableView | `IDC_SUFFIX_MENU` | — | — | — |
| — | GroupBox | `IDC_PARENTHESES_GROUPBOX` | Parentheses | — | — |
| Parentheses | RadioButton | `IDC_DEFAULT_PARENS_RADIO` | Foo | — | unchecked |
| Parentheses | RadioButton | `IDC_WITH_PARENS_RADIO` | Place suffix element in parentheses | — | unchecked |
| Parentheses | RadioButton | `IDC_NO_PARENS_RADIO` | Do not place suffix element in parentheses | — | unchecked |
| — | Label | `IDC_PREVIEW_STATIC` | Preview: | — | — |
| — | GroupBox | `IDC_PREVIEW_DISPLAY` | — | — | — |
| — | Label | `IDC_STACKED_SUFFIX_BLURB_STATIC` | Tip: You should apply any changes to Suffix Element Appearance or Parentheses options to both sharp and flat alteration suffix elements. | — | — |
| — | GroupBox | `IDC_ALT_EXT_GROUPBOX` | Alterations / Extensions | — | — |
| Alterations / Extensions | CheckBox | `IDC_USE_BASELINE_EXTENSION_NUMBER_CHECK` | Use baseline extension number | — | unchecked |
| Alterations / Extensions | Label | `IDC_ARRANGEMENT_STATIC` | Arrangement: | — | — |
| Alterations / Extensions | RadioButton | `IDC_DEFAULT_ALT_EXT_RADIO` | Plap | — | unchecked |
| Alterations / Extensions | RadioButton | `IDC_STACKED_RADIO` | Use stacked arrangement | — | unchecked |
| Alterations / Extensions | RadioButton | `IDC_LINEAR_RADIO` | Use linear arrangement | — | unchecked |
| Alterations / Extensions | Label | `IDC_LINEAR_ORDER_STATIC` | Linear order (L-R): | — | — |
| Alterations / Extensions | RadioButton | `IDC_DEFAULT_ALT_ORDER_RADIO` | Armadillo | — | unchecked |
| Alterations / Extensions | RadioButton | `IDC_ALT_HIGH_TO_LOW_RADIO` | In descending order | — | unchecked |
| Alterations / Extensions | RadioButton | `IDC_ALT_LOW_TO_HIGH_RADIO` | In ascending order | — | unchecked |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### IDD_EDIT_COMMENT_DIALOG

Window title: **Edit Comment** · file `r281_3d28a18.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_COMMENT_STATIC` | Edit your comment below: | — | — |
| — | PlainTextEdit | `IDC_COMMENT_EDIT` | — | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### Dialog

Window title: **Edit Graphic Colors** · file `r420_3d86f12.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `label` | Brightness | — | — |
| — | Slider | `brightnessSlider` | — | range -100–100 | — |
| — | SpinBox | `brightnessSpin` | — | range -100–100 | — |
| — | Label | `label_2` | Contrast | — | — |
| — | Slider | `contrastSlider` | — | range -100–100 | — |
| — | SpinBox | `contrastSpin` | — | range -100–100 | — |
| — | Label | `label_3` | Saturation | — | — |
| — | Slider | `saturationSlider` | — | range -100–100 | — |
| — | SpinBox | `saturationSpin` | — | range -100–100 | — |
| — | SpinBox | `alphaSpin` | — | range 0–255 | — |
| — | Slider | `alphaSlider` | — | range 0–255 | — |
| — | Label | `label_4` | Opacity | — | — |
| — | PushButton | `resetButton` | Reset | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### EDIT_INSTRUMENTS_AND_ENSEMBLES_DIALOG

Window title: **Edit Instruments** · file `r311_3d3f11a.txt` (exact). Opened from: Home > Instruments launcher — Reference p.185.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `IDC_ENSEMBLES_GROUPBOX` | Ensembles | — | — |
| Ensembles | Label | `IDC_ENSEMBLES_LISTBOX_STATIC` | Ensembles: | — | — |
| Ensembles | ListWidget | `ID_EDIT_INSTRUMENTS_AND_ENSEMBLES_ENSEMBLELIST` | — | — | — |
| Ensembles | PushButton | `ID_EDIT_INSTRUMENTS_AND_ENSEMBLES_NEW_ENSEMBLE_BUTTON` | New Ensemble... | — | — |
| Ensembles | PushButton | `ID_EDIT_INSTRUMENTS_AND_ENSEMBLES_RENAME_ENSEMBLE_BUTTON` | Rename Ensemble... | — | — |
| Ensembles | PushButton | `ID_EDIT_INSTRUMENTS_AND_ENSEMBLES_DELETE_ENSEMBLE_BUTTON` | Delete Ensemble | — | — |
| Ensembles | Label | `IDC_FAMILIES_IN_ENSEMBLE_LISTBOX_STATIC` | Families in ensemble: | — | — |
| Ensembles | ListWidget | `ID_EDIT_INSTRUMENTS_AND_ENSEMBLES_FAMILYLIST` | — | — | — |
| Ensembles | Label | `IDC_FAMILY_MOVE_STATIC` | Move: | — | — |
| Ensembles | PushButton | `ID_EDIT_INSTRUMENTS_AND_ENSEMBLES_MOVE_FAMILY_UP_BUTTON` | Up | — | — |
| Ensembles | PushButton | `ID_EDIT_INSTRUMENTS_AND_ENSEMBLES_MOVE_FAMILY_DOWN_BUTTON` | Down | — | — |
| Ensembles | PushButton | `ID_EDIT_INSTRUMENTS_AND_ENSEMBLES_NEW_FAMILY_BUTTON` | New Family... | — | — |
| Ensembles | PushButton | `ID_EDIT_INSTRUMENTS_AND_ENSEMBLES_RENAME_FAMILY_BUTTON` | Rename Family... | — | — |
| Ensembles | PushButton | `ID_EDIT_INSTRUMENTS_AND_ENSEMBLES_DELETE_FAMILY_BUTTON` | Delete Family | — | — |
| — | GroupBox | `IDC_STATIC` | Instruments | — | — |
| Instruments | Label | `IDC_INSTRUMENTS_IN_FAMILY_LISTBOX_STATIC` | Instruments in family: | — | — |
| Instruments | PushButton | `ID_EDIT_INSTRUMENTS_AND_ENSEMBLES_REMOVE_FROM_FAMILY_BUTTON` | Remove from Family >> | — | — |
| Instruments | ListWidget | `ID_EDIT_INSTRUMENTS_AND_ENSEMBLES_INSTRUMENTLIST` | — | — | — |
| Instruments | Label | `IDC_INSTRUMENTS_IN_FAMILY_MOVE_STATIC` | Move: | — | — |
| Instruments | PushButton | `ID_EDIT_INSTRUMENTS_AND_ENSEMBLES_MOVE_INSTRUMENT_UP_BUTTON` | Up | — | — |
| Instruments | PushButton | `ID_EDIT_INSTRUMENTS_AND_ENSEMBLES_MOVE_INSTRUMENT_DOWN_BUTTON` | Down | — | — |
| Instruments | Label | `IDC_UNUSED_INSTRUMENTS_LISTBOX_STATIC` | Instruments not in ensemble: | — | — |
| Instruments | PushButton | `ID_EDIT_INSTRUMENTS_AND_ENSEMBLES_ADD_TO_FAMILY_BUTTON` | << Add to Family | — | — |
| Instruments | ListWidget | `ID_EDIT_INSTRUMENTS_AND_ENSEMBLES_UNUSEDINSTRUMENTLIST` | — | — | — |
| Instruments | PushButton | `ID_EDIT_INSTRUMENTS_AND_ENSEMBLES_NEW_INSTRUMENT_BUTTON` | New Instrument... | — | — |
| Instruments | PushButton | `ID_EDIT_INSTRUMENTS_AND_ENSEMBLES_EDIT_INSTRUMENT_BUTTON` | Edit Instrument... | — | — |
| Instruments | PushButton | `ID_EDIT_INSTRUMENTS_AND_ENSEMBLES_DELETE_INSTRUMENT_BUTTON` | Delete Instrument | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### NOTESTYLESDIALOG

Window title: **Edit Noteheads** · file `r376_3d6cd68.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | TableView | `NOTE_STYLES` | — | — | — |
| — | PushButton | `NS_MODIFY` | Edit... | — | — |
| — | PushButton | `NS_CREATE` | New... | — | — |
| — | PushButton | `NS_DELETE` | Delete | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### EDITPLUGINSDIALOG

Window title: **Edit Plugins** · file `r449_3d9826d.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | LineEdit | `edFind` | Find plug-in | — | — |
| — | PushButton | `btnFind` | Find | — | — |
| — | TreeWidget | `tvPlugins` | — | — | — |
| — | PushButton | `ID_NEWPLUGIN` | New... | — | — |
| — | PushButton | `ID_EDITPLUGIN` | Edit... | — | — |
| — | PushButton | `ID_DELETEPLUGIN` | Delete | — | — |
| — | PushButton | `ID_UNLOADPLUGIN` | Unload | — | — |
| — | PushButton | `ID_RELOADPLUGIN` | Reload | — | — |
| — | PushButton | `btnExpandAll` | Expand All | — | — |
| — | PushButton | `btnCollapseAll` | Collapse All | — | — |
| — | PushButton | `btnRestoreDefaultLocations` | Restore Default Locations | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### TEXTSTYLESDIALOG

Window title: **Edit Text Styles** · file `r250_3d1224d.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `ID_STATIC_489` | Styles: | — | — |
| — | ListWidget | `TEXT_STYLES` | — | — | — |
| — | PushButton | `TSM_MODIFY` | Edit... | — | — |
| — | PushButton | `TSM_CREATE` | New Text Style... | — | — |
| — | PushButton | `TSM_CREATE_CHARACTER` | New Character Style... | — | — |
| — | PushButton | `TSM_DELETE` | Delete | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### IDD_MANAGE_VERSIONS_DIALOG

Window title: **Edit Versions** · file `r428_3d8b0e2.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_VERSIONS_STATIC` | Versions: | — | — |
| — | TableView | `IDC_VERSIONS_LIST` | — | — | — |
| — | PushButton | `IDC_CREATE_VERSION_BUTTON` | New... | — | — |
| — | PushButton | `IDC_RENAME_BUTTON` | Rename... | — | — |
| — | PushButton | `IDC_OPEN_BUTTON` | View | — | — |
| — | PushButton | `IDC_REVERT_BUTTON` | Make Current | — | — |
| — | PushButton | `IDC_EXPORT_BUTTON` | Export as Score... | — | — |
| — | PushButton | `IDC_DELETE_BUTTON` | Delete | — | — |
| — | PushButton | `IDC_EXPORT_DIFFS_BUTTON` | Export Log... | — | — |
| — | GroupBox | `IDC_COMMENTS_GROUPBOX` | Comments | — | — |
| Comments | ComboBox | `IDC_COMMENTS_COMBO` | — | — | — |
| Comments | Label | `IDC_COMMENT_X_OF_Y_STATIC` | Plap | — | — |
| Comments | PlainTextEdit | `IDC_COMMENT_EDIT` | — | — | — |
| Comments | PushButton | `IDC_ADD_COMMENT_BUTTON` | Add... | — | — |
| Comments | PushButton | `IDC_EDIT_COMMENT_BUTTON` | Edit... | — | — |
| Comments | PushButton | `IDC_DELETE_COMMENT_BUTTON` | Delete | — | — |
| — | Label | `IDC_SCORE_PREVIEW` | — | — | — |
| — | Label | `IDC_CHANGE_PAGE_STATIC` | Page: | — | — |
| — | PushButton | `IDC_PREV_PAGE_BUTTON` | << | — | — |
| — | Label | `IDC_PAGE_NUM_STATIC` | %d | — | — |
| — | PushButton | `IDC_NEXT_PAGE_BUTTON` | >> | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### IDD_EDITWORKSHEETEXERCISEDIALOG

Window title: **Edit Worksheets** · file `r345_3d56fcf.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `IDC_WORKSHEETCONTENT_TYPESEPARATOR` | Type and Category | — | — |
| Type and Category | Label | `IDC_WORKSHEETCONTENT_TYPESTATIC` | Type of material: | — | — |
| Type and Category | RadioButton | `IDC_WORKSHEETCONTENT_WORKSHEETRADIO` | Teaching and learning materials | — | unchecked |
| Type and Category | RadioButton | `IDC_WORKSHEETCONTENT_TEMPLATERADIO` | Template | — | unchecked |
| Type and Category | Label | `IDC_WORKSHEETCONTENT_PATHSTATIC` | Category: | — | — |
| Type and Category | PlainTextEdit | `IDC_WORKSHEETCONTENT_PATHEDIT` | — | — | — |
| Type and Category | PushButton | `IDC_WORKSHEETCONTENT_PATHGODOWN` | Choose | — | — |
| Type and Category | PushButton | `IDC_WORKSHEETCONTENT_PATHGOUP` | Back | — | — |
| Type and Category | Label | `IDC_WORKSHEETCONTENT_SUBCATSTATIC` | Sub-categories: | — | — |
| Type and Category | ListWidget | `IDC_WORKSHEETCONTENT_CATLISTBOX` | — | — | — |
| Type and Category | PushButton | `IDC_WORKSHEETCONTENT_CATMOVEUP` | Move Up | — | — |
| Type and Category | PushButton | `IDC_WORKSHEETCONTENT_CATMOVEDOWN` | Move Down | — | — |
| Type and Category | PushButton | `IDC_WORKSHEETCONTENT_CATADD` | Add... | — | — |
| Type and Category | PushButton | `IDC_WORKSHEETCONTENT_CATRENAME` | Rename... | — | — |
| Type and Category | PushButton | `IDC_WORKSHEETCONTENT_CATDELETE` | Delete | — | — |
| Type and Category | PushButton | `IDC_WORKSHEETCONTENT_CATIMPORT` | Import... | — | — |
| Type and Category | PushButton | `IDC_WORKSHEETCONTENT_CATEXPORT` | Export... | — | — |
| — | GroupBox | `IDC_WORKSHEETCONTENT_ACTIVITYSEPARATOR` | Worksheets | — | — |
| Worksheets | ListWidget | `IDC_WORKSHEETCONTENT_ACTLIST` | — | — | — |
| Worksheets | PushButton | `IDC_WORKSHEETCONTENT_ACTMOVEUP` | Move Up | — | — |
| Worksheets | PushButton | `IDC_WORKSHEETCONTENT_ACTMOVEDOWN` | Move Down | — | — |
| Worksheets | PushButton | `IDC_WORKSHEETCONTENT_ACTEDIT` | Edit Details... | — | — |
| Worksheets | PushButton | `IDC_WORKSHEETCONTENT_ACTOPEN` | Open Score | — | — |
| Worksheets | PushButton | `IDC_WORKSHEETCONTENT_ACTRENAME` | Rename... | — | — |
| Worksheets | PushButton | `IDC_WORKSHEETCONTENT_ACTDELETE` | Delete | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### IDD_ENTERSERIALNUMBERDIALOGVISTA

Window title: **Enter Serial Number** · file `r532_4a767d7.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_SHIELDICON` | — | — | — |
| — | Label | `IDC_SNDESC` | Please enter your Serial Number. | — | — |
| — | Label | `IDC_SNDESC2` | Your %app serial number is printed on the DVD case %app came in. | — | — |
| — | LineEdit | `IDC_SNEDIT` | — | — | — |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### IDD_ENTERSERIALNUMBERDIALOG

Window title: **Enter Serial Number** · file `r534_4a7710a.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_SNDESC` | Please enter your Serial Number. | — | — |
| — | Label | `IDC_SNDESC2` | Your %app serial number is printed on the DVD case %app came in. | — | — |
| — | LineEdit | `IDC_SNEDIT` | — | — | — |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### IDD_CHOOSELICENCESERVERDIALOG

Window title: **Enter Server Details** · file `r334_3d4fa58.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `ID_DESC` | Enter your server name or IP address and (optionally) the server port number. For example, 'server.avid.com:564' or '123.34.2.56' | — | — |
| — | LineEdit | `ID_SERVERINFO` | — | — | — |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### EPS_RESULTS_DLG

Window title: **EPS Diagnostics** · file `r457_3d9d6f0.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | TableView | `MS_RESULTS` | — | — | — |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |
| — | PushButton | `pushButton` | OK | — | — |

### IDD_WORKSHEET_EXPORT_DIALOG

Window title: **Export Categories** · file `r365_3d65ed8.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_STATIC` | Path to export folder to: | — | — |
| — | PlainTextEdit | `IDC_WORKSHEET_EXPORT_PATH` | — | — | — |
| — | PushButton | `IDC_WORKSHEET_EXPORT_CHOOSE_PATH` | Choose path... | — | — |
| — | Label | `IDC_STATIC` | Folder name: | — | — |
| — | LineEdit | `IDC_WORKSHEET_EXPORT_EDIT_FOLDERNAME` | — | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### IDD_EXPORT_DIFFERENCES_DIALOG

Window title: **Export Differences** · file `r389_3d73bf7.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_INFO_STATIC` | You can export a log of the differences between each version, any comments associated with them, and include the pages of each version as graphics. You can open the resulting file in a word processor, such as Microsoft Word. | — | — |
| — | GroupBox | `IDC_DETAILS_GROUPBOX` | Details to Include | — | — |
| Details to Include | Label | `IDC_SELECTVERSIONS_STATIC` | Select versions to include: | — | — |
| Details to Include | ListWidget | `IDC_VERSIONS_LISTBOX` | — | — | — |
| Details to Include | PushButton | `IDC_SELECTNONE_BUTTON` | Select None | — | — |
| Details to Include | PushButton | `IDC_SELECTALL_BUTTON` | Select All | — | — |
| Details to Include | CheckBox | `IDC_INCLUDECOMMENTS_CHECKBOX` | Include comments | — | unchecked |
| Details to Include | Label | `IDC_INCLUDEDIFFS_STATIC` | Include differences: | — | — |
| Details to Include | RadioButton | `IDC_ALLDIFFS_RADIO` | All differences | — | unchecked |
| Details to Include | RadioButton | `IDC_SIMPLESUMMARY_RADIO` | Simple summaries only | — | unchecked |
| Details to Include | RadioButton | `IDC_NODIFFS_RADIO` | None | — | unchecked |
| Details to Include | CheckBox | `IDC_GRAPHICS_CHECKBOX` | Include graphics of each page | — | unchecked |
| Details to Include | RadioButton | `IDC_FITTOPAGE_RADIO` | Fit to page | — | unchecked |
| Details to Include | RadioButton | `IDC_4UP_RADIO` | 4-up | — | unchecked |
| Details to Include | CheckBox | `IDC_SHOW_DIFFS_CHECKBOX` | Show differences in score | — | unchecked |
| Details to Include | Label | `IDC_GRAPHICWARNING_STATIC` | Including graphics takes longer and makes the resulting file bigger. | — | — |
| — | GroupBox | `IDC_SAVE_GROUPBOX` | Save | — | — |
| Save | Label | `IDC_FILENAME_STATIC` | Filename: | — | — |
| Save | LineEdit | `IDC_FILENAME_EDIT` | — | — | — |
| Save | Label | `IDC_FOLDER_STATIC` | Folder: | — | — |
| Save | LineEdit | `IDC_FOLDER_EDIT` | — | — | — |
| Save | PushButton | `IDC_CHOOSE_FOLDER_BUTTON` | Choose... | — | — |
| Save | CheckBox | `IDC_OPENAFTERSAVE_CHECKBOX` | Open file in default rich text editor after saving | — | unchecked |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### IDD_EXPORTHOUSESTYLE

Window title: **Export House Style** · file `r506_3dbaf8a.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_EHS_DESC` | Choose a name for your house style: | — | — |
| — | LineEdit | `IDC_EHS_EDIT` | — | — | — |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### IDD_SAVEWORKSHEETDIALOG_REDUCED

Window title: **Export Worksheet** · file `r366_3d664b3.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |
| — | GroupBox | `IDC_SAVEASWORKSHEET_INFOSEPARATOR2` | Information | — | — |
| Information | Label | `IDC_SAVEASWORKSHEET_NAMELABEL` | Name (in dialog) | — | — |
| Information | LineEdit | `IDC_SAVEASWORKSHEET_NAME` | — | — | — |
| Information | Label | `IDC_SAVEASWORKSHEET_TITLELABEL` | Title (in score) | — | — |
| Information | LineEdit | `IDC_SAVEASWORKSHEET_TITLE` | — | — | — |
| Information | Label | `IDC_SAVEASWORKSHEET_DESCLABEL` | Description (for teacher) | — | — |
| Information | PlainTextEdit | `IDC_SAVEASWORKSHEET_DESCR` | — | — | — |
| Information | Label | `IDC_SAVEASWORKSHEET_INSTLABEL` | Instructions (for student) | — | — |
| Information | PlainTextEdit | `IDC_SAVEASWORKSHEET_INSTR` | — | — | — |
| Information | Label | `IDC_SAVEASWORKSHEET_COMPLABEL` | Can be completed | — | — |
| Information | Label | `IDC_SAVEASWORKSHEET_SIZELABEL` | Size of group | — | — |
| Information | RadioButton | `IDC_SAVEASWORKSHEET_INDIVRADIO` | Individuals | — | unchecked |
| Information | RadioButton | `IDC_SAVEASWORKSHEET_LIMITEDSIZERADIO` | Small groups | — | unchecked |
| Information | CheckBox | `IDC_SAVEASWORKSHEET_PERFORMCHECK` | By performing | — | unchecked |
| Information | RadioButton | `IDC_SAVEASWORKSHEET_ANYSIZERADIO` | Groups of any size | — | unchecked |
| Information | CheckBox | `IDC_SAVEASWORKSHEET_ATCOMPUTERCHECK` | At the computer | — | unchecked |
| Information | CheckBox | `IDC_SAVEASWORKSHEET_PAPERCHECK` | On paper | — | unchecked |
| Information | Label | `IDC_SAVEASWORKSHEET_TEACHERACTIONLABEL` | Teacher involvement | — | — |
| Information | CheckBox | `IDC_SAVEASWORKSHEET_TEACHERINVOLVEDLABEL` | Involved | — | unchecked |
| Information | CheckBox | `IDC_SAVEASWORKSHEET_TEACHERACCESS_TO_SIBELIUS_LABEL` | Needs access to Sibelius | — | unchecked |
| Information | Label | `IDC_SAVEASWORKSHEET_DIFFLABEL` | Curriculum level | — | — |
| Information | LineEdit | `IDC_SAVEASWORKSHEET_DIFFICULTY` | — | — | — |
| — | GroupBox | `IDC_SAVEASWORKSHEET_SETUPSEPARATOR` | Score Setup | — | — |
| Score Setup | Label | `IDC_SAVEASWORKSHEET_THISLABEL` | This is a | — | — |
| Score Setup | RadioButton | `IDC_SAVEASWORKSHEET_DATASCORERADIO` | Random activity score | — | unchecked |
| Score Setup | RadioButton | `IDC_SAVEASWORKSHEET_UNIQUESCORERADIO` | Fixed activity score | — | unchecked |
| Score Setup | Label | `IDC_SAVEASWORKSHEET_BARSLABEL` | Bars per question | — | — |
| Score Setup | LineEdit | `IDC_BARS_PER_QUESTION` | — | — | — |
| Score Setup | Label | `IDC_SAVEASWORKSHEET_QUESTIONSLABEL` | Questions per system: | — | — |
| Score Setup | ComboBox | `IDC_QUESTIONS_PER_SYSTEM_COMBO` | — | — | — |
| Score Setup | Label | `IDC_SAVEASWORKSHEET_STUDENTLABEL` | Voices shown on student sheet | — | — |
| Score Setup | CheckBox | `IDC_SAVEASWORKSHEET_STUV1CHECK` | 1 | — | unchecked |
| Score Setup | CheckBox | `IDC_SAVEASWORKSHEET_STUV2CHECK` | 2 | — | unchecked |
| Score Setup | CheckBox | `IDC_SAVEASWORKSHEET_STUV3CHECK` | 3 | — | unchecked |
| Score Setup | CheckBox | `IDC_SAVEASWORKSHEET_STUV4CHECK` | 4 | — | unchecked |
| Score Setup | CheckBox | `IDC_SAVEASWORKSHEET_ANSWERSHEET_CHECK` | Answer sheet | — | unchecked |
| Score Setup | Label | `IDC_SAVEASWORKSHEET_ANSWERSLABEL` | Voices shown on answer sheet | — | — |
| Score Setup | CheckBox | `IDC_SAVEASWORKSHEET_ANSV1CHECK` | 1 | — | unchecked |
| Score Setup | CheckBox | `IDC_SAVEASWORKSHEET_ANSV2CHECK` | 2 | — | unchecked |
| Score Setup | CheckBox | `IDC_SAVEASWORKSHEET_ANSV3CHECK` | 3 | — | unchecked |
| Score Setup | CheckBox | `IDC_SAVEASWORKSHEET_ANSV4CHECK` | 4 | — | unchecked |
| Score Setup | CheckBox | `IDC_SAVEASWORKSHEET_SOURCEBOXCHECK` | Bar 1 is a box of possible answers | — | unchecked |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### ExportVideoWindow

Window title: **(none: embedded pane/page)** · file `r413_3d83003.txt` (exact). Opened from: File > Export > Video — Reference p.89.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `lblBlurb` | Export a video file of this score playing back, suitable for burning to DVD or uploading to the web. | — | — |
| — | Label | `lblPlaybackConfiguration` | Playback Configuration | — | — |
| — | Label | `lblConfig` | Configuration: | — | — |
| — | ComboBox | `cbPlaybackConfig` | — | — | — |
| — | Label | `label_8` | — | — | — |
| — | Label | `lblCannotUseConfig` | <html><head/><body><p>You can't use this playback configuration for exporting audio or video because it does not contain any virtual instruments from which to generate the sound. Please choose another playback configuration above.</p></body></html> | — | — |
| — | Label | `label_9` | — | — | — |
| — | Label | `lblMaybeChangeConfig` | Some of the devices in the chosen playback configuration are not virtual instruments. Only those staves set to play back via virtual instruments will be exported. | — | — |
| — | CheckBox | `checkOmitMutedInstruments` | Omit muted instruments | — | — |
| — | Label | `lblDisplayTitle` | Display | — | — |
| — | CheckBox | `checkShowPlaybackLine` | Show playback line | — | — |
| — | CheckBox | `checkUseCurrentPaperTexture` | Use score paper texture (change this in File > Preferences) | — | — |
| — | Label | `lblReduceFileSize` | (Switching off these options will reduce the size of the exported video file.) | — | — |
| — | Label | `lblLayout` | Layout | — | — |
| — | RadioButton | `rbUseScoreLayout` | Use score layout | — | — |
| — | RadioButton | `rbAdjustScoreLayout` | Show only these staves: | — | — |
| — | ListWidget | `rbStavesInVideo` | — | — | — |
| — | Label | `label_12` | — | — | — |
| — | Label | `label_13` | You must choose at least one staff to include in the video. | — | — |
| — | Label | `label_18` | — | — | — |
| — | Label | `lblExportingPartOnlyWarning` | <html><head/><body><p>You are currently viewing a part. Sibelius will only export video from the staves in the current part. If you want to export video from other staves, go back to the score and switch the view to the full score before you export video.</p></body></html> | — | — |
| — | Label | `lblFolderTitle_2` | Folder | — | — |
| — | LineEdit | `fileNameEdit` | — | — | — |
| — | Label | `lblFolder` | Save to folder: | — | — |
| — | Label | `lblFileName` | Filename: | — | — |
| — | LineEdit | `folderEdit` | — | — | — |
| — | PushButton | `browseButton` | Browse... | — | — |
| — | Label | `label_16` | — | — | — |
| — | Label | `label_17` | You must enter a valid filename and folder. | — | — |
| — | Label | `lblWarningIcon` | — | — | — |
| — | Label | `lblOverwriteFilesWarning` | Hello. The warning text for this doodad is set at run-time. | — | — |
| — | Label | `lblSizeAndDuration` | Size and Duration | — | — |
| — | Label | `lblFileSizeReadOut` | Static | — | — |
| — | Label | `ID_SAVE_AUDIO_DURATION` | Duration: | — | — |
| — | Label | `lblFileDurationReadOut` | Static | — | — |
| — | Label | `lblResolution` | Resolution: | — | — |
| — | ComboBox | `cbResolution` | — | "Fastest (360p)" · "Standard (480p)" · "HD (720p)" · "Full HD (1080p)" | — |
| — | Label | `ID_SAVE_AUDIO_FILESIZE` | Maximum file size: | — | — |
| — | Label | `lblPreviewTitle` | Preview | — | — |
| — | Label | `lblPreviewBlurb` | This is what your score will look like when exported as a video, using the current settings. | — | — |
| — | Label | `previewWidget` | — | — | — |
| — | Label | `label_20` | — | — | — |
| — | Label | `lblI` | <html><head/><body><p>The disk you're trying to export to may not have enough space available to save this file. Please choose a different location before exporting or try using a smaller resolution.</p></body></html> | — | — |
| — | Label | `label_4` | — | — | — |
| — | Label | `label_5` | The score is empty, so there is nothing to export! | — | — |
| — | Label | `label_6` | — | — | — |
| — | Label | `label_7` | This feature is disabled because Sibelius isn't activated. (To activate, choose File > Help, then click Activate Sibelius.) | — | — |
| — | Label | `label_10` | — | — | — |
| — | Label | `label_11` | This feature is not available while Sibelius is running in ReWire mode. Please quit your ReWire host and restart Sibelius. | — | — |
| — | Label | `label_19` | — | — | — |
| — | Label | `lblAlreadyExportingOrUploading` | [Already exporting/uploading – got to finish that bad boy first.] | — | — |
| — | PushButton | `btnMoreInfo` | Show details | — | — |
| — | CommandLinkButton | `exportVideoButton` | Export | — | — |

### IDD_VIRTUAL_PART_EXTRACT_DIALOG

Window title: **Extract Part / Score Subset** · file `r423_3d87f39.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_STATICWARNINGTEXT` | Extracting a part saves it as a separate file, breaking the link with the original score. Only do this when you cannot edit it properly without affecting the score. Edit as much as you can before extraction, in case you need to extract parts again later. | — | — |
| — | GroupBox | `IDC_VPX_PARTSSEPARATOR` | Parts && Score Subsets | — | — |
| Parts && Score Subsets | Label | `IDC_STATIC_VPX` | Choose what to extract: | — | — |
| Parts && Score Subsets | ListWidget | `IDC_VIRTUAL_PART_LIST` | — | — | — |
| — | GroupBox | `IDC_VPX_FILENAMESEPARATOR` | Filenames | — | — |
| Filenames | Label | `IDC_STATIC_VPX5` | Filenames: | — | — |
| Filenames | LineEdit | `IDC_VIRTUAL_PART_NAMES` | — | — | — |
| Filenames | Label | `IDC_STATIC_VPX6` | You can include the following wildcards: | — | — |
| Filenames | Label | `IDC_STATIC_VPX7` | %f - Score filename %t - Score title %p - Part name %n - Part number %o - Total number of parts %d - Date (format YYYY-MM-DD) %h - Time (format HHMM) | — | — |
| — | GroupBox | `IDC_VPX_SAVESEPARATOR` | Save Location: | — | — |
| Save Location: | Label | `IDC_VPX_SAVESTATIC` | Save to folder: | — | — |
| Save Location: | LineEdit | `IDC_FOLDER_NAME` | — | — | — |
| Save Location: | PushButton | `IDC_BROWSE` | Browse... | — | — |
| Save Location: | CheckBox | `IDC_VIEW_PARTS_NOW` | Open after extraction | — | unchecked |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### REPLACEOPTIONSDIALOG

Window title: **File Already Exists** · file `r417_3d86078.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `ID_STATIC_417` | A file with this name already exists. Do you wish to replace it? | — | — |
| — | CheckBox | `ID_APPLY_ALL` | Apply to All | — | — |
| — | PushButton | `ID_KEEP_BOTH` | Keep Both | — | — |
| — | PushButton | `ID_YES` | Yes | — | — |
| — | PushButton | `ID_NO` | No | — | — |

### FILEPROPERTIESDIALOG

Window title: **(none: embedded pane/page)** · file `r239_3d0b056.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `ID_FILECREATIONDATE` | — | — | — |
| — | Label | `ID_STATIC_389` | Date last modified: | — | — |
| — | Label | `ID_FILEMODIFYDATE` | — | — | — |
| — | Label | `ID_STATIC_390` | Number of pages: | — | — |
| — | Label | `ID_FILENUMSTAVES` | — | — | — |
| — | Label | `ID_STATIC_392` | Number of bars: | — | — |
| — | Label | `ID_STATIC_388` | Date created: | — | — |
| — | CheckBox | `IDC_SHOW_IDEAS_FROM_THIS_SCORE_ONLY` | Show ideas from this score only | — | unchecked |
| — | Label | `ID_FILENUMPAGES` | — | — | — |
| — | Label | `ID_STATIC_391` | Number of staves: | — | — |
| — | Label | `ID_FILENUMBARS` | — | — | — |
| — | Label | `ID_STATIC_386` | File name: | — | — |
| — | Label | `ID_FILENAME` | — | — | — |
| — | Label | `ID_STATIC_387` | File size: | — | — |
| — | Label | `ID_FILESIZE` | — | — | — |
| — | CheckBox | `IDC_LOCKED_FOR_EDITING` | Review Mode | — | — |

### IDD_FILTERDIALOG

Window title: **Filter** · file `r347_3d5865a.txt` (exact). Opened from: Home > Select > Advanced (Command+Option+Shift+F) — Reference p.207.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_FILTER_WORKON` | Find in: | — | — |
| — | RadioButton | `IDC_FILTER_WHOLE_SCORE` | Whole score | — | unchecked |
| — | RadioButton | `IDC_FILTER_CURRENT_SELECTION` | Selection | — | unchecked |
| — | ListWidget | `SELECTAREA_SECTION` | — | — | — |
| — | Label | `IDC_FILTER_VIEW` | View: | — | — |
| — | Label | `IDC_FINDNEXT_COMMENT2` | Find: | — | — |
| — | CheckBox | `IDC_FILTER_NOTESANDCHORDS` | Notes and Chords | — | unchecked |
| — | CheckBox | `IDC_FILTER_RESTS` | Rests and Bar Rests | — | unchecked |
| — | CheckBox | `IDC_FILTER_TEXT` | Text | — | unchecked |
| — | CheckBox | `IDC_FILTER_LINES` | Lines | — | unchecked |
| — | CheckBox | `IDC_FILTER_CLEFS` | Clefs | — | unchecked |
| — | CheckBox | `IDC_FILTER_SYMBOLS` | Symbols | — | unchecked |
| — | Label | `IDC_STATIC` | Voice: | — | — |
| — | CheckBox | `IDC_VOICE_1` | 1 | — | unchecked |
| — | CheckBox | `IDC_VOICE_2` | 2 | — | unchecked |
| — | CheckBox | `IDC_VOICE_3` | 3 | — | unchecked |
| — | CheckBox | `IDC_VOICE_4` | 4 | — | unchecked |
| — | Label | `IDC_FINDNEXT_COMMENT` | To find the next object after you have closed this dialog, type: | — | — |
| — | Label | `IDC_FINDNEXT_WINKEYTEXT` | Ctrl+G | — | — |
| — | Label | `IDC_FINDNEXT_MACKEYTEXT` | Command + G | — | — |
| — | PushButton | `ID_FILTER_RESET` | Reset | — | — |
| — | PushButton | `IDCANCEL` | Cancel | — | — |
| — | PushButton | `ID_FIND_CANCEL` | Cancel | — | — |
| — | PushButton | `ID_DESELECT` | Deselect | — | — |
| — | PushButton | `IDOK` | Find | — | — |

### GUITAR_FRAME_MAP

Window title: **Finale Guitar Frames** · file `r340_3d52c98.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `—` | Finale font characters: | — | — |
| — | Label | `—` | %app guitar frames: | — | — |
| — | TableView | `—` | — | — | — |
| — | TableView | `—` | — | — | — |
| — | PushButton | `—` | Save | — | — |
| — | PushButton | `—` | Add Character | — | — |
| — | PushButton | `—` | Add Frame | — | — |
| — | PushButton | `—` | Delete Character | — | — |
| — | PushButton | `—` | Delete Frame | — | — |
| — | Label | `—` | Please add all guitar frame characters you use in Finale to the left-hand column. Also make sure the corresponding frames are in the right-hand column (double-click on a frame to edit it). | — | — |
| — | Label | `—` | The 'Convert to' column should show for each Finale character which %app frame number to convert to. | — | — |
| — | DialogButtonBox | `—` | — | — | — |
| — | PushButton | `—` | OK | — | — |
| — | PushButton | `—` | Cancel | — | — |

### EXTENDEDMESSAGEBOX

Window title: **Foo** · file `r537_4ad0ab4.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | PlainTextEdit | `IDC_TOP_TEXT` | — | — | — |
| — | PlainTextEdit | `IDC_MAIN_TEXT` | — | — | — |
| — | PushButton | `IDC_OTHER` | — | — | — |
| — | PushButton | `IDOK` | OK | — | — |
| — | PushButton | `IDCANCEL` | Cancel | — | — |

### FRETWINDOWOPTIONSDIALOG

Window title: **Fretboard Options** · file `r256_3d14afc.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `—` | Fretboard style: | — | — |
| — | ComboBox | `—` | — | — | — |
| — | CheckBox | `—` | Show barres | — | unchecked |
| — | Label | `—` | Follow during playback: | — | — |
| — | RadioButton | `—` | Chord diagrams | — | unchecked |
| — | RadioButton | `—` | Staff: | — | unchecked |
| — | ComboBox | `—` | — | — | — |
| — | Label | `—` | Size: | — | — |
| — | RadioButton | `—` | Small | — | unchecked |
| — | RadioButton | `—` | Medium | — | unchecked |
| — | RadioButton | `—` | Large | — | unchecked |
| — | DialogButtonBox | `—` | — | — | — |
| — | PushButton | `—` | OK | — | — |
| — | PushButton | `—` | Cancel | — | — |

### IDD_FROZEN_DIALOG

Window title: **Frozen** · file `r259_3d17131.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_FROZEN_STATIC` | Sibelius has been temporarily frozen by your teacher. You will not be able to use the program until it is unfrozen. | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### GENERALSTAVETYPEDIALOG

Window title: **(none: embedded pane/page)** · file `r265_3d1b717.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `IDC_CUSTOM2` | Staff Design | — | — |
| Staff Design | Label | `ID_STATIC_456` | Number of staff lines: | — | — |
| Staff Design | SpinBox | `ID_ST_STAVELINES_SPIN` | — | range 0–127 step 1 | value 0 |
| Staff Design | Label | `ID_STATIC_457` | Gap between staff lines: | — | — |
| Staff Design | SpinBox | `ID_ST_STAVELINESEPARATION_SPIN` | — | range 0–512 step 1 | value 0 |
| Staff Design | Label | `IDS_GAP_INFO` | (32 = 1 regular space) | — | — |
| Staff Design | Label | `ID_STATIC_458` | Staff size: | — | — |
| Staff Design | ComboBox | `ID_ST_STAFFSIZE_CBX` | — | — | — |
| — | GroupBox | `IDC_CUSTOM1` | Other Objects | — | — |
| Other Objects | CheckBox | `ID_ST_BRACKET` | Bracket | — | unchecked |
| Other Objects | CheckBox | `ID_ST_INITIALCLEF` | Initial clef | — | unchecked |
| Other Objects | CheckBox | `ID_ST_KEYSIGNATURES` | Key signatures / Tuning | — | unchecked |
| — | GroupBox | `IDC_STEM_DIRECTION_SEPARATOR4` | Barlines | — | — |
| Barlines | Label | `ID_EXTEND_BELOW_STATIC_RHS` | staff line gaps | — | — |
| Barlines | Label | `ID_EXTEND_BELOW_STATIC_LHS` | Extend below center of staff by | — | — |
| Barlines | CheckBox | `ID_ST_BARLINES` | Barlines | — | unchecked |
| Barlines | Label | `ID_EXTEND_ABOVE_STATIC_LHS` | Extend above center of staff by | — | — |
| Barlines | DoubleSpinBox | `ID_EXTEND_ABOVE_SPIN` | — | range -96.000000000000000–96.000000000000000 step 0.250000000000000 | — |
| Barlines | CheckBox | `ID_ST_INITBARLINE` | Initial barline | — | unchecked |
| Barlines | Label | `ID_EXTEND_ABOVE_STATIC_RHS` | staff line gaps | — | — |
| Barlines | DoubleSpinBox | `ID_EXTEND_BELOW_SPIN` | — | range -96.000000000000000–96.000000000000000 step 0.250000000000000 | — |
| — | CheckBox | `ID_ST_HIDING` | Used for Ossias | — | unchecked |
| — | CheckBox | `ID_ST_DEFAULT` | Used as default staff | — | unchecked |

### GENERALTEXTSTYLEDIALOG

Window title: **(none: embedded pane/page)** · file `r258_3d15f8c.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `ID_STATIC_477` | Name: | — | — |
| — | LineEdit | `TSD_NAME` | — | — | — |
| — | GroupBox | `IDC_CUSTOM1` | Font | — | — |
| Font | CheckBox | `IDC_USE_PARAGRAPH_FONT` | Use paragraph font | — | — |
| Font | Label | `IDC_STATIC` | Font: | — | — |
| Font | ComboBox | `TSD_FONT_NAME` | — | — | — |
| Font | Label | `label_6` | — | — | — |
| Font | CheckBox | `IDC_USE_PARAGRAPH_BASELINE` | Use paragraph baseline | — | — |
| Font | Label | `IDC_BASELINE_STATIC` | Baseline: | — | — |
| Font | ComboBox | `IDC_BASELINE_COMBO` | — | — | — |
| Font | CheckBox | `TSD_BOLD` | Bold | — | unchecked |
| Font | CheckBox | `TSD_ITALIC` | Italic | — | unchecked |
| Font | CheckBox | `TSD_UNDERLINE` | Underline | — | unchecked |
| Font | Label | `IDC_ANGLE_STATIC` | Angle: | — | — |
| Font | LineEdit | `TSD_ANGLE` | — | — | — |
| Font | Label | `IDC_DEGREE_STATIC` | ° | — | — |
| — | GroupBox | `IDC_CUSTOM3` | Preview | — | — |
| Preview | LineEdit | `TSD_PREVIEW` | — | — | — |
| — | GroupBox | `IDC_OTHER_GROUP` | Other | — | — |
| Other | CheckBox | `TSD_TRANSPOSABLE` | Transpose chord/note names | — | unchecked |
| Other | CheckBox | `ID_PLAYABLE` | Interpret during playback | — | unchecked |
| Other | Label | `ID_STATIC_486` | Word menu: | — | — |
| Other | ComboBox | `TSD_WORDMENUS` | — | — | — |
| Other | PushButton | `IDC_CHOOSE_FOREGROUND_COLOUR` | Foreground color... | — | — |
| — | GroupBox | `IDC_LEADING_GROUP` | Line spacing and tracking | — | — |
| Line spacing and tracking | CheckBox | `IDC_USE_PARAGRAPH_LEADING` | Use paragraph line spacing | — | — |
| Line spacing and tracking | Label | `label` | Line spacing: | — | — |
| Line spacing and tracking | LineEdit | `IDC_GENERAL_LEADING` | — | — | — |
| Line spacing and tracking | Label | `label_2` | % | — | — |
| Line spacing and tracking | CheckBox | `IDC_USE_PARAGRAPH_TRACKING` | Use paragraph tracking | — | — |
| Line spacing and tracking | Label | `label_5` | Tracking: | — | — |
| Line spacing and tracking | LineEdit | `IDC_GENERAL_TRACKING` | — | — | — |
| — | GroupBox | `IDC_SIZE_SEPARATOR` | Size | — | — |
| Size | CheckBox | `IDC_USE_PARAGRAPH_HEIGHT` | Use paragraph height | — | — |
| Size | Label | `TSD_RELATIVE_STATIC` | (rel. to 7mm staff) | — | — |
| Size | ComboBox | `TSD_ABSOLUTE_SIZE_PARTS` | — | — | — |
| Size | CheckBox | `TSD_FIXED_IN_PART` | Keep absolute | — | unchecked |
| Size | ComboBox | `TSD_RELATIVE_SIZE_SCORE` | — | — | — |
| Size | ComboBox | `TSD_RELATIVE_SIZE_PARTS` | — | — | — |
| Size | Label | `IDC_PARTS_STATIC` | Parts: | — | — |
| Size | ComboBox | `TSD_ABSOLUTE_SIZE_SCORE` | — | — | — |
| Size | Label | `IDC_SCORE_STATIC` | Score: | — | — |
| Size | Label | `ID_STATIC_482` | (absolute) | — | — |
| Size | CheckBox | `TSD_FIXED_IN_SCORE` | Keep absolute | — | unchecked |
| Size | CheckBox | `IDC_USE_PARAGRAPH_X_SCALE` | Use paragraph horizontal scale | — | — |
| Size | Label | `label_3` | Horizontal scale: | — | — |
| Size | LineEdit | `IDC_GENERAL_X_SCALE` | — | — | — |
| Size | Label | `label_4` | % | — | — |
| Size | CheckBox | `IDC_USE_PARAGRAPH_Y_SCALE` | Use paragraph vertical scale | — | — |
| Size | Label | `label_7` | Vertical scale: | — | — |
| Size | LineEdit | `IDC_GENERAL_Y_SCALE` | — | — | — |
| Size | Label | `label_8` | % | — | — |

### GOTOBARDIALOG

Window title: **Go to Bar** · file `r278_3d279d6.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `ID_STATIC_65` | Bar number | — | — |
| — | LineEdit | `ID_GOTOBARNUMBER` | — | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### GOTOPAGEDIALOG

Window title: **Go to Page** · file `r304_3d3aba8.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `ID_STATIC_66` | Page number | — | — |
| — | LineEdit | `ID_PAGENUMBER` | — | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### GPOPLAYBACKSETTINGSDIALOG

Window title: **GPO Playback Settings** · file `r459_3d9e9ba.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `—` | Dynamics for Modulation Wheel Instruments | — | — |
| Dynamics for Modulation Wheel Instruments | Label | `—` | ppp | — | — |
| Dynamics for Modulation Wheel Instruments | Label | `—` | pp | — | — |
| Dynamics for Modulation Wheel Instruments | Label | `—` | p | — | — |
| Dynamics for Modulation Wheel Instruments | Label | `—` | mp | — | — |
| Dynamics for Modulation Wheel Instruments | Label | `—` | mf | — | — |
| Dynamics for Modulation Wheel Instruments | Label | `—` | f | — | — |
| Dynamics for Modulation Wheel Instruments | Label | `—` | ff | — | — |
| Dynamics for Modulation Wheel Instruments | Label | `—` | fff | — | — |
| Dynamics for Modulation Wheel Instruments | Label | `—` | Volume: | — | — |
| Dynamics for Modulation Wheel Instruments | LineEdit | `—` | — | — | — |
| Dynamics for Modulation Wheel Instruments | LineEdit | `—` | — | — | — |
| Dynamics for Modulation Wheel Instruments | LineEdit | `—` | — | — | — |
| Dynamics for Modulation Wheel Instruments | LineEdit | `—` | — | — | — |
| Dynamics for Modulation Wheel Instruments | LineEdit | `—` | — | — | — |
| Dynamics for Modulation Wheel Instruments | LineEdit | `—` | — | — | — |
| Dynamics for Modulation Wheel Instruments | LineEdit | `—` | — | — | — |
| Dynamics for Modulation Wheel Instruments | LineEdit | `—` | — | — | — |
| Dynamics for Modulation Wheel Instruments | CheckBox | `—` | Change attack with dynamics | — | unchecked |
| Dynamics for Modulation Wheel Instruments | Label | `—` | Attack: | — | — |
| Dynamics for Modulation Wheel Instruments | LineEdit | `—` | — | — | — |
| Dynamics for Modulation Wheel Instruments | LineEdit | `—` | — | — | — |
| Dynamics for Modulation Wheel Instruments | LineEdit | `—` | — | — | — |
| Dynamics for Modulation Wheel Instruments | LineEdit | `—` | — | — | — |
| Dynamics for Modulation Wheel Instruments | LineEdit | `—` | — | — | — |
| Dynamics for Modulation Wheel Instruments | LineEdit | `—` | — | — | — |
| Dynamics for Modulation Wheel Instruments | LineEdit | `—` | — | — | — |
| Dynamics for Modulation Wheel Instruments | LineEdit | `—` | — | — | — |
| Dynamics for Modulation Wheel Instruments | Label | `—` | Default attack: | — | — |
| Dynamics for Modulation Wheel Instruments | LineEdit | `—` | — | — | — |
| Dynamics for Modulation Wheel Instruments | CheckBox | `—` | Modify attack for articulations and accents: | — | unchecked |
| Dynamics for Modulation Wheel Instruments | Label | `—` | Staccatissimo: | — | — |
| Dynamics for Modulation Wheel Instruments | LineEdit | `—` | — | — | — |
| Dynamics for Modulation Wheel Instruments | Label | `—` | Staccato: | — | — |
| Dynamics for Modulation Wheel Instruments | LineEdit | `—` | — | — | — |
| Dynamics for Modulation Wheel Instruments | Label | `—` | Marcato: | — | — |
| Dynamics for Modulation Wheel Instruments | LineEdit | `—` | — | — | — |
| Dynamics for Modulation Wheel Instruments | Label | `—` | Tenuto: | — | — |
| Dynamics for Modulation Wheel Instruments | LineEdit | `—` | — | — | — |
| Dynamics for Modulation Wheel Instruments | Label | `—` | Accent: | — | — |
| Dynamics for Modulation Wheel Instruments | LineEdit | `—` | — | — | — |
| Dynamics for Modulation Wheel Instruments | Label | `—` | Wedge: | — | — |
| Dynamics for Modulation Wheel Instruments | LineEdit | `—` | — | — | — |
| Dynamics for Modulation Wheel Instruments | CheckBox | `—` | Convert all Live Playback velocities to volume | — | unchecked |
| Dynamics for Modulation Wheel Instruments | CheckBox | `—` | Convert all Live Playback velocities to attack | — | unchecked |
| — | GroupBox | `—` | Envelope | — | — |
| Envelope | Label | `—` | Boost | — | — |
| Envelope | Label | `—` | Decay (% of duration) | — | — |
| Envelope | Label | `—` | fp | — | — |
| Envelope | LineEdit | `—` | — | — | — |
| Envelope | Label | `—` | fz | — | — |
| Envelope | LineEdit | `—` | — | — | — |
| Envelope | LineEdit | `—` | — | — | — |
| Envelope | Label | `—` | sfz | — | — |
| Envelope | LineEdit | `—` | — | — | — |
| Envelope | LineEdit | `—` | — | — | — |
| — | GroupBox | `—` | Trills and Tremolos | — | — |
| Trills and Tremolos | Label | `—` | Play unmeasured tremolos with | — | — |
| Trills and Tremolos | LineEdit | `—` | — | — | — |
| Trills and Tremolos | Label | `—` | or more strokes | — | — |
| Trills and Tremolos | Label | `—` | Attack for played trills and tremolos: | — | — |
| Trills and Tremolos | LineEdit | `—` | — | — | — |
| — | PushButton | `—` | Reset Defaults | — | — |
| — | DialogButtonBox | `—` | — | — | — |
| — | PushButton | `—` | OK | — | — |
| — | PushButton | `—` | Cancel | — | — |

### DIALOGEDITORGRIDDIALOG

Window title: **Grid Settings** · file `r374_3d6bdd3.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | CheckBox | `IDC_GRIDON` | Show grid | — | unchecked |
| — | CheckBox | `IDC_SNAPON` | Snap to grid | — | unchecked |
| — | Label | `ID_STATIC_40` | Horizontal size: | — | — |
| — | Label | `ID_STATIC_41` | Vertical size: | — | — |
| — | RadioButton | `IDC_RADIO_DOTS` | Dots | — | — |
| — | RadioButton | `IDC_RADIO_LINES` | Lines | — | — |
| — | Slider | `IDC_SLIDER_OPACITY` | — | — | — |
| — | Label | `label` | Opacity: | — | — |
| — | SpinBox | `IDE_XINC` | — | — | — |
| — | SpinBox | `IDE_YINC` | — | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### ARRANGESECTIONDIALOG

Window title: **Group of Instruments** · file `r271_3d23d9e.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `EDITINSTRUMENTS_ENSEMBLE_PROMPT` | Ensemble: | — | — |
| — | ListWidget | `IDC_INSTENSEMBLE` | — | — | — |
| — | Label | `IDC_FROM_PROMPT` | Available: | — | — |
| — | ListWidget | `IDC_FROMSECTION` | — | — | — |
| — | PushButton | `IDC_ADDSECTIONINST` | Add >> | — | — |
| — | Label | `IDC_TOSECTION_PROMPT` | Instruments in Group: | — | — |
| — | ListWidget | `IDC_TOSECTION` | — | — | — |
| — | PushButton | `IDC_REMOVESECTIONINST` | Remove | — | — |
| — | Label | `EDITINSTRUMENTS_SECTION_PROMPT2` | Family: | — | — |
| — | ListWidget | `IDC_INSTFAMILY` | — | — | — |
| — | CheckBox | `IDC_DOUBLEPREVIOUS` | Double the instrument listed above this | — | unchecked |
| — | Label | `IDC_TRANSPOSETEXT` | Transposed: | — | — |
| — | RadioButton | `IDC_TRANSPOSEUP` | Up | — | unchecked |
| — | ComboBox | `IDC_TRANSPOSETYPE` | — | — | — |
| — | RadioButton | `IDC_TRANSPOSEDOWN` | Down | — | unchecked |
| — | ComboBox | `IDC_TRANSPOSEINTERVAL` | — | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### IDD_HITPOINTDIALOG

Window title: **Hit Points** · file `r342_3d53c23.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | TableView | `IDC_HITPOINT_LIST` | — | — | — |
| — | PushButton | `IDC_HITPOINT_NEW` | New | — | — |
| — | PushButton | `IDC_HITPOINT_DELETE` | Delete | — | — |
| — | PushButton | `IDC_HITPOINT_DELETE_ALL` | Delete All | — | — |
| — | PushButton | `IDC_HITPOINT_SHIFT` | Shift All | — | — |
| — | Label | `IDS_HITPOINT_DISPLAY_IN_SCORE` | Display in score: | — | — |
| — | CheckBox | `IDC_HITPOINT_TIMECODE` | Timecode | — | unchecked |
| — | CheckBox | `IDC_HITPOINT_LOCATION` | Bar.beat.100ths | — | unchecked |
| — | CheckBox | `IDC_HITPOINT_LABEL` | Name | — | unchecked |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### IDD_BASICABOUTDIALOG

Window title: **(none: embedded pane/page)** · file `r546_4ad2fc9.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_ABOUTICON` | — | — | — |
| — | Label | `IDC_ABOUTTEXT` | Static | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### IDD_DOCSETUP

Window title: **(none: embedded pane/page)** · file `r584_53d396e.txt` (exact). Opened from: Quick Start > New Score setup pane — Reference p.26.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `pageSizeLabel` | Page size: | — | — |
| — | ComboBox | `pageSize` | — | — | — |
| — | RadioButton | `ID_PORTRAIT` | Portrait | — | unchecked |
| — | RadioButton | `ID_LANDSCAPE` | Landscape | — | unchecked |
| — | Label | `houseStyleLabel` | House style | — | — |
| — | ComboBox | `houseStyle` | — | — | — |
| — | PushButton | `IDC_CHOOSE_INST` | Change Instruments... | — | — |

### IDD_FILTER_CLEFS

Window title: **(none: embedded pane/page)** · file `r411_3d81f4e.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `IDC_CUSTOM_CLEFS` | Clefs | — | — |
| Clefs | CheckBox | `IDC_FILTER_CLEFS_ALL` | All clefs | — | unchecked |
| Clefs | Label | `IDC_STATIC_CLEFS` | Clefs: | — | — |
| Clefs | TableView | `LIST_CLEF_STYLES_TAB` | — | — | — |

### IDD_FILTER_LINES

Window title: **(none: embedded pane/page)** · file `r352_3d5c51a.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `IDC_CUSTOM1` | Lines | — | — |
| Lines | CheckBox | `IDC_FILTER_LINES_ALL` | All lines | — | unchecked |
| Lines | Label | `IDC_STATIC_STAFFLINES` | Staff lines: | — | — |
| Lines | Label | `IDC_STATIC_SYSTEMLINES` | System lines: | — | — |
| Lines | TableView | `LIST_STAFF_LINES_TAB` | — | — | — |
| Lines | TableView | `LIST_SYSTEM_LINES_TAB` | — | — | — |

### IDD_FILTER_NOTES_AND_CHORDS

Window title: **(none: embedded pane/page)** · file `r348_3d59144.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `IDC_CUSTOM1` | Notes and Chords | — | — |
| Notes and Chords | Label | `IDC_STATIC` | Notes/chords with | — | — |
| Notes and Chords | Label | `IDC_STATIC` | Note in chord: | — | — |
| Notes and Chords | Label | `IDC_NOTEHEADTYPE_STATIC` | Notehead type: | — | — |
| Notes and Chords | ComboBox | `IDC_EXACTLY_LESS_THAN_MORE_THAN_NOTEHEADS` | — | — | — |
| Notes and Chords | ComboBox | `IDC_CHORDS_WITH_N_NOTES` | — | — | — |
| Notes and Chords | Label | `IDC_STATIC` | noteheads | — | — |
| Notes and Chords | ComboBox | `IDC_NOTE_IN_CHORD` | — | — | — |
| Notes and Chords | RadioButton | `IDC_NOTEHEAD_ANY` | Any | — | unchecked |
| Notes and Chords | RadioButton | `IDC_NOTEHEAD_SPECIFIC` | Specific notehead type | — | unchecked |
| Notes and Chords | RadioButton | `IDC_PITCH_ANY_RADIO` | Any | — | unchecked |
| Notes and Chords | RadioButton | `IDC_PITCH_SINGLE_RADIO` | Single | — | unchecked |
| Notes and Chords | Label | `IDC_PITCH_STATIC` | Pitch: | — | — |
| Notes and Chords | RadioButton | `IDC_PITCH_SOUNDING_RADIO` | Sounding | — | unchecked |
| Notes and Chords | RadioButton | `IDC_PITCH_WRITTEN_RADIO` | Written | — | unchecked |
| Notes and Chords | ComboBox | `IDC_PITCH` | — | — | — |
| Notes and Chords | Label | `IDC_STATIC_2` | octave: | — | — |
| Notes and Chords | ComboBox | `IDC_OCTAVE` | — | — | — |
| Notes and Chords | RadioButton | `IDC_PITCH_RANGE_RADIO` | All pitches between | — | unchecked |
| Notes and Chords | ComboBox | `IDC_PITCH_RANGE_LOW` | — | — | — |
| Notes and Chords | Label | `IDC_FIRST_OCTAVE_RANGE` | octave: | — | — |
| Notes and Chords | ComboBox | `IDC_OCTAVE_RANGE_LOW` | — | — | — |
| Notes and Chords | Label | `IDC_AND_RANGE` | and | — | — |
| Notes and Chords | ComboBox | `IDC_PITCH_RANGE_HIGH` | — | — | — |
| Notes and Chords | Label | `IDC_FIRST_OCTAVE_RANGE2` | octave: | — | — |
| Notes and Chords | ComboBox | `IDC_OCTAVE_RANGE_HIGH` | — | — | — |
| Notes and Chords | CheckBox | `IDC_NORMALNOTESCHECKBOX` | Normal notes | — | unchecked |
| Notes and Chords | CheckBox | `IDC_GRACENOTESCHECKBOX` | Grace notes | — | unchecked |
| Notes and Chords | CheckBox | `ID_FILTER_TUPLETS` | Tuplets | — | unchecked |
| Notes and Chords | RadioButton | `IDC_DURATION_ANY_RADIO` | Any | — | unchecked |
| Notes and Chords | Label | `IDC_NOTE_VALUE_STATIC` | Note values: | — | — |
| Notes and Chords | RadioButton | `IDC_DURATION_SINGLE_RADIO` | Single | — | unchecked |
| Notes and Chords | ComboBox | `IDC_NOTE_VALUE` | — | — | — |
| Notes and Chords | RadioButton | `IDC_DURATION_RANGE_RADIO` | All note values between | — | unchecked |
| Notes and Chords | ComboBox | `IDC_NOTE_VALUE_RANGE_LOW` | — | — | — |
| Notes and Chords | Label | `IDC_AND_DURATION_RANGE` | and | — | — |
| Notes and Chords | ComboBox | `IDC_NOTE_VALUE_RANGE_HIGH` | — | — | — |
| Notes and Chords | RadioButton | `IDC_POSITION_ANY_RADIO` | Any | — | unchecked |
| Notes and Chords | Label | `IDC_POSITION_STATIC` | Position in bar: | — | — |
| Notes and Chords | RadioButton | `IDC_POSITION_SPECIFIC_RADIO` | Specific position: | — | unchecked |
| Notes and Chords | ComboBox | `IDC_POSITION` | — | — | — |
| Notes and Chords | RadioButton | `IDC_NO_MULTIPLES` | only | — | unchecked |
| Notes and Chords | RadioButton | `IDC_MULTIPLES` | plus multiples | — | unchecked |
| Notes and Chords | RadioButton | `IDC_MULTIPLES_AND_NOTE` | plus multiples and note value: | — | unchecked |
| Notes and Chords | ComboBox | `IDC_MULTIPLES_POSITION` | — | — | — |
| Notes and Chords | RadioButton | `IDC_RADIO_MATCHANY_OR_NONE` | Any | — | unchecked |
| Notes and Chords | RadioButton | `IDC_RADIO_MATCHANY` | Any of the selected | — | unchecked |
| Notes and Chords | RadioButton | `IDC_RADIO_MATCHEXACT` | All selected required | — | unchecked |
| Notes and Chords | Label | `IDC_ARTICULATION_STATIC` | Articulation: | — | — |
| Notes and Chords | CheckBox | `IDC_CHECK1` | — | — | unchecked |
| Notes and Chords | CheckBox | `IDC_CHECK2` | — | — | unchecked |
| Notes and Chords | CheckBox | `IDC_CHECK3` | — | — | unchecked |
| Notes and Chords | CheckBox | `IDC_CHECK4` | — | — | unchecked |
| Notes and Chords | CheckBox | `IDC_CHECK5` | — | — | unchecked |
| Notes and Chords | CheckBox | `IDC_CHECK6` | — | — | unchecked |
| Notes and Chords | CheckBox | `IDC_CHECK7` | — | — | unchecked |
| Notes and Chords | CheckBox | `IDC_CHECK8` | — | — | unchecked |
| Notes and Chords | CheckBox | `IDC_CHECK9` | — | — | unchecked |
| Notes and Chords | CheckBox | `IDC_CHECK10` | — | — | unchecked |
| Notes and Chords | CheckBox | `IDC_CHECK11` | — | — | unchecked |
| Notes and Chords | CheckBox | `IDC_CHECK12` | — | — | unchecked |
| Notes and Chords | CheckBox | `IDC_CHECK13` | — | — | unchecked |
| Notes and Chords | CheckBox | `IDC_CHECK14` | — | — | unchecked |
| Notes and Chords | CheckBox | `IDC_CHECK15` | — | — | unchecked |
| Notes and Chords | CheckBox | `IDC_CHECK16` | — | — | unchecked |
| Notes and Chords | ComboBox | `IDC_NOTEHEAD_MENU` | — | — | — |

### IDD_FILTER_SYMBOLS

Window title: **(none: embedded pane/page)** · file `r425_3d89437.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `IDC_CUSTOM_SYMBOLS` | Symbols | — | — |
| Symbols | CheckBox | `IDC_FILTER_SYMBOLS_ALL` | All symbols | — | unchecked |
| Symbols | Label | `IDC_STATIC_SYMBOLS` | Symbols: | — | — |
| Symbols | TableView | `IDC_LIST_SYMBOLS` | — | — | — |

### IDD_FILTER_TEXT

Window title: **(none: embedded pane/page)** · file `r351_3d5bd2e.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `IDC_CUSTOM1` | Text | — | — |
| Text | Label | `IDC_STATIC` | Containing: | — | — |
| Text | LineEdit | `IDC_EDIT_SEARCHSTRING` | — | — | — |
| Text | Label | `IDC_STATIC` | Specific text styles: | — | — |
| Text | ListWidget | `IDC_FILTERTEXT_STYLELIST` | — | — | — |
| Text | CheckBox | `IDC_ALL_TEXT_CHECK` | All text styles | — | unchecked |
| Text | CheckBox | `IDC_CASE_SENSITIVE_TEXT` | Case sensitive | — | unchecked |
| Text | PushButton | `IDC_NO_TEXT` | None | — | — |
| Text | PushButton | `IDC_ALL_TEXT` | All | — | — |

### IDD_FLEXITIMEPAGE

Window title: **(none: embedded pane/page)** · file `r518_3dbfae2.txt` (exact). Opened from: Note Input > Flexi-time launcher (Command+Shift+O) — Reference p.292.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `IDC_CUSTOM3` | Flexi-time | — | — |
| Flexi-time | Label | `ID_STATIC_400` | Flexibility of tempo: | — | — |
| Flexi-time | ComboBox | `ID_FLEXIBILITY` | — | — | — |
| Flexi-time | Label | `ID_STATIC_403` | Introduction | — | — |
| Flexi-time | LineEdit | `ID_FLEXITIMEINTRO` | — | — | — |
| Flexi-time | Label | `ID_STATIC_404` | bars | — | — |
| Flexi-time | Label | `ID_STATIC_405` | Record up to | — | — |
| Flexi-time | LineEdit | `ID_FLEXITIMEMINBARS` | — | — | — |
| Flexi-time | Label | `ID_STATIC_406` | bars | — | — |
| Flexi-time | CheckBox | `IDC_MP_WORKAROUND` | Internal MIDI time stamps | — | unchecked |
| Flexi-time | Label | `IDC_MP_WORKAROUND_STATIC` | (for dual processors or timing problems) | — | — |
| — | GroupBox | `IDC_CUSTOM7` | Existing Music | — | — |
| Existing Music | RadioButton | `IDC_REPLACE` | Replace | — | unchecked |
| Existing Music | RadioButton | `IDC_OVERDUB` | Overdub | — | unchecked |
| — | GroupBox | `IDC_CUSTOM6` | Voices | — | — |
| Voices | CheckBox | `IDC_VOICE_MULTIPLE` | Record into multiple voices | — | unchecked |
| Voices | Label | `IDC_STATIC_RECORD_VOICE` | Record into one voice: | — | — |
| Voices | RadioButton | `IDC_VOICE1` | 1 | — | unchecked |
| Voices | RadioButton | `IDC_VOICE2` | 2 | — | unchecked |
| Voices | RadioButton | `IDC_VOICE3` | 3 | — | unchecked |
| Voices | RadioButton | `IDC_VOICE4` | 4 | — | unchecked |
| — | GroupBox | `IDC_CUSTOM8` | Metronome Click | — | — |
| Metronome Click | CheckBox | `IDC_CLICK_WHENRECORDING` | Click when recording | — | unchecked |
| Metronome Click | PushButton | `ID_QUANTIZE_CLICKOPTIONS` | Click Settings... | — | — |

### IDD_GENERICINPUTDIALOG

Window title: **(none: embedded pane/page)** · file `r547_4ad332d.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_MESSAGE` | Plap | — | — |
| — | LineEdit | `IDC_EDIT` | — | — | — |
| — | LineEdit | `IDC_PASSWORD_EDIT` | — | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### IDD_IDEASEDITDIALOG

Window title: **(none: embedded pane/page)** · file `r248_3d10f7f.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_NAME_STATIC` | Name: | — | — |
| — | LineEdit | `IDC_IDEA_NAME` | — | — | — |
| — | Label | `IDC_KEYWORDS_STATIC` | Tags: | — | — |
| — | PlainTextEdit | `IDC_IDEA_KEYWORDS` | — | — | — |
| — | PushButton | `IDC_SET_COLOR` | Color... | — | — |
| — | LineEdit | `IDC_IDEA_INITIALKEY` | — | — | — |
| — | Label | `IDC_KEY_STATIC` | Key: | — | — |
| — | LineEdit | `IDC_IDEA_TIMESIGNATURE` | — | — | — |
| — | Label | `IDC_TIME_SIGNATURE_STATIC` | Time signature: | — | — |
| — | Label | `IDC_TEMPO_STATIC` | Tempo: | — | — |
| — | LineEdit | `IDC_IDEA_TEMPO` | — | — | — |
| — | Label | `IDC_NUM_BARS_STATIC` | Number of bars: | — | — |
| — | LineEdit | `IDC_IDEA_NUMBARS` | — | — | — |
| — | Label | `IDC_INSTRUMENTS_STATIC` | Instruments: | — | — |
| — | LineEdit | `IDC_IDEA_INSTRUMENTATION` | — | — | — |
| — | Label | `IDC_DATE_CREATED_STATIC` | Date created: | — | — |
| — | LineEdit | `IDC_IDEA_DATECREATED` | — | — | — |
| — | LineEdit | `IDC_IDEA_DATEMODIFIED` | — | — | — |
| — | Label | `IDC_DATE_MODIFIED_STATIC` | Date modified: | — | — |
| — | LineEdit | `IDC_IDEA_LOCATION` | — | — | — |
| — | Label | `IDC_LOCATION_STATIC` | Location: | — | — |

### IDD_LOGVIEWPANE

Window title: **(none: embedded pane/page)** · file `r255_3d13ecd.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | TableView | `IDC_LIST` | — | — | — |
| — | LineEdit | `IDC_EDIT` | — | — | — |

### IDD_MIDIEXPORTOPTIONSDIALOG

Window title: **(none: embedded pane/page)** · file `r327_3d4a125.txt` (exact). Opened from: File > Export > MIDI — Reference p.98.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `lblBlurb` | Export a MIDI file of this score, suitable for importing into other music programs such as sequencers or DAWs. Check whether the program into which you plan to import your file supports MusicXML import: if it does, try exporting a MusicXML file instead, as much more information about the music is transferred. | — | — |
| — | Label | `label` | Sounds | — | — |
| — | Label | `IDS_TARGETDEVICESSTRING` | This MIDI file will be played back using: | — | — |
| — | RadioButton | `IDC_USECURRENTDEVICES` | The current playback device(s) | — | unchecked |
| — | RadioButton | `IDC_USESPECIFICDEVICETYPE` | A different playback device: | — | unchecked |
| — | ComboBox | `IDC_SOUNDSETCOMBO` | — | — | — |
| — | Label | `label_2` | MIDI File Type | — | — |
| — | RadioButton | `IDC_TYPE0` | Type 0 | — | unchecked |
| — | RadioButton | `IDC_TYPE1` | Type 1 | — | unchecked |
| — | Label | `IDS_TICKRESOLUTION` | Tick resolution: | — | — |
| — | ComboBox | `IDC_TICKRESOLUTION` | — | — | — |
| — | Label | `IDS_PPQN` | PPQN | — | — |
| — | Label | `label_4` | — | — | — |
| — | Label | `label_5` | Tick resolution must not be lower than 96 PPQN. | — | — |
| — | CheckBox | `IDC_EXPORT_PICKUP_BARS` | Export pick-up bars as full bars padded with rests | — | unchecked |
| — | Label | `label_3` | Instruments | — | — |
| — | CheckBox | `IDC_OMIT_MUTED_INSTRUMENTS_CHECK` | Omit muted instruments | — | unchecked |
| — | Label | `label_9` | — | — | — |
| — | Label | `label_10` | This feature is disabled because Sibelius isn't activated. (To activate, choose File > Help, then click Activate Sibelius.) | — | — |
| — | CommandLinkButton | `exportMIDIButton` | Export | — | — |

### IDD_MIDIFILEPAGE

Window title: **(none: embedded pane/page)** · file `r517_3dbf0b0.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `1000` | Instruments | — | — |
| Instruments | CheckBox | `ID_USESOUNDSET` | MIDI file uses this sound set: | — | unchecked |
| Instruments | ComboBox | `ID_IMPORTSOUNDSET` | — | — | — |
| Instruments | CheckBox | `ID_ONESTAVEPERTRACK` | Only one staff per track | — | unchecked |
| Instruments | CheckBox | `ID_TRACKORDER` | Keep track order | — | unchecked |
| Instruments | CheckBox | `ID_TRACKNAMES` | Keep track names | — | unchecked |
| Instruments | CheckBox | `ID_HIDESTAVES` | Hide empty staves | — | unchecked |
| — | GroupBox | `1002` | Timecode and Hit Points | — | — |
| Timecode and Hit Points | CheckBox | `ID_MARKERSASHITPOINTS` | Import markers as hit points | — | unchecked |
| Timecode and Hit Points | RadioButton | `IDC_SMPTE_RATE_AUTO` | Use frame rate from SMPTE header | — | unchecked |
| Timecode and Hit Points | RadioButton | `IDC_SMPTE_RATE_MANUAL` | Set frame rate: | — | unchecked |
| Timecode and Hit Points | ComboBox | `IDC_FRAMERATE_COMBO` | — | — | — |
| — | GroupBox | `1001` | Transcription | — | — |
| Transcription | CheckBox | `ID_TABIMPORT` | Use tab for guitars | — | unchecked |
| Transcription | CheckBox | `IDC_VOICE_MULTIPLE_MIDI` | Use multiple voices | — | unchecked |
| Transcription | CheckBox | `ID_SHOWMETRONOMEMARKS` | Show metronome marks | — | unchecked |
| Transcription | CheckBox | `ID_ROUNDMETRONOMEMARKS` | Round metronome marks | — | — |
| — | GroupBox | `1003` | Document Setup | — | — |
| Document Setup | Label | `IDC_STATICPAPERSIZE` | Paper size: | — | — |
| Document Setup | ComboBox | `IDC_PAGESIZE` | — | — | — |
| Document Setup | Label | `IDC_STATIC` | House style: | — | — |
| Document Setup | ComboBox | `IDC_HOUSESTYLE` | — | — | — |
| Document Setup | RadioButton | `IDC_PORTRAIT` | Portrait | — | unchecked |
| Document Setup | RadioButton | `IDC_LANDSCAPE` | Landscape | — | unchecked |

### IDD_MULTIPLEFOLDERSELECTIONDIALOG

Window title: **(none: embedded pane/page)** · file `r536_4ad0718.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_MESSAGE` | Plap | — | — |
| — | ListWidget | `IDC_LIST1` | — | — | — |
| — | PushButton | `IDC_ADD` | Add... | — | — |
| — | PushButton | `IDC_REMOVE` | Remove | — | — |
| — | PushButton | `IDC_SET_DEFAULT` | Set Default | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### IDD_NEWRENAME_DIALOG

Window title: **(none: embedded pane/page)** · file `r372_3d6a87c.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_STATIC` | Name: | — | — |
| — | LineEdit | `IDC_NAME_EDIT` | — | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### IDD_NOTATIONPAGE

Window title: **(none: embedded pane/page)** · file `r502_3db6f71.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `IDC_CUSTOM1` | Note Values | — | — |
| Note Values | CheckBox | `ID_ADJUSTRHYTHMS` | Adjust rhythms | — | unchecked |
| Note Values | Label | `IDC_STATIC` | Minimum duration: | — | — |
| Note Values | ComboBox | `ID_MINNOTEVALUE` | — | — | — |
| Note Values | Label | `ID_QUANTIZE_NOTATE_PROMPT` | Notate: | — | — |
| Note Values | CheckBox | `ID_MIDI_STACCATO` | Staccato | — | unchecked |
| Note Values | Label | `ID_STATIC_399` | When shorter than: | — | — |
| Note Values | LineEdit | `IDC_STACCATO_THRESHOLD` | — | — | — |
| Note Values | Label | `IDC_SPLIT_POINT_BLURB3` | % | — | — |
| Note Values | CheckBox | `ID_MIDI_TENUTO` | Tenuto | — | unchecked |
| Note Values | Label | `ID_STATIC_398` | When longer than: | — | — |
| Note Values | LineEdit | `IDC_TENUTO_THRESHOLD` | — | — | — |
| Note Values | Label | `IDC_SPLIT_POINT_BLURB2` | % | — | — |
| Note Values | CheckBox | `ID_MIDI_JOIN_DRUM_NOTES` | Remove rests between notes on | — | unchecked |
| Note Values | Label | `ID_MIDI_JOIN_DRUM_NOTES_STATIC` | drum staves | — | — |
| — | GroupBox | `IDC_CUSTOM2` | Keyboard Staves | — | — |
| Keyboard Staves | Label | `IDC_SPLIT_POINT_BLURB` | Split point between two keyboard staves: | — | — |
| Keyboard Staves | ComboBox | `IDC_OCTAVE` | — | — | — |
| Keyboard Staves | ComboBox | `IDC_PITCH` | — | — | — |
| Keyboard Staves | RadioButton | `IDC_AUTOSPLITPOINTRADIO` | Automatic | — | unchecked |
| Keyboard Staves | RadioButton | `IDC_FIXEDSPLITPOINTRADIO` | Fixed: | — | unchecked |
| — | GroupBox | `IDC_CUSTOM4` | Tuplets | — | — |
| Tuplets | Label | `ID_STATIC_408` | Allow these tuplets: | — | — |
| Tuplets | Label | `ID_STATIC_409` | 3 | — | — |
| Tuplets | ComboBox | `ID_TUPLET3` | — | — | — |
| Tuplets | Label | `ID_STATIC_410` | 5 | — | — |
| Tuplets | ComboBox | `ID_TUPLET5` | — | — | — |
| Tuplets | Label | `ID_STATIC_411` | 6 | — | — |
| Tuplets | ComboBox | `ID_TUPLET6` | — | — | — |
| Tuplets | Label | `ID_STATIC_412` | 7 | — | — |
| Tuplets | ComboBox | `ID_TUPLET7` | — | — | — |
| Tuplets | Label | `ID_STATIC_413` | 9 | — | — |
| Tuplets | ComboBox | `ID_TUPLET9` | — | — | — |
| Tuplets | Label | `ID_STATIC_414` | 10 | — | — |
| Tuplets | ComboBox | `ID_TUPLET10` | — | — | — |
| — | GroupBox | `IDC_CUSTOM5` | MIDI Messages | — | — |
| MIDI Messages | CheckBox | `ID_KEEPPROGBANKS` | Keep program/bank messages | — | unchecked |
| MIDI Messages | CheckBox | `ID_KEEPCONTROLLERS` | Keep controller messages | — | unchecked |
| MIDI Messages | CheckBox | `ID_KEEPOTHERS` | Keep other messages | — | unchecked |
| — | GroupBox | `verticalGroupBox` | Filter Keyswitches: | — | — |
| Filter Keyswitches: | Label | `label` | Above: | — | — |
| Filter Keyswitches: | ComboBox | `IDC_PITCH_ABOVE` | — | — | — |
| Filter Keyswitches: | ComboBox | `IDC_OCTAVE_ABOVE` | — | — | — |
| Filter Keyswitches: | Label | `label_2` | Below: | — | — |
| Filter Keyswitches: | ComboBox | `IDC_PITCH_BELOW` | — | — | — |
| Filter Keyswitches: | ComboBox | `IDC_OCTAVE_BELOW` | — | — | — |

### IDD_PLAYBACKDICTIONARY_ARTICULATIONS

Window title: **(none: embedded pane/page)** · file `r466_3da3d91.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_STATIC` | Articulations: | — | — |
| — | ListWidget | `IDC_ARTICULATIONS_ARTICULATIONSLIST` | — | — | — |
| — | GroupBox | `IDC_STATIC` | Effect | — | — |
| Effect | Label | `IDC_STATIC` | Sound ID change: | — | — |
| Effect | ComboBox | `IDC_ARTICULATIONS_SOUNDIDCHANGECOMBO` | — | — | — |
| Effect | RadioButton | `IDC_ARTICULATIONS_PLAYREPEATEDRADIO` | Play repeated notes: | — | unchecked |
| Effect | ComboBox | `IDC_ARTICULATIONS_SUBDIVIDEORMEASUREDCOMBO` | — | — | — |
| Effect | Label | `IDC_PLAY_REPEATED_NOTES_STATIC` | times | — | — |
| Effect | RadioButton | `IDC_ARTICULATIONS_ADJUSTRADIO` | Adjust dynamic, attack and/or duration: | — | unchecked |
| Effect | CheckBox | `IDC_ARTICULATIONS_ADJUSTDYNAMICCHECKBOX` | Adjust dynamic to | — | unchecked |
| Effect | SpinBox | `IDC_ARTICULATIONS_ADJUSTDYNAMICSPIN` | — | range 0–200 step 1 | value 0 |
| Effect | Label | `IDC_STATIC` | % of current dynamic | — | — |
| Effect | CheckBox | `IDC_ARTICULATIONS_ADJUSTATTACKCHECKBOX` | Adjust attack to | — | unchecked |
| Effect | SpinBox | `IDC_ARTICULATIONS_ADJUSTATTACKSPIN` | — | range 0–200 step 1 | value 0 |
| Effect | Label | `IDC_STATIC` | % of current attack | — | — |
| Effect | CheckBox | `IDC_ARTICULATIONS_ADJUSTDURATIONCHECKBOX` | Adjust duration to | — | unchecked |
| Effect | SpinBox | `IDC_ARTICULATIONS_ADJUSTDURATIONSPIN` | — | range 0–200 step 1 | value 0 |
| Effect | Label | `IDC_STATIC` | % of written duration | — | — |
| Effect | RadioButton | `IDC_ARTICULATIONS_EXTENDRADIO` | Extend duration to | — | unchecked |
| Effect | SpinBox | `IDC_ARTICULATIONS_EXTENDDURATIONSPIN` | — | range 0–200 step 1 | value 0 |
| Effect | Label | `IDC_STATIC` | % of written duration | — | — |
| Effect | CheckBox | `IDC_ARTICULATIONS_ADJUSTDURATION_ADDGAPCHECKBOX` | Add gap of | — | unchecked |
| Effect | SpinBox | `IDC_ARTICULATIONS_ADDGAPSPIN` | — | range 0–200 step 1 | value 0 |
| Effect | Label | `IDC_STATIC` | % of written duration | — | — |
| Effect | RadioButton | `IDC_ARTICULATIONS_NOPLAYBACKEFFECT` | No playback effect | — | unchecked |
| Effect | Label | `IDC_STATIC` | If no matching sound ID is available: | — | — |
| Effect | ComboBox | `IDC_ARTICULATIONS_SUBDIVIDECOMBO` | — | — | — |

### IDD_PLAYBACKDICTIONARY_NOTEHEADS

Window title: **(none: embedded pane/page)** · file `r469_3da5859.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_STATIC` | Noteheads: | — | — |
| — | ListWidget | `IDC_NOTEHEADS_NOTEHEADSLIST` | — | — | — |
| — | GroupBox | `IDC_STATIC` | Effect | — | — |
| Effect | Label | `IDC_STATIC` | Sound ID change: | — | — |
| Effect | ComboBox | `IDC_NOTEHEADS_SOUNDIDCHANGECOMBO` | — | — | — |
| Effect | Label | `IDC_STATIC` | If no matching sound ID is available: | — | — |
| Effect | RadioButton | `IDC_NOTEHEADS_ADJUSTRADIO` | Adjust dynamic by | — | unchecked |
| Effect | SpinBox | `IDC_NOTEHEADS_ADJUSTDYNAMICSPIN` | — | range 0–200 step 1 | value 0 |
| Effect | Label | `IDC_STATIC` | % | — | — |
| Effect | Label | `IDC_STATIC` | and attack by | — | — |
| Effect | SpinBox | `IDC_NOTEHEADS_ADJUSTATTACKSPIN` | — | range 0–200 step 1 | value 0 |
| Effect | Label | `IDC_STATIC` | % | — | — |
| Effect | RadioButton | `IDC_NOTEHEADS_NOPLAYBACKEFFECT` | No playback effect | — | unchecked |

### IDD_PLAYBACKDICTIONARY_STAFFLINES

Window title: **(none: embedded pane/page)** · file `r465_3da2fa3.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_STATIC` | Lines: | — | — |
| — | ListWidget | `IDC_STAFFLINESLIST` | — | — | — |
| — | GroupBox | `IDC_STATIC` | Effect | — | — |
| Effect | Label | `IDC_STATIC` | Sound ID change: | — | — |
| Effect | RadioButton | `IDC_STAFFLINES_CHANGE_TO_END_OF_LINE` | Until end of line | — | unchecked |
| Effect | RadioButton | `IDC_STAFFLINES_CHANGE_TO_NOTE_AT_END_OF_LINE` | Until end of last note under line | — | unchecked |
| Effect | Label | `IDC_STATIC` | If no matching sound ID is available: | — | — |
| Effect | RadioButton | `IDC_STAFFLINESADJUSTDURATIONS` | Adjust durations of notes under line: | — | unchecked |
| Effect | CheckBox | `IDC_STAFFLINESADJUSTDURATIONSCHECKBOX` | Adjust durations by: | — | unchecked |
| Effect | SpinBox | `IDC_STAFFLINESADJUSTPERCENTSPIN` | — | range 0–200 step 1 | value 0 |
| Effect | Label | `IDC_STATIC` | % of written durations | — | — |
| Effect | CheckBox | `IDC_STAFFLINESADJUSTLASTNOTECHECKBOX` | Adjust last note by: | — | unchecked |
| Effect | Label | `IDC_STATIC` | % of written duration | — | — |
| Effect | SpinBox | `IDC_STAFFLINESADJUSTLASTNOTESPIN` | — | range 0–200 step 1 | value 0 |
| Effect | RadioButton | `IDC_STAFFLINESTRANSPOSE` | Transpose | — | unchecked |
| Effect | ComboBox | `IDC_STAFFLINESTRANSPOSEUPDOWN` | — | — | — |
| Effect | ComboBox | `IDC_STAFFLINESTRANSPOSEONETWOOCVTAVES` | — | — | — |
| Effect | Label | `IDC_STATIC` | octaves | — | — |
| Effect | RadioButton | `IDC_STAFFLINESSPREADCHORD` | Spread chord | — | unchecked |
| Effect | ComboBox | `IDC_STAFFLINESSPREADUPDOWN` | — | — | — |
| Effect | RadioButton | `IDC_STAFFLINESPLAYCRESCENDOORDIMINUENDO` | Play crescendo or diminuendo | — | unchecked |
| Effect | RadioButton | `IDC_STAFFLINESPLAYTRILL` | Play trill | — | unchecked |
| Effect | RadioButton | `IDC_STAFFLINESPLAYSUSTAINPEDAL` | Play sustain pedal | — | unchecked |
| Effect | RadioButton | `IDC_STAFFLINESPLAYGUITARBEND` | Play guitar bend | — | unchecked |
| Effect | RadioButton | `IDC_STAFFLINESNOPLAYBACKEFFECT` | No playback effect | — | unchecked |
| Effect | RadioButton | `IDC_STAFFLINESPLAYGLISSANDOPORTAMENTO` | Play glissando/portamento | — | unchecked |
| Effect | ComboBox | `IDC_STAFFLINESSOUNDIDCHANGE` | — | — | — |
| Effect | Label | `IDC_STATIC` | by | — | — |
| Effect | Label | `IDC_STATIC` | for | — | — |
| Effect | SpinBox | `IDC_STAFFLINESSPREADPERCENTSPIN` | — | range 0–2000 step 10 | value 0 |
| Effect | Label | `IDC_STATIC` | milliseconds | — | — |

### IDD_PLAYBACKDICTIONARY_STAFFTEXT

Window title: **(none: embedded pane/page)** · file `r513_3dbd39e.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_STATIC` | Words: | — | — |
| — | ListWidget | `IDC_STAFFTEXTWORDLIST` | — | — | — |
| — | Label | `IDC_STATIC` | Move | — | — |
| — | PushButton | `IDC_STAFFTEXTUP` | Up | — | — |
| — | PushButton | `IDC_STAFFTEXTDOWN` | Down | — | — |
| — | Label | `IDC_STATIC` | Effect: | — | — |
| — | ComboBox | `IDC_STAFFTEXTEFFECTCOMBO` | — | — | — |
| — | GroupBox | `IDC_STAFFTEXTEFFECTGROUPBOX` | Effect Values | — | — |
| — | GroupBox | `IDC_STATIC` | Word Properties | — | — |
| Word Properties | CheckBox | `IDC_STAFFTEXTCASESENSITIVE` | Case sensitive | — | unchecked |
| Word Properties | CheckBox | `IDC_STAFFTEXTWHOLEWORD` | Whole word | — | unchecked |
| Word Properties | CheckBox | `IDC_STAFFTEXTREGEXP` | Regular expression | — | unchecked |
| — | GroupBox | `groupBox` | Staff Filter Control | — | — |
| Staff Filter Control | CheckBox | `IDC_STAFFTEXTSTAFFFILTER_DIRECTIVE` | Text indicates Player on condensed staff | — | — |
| Staff Filter Control | RadioButton | `IDC_TEXT_STAFFFILTERCHANGE_TOP_PLAYER` | Top player only | — | — |
| Staff Filter Control | RadioButton | `IDC_TEXT_STAFFFILTERCHANGE_BOTTOM_PLAYER` | Bottom player only | — | — |
| Staff Filter Control | RadioButton | `IDC_TEXT_STAFFFILTERCHANGE_RESET_BOTH_PLAYERS` | Reset (both players) | — | — |
| — | PushButton | `IDC_STAFFTEXTCREATE` | New | — | — |
| — | PushButton | `IDC_STAFFTEXTDELETE` | Delete | — | — |
| — | PushButton | `IDC_STAFFTEXTDUPLICATE` | Duplicate | — | — |
| — | PushButton | `IDC_STAFFTEXTRENAME` | Rename | — | — |

### IDD_PLAYBACKDICTIONARY_SYMBOLS

Window title: **(none: embedded pane/page)** · file `r464_3da21ac.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_STATIC` | Symbols: | — | — |
| — | ListWidget | `IDC_SYMBOLS_SYMBOLSLIST` | — | — | — |
| — | GroupBox | `IDC_STATIC` | Effect | — | — |
| Effect | Label | `IDC_STATIC` | Sound ID change: | — | — |
| Effect | ComboBox | `IDC_SYMBOLS_SOUNDIDCHANGECOMBO` | — | — | — |
| Effect | Label | `IDC_SYMBOL_SOUND_ID_DURATION_STATIC` | Duration of sound ID change: | — | — |
| Effect | RadioButton | `IDC_SYMBOL_SOUND_ID_CHANGE_DURATION_FOREVER` | Until next sound ID change | — | unchecked |
| Effect | RadioButton | `IDC_SYMBOL_SOUND_ID_CHANGE_DURATION_UNTIL_START_OF_NEXT_NOTE` | Until start of next note | — | unchecked |
| Effect | RadioButton | `IDC_SYMBOL_SOUND_ID_CHANGE_DURATION_UNTIL_END_OF_NEXT_NOTE` | Until end of next note | — | unchecked |
| Effect | Label | `label` | If no matching sound ID is available, or to specify a duration effect: | — | — |
| Effect | Label | `lblTimesTheDurationOfACrotchet` | times the duration of a quarter note | — | — |
| Effect | RadioButton | `rbShortenNotes` | Shorten prevailing notes' durations by: | — | — |
| Effect | Label | `lblSilenceCrotchet` | times the duration of a quarter note | — | — |
| Effect | RadioButton | `rbShortenByCrotchetLengthRatio` | — | — | — |
| Effect | RadioButton | `rbSilenceDurationCrotchetLength` | — | — | — |
| Effect | RadioButton | `rbSilenceDurationBeatLength` | — | — | — |
| Effect | Label | `label_2` | Prevent notes from being shortened to less than | — | — |
| Effect | SpinBox | `seShortenNoteDurationThreshold` | — | range 1–100 | value 50 |
| Effect | Label | `label_3` | % of their notated durations | — | — |
| Effect | DoubleSpinBox | `seSilenceDurationBeatLength` | — | range ?–10.000000000000000 step 0.500000000000000 | value 0.800000000000000 |
| Effect | Label | `lblSilencePercentage` | times the current beat length | — | — |
| Effect | RadioButton | `rbShortenByBeatLengthRatio` | — | — | — |
| Effect | DoubleSpinBox | `seSilenceDurationCrotchetLength` | — | range ?–10.000000000000000 step 0.500000000000000 | value 0.800000000000000 |
| Effect | Label | `lblDurationOfSilence` | Duration of silence is: | — | — |
| Effect | DoubleSpinBox | `seShortenByCrotchetLengthRatio` | — | range ?–10.000000000000000 step 0.500000000000000 | value 0.800000000000000 |
| Effect | DoubleSpinBox | `seShortenByBeatLengthRatio` | — | range ?–10.000000000000000 step 0.500000000000000 | value 0.800000000000000 |
| Effect | Label | `lblTimesTheBeatLength` | times the current beat length | — | — |
| Effect | CheckBox | `cbNotesOnAllStavesEndTogether` | Notes on all staves should end together | — | — |
| Effect | RadioButton | `rbNoPlayEffect` | No playback effect | — | — |
| Effect | RadioButton | `rbInsertSilence` | Insert silence | — | — |
| Effect | ComboBox | `cbSilenceLocation` | — | — | — |
| Effect | RadioButton | `rbPlayOrnament` | Play ornament: | — | — |
| Effect | ComboBox | `cbOrnaments` | — | — | — |
| Effect | CheckBox | `cbOrnamentUpperNoteFirst` | Play upper-note first | — | — |

### IDD_PLAYBACKDICTIONARY_SYSTEMTEXT

Window title: **(none: embedded pane/page)** · file `r467_3da4b90.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_STATIC` | Words: | — | — |
| — | ListWidget | `IDC_SYSTEMTEXTWORDLIST` | — | — | — |
| — | Label | `IDC_STATIC` | Move | — | — |
| — | PushButton | `IDC_SYSTEMTEXTUP` | Up | — | — |
| — | PushButton | `IDC_SYSTEMTEXTDOWN` | Down | — | — |
| — | Label | `IDC_STATIC` | Effect: | — | — |
| — | ComboBox | `IDC_SYSTEMTEXTEFFECTCOMBO` | — | — | — |
| — | GroupBox | `IDC_SYSTEMTEXTEFFECTGROUPBOX` | Effect Values | — | — |
| — | GroupBox | `IDC_STATIC` | Word Properties | — | — |
| Word Properties | CheckBox | `IDC_SYSTEMTEXTCASESENSITIVE` | Case sensitive | — | unchecked |
| Word Properties | CheckBox | `IDC_SYSTEMTEXTWHOLEWORD` | Whole word | — | unchecked |
| Word Properties | CheckBox | `IDC_SYSTEMTEXTREGEXP` | Regular expression | — | unchecked |
| — | PushButton | `IDC_SYSTEMTEXTCREATE` | New | — | — |
| — | PushButton | `IDC_SYSTEMTEXTDELETE` | Delete | — | — |
| — | PushButton | `IDC_SYSTEMTEXTDUPLICATE` | Duplicate | — | — |
| — | PushButton | `IDC_SYSTEMTEXTRENAME` | Rename | — | — |

### IDD_PLAYBACKDICTIONARY_TEXT_CONTROLCHANGE

Window title: **(none: embedded pane/page)** · file `r488_3db0734.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_STATIC` | MIDI controller: | — | — |
| — | Label | `IDC_STATIC` | Controller value: | — | — |
| — | SpinBox | `IDC_TEXT_CONTROLCHANGE_VALUESPIN` | — | range 0–127 step 1 | value 0 |
| — | SpinBox | `IDC_TEXT_CONTROLCHANGE_CONTROLLERSPIN` | — | range ?–127 | value 0 |

### IDD_PLAYBACKDICTIONARY_TEXT_DYNAMIC

Window title: **(none: embedded pane/page)** · file `r489_3db0bac.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_STATIC` | Dynamic: | — | — |
| — | Label | `IDC_STATIC` | Attack: | — | — |
| — | Label | `IDC_STATIC` | Sound ID: | — | — |
| — | SpinBox | `IDC_TEXT_DYNAMIC_ATTACKSPIN` | — | range 0–127 step 1 | value 0 |
| — | ComboBox | `IDC_TEXT_DYNAMIC_SOUNDIDCOMBO` | — | — | — |
| — | Label | `IDC_STATIC` | (0-127) | — | — |
| — | Label | `IDC_STATIC` | (0-127) | — | — |
| — | SpinBox | `IDC_TEXT_DYNAMIC_DYNAMICSPIN` | — | range ?–127 | — |

### IDD_PLAYBACKDICTIONARY_TEXT_DYNAMICCHANGE

Window title: **(none: embedded pane/page)** · file `r490_3db1128.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_STATIC` | Dynamic: | — | — |
| — | Label | `IDC_ATTACKSTATIC` | Attack: | — | — |
| — | Label | `IDC_STATIC` | Change for: | — | — |
| — | Label | `IDC_STATIC` | Sound ID: | — | — |
| — | SpinBox | `IDC_TEXT_DYNAMICCHANGE_ATTACKSPIN` | — | range 0–200 step 1 | value 0 |
| — | ComboBox | `IDC_TEXT_DYNAMICCHANGE_CHANGEFORCOMBO` | — | — | — |
| — | ComboBox | `IDC_TEXT_DYNAMICCHANGE_SOUNDIDCOMBO` | — | — | — |
| — | Label | `IDC_STATIC` | (% of current dynamic) | — | — |
| — | Label | `IDC_ATTACK_RANGE_STATIC` | (% of current attack) | — | — |
| — | SpinBox | `IDC_TEXT_DYNAMICCHANGE_DYNAMICSPIN` | — | range ?–200 | — |

### IDD_PLAYBACKDICTIONARY_TEXT_DYNAMICENVELOPE

Window title: **(none: embedded pane/page)** · file `r491_3db16fa.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_STATIC` | Initial dynamic: | — | — |
| — | Label | `IDC_STATIC` | Decay: | — | — |
| — | CheckBox | `IDC_TEXT_DYNAMICENVELOPE_USEFINALDYNAMICCHECKBOX` | End dynamic: | — | unchecked |
| — | SpinBox | `IDC_TEXT_DYNAMICENVELOPE_DECAYSPIN` | — | range 0–100 step 1 | value 0 |
| — | SpinBox | `IDC_TEXT_DYNAMICENVELOPE_FINALDYNAMICSPIN` | — | range 0–127 step 1 | value 0 |
| — | Label | `IDC_TEXT_DYNAMICENVELOPE_FINALDYNAMIC_STATIC` | (0-127) | — | — |
| — | Label | `IDC_STATIC` | (% of duration) | — | — |
| — | Label | `IDC_STATIC` | (0-127) | — | — |
| — | SpinBox | `IDC_TEXT_DYNAMICENVELOPE_BOOSTSPIN` | — | range ?–127 | — |

### IDD_PLAYBACKDICTIONARY_TEXT_METRONOME

Window title: **(none: embedded pane/page)** · file `r511_3dbcbe0.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_STATIC` | beats (quarters) | — | — |
| — | DoubleSpinBox | `IDC_TEXT_METRONOME_BEATSSPIN` | — | range 0.250000000000000–16.000000000000000 step 0.125000000000000 (3 dp) | — |

### IDD_PLAYBACKDICTIONARY_TEXT_PROGRAMCHANGE

Window title: **(none: embedded pane/page)** · file `r493_3db27aa.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_STATIC` | Program: | — | — |
| — | Label | `IDC_STATIC` | (0-127) | — | — |
| — | CheckBox | `IDC_TEXT_PROGRAMCHANGE_SENDBANKCHANGECHECKBOX` | Send bank change | — | unchecked |
| — | Label | `IDC_STATIC` | Bank High: | — | — |
| — | SpinBox | `IDC_TEXT_PROGRAMCHANGE_BANKHIGHSPIN` | — | range 0–127 step 1 | value 0 |
| — | Label | `IDC_STATIC` | (0-127) | — | — |
| — | Label | `IDC_STATIC` | Bank Low: | — | — |
| — | SpinBox | `IDC_TEXT_PROGRAMCHANGE_BANKLOWSPIN` | — | range 0–127 step 1 | value 0 |
| — | Label | `IDC_STATIC` | (0-127) | — | — |
| — | SpinBox | `IDC_TEXT_PROGRAMCHANGE_PROGRAMSPIN` | — | range ?–127 | — |

### IDD_PLAYBACKDICTIONARY_TEXT_REPEAT

Window title: **(none: embedded pane/page)** · file `r471_3da6adf.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_STATIC` | Repeat type: | — | — |
| — | ComboBox | `IDC_TEXT_REPEAT_REPEATTYPECOMBO` | — | — | — |

### IDD_PLAYBACKDICTIONARY_TEXT_RHYTHMICFEEL

Window title: **(none: embedded pane/page)** · file `r509_3dbc057.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `lblEmphasisPercent` | Dynamic emphasis (%) | — | — |
| — | SpinBox | `seEmphasisSecondSubdivision` | — | range 50–200 | value 100 |
| — | SpinBox | `seEmphasisThirdSubdivision` | — | range 50–200 | value 100 |
| — | SpinBox | `seEmphasisFirstSubdivision` | — | range 50–200 | value 100 |
| — | Label | `lblSwingPercent` | Swing (ticks) | — | — |
| — | Label | `lblShiftAllNotes` | Shift all notes by | — | — |
| — | SpinBox | `seShiftAllNotesTicks` | — | range -256–256 | — |
| — | Label | `lblShiftTicks` | ticks (256 ticks = 1 quarter) | — | — |
| — | SpinBox | `seSwingSecondSubdivision` | — | range 20–80 | value 50 |
| — | SpinBox | `seSwingThirdSubdivision` | — | range 20–80 | value 50 |
| — | CheckBox | `cbThirdSubdivision` | — | — | — |
| — | SpinBox | `seSwingFirstSubdivision` | — | range 20–80 | value 50 |
| — | Label | `lblThirdSubdivision` | Third subdivision | — | — |
| — | Label | `lblAdjustSubdivisionsOfBeatPrefix` | Adjust | — | — |
| — | ComboBox | `cbBeatSubdivisions` | — | — | — |
| — | Label | `lblAdjustSubDivisionsOfBeatSuffix` | subdivisions of the beat | — | — |
| — | Label | `lblSecondSubdivision` | Second subdivision | — | — |
| — | Label | `lblFirstSubdivision` | First subdivision | — | — |
| — | Label | `lblFirstSubdivisionSwingPercent` | (Foo%) | — | — |
| — | Label | `lblSecondSubdivisionSwingPercent` | (Foo%) | — | — |
| — | Label | `lblThirdSubdivisionSwingPercent` | (Foo%) | — | — |
| — | Label | `lblSmallerNoteDurations` | Smaller note values: | — | — |
| — | ComboBox | `cbShorterNoteDurations` | — | — | — |

### IDD_PLAYBACKDICTIONARY_TEXT_RITACCEL

Window title: **(none: embedded pane/page)** · file `r495_3db32c8.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_STATIC` | Scale tempo to: | — | — |
| — | Label | `IDC_STATIC` | (% of current tempo) | — | — |
| — | Label | `IDC_STATIC` | over | — | — |
| — | SpinBox | `IDC_TEXT_RITACCEL_OVERSPIN` | — | range 1–99 step 1 | value 1 |
| — | Label | `IDC_STATIC` | beats (quarters) | — | — |
| — | SpinBox | `IDC_TEXT_RITACCEL_SCALESPIN` | — | range 10–999 | value 10 |

### IDD_PLAYBACKDICTIONARY_TEXT_SOUNDIDCHANGE

Window title: **(none: embedded pane/page)** · file `r494_3db2d48.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_STATIC` | Sound ID: | — | — |
| — | ComboBox | `IDC_TEXT_SOUNDIDCHANGE_SOUNDIDCOMBO` | — | — | — |
| — | RadioButton | `IDC_TEXT_SOUNDIDCHANGE_DURATION_FOREVER` | Until next sound ID change | — | unchecked |
| — | RadioButton | `IDC_TEXT_SOUNDIDCHANGE_DURATION_UNTIL_START_OF_NEXT_NOTE` | Until start of next note | — | unchecked |
| — | RadioButton | `IDC_TEXT_SOUNDIDCHANGE_DURATION_UNTIL_END_OF_NEXT_NOTE` | Until end of next note | — | unchecked |

### IDD_PLAYBACKDICTIONARY_TEXT_TEMPO

Window title: **(none: embedded pane/page)** · file `r512_3dbcffd.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_STATIC` | Set tempo to: | — | — |
| — | SpinBox | `IDC_TEXT_TEMPO_TEMPOSPIN` | — | range 4–99 | value 4 |
| — | Label | `IDC_STATIC` | quarters/min | — | — |

### IDD_PLAYBACKDICTIONARY_TEXT_TEMPOSCALE

Window title: **(none: embedded pane/page)** · file `r486_3daffd3.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_STATIC` | Scale tempo to | — | — |
| — | SpinBox | `IDC_TEXT_TEMPOSCALE_SCALESPIN` | — | range 10–999 | value 10 |
| — | Label | `IDC_STATIC` | % of current tempo | — | — |

### IDD_PROPERTIES_BARS

Window title: **(none: embedded pane/page)** · file `r277_3d2737b.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | CheckBox | `IDC_BAR_BRACKETS` | Brackets | — | unchecked |
| — | CheckBox | `IDC_BAR_BARLINE` | Initial barline | — | unchecked |
| — | CheckBox | `IDC_BAR_CLEFS` | Clefs | — | unchecked |
| — | CheckBox | `IDC_BAR_KEYSIG` | Key signature | — | unchecked |
| — | CheckBox | `IDC_BAR_MULTIREST` | Split multirest | — | unchecked |
| — | CheckBox | `IDC_BAR_SECTIONEND` | Section end | — | unchecked |
| — | ComboBox | `IDC_BAR_BREAK` | — | — | — |
| — | Label | `IDC_STATIC_BAR_GAP` | Gap before bar | — | — |
| — | SpinBox | `IDC_BAR_GAP` | — | range -32000–32000 step 1 | value 0 |

### IDD_PROPERTIES_GENERAL

Window title: **(none: embedded pane/page)** · file `r257_3d155bc.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_GENERAL_STAVENAME` | Staff | — | — |
| — | Label | `IDC_GENERAL_PAGENUMBER` | Page | — | — |
| — | Label | `IDC_GENERAL_BARNUMBER` | Bar | — | — |
| — | Label | `IDC_GENERAL_POSITION` | Pos | — | — |
| — | ComboBox | `IDC_GENERAL_HIDESHOW` | — | — | — |
| — | Label | `IDC_GENERAL_DXDESC` | X | — | — |
| — | SpinBox | `IDC_GENERAL_DX` | — | range -32000–32000 | — |
| — | Label | `IDC_GENERAL_DYDESC` | Y | — | — |
| — | SpinBox | `IDC_GENERAL_DY` | — | range -32000–32000 | — |
| — | Label | `IDC_SCALE_STATIC` | Scale | — | — |
| — | SpinBox | `IDC_GENERAL_SCALE_EDIT` | — | range 50–400 step 10 | value 50 |
| — | Label | `IDC_PERCENT_STATIC` | % | — | — |
| — | Label | `IDC_REPULSER_STATIC` | Magnetic Layout: | — | — |
| — | ComboBox | `IDC_GENERAL_REPULSIVE` | — | — | — |
| — | CheckBox | `IDC_GENERAL_ORDER_DEFAULT_CHECK` | Custom order: | — | unchecked |
| — | SpinBox | `IDC_GENERAL_ORDER` | — | range 1–32 step 1 | value 1 |
| — | CheckBox | `IDC_GENERAL_FLIP` | Flip | — | unchecked |
| — | CheckBox | `IDC_GENERAL_CUESIZED` | Cue-sized | — | unchecked |

### IDD_PROPERTIES_GUITAR

Window title: **(none: embedded pane/page)** · file `r318_3d42ae4.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_GTC_TEXT_FONTSEL` | Text font: | — | — |
| — | ComboBox | `IDC_GTR_TEXT_FONT` | — | — | — |
| — | Label | `IDC_GTC_TEXT_SIZEDESC` | Size: | — | — |
| — | LineEdit | `IDC_GTR_TEXT_SIZE` | — | — | — |
| — | SpinBox | `IDC_GTR_TEXT_SIZESPIN` | — | range 0–99 step 1 | value 0 |
| — | CheckBox | `IDC_GTR_TEXT_BOLD` | B | — | unchecked |
| — | CheckBox | `IDC_GTR_TEXT_ITALIC` | I | — | unchecked |
| — | CheckBox | `IDC_GTR_TEXT_UNDERLINE` | U | — | unchecked |
| — | Label | `IDC_GTR_NOTEHEAD` | Notehead: | — | — |
| — | ComboBox | `IDC_GTR_NOTES_NOTEHEAD` | — | — | — |

### IDD_PROPERTIES_LINES

Window title: **(none: embedded pane/page)** · file `r275_3d26302.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_LINES_CENTREDYDESC` | End: | — | — |
| — | Label | `IDC_GENERAL_DXDESC` | X | — | — |
| — | SpinBox | `IDC_LINES_RHDX` | — | range -32000–32000 step 1 | value 0 |
| — | Label | `IDC_GENERAL_DYDESC` | Y | — | — |
| — | SpinBox | `IDC_LINES_RHDY` | — | range -32000–32000 step 1 | value 0 |
| — | CheckBox | `IDC_LINES_SLUR_LEFT_CONTROL_POINT_CHECKBOX` | Slur left curve: | — | unchecked |
| — | Label | `IDC_LINES_SLUR_LEFT_CONTROL_X_STATIC` | X | — | — |
| — | DoubleSpinBox | `IDC_LINES_SLUR_LEFT_CONTROL_X` | — | range -100.000000000000000–200.000000000000000 step 0.100000000000000 | — |
| — | Label | `IDC_LINES_SLUR_LEFT_CONTROL_Y_STATIC` | Y | — | — |
| — | SpinBox | `IDC_LINES_SLUR_LEFT_CONTROL_Y` | — | range -32000–32000 step 1 | value 0 |
| — | CheckBox | `IDC_LINES_SLUR_RIGHT_CONTROL_POINT_CHECKBOX` | Slur right curve: | — | unchecked |
| — | Label | `IDC_LINES_SLUR_RIGHT_CONTROL_X_STATIC` | X | — | — |
| — | DoubleSpinBox | `IDC_LINES_SLUR_RIGHT_CONTROL_X` | — | range -100.000000000000000–200.000000000000000 step 0.100000000000000 | — |
| — | Label | `IDC_LINES_SLUR_RIGHT_CONTROL_Y_STATIC` | Y | — | — |
| — | SpinBox | `IDC_LINES_SLUR_RIGHT_CONTROL_Y` | — | range -32000–32000 step 1 | value 0 |
| — | Label | `IDC_LINES_SLUR_THICKNESS_STATIC` | Slur thickness: | — | — |
| — | SpinBox | `IDC_LINES_SLUR_THICKNESS` | — | range -32000–32000 step 1 | value 0 |
| — | CheckBox | `IDC_LINES_SLUR_AVOID_COLLISIONS` | Avoid collisions under arc | — | unchecked |
| — | Label | `IDC_LINES_HAIRPINDESC` | Hairpin end apertures: | — | — |
| — | Label | `IDC_LINES_CLOSED` | Closed | — | — |
| — | SpinBox | `IDC_LINES_HAIRPIN_CLOSED_END` | — | range 0–32000 step 1 | value 0 |
| — | CheckBox | `IDC_LINES_OPEN_CHECK` | Open | — | unchecked |
| — | SpinBox | `IDC_LINES_HAIRPIN_OPEN_END` | — | range 0–32000 step 1 | value 0 |
| — | Label | `IDC_LINES_HAIRPINDESC2` | Hairpin continuation apertures: | — | — |
| — | Label | `IDC_LINES_SMALL` | Small | — | — |
| — | SpinBox | `IDC_LINES_HAIRPIN_SMALL_CONTINUATION` | — | range 0–32000 step 1 | value 0 |
| — | Label | `IDC_LINES_LARGE` | Large | — | — |
| — | SpinBox | `IDC_LINES_HAIRPIN_LARGE_CONTINUATION` | — | range 0–32000 step 1 | value 0 |

### IDD_PROPERTIES_NOTES

Window title: **(none: embedded pane/page)** · file `r273_3d24dbc.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_NOTES_DESCRIPTION` | — | — | — |
| — | ComboBox | `IDC_NOTES_NOTEHEAD` | — | — | — |
| — | Label | `IDC_NOTES_ACCIDENTALDXDESC` | Accidental: | — | — |
| — | Label | `IDC_NOTES_TIEMIDDLEDYDESC2` | X | — | — |
| — | SpinBox | `IDC_NOTES_ACCIDENTALDX` | — | range -32000–32000 step 4 | value 0 |
| — | Label | `IDC_NOTES_REST_Y_DESC1` | Rest: | — | — |
| — | Label | `IDC_NOTES_REST_Y_DESC2` | Y | — | — |
| — | SpinBox | `IDC_NOTES_REST_Y` | — | range -32000–32000 step 1 | value 0 |
| — | Label | `IDC_NOTES_TIETITLE3` | Tie shoulder: | — | — |
| — | Label | `IDC_NOTES_TIEMIDDLEDYDESC3` | % | — | — |
| — | SpinBox | `IDC_NOTES_TIESHOULDER` | — | range 0–100 step 1 | value 0 |
| — | CheckBox | `IDC_NOTES_TIEDEFSHOULDER` | Def | — | unchecked |
| — | Label | `IDC_NOTES_TIETITLE2` | Tie middle: | — | — |
| — | Label | `IDC_NOTES_TIEMIDDLEDYDESC` | Y | — | — |
| — | SpinBox | `IDC_NOTES_TIEMIDDLEDY` | — | range -512–512 | — |
| — | Label | `IDC_NOTES_TIETITLE` | Tie ends: | — | — |
| — | Label | `IDC_NOTES_TIEDYDESC` | Y | — | — |
| — | SpinBox | `IDC_NOTES_TIEDY` | — | range -32000–32000 step 1 | value 0 |
| — | Label | `IDC_NOTES_TIELHDXDESC` | L | — | — |
| — | SpinBox | `IDC_NOTES_TIELHDX` | — | range -32000–32000 step 1 | value 0 |
| — | Label | `IDC_NOTES_TIERHDXDESC` | R | — | — |
| — | SpinBox | `IDC_NOTES_TIERHDX` | — | range -32000–32000 step 1 | value 0 |
| — | Label | `IDC_TUPLET_TITLE` | Tuplet: | — | — |
| — | ComboBox | `IDC_NOTES_TUPLETTEXT` | — | — | — |
| — | ComboBox | `IDC_NOTES_TUPLETBRACKET` | — | — | — |
| — | ComboBox | `IDC_NOTES_TUPLETDURATIONRULE` | — | — | — |
| — | CheckBox | `IDC_NOTES_FLIP_FRACTIONAL_BEAM` | Flip fractional beam | — | unchecked |

### IDD_PROPERTIES_PLAYBACK

Window title: **(none: embedded pane/page)** · file `r317_3d41524.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_REPEAT_STATIC` | Play on pass: | — | — |
| — | Label | `IDC_1STATIC` | 1 | — | — |
| — | Label | `IDC_2STATIC` | 2 | — | — |
| — | Label | `IDC_3STATIC` | 3 | — | — |
| — | Label | `IDC_4STATIC` | 4 | — | — |
| — | Label | `IDC_5STATIC` | 5 | — | — |
| — | Label | `IDC_6STATIC` | 6 | — | — |
| — | Label | `IDC_7STATIC` | 7 | — | — |
| — | Label | `IDC_8STATIC` | 8 | — | — |
| — | CheckBox | `IDC_PLAY1` | — | — | unchecked |
| — | CheckBox | `IDC_PLAY2` | — | — | unchecked |
| — | CheckBox | `IDC_PLAY3` | — | — | unchecked |
| — | CheckBox | `IDC_PLAY4` | — | — | unchecked |
| — | CheckBox | `IDC_PLAY5` | — | — | unchecked |
| — | CheckBox | `IDC_PLAY6` | — | — | unchecked |
| — | CheckBox | `IDC_PLAY7` | — | — | unchecked |
| — | CheckBox | `IDC_PLAY8` | — | — | unchecked |
| — | CheckBox | `IDC_PLAYBACK_LASTTIME` | Last time ending | — | unchecked |
| — | CheckBox | `IDC_TEXTBINDTOBAREND` | Jump at bar end | — | unchecked |
| — | CheckBox | `IDC_PLAYBACK_OVERRIDEVELOCITY` | Live velocity | — | unchecked |
| — | SpinBox | `IDC_PLAYBACK_VELOCITY` | — | range 0–127 step 1 | value 0 |
| — | CheckBox | `IDC_PLAYBACK_OVERRIDESTART` | Live start position | — | unchecked |
| — | SpinBox | `IDC_PLAYBACK_START` | — | range -10000000–100000000 step 1 | value 0 |
| — | CheckBox | `IDC_PLAYBACK_OVERRIDEDURATION` | Live duration | — | unchecked |
| — | SpinBox | `IDC_PLAYBACK_DURATION` | — | range 0–100000000 step 1 | value 0 |
| — | CheckBox | `IDC_PLAYBACK_OVERRIDE_FERMATA` | Fermata: | — | unchecked |
| — | Label | `IDS_EXTEND_DURATION` | Extend duration | — | — |
| — | SpinBox | `IDC_PLAYBACK_EXTENDDURATION_EDIT` | — | range 0–100000000 step 1 | value 0 |
| — | Label | `IDS_ADD_GAP` | Add gap | — | — |
| — | SpinBox | `IDC_PLAYBACK_ADDGAP_EDIT` | — | range 0–100000000 step 1 | value 0 |
| — | Label | `IDC_STATIC_GLISSRITACCEL` | Gliss / Rit / Accel: | — | — |
| — | ComboBox | `IDC_PLAYBACK_GLISSTYPE` | — | — | — |
| — | ComboBox | `IDC_PLAYBACK_GLISSCURVE` | — | — | — |
| — | SpinBox | `IDC_PLAYBACK_RITTEMPO` | — | range -100000000–100000000 step 1 | value 0 |
| — | ComboBox | `IDC_PLAYBACK_RITTEMPOTYPE` | — | — | — |
| — | Label | `IDC_STATIC_HAIRPIN` | Hairpin: | — | — |
| — | Label | `IDC_STATIC_PERCENT` | % | — | — |
| — | SpinBox | `IDC_PLAYBACK_HAIRPINVOL` | — | range -100000000–100000000 step 1 | value 0 |
| — | ComboBox | `IDC_PLAYBACK_HAIRPINTYPE` | — | — | — |
| — | Label | `IDC_STATIC_TRILL` | Trill: Half steps | — | — |
| — | SpinBox | `IDC_PLAYBACK_TRILLPITCH` | — | range -100000000–100000000 step 1 | value 0 |
| — | Label | `IDC_STATIC_SPEED` | Speed | — | — |
| — | SpinBox | `IDC_PLAYBACK_TRILLSPEED` | — | range -100000000–100000000 step 1 | value 0 |
| — | CheckBox | `IDC_PLAYBACK_TRILLDIATONIC` | Diatonic | — | unchecked |
| — | CheckBox | `IDC_PLAYBACK_TRILLSTRAIGHT` | Play straight | — | unchecked |
| — | CheckBox | `IDC_PLAYBACK_TRILLHIGHNOTE` | Start on upper note | — | unchecked |
| — | Label | `IDC_TREMOLO_STATIC` | Tremolo: | — | — |
| — | CheckBox | `IDC_PLAYBACK_PLAYTREMOLO` | Play | — | unchecked |
| — | Label | `IDC_LINES_CENTREDYDESC` | End: | — | — |
| — | Label | `IDC_GENERAL_DXDESC` | X | — | — |
| — | SpinBox | `IDC_LINES_RHDX` | — | range -32000–32000 step 1 | value 0 |
| — | Label | `IDC_GENERAL_DYDESC` | Y | — | — |
| — | SpinBox | `IDC_LINES_RHDY` | — | range -32000–32000 step 1 | value 0 |
| — | CheckBox | `IDC_LINES_SLUR_LEFT_CONTROL_POINT_CHECKBOX` | Slur left curve: | — | unchecked |
| — | Label | `IDC_LINES_SLUR_LEFT_CONTROL_X_STATIC` | X | — | — |
| — | DoubleSpinBox | `IDC_LINES_SLUR_LEFT_CONTROL_X` | — | range -100.000000000000000–200.000000000000000 step 0.100000000000000 | — |
| — | Label | `IDC_LINES_SLUR_LEFT_CONTROL_Y_STATIC` | Y | — | — |
| — | SpinBox | `IDC_LINES_SLUR_LEFT_CONTROL_Y` | — | range -32000–32000 step 1 | value 0 |
| — | CheckBox | `IDC_LINES_SLUR_RIGHT_CONTROL_POINT_CHECKBOX` | Slur right curve: | — | unchecked |
| — | Label | `IDC_LINES_SLUR_RIGHT_CONTROL_X_STATIC` | X | — | — |
| — | DoubleSpinBox | `IDC_LINES_SLUR_RIGHT_CONTROL_X` | — | range -100.000000000000000–200.000000000000000 step 0.100000000000000 | — |
| — | Label | `IDC_LINES_SLUR_RIGHT_CONTROL_Y_STATIC` | Y | — | — |
| — | SpinBox | `IDC_LINES_SLUR_RIGHT_CONTROL_Y` | — | range -32000–32000 step 1 | value 0 |
| — | Label | `IDC_LINES_SLUR_THICKNESS_STATIC` | Slur thickness: | — | — |
| — | SpinBox | `IDC_LINES_SLUR_THICKNESS` | — | range -32000–32000 step 1 | value 0 |
| — | CheckBox | `IDC_LINES_SLUR_AVOID_COLLISIONS` | Avoid collisions under arc | — | unchecked |
| — | Label | `IDC_LINES_HAIRPINDESC` | Hairpin end apertures: | — | — |
| — | Label | `IDC_LINES_CLOSED` | Closed | — | — |
| — | SpinBox | `IDC_LINES_HAIRPIN_CLOSED_END` | — | range 0–32000 step 1 | value 0 |
| — | CheckBox | `IDC_LINES_OPEN_CHECK` | Open | — | unchecked |
| — | SpinBox | `IDC_LINES_HAIRPIN_OPEN_END` | — | range 0–32000 step 1 | value 0 |
| — | Label | `IDC_LINES_HAIRPINDESC2` | Hairpin continuation apertures: | — | — |
| — | Label | `IDC_LINES_SMALL` | Small | — | — |
| — | SpinBox | `IDC_LINES_HAIRPIN_SMALL_CONTINUATION` | — | range 0–32000 step 1 | value 0 |
| — | Label | `IDC_LINES_LARGE` | Large | — | — |
| — | SpinBox | `IDC_LINES_HAIRPIN_LARGE_CONTINUATION` | — | range 0–32000 step 1 | value 0 |

### IDD_PROPERTIES_TEXT

Window title: **(none: embedded pane/page)** · file `r276_3d26d03.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | ComboBox | `IDC_TEXT_STYLE` | — | — | — |
| — | ComboBox | `IDC_TEXT_CHARACTERSTYLE` | — | — | — |
| — | ComboBox | `IDC_TEXT_FONT` | — | — | — |
| — | Label | `IDC_TEXT_SIZEDESC` | Size | — | — |
| — | LineEdit | `IDC_TEXT_SIZE` | — | — | — |
| — | SpinBox | `IDC_TEXT_SIZESPIN` | — | range 0–99 step 1 | value 0 |
| — | CheckBox | `IDC_TEXT_BOLD` | B | — | unchecked |
| — | CheckBox | `IDC_TEXT_ITALIC` | I | — | unchecked |
| — | CheckBox | `IDC_TEXT_UNDERLINE` | U | — | unchecked |

### IDD_RESTS

Window title: **(none: embedded pane/page)** · file `r349_3d5acb3.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `IDC_CUSTOM1` | Rests and Bar Rests | — | — |
| Rests and Bar Rests | CheckBox | `IDC_NON_BAR_RESTS` | Find rests | — | unchecked |
| Rests and Bar Rests | Label | `IDC_STATIC_NOTEVALUE` | Note value: | — | — |
| Rests and Bar Rests | RadioButton | `IDC_RESTS_DURATION_ANY_RADIO` | Any | — | unchecked |
| Rests and Bar Rests | RadioButton | `IDC_RESTS_DURATION_SINGLE_RADIO` | Single | — | unchecked |
| Rests and Bar Rests | RadioButton | `IDC_RESTS_DURATION_RANGE_RADIO` | All note values between | — | unchecked |
| Rests and Bar Rests | ComboBox | `IDC_RESTS_NOTE_VALUE_MIN` | — | — | — |
| Rests and Bar Rests | RadioButton | `IDC_RESTS_POSITION_ANY_RADIO` | Any | — | unchecked |
| Rests and Bar Rests | Label | `IDC_STATIC_POS` | Position in bar: | — | — |
| Rests and Bar Rests | RadioButton | `IDC_RESTS_POSITION_SPECIFIC_RADIO` | Specific position: | — | unchecked |
| Rests and Bar Rests | ComboBox | `IDC_RESTS_POSITION` | — | — | — |
| Rests and Bar Rests | RadioButton | `IDC_RESTS_NO_MULTIPLES` | only | — | unchecked |
| Rests and Bar Rests | RadioButton | `IDC_RESTS_MULTIPLES` | plus multiples | — | unchecked |
| Rests and Bar Rests | RadioButton | `IDC_RESTS_MULTIPLES_AND_NOTE` | plus multiples and note value: | — | unchecked |
| Rests and Bar Rests | ComboBox | `IDC_RESTS_MULTIPLES_POSITION` | — | — | — |
| Rests and Bar Rests | ComboBox | `IDC_RESTS_NOTE_VALUE` | — | — | — |
| Rests and Bar Rests | Label | `IDC_STATIC_NOTEVALUE_AND` | and | — | — |
| Rests and Bar Rests | ComboBox | `IDC_RESTS_NOTE_VALUE_MAX` | — | — | — |
| Rests and Bar Rests | CheckBox | `IDC_BAR_RESTS` | Find bar rests | — | unchecked |

### IDD_SCOREINFOSETUP

Window title: **(none: embedded pane/page)** · file `r583_53d2c45.txt` (exact). Opened from: Quick Start > New Score setup pane — Reference p.26.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `ID_TITLE_STATIC` | Title: | — | — |
| — | LineEdit | `ID_INFOTITLE` | — | — | — |
| — | Label | `ID_COMPOSER_STATIC` | Composer/Songwriter: | — | — |
| — | LineEdit | `ID_INFOCOMPOSER` | — | — | — |
| — | Label | `ID_LYRICIST_STATIC` | Lyricist: | — | — |
| — | LineEdit | `ID_INFOLYRICIST` | — | — | — |
| — | Label | `ID_COPYRIGHT_STATIC` | Copyright: | — | — |
| — | LineEdit | `ID_INFOCOPYRIGHT` | — | — | — |
| — | CheckBox | `IDC_TITLEPAGE` | Create title page | — | unchecked |
| — | Label | `ID_MOREINFO_STATIC` | Other information: | — | — |
| — | PlainTextEdit | `ID_INFOMOREINFO` | — | — | — |

### IDD_SHEET_DEVICES

Window title: **(none: embedded pane/page)** · file `r432_3d8e0b3.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_STATIC` | Available devices: | — | — |
| — | TableView | `IDC_LISTAVAILABLE` | — | — | — |
| — | PushButton | `IDC_BUTTONACTIVATE` | Activate >> | — | — |
| — | PushButton | `IDC_BUTTONDEACTIVATE` | << Deactivate | — | — |
| — | PushButton | `IDC_BUTTONSHOW_DEVICES` | Show... | — | — |
| — | PushButton | `IDC_BUTTON_TEST_DEVICE` | Test | — | — |
| — | Label | `IDC_STATIC` | Active devices: | — | — |
| — | TableView | `IDC_LISTACTIVE` | — | — | — |

### IDD_SHEET_EFFECT

Window title: **(none: embedded pane/page)** · file `r433_3d8e6ce.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `IDC_STATIC` | Master Insert Effects | — | — |
| Master Insert Effects | Label | `IDC_STATIC` | 1: | — | — |
| Master Insert Effects | ComboBox | `IDC_MASTERFX1` | — | — | — |
| Master Insert Effects | PushButton | `IDC_SHOWMASTERFX1` | Show... | — | — |
| Master Insert Effects | Label | `IDC_STATIC` | 3: | — | — |
| Master Insert Effects | ComboBox | `IDC_MASTERFX3` | — | — | — |
| Master Insert Effects | PushButton | `IDC_SHOWMASTERFX3` | Show... | — | — |
| Master Insert Effects | Label | `IDC_STATIC` | 2: | — | — |
| Master Insert Effects | ComboBox | `IDC_MASTERFX2` | — | — | — |
| Master Insert Effects | PushButton | `IDC_SHOWMASTERFX2` | Show... | — | — |
| Master Insert Effects | ComboBox | `IDC_MASTERFX4` | — | — | — |
| Master Insert Effects | Label | `IDC_STATIC` | 4: | — | — |
| Master Insert Effects | PushButton | `IDC_SHOWMASTERFX4` | Show... | — | — |
| — | Label | `IDC_STATIC` | Effects Bus 1: | — | — |
| — | Label | `IDC_STATIC` | 1: | — | — |
| — | ComboBox | `IDC_COMBOBUS1SLOT1` | — | — | — |
| — | PushButton | `IDC_BUTTONBUS1SLOT1` | Show... | — | — |
| — | Label | `IDC_STATIC` | 2: | — | — |
| — | ComboBox | `IDC_COMBOBUS1SLOT2` | — | — | — |
| — | PushButton | `IDC_BUTTONBUS1SLOT2` | Show... | — | — |
| — | Label | `IDC_STATIC` | 1: | — | — |
| — | Label | `IDC_STATIC` | 2: | — | — |
| — | ComboBox | `IDC_COMBOBUS2SLOT1` | — | — | — |
| — | ComboBox | `IDC_COMBOBUS2SLOT2` | — | — | — |
| — | PushButton | `IDC_BUTTONBUS2SLOT1` | Show... | — | — |
| — | PushButton | `IDC_BUTTONBUS2SLOT2` | Show... | — | — |
| — | Label | `IDC_STATIC` | Effects Bus 3: | — | — |
| — | Label | `IDC_STATIC` | 1: | — | — |
| — | Label | `IDC_STATIC` | 2: | — | — |
| — | ComboBox | `IDC_COMBOBUS3SLOT1` | — | — | — |
| — | ComboBox | `IDC_COMBOBUS3SLOT2` | — | — | — |
| — | PushButton | `IDC_BUTTONBUS3SLOT1` | Show... | — | — |
| — | PushButton | `IDC_BUTTONBUS3SLOT2` | Show... | — | — |
| — | Label | `IDC_STATIC` | Effects Bus 4: | — | — |
| — | Label | `IDC_STATIC` | Effects Bus 2: | — | — |
| — | Label | `IDC_STATIC` | 1: | — | — |
| — | Label | `IDC_STATIC` | 2: | — | — |
| — | ComboBox | `IDC_COMBOBUS4SLOT1` | — | — | — |
| — | ComboBox | `IDC_COMBOBUS4SLOT2` | — | — | — |
| — | PushButton | `IDC_BUTTONBUS4SLOT1` | Show... | — | — |
| — | PushButton | `IDC_BUTTONBUS4SLOT2` | Show... | — | — |

### IDD_SHEET_PREFSOUNDS

Window title: **(none: embedded pane/page)** · file `r431_3d8d7c5.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_STATIC` | Sound IDs: | — | — |
| — | TreeView | `IDC_TREESOUNDIDS` | — | — | — |
| — | HeaderView | `headerView` | — | — | — |
| — | Label | `IDC_STATIC` | For this sound ID: | — | — |
| — | LineEdit | `IDC_EDITSOUNDID_PREFSOUNDS` | — | — | — |
| — | Label | `IDC_STATIC` | prefer this Device: | — | — |
| — | ComboBox | `IDC_COMBOPREF` | — | — | — |
| — | PushButton | `IDC_BUTTONADD` | Add | — | — |
| — | TableView | `IDC_LISTMAPPINGS` | — | — | — |
| — | PushButton | `IDC_BUTTONREMOVE` | Remove | — | — |

### IDD_SHEET_VSTSOUNDS

Window title: **(none: embedded pane/page)** · file `r434_3d8f203.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_STATIC` | Device: | — | — |
| — | ComboBox | `IDC_COMBODEVICE` | — | — | — |
| — | PushButton | `IDC_BUTTONSHOW_VSTSOUNDS` | Show... | — | — |
| — | Label | `IDC_STATIC` | Sound set: | — | — |
| — | ComboBox | `IDC_COMBOSOUNDSET` | — | — | — |
| — | CheckBox | `IDC_USEFPL` | Use manual sound set | — | unchecked |
| — | Label | `IDC_STATIC` | No. channels: | — | — |
| — | SpinBox | `IDC_SPINCHANNELS` | — | range 0–99 step 1 | value 0 |
| — | GroupBox | `IDC_SOUNDSETTINGS_GROUPBOX` | Sound Settings | — | — |
| Sound Settings | Label | `IDC_STATIC` | Channel: | — | — |
| Sound Settings | SpinBox | `IDC_SPINSETCHANNEL` | — | range 0–99 step 1 | value 0 |
| Sound Settings | Label | `IDC_STATIC` | Program name: | — | — |
| Sound Settings | ComboBox | `IDC_COMBOPROGRAM` | — | — | — |
| Sound Settings | CheckBox | `IDC_SEND_PROGRAM_CHANGE` | Send program change | — | unchecked |
| Sound Settings | Label | `IDC_PROGNUM_STATIC` | Program number: | — | — |
| Sound Settings | SpinBox | `IDC_PROGRAM_NUMBER_SPIN` | — | range 0–99 step 1 | value 0 |
| Sound Settings | CheckBox | `IDC_SEND_BANK_CHANGE` | Send bank change | — | unchecked |
| Sound Settings | SpinBox | `IDC_BANK_HIGH_SPIN` | — | range 0–99 step 1 | value 0 |
| Sound Settings | Label | `IDC_BANKHIGH_STATIC` | Bank high: | — | — |
| Sound Settings | Label | `IDC_BANKLOW_STATIC` | Bank low: | — | — |
| Sound Settings | SpinBox | `IDC_BANK_LOW_SPIN` | — | range 0–99 step 1 | value 0 |
| Sound Settings | Label | `IDC_STATIC` | Sound ID: | — | — |
| Sound Settings | LineEdit | `IDC_EDITSOUNDID_VSTSOUNDS` | — | — | — |
| Sound Settings | PushButton | `IDC_BUTTONSOUNDID` | ... | — | — |
| Sound Settings | CheckBox | `IDC_GM_DRUM_MAP` | General MIDI-compatible drum map | — | unchecked |
| Sound Settings | PushButton | `IDC_BUTTON_TEST_DEVICE2` | Test | — | — |
| Sound Settings | PushButton | `IDC_BUTTONAPPLY` | Apply | — | — |
| — | TableView | `IDC_TABLECHANNELS` | — | — | — |

### IDD_SOUNDSDIALOG

Window title: **(none: embedded pane/page)** · file `r283_3d2914b.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `—` | Staff: | — | — |
| — | Label | `—` | StaveName | — | — |
| — | ComboBox | `—` | — | — | — |
| — | PushButton | `—` | e | — | — |
| — | Label | `—` | Device: | — | — |
| — | ComboBox | `—` | — | — | — |
| — | Label | `—` | Sound: | — | — |
| — | ComboBox | `—` | — | — | — |
| — | PushButton | `—` | — | — | — |
| — | PushButton | `—` | Test | — | — |
| — | ComboBox | `—` | — | — | — |
| — | PushButton | `—` | e | — | — |
| — | Label | `—` | Kontakt Sound: | — | — |
| — | Label | `—` | Kontakt sound name | — | — |
| — | Label | `—` | Priority: | — | — |
| — | ComboBox | `—` | — | — | — |
| — | Label | `—` | Bank High: | — | — |
| — | LineEdit | `—` | — | — | — |
| — | SpinBox | `—` | — | range 0–99 step 1 | value 0 |
| — | Label | `—` | Bank Low: | — | — |
| — | LineEdit | `—` | — | — | — |
| — | SpinBox | `—` | — | range 0–99 step 1 | value 0 |
| — | Label | `—` | Program: | — | — |
| — | LineEdit | `—` | — | — | — |
| — | SpinBox | `—` | — | range 0–99 step 1 | value 0 |
| — | Label | `—` | Volume: | — | — |
| — | LineEdit | `—` | — | — | — |
| — | SpinBox | `—` | — | range 0–99 step 1 | value 0 |
| — | Label | `—` | Pan: | — | — |
| — | LineEdit | `—` | — | — | — |
| — | SpinBox | `—` | — | range 0–99 step 1 | value 0 |
| — | Label | `—` | Channel: | — | — |
| — | LineEdit | `—` | — | — | — |
| — | SpinBox | `—` | — | range 0–99 step 1 | value 0 |
| — | Label | `—` | Distance: | — | — |
| — | LineEdit | `—` | — | — | — |
| — | SpinBox | `—` | — | range 0–99 step 1 | value 0 |
| — | PushButton | `—` | Edit... | — | — |
| — | LineEdit | `—` | — | — | — |
| — | PushButton | `—` | Reset Sounds | — | — |
| — | PushButton | `—` | Click... | — | — |
| — | PushButton | `—` | Display... | — | — |

### IDD_TIMESETUP

Window title: **(none: embedded pane/page)** · file `r585_53d3f4e.txt` (exact). Opened from: Quick Start > New Score setup pane — Reference p.26.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `IDC_TIMESIG` | Time Signature | — | — |
| Time Signature | TimeSignatureListViewWidget | `timeSigListView` | — | — | — |
| Time Signature | PushButton | `otherButton` | Other... | — | — |
| — | GroupBox | `IDC_CUSTOMPICKUP` | Pick-up (Upbeat) Bar | — | — |
| Pick-up (Upbeat) Bar | CheckBox | `ITS_CREATE_UPBEATBAR` | Start with bar of length: | — | unchecked |
| Pick-up (Upbeat) Bar | SrComboWidget | `ITS_UPBEATBAR_LENGTH` | — | — | — |
| — | GroupBox | `IDC_CUSTOMTEMPO` | Tempo | — | — |
| Tempo | Label | `IDS_TEMPOSTRING` | Tempo text: | — | — |
| Tempo | ComboBox | `tempoTextStyles` | — | — | — |
| Tempo | CheckBox | `ITS_CREATE_METRONOME` | Metronome mark | — | unchecked |
| Tempo | SrComboWidget | `IDC_METRONOMENOTE` | — | — | — |
| Tempo | Label | `IDS_EQUALS` | = | — | — |
| Tempo | LineEdit | `IDC_METRONOMENUMBER` | — | — | — |

### IDD_TIMING_TRANSFORM_PAGE

Window title: **(none: embedded pane/page)** · file `r385_3d71623.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | RadioButton | `IDC_TIMING_NO_EFFECT` | Leave unchanged | — | unchecked |
| — | RadioButton | `IDC_TIMING_SCALE_LIVE_DURATIONS` | Scale live durations | — | unchecked |
| — | LineEdit | `IDC_TIMING_SCALE_LIVE_DURATIONS_VALUE` | — | — | — |
| — | Label | `IDC_STATIC` | % | — | — |
| — | RadioButton | `IDC_TIMING_SCALE_NOTATED_DURATIONS` | Set live durations | — | unchecked |
| — | LineEdit | `IDC_TIMING_SCALE_NOTATED_DURATIONS_VALUE` | — | — | — |
| — | Label | `IDC_STATIC` | % of the notated duration | — | — |
| — | RadioButton | `IDC_TIMING_SET_DURATIONS` | Constant live durations | — | unchecked |
| — | LineEdit | `IDC_TIMING_SET_DURATIONS_VALUE_2` | — | — | — |
| — | Label | `IDC_STATIC` | ticks | — | — |
| — | RadioButton | `IDC_TIMING_MOVE_EARLIER` | Move earlier | — | unchecked |
| — | LineEdit | `IDC_TIMING_MOVE_EARLIER_VALUE_2` | — | — | — |
| — | Label | `IDC_STATIC` | ticks | — | — |
| — | RadioButton | `IDC_TIMING_MOVE_LATER` | Move later | — | unchecked |
| — | LineEdit | `IDC_TIMING_MOVE_LATER_VALUE` | — | — | — |
| — | Label | `IDC_STATIC` | ticks | — | — |
| — | RadioButton | `IDC_TIMING_SCALE_STARTS` | Scale start positions relative to notation | — | unchecked |
| — | Label | `IDC_STATIC` | Scale by | — | — |
| — | LineEdit | `IDC_TIMING_SCALE_STARTS_VALUE` | — | — | — |
| — | Label | `IDC_STATIC` | % | — | — |
| — | CheckBox | `IDC_TIMING_KEEP_DURATION_CONSTANT` | Keep duration constant | — | unchecked |
| — | Label | `IDC_STATIC` | 256 ticks = 1 quarter (crotchet) | — | — |

### IDD_VELOCITY_TRANSFORM_PAGE

Window title: **(none: embedded pane/page)** · file `r383_3d706fd.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | RadioButton | `IDC_VELOCITY_NO_EFFECT` | Leave unchanged | — | unchecked |
| — | RadioButton | `IDC_VELOCITY_FIXED` | Constant velocity | — | unchecked |
| — | RadioButton | `IDC_VELOCITY_ADD` | Louder | — | unchecked |
| — | RadioButton | `IDC_VELOCITY_SUBTRACT` | Softer | — | unchecked |
| — | Label | `IDC_STATIC_9` | Add | — | — |
| — | LineEdit | `IDC_VELOCITY_ADD_VALUE` | — | — | — |
| — | Label | `IDC_STATIC_4` | Subtract | — | — |
| — | LineEdit | `IDC_VELOCITY_SUBTRACT_VALUE` | — | — | — |
| — | RadioButton | `IDC_VELOCITY_CURVE` | Crescendo / diminuendo | — | unchecked |
| — | Label | `IDC_STATIC_8` | Start at: | — | — |
| — | RadioButton | `IDC_VELOCITY_CURVE_INITIAL_FIXED` | — | — | unchecked |
| — | LineEdit | `IDC_VELOCITY_CURVE_INITIAL_FIXED_VALUE` | — | — | — |
| — | Label | `IDC_STATIC_6` | (0-127) | — | — |
| — | Label | `IDC_STATIC_2` | End at: | — | — |
| — | RadioButton | `IDC_VELOCITY_CURVE_FINAL_FIXED` | — | — | unchecked |
| — | LineEdit | `IDC_VELOCITY_CURVE_FINAL_FIXED_VALUE` | — | — | — |
| — | Label | `IDC_STATIC_10` | (0-127) | — | — |
| — | Label | `IDC_STATIC_11` | Minimum velocity: | — | — |
| — | RadioButton | `IDC_VELOCITY_SCALE_DYNAMIC_RANGE` | Scale dynamic range | — | unchecked |
| — | Label | `IDC_STATIC_3` | Maximum velocity: | — | — |
| — | LineEdit | `IDC_VELOCITY_FIXED_VALUE` | — | — | — |
| — | Label | `IDC_STATIC_7` | (0-127) | — | — |
| — | LineEdit | `IDC_VELOCITY_MIN` | — | — | — |
| — | Label | `IDC_STATIC` | (0-127) | — | — |
| — | Label | `IDC_VELOCITY_MINIMUM_READOUT` | blah | — | — |
| — | LineEdit | `IDC_VELOCITY_MAX` | — | — | — |
| — | Label | `IDC_STATIC_5` | (0-127) | — | — |
| — | Label | `IDC_VELOCITY_MAXIMUM_READOUT` | blorp | — | — |
| — | RadioButton | `IDC_VELOCITY_CURVE_INITIAL_FIRST_NOTE` | First note's live velocity | — | unchecked |
| — | RadioButton | `IDC_VELOCITY_CURVE_FINAL_LAST_NOTE` | Last note's live velocity | — | unchecked |

### IDD_VIRTUALPARTAPPDOCSETUPDIALOG

Window title: **(none: embedded pane/page)** · file `r424_3d889b2.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `IDC_VPA_PAGEANDSTAFFSIZE_SEPARATOR` | Page and Staff Size | — | — |
| Page and Staff Size | Label | `IDC_VPA_DOCSETUP_PAGESIZE` | Page size: | — | — |
| Page and Staff Size | RadioButton | `IDC_VPA_DOCSETUP_SAMEPAGESIZE` | Same as score | — | unchecked |
| Page and Staff Size | RadioButton | `IDC_VPA_DOCSETUP_DIFFPAGESIZERADIO` | — | — | unchecked |
| Page and Staff Size | ComboBox | `IDC_VPA_DOCSETUP_DIFFPAGESIZECOMBO` | — | — | — |
| Page and Staff Size | RadioButton | `IDC_VPA_DOCSETUP_PORTRAIT` | Portrait | — | unchecked |
| Page and Staff Size | RadioButton | `IDC_VPA_DOCSETUP_LANDSCAPE` | Landscape | — | unchecked |
| Page and Staff Size | Label | `IDC_VPA_DOCSETUP_STAFFSIZE` | Staff size: | — | — |
| Page and Staff Size | RadioButton | `IDC_VPA_DOCSETUP_SAMESTAFFSIZE` | Same as score | — | unchecked |
| Page and Staff Size | RadioButton | `IDC_VPA_DOCSETUP_STAFFSIZEMM_RADIO` | — | — | unchecked |
| Page and Staff Size | LineEdit | `IDC_VPA_DOCSETUP_STAFFSIZEMM_EDIT` | — | — | — |
| Page and Staff Size | Label | `IDC_VPA_DOCSETUP_STAFFSIZEMM_STATIC` | mm | — | — |
| Page and Staff Size | RadioButton | `IDC_VPA_DOCSETUP_STAFFSIZEINCHES_RADIO` | — | — | unchecked |
| Page and Staff Size | LineEdit | `IDC_VPA_DOCSETUP_STAFFSIZEINCHES_EDIT` | — | — | — |
| Page and Staff Size | Label | `IDC_VPA_DOCSETUP_STAFFSIZEINCHES_STATIC` | inches | — | — |
| Page and Staff Size | PushButton | `IDC_VPA_DOCSETUP_MARGINS` | Margins... | — | — |
| Page and Staff Size | PushButton | `IDC_VPA_DOCSETUP_PAGESETUP` | Page Setup... | — | — |

### IDD_VIRTUALPARTAPPHOUSESTYLEDIALOG

Window title: **(none: embedded pane/page)** · file `r429_3d8be4c.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `IDC_VPA_HOUSESTYLE_INSTNAME_SEPARATOR` | Instrument Names | — | — |
| Instrument Names | Label | `IDC_VPA_HOUSESTYLE_SHOWINSTNAMES` | Show instrument names as headers on: | — | — |
| Instrument Names | CheckBox | `IDC_VPA_HOUSESTYLE_FIRSTPAGE` | First page | — | unchecked |
| Instrument Names | CheckBox | `IDC_VPA_HOUSESTYLE_SUBPAGES` | Subsequent pages | — | unchecked |
| — | GroupBox | `IDC_VPA_HOUSESTYLE_TEXT_SEPARATOR` | Text | — | — |
| Text | Label | `IDC_VPA_HOUSESTYLE_SHOWTIMECODE_LABEL` | Display timecode: | — | — |
| Text | ComboBox | `IDC_VPA_HOUSESTYLE_TIMECODE_COMBO` | — | — | — |
| Text | CheckBox | `IDC_VPA_HOUSESTYLE_SHOWHITPOINTS` | Show hit points | — | unchecked |
| Text | Label | `IDC_VPA_HOUSESTYLE_TIMESIGSIZE_LABEL` | Time signature size: | — | — |
| Text | ComboBox | `IDC_VPA_HOUSESTYLE_TIMESIG_COMBO` | — | — | — |
| Text | Label | `IDC_VPA_HOUSESTYLE_EDITTEXTSTYLES_STATIC` | To change the size of text in all your parts, set the Parts size in the Edit Text Styles dialog. | — | — |
| Text | PushButton | `IDC_VPA_HOUSESTYLE_EDITTEXTSTYLES_BUTTON` | Edit Text Styles... | — | — |
| — | GroupBox | `IDC_VPA_HOUSESTYLE_IMPORT_SEPARATOR` | Import House Style | — | — |
| Import House Style | Label | `IDC_VPA_HOUSESTYLE_EDITTEXTSTYLES_IMPORTSTATIC` | Importing a house style overrides all the existing values in this dialog, unless you only choose to import the Note Spacing Rule. | — | — |
| Import House Style | PushButton | `IDC_VPA_HOUSESTYLE_CHOOSEBUTTON` | Import House Style... | — | — |
| — | GroupBox | `IDC_VPA_HOUSESTYLE_OTHEROBJ_SEPARATOR` | Other Objects | — | — |
| Other Objects | CheckBox | `IDC_VPA_HOUSESTYLE_OMITCLEFS` | Omit clef changes | — | unchecked |
| Other Objects | RadioButton | `IDC_VPA_HOUSESTYLE_OMITCLEFS_TRANSPINSTS` | If score and part have different clefs | — | unchecked |
| Other Objects | RadioButton | `IDC_VPA_HOUSESTYLE_OMITCLEFS_ANY` | Always | — | unchecked |
| Other Objects | CheckBox | `IDC_VPA_HOUSESTYLE_OMITSTAFFTYPES` | Omit 'No instrument (hidden)' instrument changes | — | unchecked |
| — | GroupBox | `IDC_VPA_HOUSESTYLE_BARNUM_SEPARATOR` | Bar Numbers | — | — |
| Bar Numbers | RadioButton | `IDC_EVERY_SYSTEM` | Every system | — | unchecked |
| Bar Numbers | RadioButton | `IDC_EVERY_N_BARS` | Every | — | unchecked |
| Bar Numbers | ComboBox | `IDC_EVERY_N_BARS_COMBO` | — | — | — |
| Bar Numbers | Label | `IDS_EVERY_N_BARS` | bars | — | — |
| Bar Numbers | RadioButton | `IDC_NO_BAR_NUMBERS` | No bar number | — | unchecked |
| Bar Numbers | CheckBox | `IDC_OMIT_BAR_NUMBERS_AT_REHEARSAL_MARKS` | Omit at rehearsal marks | — | unchecked |
| Bar Numbers | CheckBox | `IDC_VPA_HOUSESTYLE_CENTERBARNUMS` | Center in the bar | — | unchecked |
| Bar Numbers | Label | `IDC_VPA_HOUSESTYLE_BARNUMFREQ_LABEL` | Bar number frequency: | — | — |
| Bar Numbers | Label | `IDC_VPA_HOUSESTYLE_BARNUMTEXTSTYLE_LABEL` | Bar number text style: | — | — |
| Bar Numbers | ComboBox | `IDC_VPA_HOUSESTYLE_BARNUMTEXTSTYLE_COMBO` | — | — | — |

### IDD_VIRTUALPARTAPPLAYOUTDIALOG

Window title: **(none: embedded pane/page)** · file `r426_3d899ad.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `IDC_VPA_AUTOLAYOUT_SEPARATOR` | Auto Breaks | — | — |
| Auto Breaks | Label | `IDC_VPA_LAYOUT_AUTOLAYOUTSTATIC` | This is the same as Auto Breaks in the Layout menu, but lets you change several parts at once. | — | — |
| Auto Breaks | PushButton | `IDC_VPA_LAYOUT_AUTOLAYOUTBUTTON` | Auto Breaks... | — | — |
| — | GroupBox | `IDC_VPA_BREAKS_SEPARATOR` | Breaks | — | — |
| Breaks | Label | `IDC_VPA_LAYOUT_BREAKSSTATIC` | Breaks in the score can be kept in the part. | — | — |
| Breaks | CheckBox | `IDC_KEEPOTHERSPECIALPAGEBREAKS` | Keep other special page breaks | — | unchecked |
| Breaks | CheckBox | `IDC_VPA_LAYOUT_KEEPPAGEBREAKS` | Keep page breaks | — | unchecked |
| Breaks | RadioButton | `IDC_TURNINTOSYSTEMBREAKS` | system breaks | — | unchecked |
| Breaks | RadioButton | `IDC_TURNINTOPAGEBREAKS` | page breaks | — | unchecked |
| Breaks | CheckBox | `IDC_TURNSPECIALPAGEBREAKSINTO` | but turn into: | — | unchecked |
| Breaks | CheckBox | `IDC_VPA_LAYOUT_KEEPSYSBREAKS` | Keep system breaks | — | unchecked |
| Breaks | CheckBox | `IDC_VPA_LAYOUT_KEEPOTHERBREAKS` | Keep other breaks | — | unchecked |
| Breaks | CheckBox | `IDC_VPA_LAYOUT_KEEPGAPS` | Keep gaps before codas (that have split multirests) | — | unchecked |
| Breaks | CheckBox | `IDC_VPA_LAYOUT_TURNTOSYSBREAKS` | but turn into system breaks | — | unchecked |
| Breaks | CheckBox | `IDC_KEEPTITLEPAGES` | Keep title pages | — | unchecked |
| — | GroupBox | `IDC_VPA_STAVES_SEPARATOR` | Staves | — | — |
| Staves | Label | `IDC_VPA_LAYOUT_INDENTSYS_STATIC` | Indent first system by | — | — |
| Staves | LineEdit | `IDC_VPA_LAYOUT_INDENTSYS_EDIT` | — | — | — |
| Staves | Label | `IDC_VPA_LAYOUT_INDENTSYS_SPACES` | spaces | — | — |
| Staves | Label | `IDC_VPA_LAYOUT_JUSTIFY_STATIC` | Justify staves when page is | — | — |
| Staves | LineEdit | `IDC_VPA_LAYOUT_JUSTIFY_EDIT` | — | — | — |
| Staves | Label | `IDC_VPA_LAYOUT_JUSTIFY_FULL` | % full | — | — |
| Staves | Label | `ID_STATIC_263` | Distance between systems: | — | — |
| Staves | LineEdit | `IDC_VPA_LAYOUT_DEFAULTSYSTEMGAP_EDIT` | — | — | — |
| Staves | Label | `IDC_VPA_LAYOUT_LOWERSYS_SPACES2` | spaces | — | — |
| — | GroupBox | `IDC_VPA_MULTIRESTS_SEPARATOR` | Multirests | — | — |
| Multirests | Label | `IDC_VPA_LAYOUT_MULTIRESTS_LABEL` | Appearance: | — | — |
| Multirests | ListWidget | `IDC_VPA_LAYOUT_MULTIRESTS_LISTBOX` | — | — | — |
| Multirests | CheckBox | `IDC_VPA_LAYOUT_SINGLEMULTIRESTS` | Show '1' above bar rests | — | unchecked |
| — | GroupBox | `IDC_STATIC_PNC` | Page Numbers | — | — |
| Page Numbers | CheckBox | `IDC_USE_SCORE_TITLE_PNC` | Keep page number changes from title pages from score | — | unchecked |
| Page Numbers | CheckBox | `IDC_USE_SCORE_OTHER_PNC` | Keep other page number changes from score | — | unchecked |
| Page Numbers | Label | `IDC_STATIC_FIRST_PNC` | First page number: | — | — |
| Page Numbers | LineEdit | `IDC_FIRST_PAGE_NUMBER` | — | — | — |
| Page Numbers | CheckBox | `IDC_HIDE_DEFAULT_PAGE_NUMBERS` | Hide default page numbers in part | — | unchecked |

### IDD_WORKSHEET_PAGE_EXERCISE_DETAILS

Window title: **(none: embedded pane/page)** · file `r485_3daf549.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `IDC_CUSTOM3` | Exercise Information | — | — |
| Exercise Information | Label | `IDC_WORKSHEET_PAGE_EXERCISE_CHOSEN_ACTIVITY_LABEL` | Chosen activity: | — | — |
| Exercise Information | PlainTextEdit | `IDC_WORKSHEET_PAGE_EXERCISE_CHOSEN_ACTIVITY_EDIT` | — | — | — |
| Exercise Information | Label | `IDC_WORKSHEET_PAGE_EXERCISE_STATIC_NAME` | Name: | — | — |
| Exercise Information | LineEdit | `IDC_WORKSHEET_PAGE_EXERCISE_EDIT_NAME` | — | — | — |
| Exercise Information | Label | `IDC_WORKSHEET_PAGE_EXERCISE_STATIC_DESCR` | Description: | — | — |
| Exercise Information | PlainTextEdit | `IDC_WORKSHEET_PAGE_EXERCISE_EDIT_DESCR` | — | — | — |
| Exercise Information | Label | `IDC_WORKSHEET_PAGE_EXERCISE_STATIC_DIFF` | Curriculum level: | — | — |
| Exercise Information | LineEdit | `IDC_WORKSHEET_PAGE_EXERCISE_EDIT_DIFF` | — | — | — |
| Exercise Information | Label | `IDC_WORKSHEET_PAGE_EXERCISE_STATIC_SIZE` | Size of group: | — | — |
| Exercise Information | LineEdit | `IDC_WORKSHEET_PAGE_EXERCISE_EDIT_SIZE` | — | — | — |
| — | GroupBox | `IDC_CUSTOM4` | Options | — | — |
| Options | Label | `IDC_WORKSHEET_PAGE_EXERCISE_STATIC_REPS` | Repeat | — | — |
| Options | ComboBox | `IDC_WORKSHEET_PAGE_EXERCISE_COMBO_REPS` | — | — | — |
| Options | Label | `IDC_WORKSHEET_PAGE_EXERCISE_NOREPS_STATIC` | times, going | — | — |
| Options | ComboBox | `IDC_WORKSHEET_PAGE_EXERCISE_TRANSPOSE_DIRECTION_COMBO` | — | — | — |
| Options | RadioButton | `IDC_WORKSHEET_PAGE_EXERCISE_RADIO_CHROM` | Chromatically | — | unchecked |
| Options | RadioButton | `IDC_WORKSHEET_PAGE_EXERCISE_RADIO_MAJOR` | A major scale | — | unchecked |
| Options | RadioButton | `IDC_WORKSHEET_PAGE_EXERCISE_RADIO_FIFTHS` | Round a circle of fifths | — | unchecked |
| Options | CheckBox | `IDC_WORKSHEET_PAGE_EXERCISE_CHANGEKEY` | Change key signature each time | — | unchecked |
| Options | RadioButton | `IDC_WORKSHEET_PAGE_EXERCISE_RADIO_SHARPS` | Prefer sharp keys | — | unchecked |
| Options | RadioButton | `IDC_WORKSHEET_PAGE_EXERCISE_RADIO_FLATS` | Prefer flat keys | — | unchecked |
| — | ListWidget | `IDC_WORKSHEET_PAGE_EXERCISE_LIST` | — | — | — |

### IDD_WORKSHEET_PAGE_NARROW_SEARCH

Window title: **(none: embedded pane/page)** · file `r481_3dacfb7.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | ListWidget | `IDC_WORKSHEET_PAGE_NARROW_SEARCH_LIST` | — | — | — |
| — | Label | `IDC_WORKSHEET_PAGE_NARROW_SEARCH_STATIC` | — | — | — |
| — | Label | `IDC_WORKSHEET_PAGE_NARROW_SEARCH_CATEGORY_PATH` | — | — | — |
| — | Label | `IDC_STATIC` | Type of material: | — | — |
| — | PlainTextEdit | `IDC_WORKSHEET_PAGE_NARROW_SEARCH_CRITERIA_TEXT` | — | — | — |
| — | PushButton | `IDC_WORKSHEET_WIZARD_CHANGE_SELECTION_CRITERIA_BUTTON` | Change Type of Material... | — | — |

### IDD_WORKSHEET_PAGE_PREVIEW

Window title: **(none: embedded pane/page)** · file `r487_3db03fc.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_STATIC` | Student sheet: | — | — |
| — | Label | `IDC_WORKSHEET_WIZARD_PREVIEW_ANSWER_TEXT` | Answer sheet: | — | — |

### IDD_WORKSHEET_PAGE_SEARCH_CRITERIA

Window title: **(none: embedded pane/page)** · file `r480_3dac606.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `IDC_CUSTOM1` | Type of Material | — | — |
| Type of Material | Label | `IDC_WORKSHEET_PAGE_SELECTION_CRITERIA_SIZE_STATIC` | Size of group: | — | — |
| Type of Material | RadioButton | `IDC_WORKSHEET_PAGE_SELECTION_CRITERIA_SIZE_NOPREF` | Any | — | unchecked |
| Type of Material | RadioButton | `IDC_WORKSHEET_PAGE_SELECTION_CRITERIA_SIZE_ATLEASTONE` | Materials for: | — | unchecked |
| Type of Material | CheckBox | `IDC_WORKSHEET_PAGE_SELECTION_CRITERIA_INDIVIDUAL_CHECK` | Individuals | — | unchecked |
| Type of Material | CheckBox | `IDC_WORKSHEET_PAGE_SELECTION_CRITERIA_LIMITEDGROUP_CHECK` | Small groups | — | unchecked |
| Type of Material | CheckBox | `IDC_WORKSHEET_PAGE_SELECTION_CRITERIA_ANYSIZEGROUP_CHECK` | Groups of any size | — | unchecked |
| Type of Material | Label | `IDC_WORKSHEET_PAGE_SELECTION_CRITERIA_COMPLETED_STATIC` | How to use: | — | — |
| Type of Material | RadioButton | `IDC_WORKSHEET_PAGE_SELECTION_CRITERIA_COMPLETE_NOPREFERENCE` | Any | — | unchecked |
| Type of Material | RadioButton | `IDC_WORKSHEET_PAGE_SELECTION_CRITERIA_COMPLETE_ATLEASTONE` | Can be completed: | — | unchecked |
| Type of Material | CheckBox | `IDC_WORKSHEET_PAGE_SELECTION_CRITERIA_ONPAPER_CHECK` | On paper | — | unchecked |
| Type of Material | CheckBox | `IDC_WORKSHEET_PAGE_SELECTION_CRITERIA_ATCOMPUTER_CHECK` | At the computer | — | unchecked |
| Type of Material | CheckBox | `IDC_WORKSHEET_PAGE_SELECTION_CRITERIA_PERFORMANCE_CHECK` | By performing | — | unchecked |
| — | GroupBox | `IDC_CUSTOM5` | Or Specific Worksheet | — | — |
| Or Specific Worksheet | CheckBox | `IDC_WORKSHEET_PAGE_SELECTION_CRITERIA_SELECTBYFILENAME_CHECK` | Find by filename | — | unchecked |
| Or Specific Worksheet | Label | `IDC_WORKSHEET_PAGE_SELECTION_CRITERIA_FILENAME_STATIC` | Enter exact filename (from bottom right of page): | — | — |
| Or Specific Worksheet | LineEdit | `IDC_WORKSHEET_PAGE_SELECTION_CRITERIA_FILENAME_EDIT` | — | — | — |

### IDD_WORKSHEET_PAGE_TEMPLATE

Window title: **(none: embedded pane/page)** · file `r478_3dab4e6.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | ListWidget | `IDC_WORKSHEET_PAGE_TEMPLATE_LIST` | — | — | — |
| — | Label | `IDC_WORKSHEET_PAGE_TEMPLATE_ORIENT_STATIC` | Orientation: | — | — |
| — | RadioButton | `IDC_WORKSHEET_PAGE_TEMPLATE_ORIENT_PORTRAIT` | Portrait | — | unchecked |
| — | RadioButton | `IDC_WORKSHEET_PAGE_TEMPLATE_ORIENT_LANDSCAPE` | Landscape | — | unchecked |
| — | Label | `IDC_WORKSHEET_PAGE_TEMPLATE_HOUSESTYLE_STATIC` | House style: | — | — |
| — | ComboBox | `IDC_WORKSHEET_PAGE_TEMPLATE_HOUSESTYLE_COMBO` | — | — | — |

### IDD_WORKSHEET_PAGE_TYPE_DOCSETUP

Window title: **(none: embedded pane/page)** · file `r479_3dabc1a.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `IDC_WORKSHEET_DOCSETUP_CREATESEPARATOR` | Type of Material | — | — |
| Type of Material | Label | `IDC_WORKSHEET_PAGE_TYPE_CREATE_STATIC` | What do you want to create? | — | — |
| Type of Material | RadioButton | `IDC_WORKSHEET_PAGE_TYPE_MUSIC_ACTIVITY` | Teaching and learning materials | — | unchecked |
| Type of Material | Label | `IDC_WORKSHEET_PAGE_TYPE_MUSIC_ACTIVITY_STATIC` | Create over 1700 different worksheets, exercises, projects, songs, posters and other resources. | — | — |
| Type of Material | RadioButton | `IDC_WORKSHEET_PAGE_TYPE_BLANK` | Template | — | unchecked |
| Type of Material | Label | `IDC_WORKSHEET_PAGE_TYPE_BLANK_STATIC` | Choose a ready-made empty template to create your own teaching materials from. | — | — |
| — | GroupBox | `IDC_WORKSHEET_DOCSETUP_PAGESIZESEPARATOR` | Page Size | — | — |
| Page Size | ComboBox | `IDC_WORKSHEET_PAGE_DOCSETUP_PAGESIZE_COMBO` | — | — | — |
| — | GroupBox | `IDC_WORKSHEET_DOCSETUP_HEADERSFOOTERS` | Add to Worksheet | — | — |
| Add to Worksheet | Label | `IDC_WORKSHEET_PAGE_DOCSETUP_HEADER_STATIC` | On student's sheet: | — | — |
| Add to Worksheet | CheckBox | `IDC_WORKSHEET_PAGE_DOCSETUP_HEADER_DATE_CHECK_STUDENT` | Today's date | — | unchecked |
| Add to Worksheet | CheckBox | `IDC_WORKSHEET_PAGE_DOCSETUP_HEADER_NAME_CHECK` | Spaces for student's name and class | — | unchecked |
| Add to Worksheet | Label | `IDC_WORKSHEET_PAGE_DOCSETUP_HEADER_TEACHERONLY` | On answer sheet: | — | — |
| Add to Worksheet | CheckBox | `IDC_WORKSHEET_PAGE_DOCSETUP_HEADER_DATE_CHECK_TEACHER` | Today's date | — | unchecked |
| Add to Worksheet | CheckBox | `IDC_WORKSHEET_PAGE_DOCSETUP_HEADER_HOWTOCOMPLETE_CHECK` | How to complete | — | unchecked |
| Add to Worksheet | CheckBox | `IDC_WORKSHEET_PAGE_DOCSETUP_HEADER_TEACHER_INVOLVED_CHECK` | Teacher involvement | — | unchecked |
| Add to Worksheet | CheckBox | `IDC_WORKSHEET_PAGE_DOCSETUP_HEADER_GROUP_SIZE` | Group size | — | unchecked |
| Add to Worksheet | CheckBox | `IDC_WORKSHEET_PAGE_DOCSETUP_HEADER_DIFF_CHECK` | Curriculum levels | — | unchecked |

### IDD_WORKSHEET_PAGE_WORKSHEET_DETAILS

Window title: **(none: embedded pane/page)** · file `r483_3dae060.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | ListWidget | `IDC_WORKSHEET_PAGE_WORKSHEET_DETAILS_LIST` | — | — | — |
| — | Label | `IDC_WORKSHEET_PAGE_WORKSHEET_DETAILS_NAME_STATIC` | Name: | — | — |
| — | LineEdit | `IDC_WORKSHEET_PAGE_WORKSHEET_DETAILS_NAME_EDIT` | — | — | — |
| — | Label | `IDC_WORKSHEET_PAGE_WORKSHEET_DETAILS_ACTIVITY_CHOSEN_LABEL2` | Category: | — | — |
| — | PlainTextEdit | `IDC_WORKSHEET_PAGE_WORKSHEET_DETAILS_ACTIVITY_CHOSEN_EDIT` | — | — | — |
| — | Label | `IDC_WORKSHEET_PAGE_WORKSHEET_DETAILS_DESCR_STATIC` | Description: | — | — |
| — | PlainTextEdit | `IDC_WORKSHEET_PAGE_WORKSHEET_DETAILS_DESCR_EDIT` | — | — | — |
| — | Label | `IDC_WORKSHEET_PAGE_WORKSHEET_DETAILS_SIZE_STATIC` | Size of group: | — | — |
| — | LineEdit | `IDC_WORKSHEET_PAGE_WORKSHEET_DETAILS_SIZE_EDIT` | — | — | — |
| — | Label | `IDC_WORKSHEET_PAGE_WORKSHEET_DETAILS_COMPLETED_STATIC` | Can be completed: | — | — |
| — | LineEdit | `IDC_WORKSHEET_PAGE_WORKSHEET_DETAILS_COMPLETED_EDIT` | — | — | — |
| — | Label | `IDC_WORKSHEET_PAGE_WORKSHEET_DETAILS_INVOLVEMENT_STATIC` | Teacher involvement: | — | — |
| — | LineEdit | `IDC_WORKSHEET_PAGE_WORKSHEET_DETAILS_INVOLVEMENT_EDIT` | — | — | — |
| — | Label | `IDC_WORKSHEET_PAGE_WORKSHEET_DETAILS_DIFF_STATIC` | Curriculum level: | — | — |
| — | LineEdit | `IDC_WORKSHEET_PAGE_WORKSHEET_DETAILS_DIFF_EDIT` | — | — | — |
| — | Label | `IDC_WORKSHEET_PAGE_WORKSHEET_DETAILS_NUM_QUESTIONS_STATIC` | Number of questions: | — | — |
| — | ComboBox | `IDC_WORKSHEET_PAGE_WORKSHEET_DETAILS_NUM_QUESTIONS_COMBO` | — | — | — |
| — | CheckBox | `IDC_WORKSHEET_PAGE_WORKSHEET_DETAILS_SOURCEBOX_CHECK` | Include box of possible answers | — | unchecked |
| — | CheckBox | `IDC_WORKSHEET_PAGE_WORKSHEET_DETAILS_ANSWERKEY_CHECK` | Create answer sheet too | — | unchecked |

### ideasOrganiserWindow

Window title: **Ideas** · file `r405_3d7f4d2.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `filterLabel` | Filter: | — | — |
| — | ComboBox | `filterCombo` | — | — | — |
| — | RadioButton | `showScoreIdeas` | Score | — | — |
| — | RadioButton | `showLibraryIdeas` | Library | — | — |
| — | RadioButton | `showAllIdeas` | All | — | — |
| — | TableView | `ideasTableView` | — | — | — |
| — | Label | `scrollAreaWidgetContents` | — | — | — |
| — | ToolButton | `captureIdea` | Capture | — | — |
| — | ToolButton | `copyIdea` | Copy | — | — |
| — | ToolButton | `pasteIdea` | Paste | — | — |
| — | ToolButton | `editIdea` | Edit | — | — |
| — | ToolButton | `editIdeaInfo` | Edit Info | — | — |
| — | ToolButton | `addToScore` | Add to Score | — | — |
| — | ToolButton | `addToLibrary` | Add to Library | — | — |
| — | ToolButton | `deleteIdea` | Delete | — | — |
| — | ToolButton | `importIdeas` | Import | — | — |
| — | ToolButton | `exportIdeas` | Export | — | — |
| — | ToolButton | `compactView` | Compact View | — | — |

### IDD_IDEASLISTDIALOG

Window title: **Ideas (temporary GUI)** · file `r521_3dc2329.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `—` | — | — | — |
| — | Label | `—` | Filter | — | — |
| — | LineEdit | `—` | — | — | — |
| — | Label | `—` | Ideas | — | — |
| — | Label | `—` | Keywords | — | — |
| — | TableView | `—` | — | — | — |
| — | TableView | `—` | — | — | — |
| — | ListWidget | `—` | — | — | — |
| — | CheckBox | `—` | Graphical preview | — | unchecked |
| — | PushButton | `—` | Edit | — | — |
| — | PushButton | `—` | Copy to Clipboard | — | — |
| — | DialogButtonBox | `—` | — | — | — |
| — | PushButton | `—` | OK | — | — |
| — | PushButton | `—` | Cancel | — | — |

### IDD_IMPORT_CHORD_LIBRARY_DIALOG

Window title: **Import Chord Library** · file `r445_3d95bf5.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_IMPORT_FROM_STATIC` | You can either choose to import a chord library from a previous version that Sibelius has found automatically, or choose to import a specific chord library file. | — | — |
| — | RadioButton | `IDC_PREVIOUS_VERSION_RADIO` | Choose a chord diagram library from a previous version: | — | unchecked |
| — | ListWidget | `IDC_PREVIOUS_LISTBOX` | — | — | — |
| — | RadioButton | `IDC_SPECIFIC_PREVIOUS_RADIO` | Specify the location of a chord diagram library from a previous version (.scl): | — | unchecked |
| — | LineEdit | `IDC_PREVIOUS_LOCATION_EDIT` | — | — | — |
| — | PushButton | `IDC_PREVIOUS_BROWSE_BUTTON` | Browse... | — | — |
| — | RadioButton | `IDC_SPECIFIC_CURRENT_RADIO` | Specify the location of a Sibelius 6 chord symbol library (.xml): | — | unchecked |
| — | LineEdit | `IDC_CURRENT_LOCATION_EDIT` | — | — | — |
| — | PushButton | `IDC_CURRENT_BROWSE_BUTTON` | Browse... | — | — |
| — | GroupBox | `IDC_SCL_OPTIONS_GROUPBOX` | Sibelius 3, 4 and 5 Chord Diagram Libraries | — | — |
| Sibelius 3, 4 and 5 Chord Diagram Libraries | Label | `IDC_SCL_OPTIONS_STATIC` | Chord diagrams in the library will be merged into your current library. | — | — |
| Sibelius 3, 4 and 5 Chord Diagram Libraries | Label | `IDC_SCL_OPTIONS_STATIC2` | Choosing 'Identify chords by names or pitches' is recommended, particularly if you created any chord diagrams using a specific chord type, but changed the diagram's appearance or chord symbol to look like a chord of another type. | — | — |
| Sibelius 3, 4 and 5 Chord Diagram Libraries | RadioButton | `IDC_IDENTIFY_CHORDS_RADIO` | Identify chords by name or pitches | — | unchecked |
| Sibelius 3, 4 and 5 Chord Diagram Libraries | RadioButton | `IDC_USE_LEGACY_ID_RADIO` | Use legacy chord types | — | unchecked |
| — | GroupBox | `IDC_XML_OPTIONS_GROUPBOX` | Sibelius 6 Chord Symbol Libraries | — | — |
| Sibelius 6 Chord Symbol Libraries | CheckBox | `IDC_IMPORT_PLAIN_TEXT_OVERRIDES_CHECKBOX` | Import custom 'Text input names' | — | unchecked |
| Sibelius 6 Chord Symbol Libraries | RadioButton | `IDC_REPLACE_PLAIN_TEXT_OVERRIDES_RADIO` | Replace existing input names | — | unchecked |
| Sibelius 6 Chord Symbol Libraries | RadioButton | `IDC_KEEP_PLAIN_TEXT_OVERRIDES_RADIO` | Keep my existing input names | — | unchecked |
| Sibelius 6 Chord Symbol Libraries | CheckBox | `IDC_IMPORT_SUFFIX_OVERRIDES_CHECKBOX` | Import custom chord symbol suffixes | — | unchecked |
| Sibelius 6 Chord Symbol Libraries | CheckBox | `IDC_IMPORT_CHORD_DIAGRAMS_CHECKBOX` | Import custom guitar chord diagrams | — | unchecked |
| Sibelius 6 Chord Symbol Libraries | RadioButton | `IDC_COPY_PREFERRED_DIAGRAMS_RADIO` | Replace preferred diagrams | — | unchecked |
| Sibelius 6 Chord Symbol Libraries | RadioButton | `IDC_KEEP_PREFERRED_DIAGRAMS_RADIO` | Keep my preferred diagrams | — | unchecked |
| Sibelius 6 Chord Symbol Libraries | CheckBox | `IDC_IMPORT_VOICINGS_CHECKBOX` | Import MIDI input voicings | — | unchecked |
| Sibelius 6 Chord Symbol Libraries | RadioButton | `IDC_REPLACE_VOICINGS_RADIO` | Replace conflicting voicings | — | unchecked |
| Sibelius 6 Chord Symbol Libraries | RadioButton | `IDC_KEEP_VOICINGS_RADIO` | Keep my voicings if they conflict | — | unchecked |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### IMPORTDIALOG

Window title: **Import House Style** · file `r492_3db1cc5.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `-1` | Select the house style and options you want to import. (Some options higher up the list need options lower down to be switched on as well. Most options must be imported into the full score, which will affect all parts too.) | — | — |
| — | GroupBox | `IDC_IMPORTHOUSESTYLE1` | House Styles | — | — |
| House Styles | ListWidget | `ID_CHOOSEHOUSESTYLES` | — | — | — |
| — | GroupBox | `IDC_IMPORTHOUSESTYLES2` | Import Options | — | — |
| Import Options | CheckBox | `ID_EHOUSESTYLES` | Engraving Rules | — | unchecked |
| Import Options | CheckBox | `ID_EDICTIONARY` | Playback dictionary | — | unchecked |
| Import Options | CheckBox | `ID_ELINESTYLES` | Lines | — | unchecked |
| Import Options | CheckBox | `ID_ECLEFSTYLES` | Clefs | — | unchecked |
| Import Options | CheckBox | `ID_ETEXTSTYLES` | Text styles | — | unchecked |
| Import Options | CheckBox | `ID_ESPACINGTABLE` | Note spacing rule | — | unchecked |
| Import Options | CheckBox | `ID_EINSTRUMENTS_AND_ENSEMBLES` | Instrument definitions | — | unchecked |
| Import Options | CheckBox | `ID_ESYMBOLS` | Symbols | — | unchecked |
| Import Options | CheckBox | `ID_DEFAULTPARTAPPEARANCE` | Default Multiple Part Appearance settings | — | unchecked |
| Import Options | CheckBox | `ID_ENOTESTYLES` | Noteheads | — | unchecked |
| Import Options | CheckBox | `ID_MAGNETICLAYOUT` | Magnetic Layout settings | — | unchecked |
| Import Options | CheckBox | `ID_EHOUSESTYLES_DOC` | Document Setup | — | — |
| Import Options | PushButton | `IDC_NONE` | Select None | — | — |
| Import Options | PushButton | `IDC_ALL` | Select All | — | — |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### ImportFileWindow

Window title: **(none: embedded pane/page)** · file `r500_3db55d4.txt` (exact). Opened from: File > Import — Reference p.31.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `file` | File | — | — |
| — | TableView | `mappingTable` | — | — | — |
| — | Label | `iconLabel` | — | — | — |
| — | Label | `warningLabel` | The current score is empty. Add at least one instrument. | — | — |
| — | LineEdit | `filePathEdit` | — | — | — |
| — | PushButton | `browseButton` | Browse... | — | — |
| — | Label | `label` | Preview | — | — |
| — | PushButton | `clearAllButton` | Clear All | — | — |
| — | PushButton | `generatePreviewButton` | Generate Preview | — | — |
| — | CheckBox | `automaticGenerationCheckBox` | Generate preview after every change | — | — |
| — | PushButton | `autoButton` | Auto Assign | — | — |
| — | Label | `blurb` | Import a file into an existing score or manuscript paper (overwriting existing material). To import a file into a new score, go to File > Open. | — | — |
| — | Label | `lblInstruments` | Instruments | — | — |
| — | Label | `lblInclude` | Include | — | — |
| — | Label | `lblNotation` | Notation | — | — |
| — | Label | `tuplet_5` | 5 | — | — |
| — | ComboBox | `comboTuplet_6` | — | — | — |
| — | Label | `tuplet_3` | 3 | — | — |
| — | Label | `tuplet_7` | 7 | — | — |
| — | Label | `tuplet_10` | 10 | — | — |
| — | ComboBox | `comboTuplet_3` | — | — | — |
| — | Label | `tuplet_6` | 6 | — | — |
| — | ComboBox | `comboTuplet_9` | — | — | — |
| — | ComboBox | `comboTuplet_5` | — | — | — |
| — | Label | `tuplet_9` | 9 | — | — |
| — | ComboBox | `comboTuplet_7` | — | — | — |
| — | Label | `lblAllowTheseTuplets` | Allow these tuplets: | — | — |
| — | ComboBox | `comboTuplet_10` | — | — | — |
| — | ComboBox | `duration` | — | — | — |
| — | CheckBox | `midiExplode` | Explode music when arranging to multiple instruments | — | — |
| — | CheckBox | `hideEmptyStaves` | Hide empty staves | — | unchecked |
| — | CheckBox | `midiRespaceAfterImport` | Respace after import | — | — |
| — | CheckBox | `minimumDuration` | Minimum duration: | — | — |
| — | CheckBox | `useMultipleVoices` | Use multiple voices | — | — |
| — | CheckBox | `fillGapsDrums` | Remove rests between notes on drum staves | — | — |
| — | CheckBox | `programBankMessages` | Program / bank messages | — | — |
| — | CheckBox | `controllerMessages` | Controller messages | — | — |
| — | CheckBox | `otherMessages` | System Exclusive messages | — | — |
| — | CheckBox | `markersAsHitpoints` | Markers as hitpoints | — | — |
| — | CheckBox | `metronomeMarks` | Metronome marks | — | — |
| — | CheckBox | `roundMetronomeMarks` | Round metronome marks | — | — |
| — | RadioButton | `useSMPTEFrameRate` | Use frame rate from SMPTE header | — | — |
| — | RadioButton | `setFrameRate` | Set frame rate: | — | — |
| — | ComboBox | `frameRate` | — | — | — |
| — | ComboBox | `filterAbovePitchComboBox` | — | — | — |
| — | RadioButton | `fixedSplitPoint` | Fixed: | — | — |
| — | ComboBox | `filterAboveOctaveComboBox` | — | — | — |
| — | Label | `filterBelowLabel` | Below: | — | — |
| — | ComboBox | `filterBelowPitchComboBox` | — | — | — |
| — | Label | `filterLabel` | Filter keyswitches: | — | — |
| — | RadioButton | `autoSplitPoint` | Automatic | — | — |
| — | ComboBox | `octaveCombo` | — | — | — |
| — | Label | `filterAboveLabel` | Above: | — | — |
| — | ComboBox | `pitchCombo` | — | — | — |
| — | Label | `lblSplitPoint` | Split point for multi-stave instruments | — | — |
| — | ComboBox | `filterBelowOctaveComboBox` | — | — | — |
| — | CheckBox | `xmlUseMultipleVoices` | Use multiple voices | — | — |
| — | CheckBox | `xmlExplode` | Explode music when arranging to multiple instruments | — | — |
| — | CheckBox | `layoutAndFormatting` | Use Layout and Formatting from MusicXML file | — | — |
| — | CheckBox | `importInitialClef` | Import initial clef | — | — |
| — | CheckBox | `xmlRespaceAfterImport` | Respace after import | — | — |
| — | CheckBox | `pageAndStaffSize` | Use page and staff size from MusicXML file | — | — |
| — | CheckBox | `sibRespaceAfterImport` | Respace after import | — | — |
| — | CheckBox | `overwriteDocSetup` | Import and overwrite Document Setup from file | — | — |
| — | CheckBox | `sibUseMultipleVoices` | Use multiple voices | — | — |
| — | CheckBox | `sibExplode` | Explode music when arranging to multiple instruments | — | — |
| — | CheckBox | `ovewriteHouseStyle` | Import and overwrite House Style from file | — | — |
| — | CommandLinkButton | `importButton` | Import | — | — |

### ImportMidiFileWindow

Window title: **(none: embedded pane/page)** · file `r295_3d325eb.txt` (exact). Opened from: opening a .mid file — Reference p.34.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `lblInstruments` | Instruments | — | — |
| — | Label | `label` | Preview | — | — |
| — | Label | `file` | File | — | — |
| — | Label | `lblInclude` | Include | — | — |
| — | Label | `lblNotation` | Notation | — | — |
| — | Label | `tuplet_5` | 5 | — | — |
| — | ComboBox | `comboTuplet_6` | — | — | — |
| — | Label | `tuplet_3` | 3 | — | — |
| — | Label | `tuplet_7` | 7 | — | — |
| — | Label | `tuplet_10` | 10 | — | — |
| — | ComboBox | `comboTuplet_3` | — | — | — |
| — | Label | `tuplet_6` | 6 | — | — |
| — | ComboBox | `comboTuplet_9` | — | — | — |
| — | ComboBox | `comboTuplet_5` | — | — | — |
| — | Label | `tuplet_9` | 9 | — | — |
| — | ComboBox | `comboTuplet_7` | — | — | — |
| — | Label | `lblAllowTheseTuplets` | Allow these tuplets: | — | — |
| — | ComboBox | `comboTuplet_10` | — | — | — |
| — | ComboBox | `duration` | — | — | — |
| — | CheckBox | `explodeMappings` | Explode music when arranging to multiple instruments | — | — |
| — | CheckBox | `hideEmptyStaves` | Hide empty staves | — | unchecked |
| — | CheckBox | `respaceAfterImport` | Respace after import | — | — |
| — | CheckBox | `minimumDuration` | Minimum duration: | — | — |
| — | CheckBox | `useMultipleVoices` | Use multiple voices | — | — |
| — | CheckBox | `fillGapsDrums` | Remove rests between notes on drum staves | — | — |
| — | CheckBox | `programBankMessages` | Program / bank messages | — | — |
| — | CheckBox | `controllerMessages` | Controller messages | — | — |
| — | CheckBox | `otherMessages` | System Exclusive messages | — | — |
| — | CheckBox | `markersAsHitpoints` | Markers as hitpoints | — | — |
| — | CheckBox | `metronomeMarks` | Metronome marks | — | — |
| — | CheckBox | `roundMetronomeMarks` | Round metronome marks | — | — |
| — | RadioButton | `useSMPTEFrameRate` | Use frame rate from SMPTE header | — | — |
| — | RadioButton | `setFrameRate` | Set frame rate: | — | — |
| — | ComboBox | `frameRate` | — | — | — |
| — | ComboBox | `filterAbovePitchComboBox` | — | — | — |
| — | RadioButton | `fixedSplitPoint` | Fixed: | — | — |
| — | ComboBox | `filterAboveOctaveComboBox` | — | — | — |
| — | Label | `filterBelowLabel` | Below: | — | — |
| — | ComboBox | `filterBelowPitchComboBox` | — | — | — |
| — | Label | `filterLabel` | Filter keyswitches: | — | — |
| — | RadioButton | `autoSplitPoint` | Automatic | — | — |
| — | ComboBox | `octaveCombo` | — | — | — |
| — | Label | `filterAboveLabel` | Above: | — | — |
| — | ComboBox | `pitchCombo` | — | — | — |
| — | Label | `lblSplitPoint` | Split point for multi-stave instruments | — | — |
| — | ComboBox | `filterBelowOctaveComboBox` | — | — | — |
| — | Label | `iconLabel` | — | — | — |
| — | Label | `warningLabel` | The current score is empty. Add at least one instrument. | — | — |
| — | Label | `blurb` | Import a MIDI file into an existing score or manuscript paper (overwriting existing material). To import a MIDI file into a new score, go to File > Open. | — | — |
| — | TableView | `mappingTable` | — | — | — |
| — | LineEdit | `filePathEdit` | — | — | — |
| — | PushButton | `browseButton` | Browse... | — | — |
| — | PushButton | `clearAllButton` | Clear All | — | — |
| — | PushButton | `autoButton` | Auto Assign | — | — |
| — | CommandLinkButton | `importButton` | Import | — | — |

### INFORMATIONPROPERTIESDIALOG

Window title: **(none: embedded pane/page)** · file `r430_3d8cc48.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `lblShowInfoForPart` | Show info for: | — | — |
| — | ComboBox | `cbMusicContext` | — | — | — |
| — | Label | `ID_PROPERTIES_STATIC_HELPTEXT` | Some of the text below may be used in text in your score or parts. For example, Part Name is shown at the top of the first and subsequent pages of your parts. | — | — |
| — | Label | `ID_STAT_ARTIST` | Artist: | — | — |
| — | LineEdit | `ID_SUBTITLE` | — | — | — |
| — | Label | `ID_STATIC_COMPOSERDATES` | Composer's dates: | — | — |
| — | Label | `ID_STATIC_VIRTUAL_PART_NAME` | Part name: | — | — |
| — | LineEdit | `ID_INFOLYRICIST` | — | — | — |
| — | Label | `ID_STATIC_DEDICATION` | Dedication: | — | — |
| — | PlainTextEdit | `plainTextEdit_2` | — | — | — |
| — | LineEdit | `ID_YEAROFCOMPOSITION` | — | — | — |
| — | Label | `ID_STAT_PUBLISHER` | Publisher: | — | — |
| — | LineEdit | `ID_ARTIST` | — | — | — |
| — | Label | `ID_STATIC_395` | Arranger: | — | — |
| — | LineEdit | `ID_COMPOSERDATES` | — | — | — |
| — | LineEdit | `ID_PUBLISHER` | — | — | — |
| — | Label | `ID_STATIC_397` | Other information: | — | — |
| — | Label | `ID_STATIC_393` | Title: | — | — |
| — | Label | `ID_STATIC_396` | Lyricist: | — | — |
| — | LineEdit | `ID_INFOARRANGER` | — | — | — |
| — | PlainTextEdit | `plainTextEdit` | — | — | — |
| — | LineEdit | `ID_INFOTITLE` | — | — | — |
| — | Label | `ID_STATIC_INSTRUMENT_CHANGES` | Instrument changes: | — | — |
| — | Label | `ID_STATIC_YEAROFCOMPOSITION` | Year of composition: | — | — |
| — | Label | `ID_SUBTITLE_STATIC` | Subtitle: | — | — |
| — | Label | `ID_STAT_COPYRIGHT` | Copyright: | — | — |
| — | LineEdit | `ID_COPYIST` | — | — | — |
| — | LineEdit | `ID_OPUSNUMBER` | — | — | — |
| — | LineEdit | `ID_VIRTUAL_PART_NAME` | — | — | — |
| — | LineEdit | `ID_INFOCOMPOSER` | — | — | — |
| — | Label | `ID_STATIC_OPUSNUMBER` | Opus number: | — | — |
| — | LineEdit | `ID_DEDICATION` | — | — | — |
| — | Label | `ID_STATIC_394` | Composer: | — | — |
| — | Label | `ID_STATIC_COPYIST` | Copyist: | — | — |
| — | Label | `ID_STATIC_CONCERTPITCH` | Concert Pitch custom text: | — | — |
| — | Label | `ID_STATIC_TRANSPOSINGSCORE` | Transposing Score custom text: | — | — |
| — | PlainTextEdit | `plainTextEdit_3` | — | — | — |
| — | LineEdit | `ID_CONCERTPITCH` | — | — | — |
| — | LineEdit | `ID_TRANSPOSINGSCORE` | — | — | — |

### InspectorGadget

Window title: **(none: embedded pane/page)** · file `r266_3d1c18d.txt` (exact). Opened from: Home > Edit > Inspector (Command+Shift+I) — Reference p.212.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | PushButton | `IDC_STATIC_HEADING_GENERAL` | General | — | — |
| — | CheckBox | `IDC_GENERAL_FLIP` | Flip | — | unchecked |
| — | PushButton | `IDC_BTN_SHOW` | Show | — | — |
| — | PushButton | `IDC_BTN_HIDE` | Hide | — | — |
| — | PushButton | `IDC_BTN_SCORE` | Score | — | — |
| — | PushButton | `IDC_BTN_PARTS` | Parts | — | — |
| — | CheckBox | `IDC_GENERAL_CUESIZED` | Cue-sized | — | unchecked |
| — | Label | `labelShowItem` | Visibility | — | — |
| — | Label | `IDC_GENERAL_DYDESC` | Y | — | — |
| — | Label | `IDC_STATIC_OFFSET` | Offset | — | — |
| — | Label | `IDC_SCALE_STATIC` | Scale | — | — |
| — | DoubleSpinBox | `IDC_GENERAL_DY` | — | range -32000.000000000000000–32000.000000000000000 | — |
| — | Label | `IDC_GENERAL_DXDESC` | X | — | — |
| — | DoubleSpinBox | `IDC_GENERAL_DX` | — | range -32000.000000000000000–32000.000000000000000 | — |
| — | SpinBox | `IDC_GENERAL_SCALE_EDIT` | — | range 50–400 step 10 % | value 100 |
| — | PushButton | `IDC_STATIC_HEADING_TEXT` | Text | — | — |
| — | ComboBox | `comboBoxTextFontType` | — | — | — |
| — | Label | `labelTextFontType` | Font | — | — |
| — | Label | `labelTextFontSize` | Size | — | — |
| — | Label | `labelTextStyle` | Style | — | — |
| — | PushButton | `BoldTextBtn` | — | — | — |
| — | PushButton | `ItalicTextBtn` | — | — | — |
| — | PushButton | `UnderlineTextBtn` | — | — | — |
| — | PushButton | `SubscriptTextBtn` | — | — | — |
| — | PushButton | `SuperscriptTextBtn` | — | — | — |
| — | DoubleSpinBox | `spinBoxTextFontSize` | — | range 0.100000000000000–999.000000000000000 (1 dp) | value 12.000000000000000 |
| — | PushButton | `VertTopBtn` | — | — | — |
| — | PushButton | `VertMiddleBtn` | — | — | — |
| — | PushButton | `VertBottomBtn` | — | — | — |
| — | Label | `labelTextAlignment` | Alignment | — | — |
| — | Label | `labelTextVerticalAlign` | Vertical align | — | — |
| — | PushButton | `AlignLeftBtn` | — | — | — |
| — | PushButton | `AlignCenterBtn` | — | — | — |
| — | PushButton | `AlignRightBtn` | — | — | — |
| — | PushButton | `AlignJustifyBtn` | — | — | — |
| — | SpinBox | `IDC_TEXT_Y_SCALE_SPINBOX` | — | range 1–4000 step 1 | — |
| — | Label | `labelIconYScale` | — | — | — |
| — | SpinBox | `IDC_TEXT_X_SCALE_SPINBOX` | — | range 1–4000 step 1 | — |
| — | Label | `labelIconXScale` | — | — | — |
| — | DoubleSpinBox | `IDC_TEXT_ANGLE` | — | range -360.000000000000000–360.000000000000000 step 1.000000000000000 (0 dp) | — |
| — | Label | `labelIconAngle` | — | — | — |
| — | SpinBox | `IDC_TEXT_LEADING_SPINBOX` | — | range 0–250 step 1 | — |
| — | Label | `labelIconSpacing` | — | — | — |
| — | Label | `IDC_TEXT_Y_SCALE_STATIC` | Y Scale | — | — |
| — | Label | `IDC_TEXT_X_SCALE_STATIC` | X Scale | — | — |
| — | Label | `IDC_TEXT_LEADING_STATIC` | Spacing | — | — |
| — | Label | `IDC_TEXT_ANGLE_STATIC` | Angle | — | — |
| — | SpinBox | `IDC_TEXT_TRACKING_SPINBOX` | — | range -4000–4000 step 1 | — |
| — | Label | `labelIconTracking` | — | — | — |
| — | Label | `IDC_TEXT_TRACKING_STATIC` | Tracking | — | — |
| — | Label | `labelTextFrame` | Text frame | — | — |
| — | PushButton | `TextFrameAutoBtn` | Auto | — | — |
| — | PushButton | `TextFrameFixedBtn` | Fixed | — | — |
| — | DoubleSpinBox | `IDC_TEXT_FRAME_WIDTH_SPINBOX` | — | range 0.000000000000000–32000.000000000000000 step 1.000000000000000 | — |
| — | DoubleSpinBox | `IDC_TEXT_FRAME_HEIGHT_SPINBOX` | — | range 0.000000000000000–32000.000000000000000 step 1.000000000000000 | value 0.000000000000000 |
| — | Label | `labelBkgBtn` | Background | — | — |
| — | ToolButton | `IDC_TEXT_BACKGROUND_COLOUR` | — | — | — |
| — | CheckBox | `ChkBxEraseBkg` | Erase | — | unchecked |
| — | PushButton | `IDC_STATIC_HEADING_PLAYBACK` | Playback | — | — |
| — | DoubleSpinBox | `sePlaybackGapDurationRatio` | — | range ?–10.000000000000000 step 0.500000000000000 | — |
| — | CheckBox | `cbPlaybackTickNotesEndTogether` | All notes end together | — | — |
| — | ComboBox | `cbPlaybackGapReference` | — | — | — |
| — | SpinBox | `sePlaybackTickDurationThreshold` | — | range 1–100 % | value 50 |
| — | CheckBox | `cbPlaybackTick` | Breath mark: | — | — |
| — | Label | `IDC_REPEAT_STATIC` | Play on pass: | — | — |
| — | Label | `IDC_1STATIC` | 1 | — | — |
| — | Label | `IDC_2STATIC` | 2 | — | — |
| — | Label | `IDC_3STATIC` | 3 | — | — |
| — | Label | `IDC_4STATIC` | 4 | — | — |
| — | Label | `IDC_5STATIC` | 5 | — | — |
| — | Label | `IDC_6STATIC` | 6 | — | — |
| — | Label | `IDC_7STATIC` | 7 | — | — |
| — | Label | `IDC_8STATIC` | 8 | — | — |
| — | CheckBox | `IDC_PLAY1` | — | — | unchecked |
| — | CheckBox | `IDC_PLAY2` | — | — | unchecked |
| — | CheckBox | `IDC_PLAY3` | — | — | unchecked |
| — | CheckBox | `IDC_PLAY4` | — | — | unchecked |
| — | CheckBox | `IDC_PLAY5` | — | — | unchecked |
| — | CheckBox | `IDC_PLAY6` | — | — | unchecked |
| — | CheckBox | `IDC_PLAY7` | — | — | unchecked |
| — | CheckBox | `IDC_PLAY8` | — | — | unchecked |
| — | CheckBox | `IDC_PLAYBACK_LASTTIME` | Last time ending | — | unchecked |
| — | CheckBox | `IDC_TEXTBINDTOBAREND` | Jump at bar end | — | unchecked |
| — | CheckBox | `IDC_PLAYBACK_OVERRIDEVELOCITY` | Live velocity | — | unchecked |
| — | CheckBox | `IDC_PLAYBACK_OVERRIDESTART` | Live start position | — | unchecked |
| — | CheckBox | `IDC_PLAYBACK_OVERRIDEDURATION` | Live duration | — | unchecked |
| — | Label | `labelExtendDuration` | Extend duration | — | — |
| — | SpinBox | `IDC_PLAYBACK_EXTENDDURATION_EDIT` | — | range 0–100000000 step 1 | value 0 |
| — | Label | `IDS_ADD_GAP` | Add gap | — | — |
| — | SpinBox | `IDC_PLAYBACK_ADDGAP_EDIT` | — | range 0–100000000 step 1 | value 0 |
| — | Label | `IDC_STATIC_GLISSRITACCEL` | Gliss / Rit / Accel: | — | — |
| — | SpinBox | `IDC_PLAYBACK_VELOCITY` | — | range 0–127 step 1 | value 0 |
| — | SpinBox | `IDC_PLAYBACK_START` | — | range -10000000–100000000 step 1 | value 0 |
| — | SpinBox | `IDC_PLAYBACK_DURATION` | — | range 0–100000000 step 1 | value 0 |
| — | ComboBox | `IDC_PLAYBACK_GLISSTYPE` | — | — | — |
| — | ComboBox | `IDC_PLAYBACK_GLISSCURVE` | — | — | — |
| — | ComboBox | `IDC_PLAYBACK_RITTEMPOTYPE` | — | — | — |
| — | SpinBox | `IDC_PLAYBACK_RITTEMPO` | — | range -100000000–100000000 step 1 | value 0 |
| — | ComboBox | `IDC_PLAYBACK_HAIRPINTYPE` | — | — | — |
| — | SpinBox | `IDC_PLAYBACK_HAIRPINVOL` | — | range -100000000–100000000 step 1 | value 0 |
| — | Label | `IDC_STATIC_PERCENT` | % | — | — |
| — | Label | `IDC_STATIC_HAIRPIN` | Hairpin: | — | — |
| — | CheckBox | `IDC_PLAYBACK_OVERRIDE_FERMATA` | Fermata: | — | unchecked |
| — | Label | `IDC_STATIC_TRILL_LABEL` | Trill: | — | — |
| — | Label | `IDC_STATIC_TRILL` | Half steps | — | — |
| — | SpinBox | `IDC_PLAYBACK_TRILLPITCH` | — | range -100000000–100000000 step 1 | value 0 |
| — | Label | `IDC_STATIC_SPEED` | Speed | — | — |
| — | SpinBox | `IDC_PLAYBACK_TRILLSPEED` | — | range -100000000–100000000 step 1 | value 0 |
| — | CheckBox | `IDC_PLAYBACK_TRILLSTRAIGHT` | Play straight | — | unchecked |
| — | CheckBox | `IDC_PLAYBACK_TRILLHIGHNOTE` | Start on upper note | — | unchecked |
| — | CheckBox | `IDC_PLAYBACK_PLAYTREMOLO` | Play | — | unchecked |
| — | Label | `IDC_TREMOLO_STATIC` | Tremolo: | — | — |
| — | Label | `lblPlaybackTickNoShorterThan` | but no shorter than | — | — |
| — | Label | `lblPlaybackTickShortenBy` | Shorten by: | — | — |
| — | DoubleSpinBox | `sePlaybackTickDurationRatio` | — | — | — |
| — | ComboBox | `cbPlaybackTickDurationReference` | — | — | — |
| — | Label | `lblGraceNotePlay` | Grace note: | — | — |
| — | ComboBox | `cbGraceNotePlay` | — | — | — |
| — | ComboBox | `cbTrillType` | — | — | — |
| — | Label | `lblTrillType` | Interval: | — | — |
| — | CheckBox | `cbPlaybackGap` | Gap: | — | — |
| — | ComboBox | `cbPlaybackGapPosition` | — | — | — |
| — | PushButton | `IDC_STATIC_HEADING_LINES` | Lines | — | — |
| — | Label | `IDC_GENERAL_END_DXDESC` | X | — | — |
| — | DoubleSpinBox | `IDC_LINES_RHDX` | — | range -32000.000000000000000–32000.000000000000000 step 1.000000000000000 | value 0.000000000000000 |
| — | Label | `IDC_GENERAL_END_DYDESC` | Y | — | — |
| — | DoubleSpinBox | `IDC_LINES_RHDY` | — | range -32000.000000000000000–32000.000000000000000 step 1.000000000000000 | value 0.000000000000000 |
| — | Label | `IDC_LINES_SLUR_LEFT_CONTROL_X_STATIC` | X | — | — |
| — | DoubleSpinBox | `IDC_LINES_SLUR_LEFT_CONTROL_X` | — | range -100.000000000000000–200.000000000000000 step 0.100000000000000 | — |
| — | Label | `IDC_LINES_SLUR_LEFT_CONTROL_Y_STATIC` | Y | — | — |
| — | DoubleSpinBox | `IDC_LINES_SLUR_LEFT_CONTROL_Y` | — | range -32000.000000000000000–32000.000000000000000 step 1.000000000000000 | value 0.000000000000000 |
| — | Label | `IDC_LINES_SLUR_RIGHT_CONTROL_X_STATIC` | X | — | — |
| — | DoubleSpinBox | `IDC_LINES_SLUR_RIGHT_CONTROL_X` | — | range -100.000000000000000–200.000000000000000 step 0.100000000000000 | — |
| — | Label | `IDC_LINES_SLUR_RIGHT_CONTROL_Y_STATIC` | Y | — | — |
| — | DoubleSpinBox | `IDC_LINES_SLUR_RIGHT_CONTROL_Y` | — | range -32000.000000000000000–32000.000000000000000 step 1.000000000000000 | value 0.000000000000000 |
| — | Label | `IDC_LINES_SMALL` | Small | — | — |
| — | DoubleSpinBox | `IDC_LINES_HAIRPIN_SMALL_CONTINUATION` | — | range 0.000000000000000–32000.000000000000000 step 1.000000000000000 | value 0.000000000000000 |
| — | Label | `IDC_LINES_LARGE` | Large | — | — |
| — | DoubleSpinBox | `IDC_LINES_HAIRPIN_LARGE_CONTINUATION` | — | range 0.000000000000000–32000.000000000000000 step 1.000000000000000 | value 0.000000000000000 |
| — | Label | `IDC_LINES_CLOSED` | Closed | — | — |
| — | CheckBox | `IDC_LINES_SLUR_LEFT_CONTROL_POINT_CHECKBOX` | Slur left curve: | — | unchecked |
| — | CheckBox | `IDC_LINES_SLUR_AVOID_COLLISIONS` | Avoid collisions under arc | — | unchecked |
| — | Label | `IDC_LINES_HAIRPINDESC2` | Hairpin continuation apertures: | — | — |
| — | Label | `IDC_LINES_SLUR_THICKNESS_STATIC` | Slur thickness: | — | — |
| — | DoubleSpinBox | `IDC_LINES_SLUR_THICKNESS` | — | range 0.000000000000000–32000.000000000000000 step 1.000000000000000 | value 0.000000000000000 |
| — | DoubleSpinBox | `IDC_LINES_HAIRPIN_CLOSED_END` | — | range 0.000000000000000–32000.000000000000000 step 1.000000000000000 | value 0.000000000000000 |
| — | CheckBox | `IDC_LINES_SLUR_RIGHT_CONTROL_POINT_CHECKBOX` | Slur right curve: | — | unchecked |
| — | DoubleSpinBox | `IDC_LINES_HAIRPIN_OPEN_END` | — | range 0.000000000000000–32000.000000000000000 step 1.000000000000000 | value 0.000000000000000 |
| — | Label | `IDC_LINES_HAIRPINDESC` | Hairpin end apertures: | — | — |
| — | Label | `IDC_LINES_CENTREDYDESC` | End: | — | — |
| — | CheckBox | `IDC_LINES_OPEN_CHECK` | Open | — | unchecked |
| — | Label | `labelLinesGlissStyle` | Slide style: | — | — |
| — | Label | `lblSlideText` | Slide text: | — | — |
| — | ComboBox | `comboBoxSlideText` | — | — | — |
| — | ComboBox | `comboBoxLinesGlissStyle` | — | — | — |
| — | DoubleSpinBox | `IDC_LINES_SLIDE_LHDX` | — | range -32000.000000000000000–32000.000000000000000 step 1.000000000000000 | value 0.000000000000000 |
| — | Label | `IDC_LINES_SLIDETITLE` | Slide ends: | — | — |
| — | Label | `IDC_LINES_SLIDE_LHDYDESC` | LY | — | — |
| — | Label | `IDC_LINES_SLIDE_RHDYDESC` | RY | — | — |
| — | DoubleSpinBox | `IDC_LINES_SLIDE_LHDY` | — | range -32000.000000000000000–32000.000000000000000 step 1.000000000000000 | value 0.000000000000000 |
| — | DoubleSpinBox | `IDC_LINES_SLIDE_RHDY` | — | range -3200.000000000000000–3200.000000000000000 | — |
| — | Label | `IDC_LINES_SLIDE_RHDXDESC` | RX | — | — |
| — | DoubleSpinBox | `IDC_LINES_SLIDE_RHDX` | — | range -32000.000000000000000–32000.000000000000000 step 1.000000000000000 | value 0.000000000000000 |
| — | Label | `IDC_LINES_SLIDE_LHDXDESC` | LX | — | — |
| — | PushButton | `IDC_STATIC_HEADING_BARS` | Bars | — | — |
| — | CheckBox | `IDC_BAR_BRACKETS` | Brackets | — | unchecked |
| — | CheckBox | `IDC_BAR_BARLINE` | Initial barline | — | unchecked |
| — | CheckBox | `IDC_BAR_CLEFS` | Clefs | — | unchecked |
| — | CheckBox | `IDC_BAR_KEYSIG` | Key signature | — | unchecked |
| — | CheckBox | `IDC_BAR_MULTIREST` | Split multirest | — | unchecked |
| — | CheckBox | `IDC_BAR_SECTIONEND` | Section end | — | unchecked |
| — | CheckBox | `IDC_BAR_GAP_CBX` | Gap before bar | — | — |
| — | DoubleSpinBox | `IDC_BAR_GAP` | — | range -32000.000000000000000–32000.000000000000000 step 1.000000000000000 | value 0.000000000000000 |
| — | ComboBox | `IDC_STAFFSIZES_COMBO` | — | — | — |
| — | Label | `labelStaffsize` | Staff size : | — | — |
| — | PushButton | `IDC_STATIC_HEADING_NOTES` | Notes | — | — |
| — | ComboBox | `IDC_NOTES_TUPLETTEXT` | — | — | — |
| — | ComboBox | `IDC_NOTES_TUPLETBRACKET` | — | — | — |
| — | ComboBox | `IDC_NOTES_TUPLETDURATIONRULE` | — | — | — |
| — | Label | `IDC_TUPLET_TITLE` | Tuplet: | — | — |
| — | CheckBox | `IDC_NOTES_FLIP_FRACTIONAL_BEAM` | Flip fractional beam | — | unchecked |
| — | Label | `IDC_NOTES_TIEINTO_DASH_GAP_LENGTH_LABEL` | Tie-into dash gap length: | — | — |
| — | Label | `IDC_NOTES_TIE_DASH_LENGTH_LABEL` | Tie dash length: | — | — |
| — | DoubleSpinBox | `IDC_NOTES_TIE_DASH_LENGTH` | — | range 0.000000000000000–3200.000000000000000 step 1.000000000000000 | value 0.000000000000000 |
| — | Label | `IDC_NOTES_TIETITLE2` | Tie middle: | — | — |
| — | CheckBox | `IDC_NOTES_TIE_DOT_RADIUS_DEF` | Def | — | unchecked |
| — | CheckBox | `IDC_NOTES_TIEDEFSHOULDER` | Def | — | unchecked |
| — | Label | `IDC_NOTES_TIEINTORHDXDESC` | RX | — | — |
| — | Label | `IDC_NOTES_TIEINTOTITLE3` | Tie-into shoulder: | — | — |
| — | Label | `IDC_NOTES_TIE_DOT_GAP_LENGTH_LABEL` | Tie dot gap length: | — | — |
| — | CheckBox | `IDC_NOTES_TIEINTO_DOT_GAP_LENGTH_DEF` | Def | — | unchecked |
| — | DoubleSpinBox | `IDC_NOTES_TIE_DASH_GAP_LENGTH` | — | range 0.000000000000000–3200.000000000000000 step 1.000000000000000 | value 0.000000000000000 |
| — | DoubleSpinBox | `IDC_NOTES_TIE_LHDY` | — | range -32000.000000000000000–32000.000000000000000 step 1.000000000000000 | value 0.000000000000000 |
| — | Label | `IDC_NOTES_TIEINTOLHDXDESC` | LX | — | — |
| — | Label | `IDC_NOTES_TIETITLE3` | Tie shoulder: | — | — |
| — | DoubleSpinBox | `IDC_NOTES_TIEINTOMIDDLEDY` | — | range -32000.000000000000000–32000.000000000000000 | — |
| — | DoubleSpinBox | `IDC_NOTES_TIE_DOT_GAP_LENGTH` | — | range 0.000000000000000–3200.000000000000000 step 1.000000000000000 | value 0.000000000000000 |
| — | Label | `IDC_NOTES_TIEINTODYDESC` | LY | — | — |
| — | DoubleSpinBox | `IDC_NOTES_TIEINTO_DASH_LENGTH` | — | range 0.000000000000000–3200.000000000000000 step 1.000000000000000 | value 0.000000000000000 |
| — | CheckBox | `IDC_NOTES_TIEINTO_DASH_GAP_LENGTH_DEF` | Def | — | unchecked |
| — | DoubleSpinBox | `IDC_NOTES_TIEINTORHDX` | — | range -32000.000000000000000–32000.000000000000000 | — |
| — | Label | `IDC_NOTES_REST_Y_DESC2` | Y | — | — |
| — | Label | `IDC_NOTES_TIEINTOTITLE4` | Tie-into style: | — | — |
| — | Label | `IDC_NOTES_TIE_DASH_GAP_LENGTH_LABEL` | Tie dash gap length: | — | — |
| — | Label | `IDC_NOTES_TIEINTO_DOT_GAP_LENGTH_LABEL` | Tie-into dot gap length: | — | — |
| — | Label | `IDC_NOTES_TIELHDXDESC` | LX | — | — |
| — | Label | `IDC_NOTES_TIEINTO_DOT_RADIUS_LABEL` | Tie-into dot radius: | — | — |
| — | DoubleSpinBox | `IDC_NOTES_TIERHDX` | — | range -32000.000000000000000–32000.000000000000000 step 1.000000000000000 | value 0.000000000000000 |
| — | CheckBox | `IDC_NOTES_TIE_DOT_GAP_LENGTH_DEF` | Def | — | unchecked |
| — | ComboBox | `IDC_NOTES_TIEINTOSTYLE` | — | — | — |
| — | SpinBox | `IDC_NOTES_TIESHOULDER` | — | range 0–100 step 1 | value 0 |
| — | Label | `IDC_NOTES_TIEMIDDLEDYDESC3` | % | — | — |
| — | Label | `IDC_NOTES_TIEINTOTITLE` | Tie-into ends: | — | — |
| — | Label | `IDC_NOTES_TIEMIDDLEDYDESC` | Y | — | — |
| — | CheckBox | `IDC_NOTES_TIE_DASH_GAP_LENGTH_DEF` | Def | — | unchecked |
| — | Label | `IDC_NOTES_TIEINTOMIDDLEDYDESC` | Y | — | — |
| — | Label | `IDC_NOTES_TIETITLE4` | Tie style: | — | — |
| — | CheckBox | `IDC_NOTES_TIE_DASH_LENGTH_DEF` | Def | — | unchecked |
| — | CheckBox | `IDC_NOTES_TIE_LV` | L.V. | — | unchecked |
| — | DoubleSpinBox | `IDC_NOTES_TIEINTOLHDX` | — | range -32000.000000000000000–32000.000000000000000 | — |
| — | Label | `IDC_NOTES_TIEDYDESC` | LY | — | — |
| — | CheckBox | `IDC_NOTES_TIEINTODEFSHOULDER` | Def | — | — |
| — | CheckBox | `IDC_NOTES_TIEINTO_DOT_RADIUS_DEF` | Def | — | unchecked |
| — | Label | `IDC_NOTES_TIE_DOT_RADIUS_LABEL` | Tie dot radius: | — | — |
| — | Label | `IDC_NOTES_TIERHDXDESC` | RX | — | — |
| — | SpinBox | `IDC_NOTES_TIEINTOSHOULDER` | — | range ?–100 | — |
| — | CheckBox | `IDC_NOTES_TIEINTO_DASH_LENGTH_DEF` | Def | — | unchecked |
| — | DoubleSpinBox | `IDC_NOTES_REST_Y` | — | range -32000.000000000000000–32000.000000000000000 step 1.000000000000000 | value 0.000000000000000 |
| — | ComboBox | `IDC_NOTES_TIESTYLE` | — | — | — |
| — | Label | `IDC_NOTES_TIEINTOTITLE2` | Tie-into middle: | — | — |
| — | SpinBox | `IDC_NOTES_ACCIDENTALDX` | — | range -32–32 | — |
| — | Label | `IDC_NOTES_TIEINTOMIDDLEDYDESC2` | % | — | — |
| — | Label | `IDC_NOTES_REST_Y_DESC1` | Rest: | — | — |
| — | DoubleSpinBox | `IDC_NOTES_TIE_DOT_RADIUS` | — | range 0.000000000000000–3200.000000000000000 step 1.000000000000000 | value 0.000000000000000 |
| — | Label | `IDC_NOTES_TIETITLE` | Tie ends: | — | — |
| — | DoubleSpinBox | `IDC_NOTES_TIEINTO_DASH_GAP_LENGTH` | — | range 0.000000000000000–3200.000000000000000 step 1.000000000000000 | value 0.000000000000000 |
| — | DoubleSpinBox | `IDC_NOTES_TIEINTO_DOT_GAP_LENGTH` | — | range 0.000000000000000–32000.000000000000000 step 1.000000000000000 | value 0.000000000000000 |
| — | DoubleSpinBox | `IDC_NOTES_TIELHDX` | — | range -32000.000000000000000–32000.000000000000000 step 1.000000000000000 | value 0.000000000000000 |
| — | DoubleSpinBox | `IDC_NOTES_TIEINTO_DOT_RADIUS` | — | range 0.000000000000000–3200.000000000000000 step 1.000000000000000 | value 0.000000000000000 |
| — | DoubleSpinBox | `IDC_NOTES_TIEMIDDLEDY` | — | range -512.000000000000000–512.000000000000000 step 4.000000000000000 | — |
| — | DoubleSpinBox | `IDC_NOTES_TIEINTO_LHDY` | — | range -32000.000000000000000–32000.000000000000000 | — |
| — | Label | `IDC_NOTES_ACCIDENTALDXDESC` | Accidental: | — | — |
| — | Label | `IDC_NOTES_TIEINTO_DASH_LENGTH_LABEL` | Tie-into dash length: | — | — |
| — | Label | `IDC_NOTES_TIEMIDDLEDYDESC2` | X | — | — |
| — | PushButton | `IDC_STATIC_HEADING_TRACK_FILTERS` | Staff Filter | — | — |
| — | CheckBox | `IDC_TRACK_FILTERS_BOTTOM_NOTE` | Bottom Note | — | — |
| — | CheckBox | `IDC_TRACK_FILTERS_TOP_NOTE` | Top Note | — | — |
| — | CheckBox | `IDC_TRACK_FILTERS_VOICE3` | Voice 3 | — | — |
| — | CheckBox | `IDC_TRACK_FILTERS_CATEGORY_NOTES` | Notes and Rests | — | — |
| — | CheckBox | `IDC_TRACK_FILTERS_CATEGORY_PLAYERS` | Players | — | — |
| — | CheckBox | `IDC_TRACK_FILTERS_VOICE2` | Voice 2 | — | — |
| — | CheckBox | `IDC_TRACK_FILTERS_VOICE4` | Voice 4 | — | — |
| — | CheckBox | `IDC_TRACK_FILTERS_3RD_NOTE` | 3rd Note | — | — |
| — | CheckBox | `IDC_TRACK_FILTERS_CATEGORY_VOICES` | Voices | — | — |
| — | CheckBox | `IDC_TRACK_FILTERS_PLAYER1` | Player 1 | — | — |
| — | CheckBox | `IDC_TRACK_FILTERS_PLAYER2` | Player 2 | — | — |
| — | CheckBox | `IDC_TRACK_FILTERS_VOICE1` | Voice 1 | — | — |
| — | CheckBox | `IDC_TRACK_FILTERS_2ND_NOTE` | 2nd Note | — | — |
| — | CheckBox | `IDC_TRACK_FILTERS_SINGLE_NOTES` | Single Notes | — | — |
| — | CheckBox | `IDC_TRACK_FILTERS_RESTS` | Rests | — | — |
| — | CheckBox | `IDC_TRACK_FILTERS_ACTIVATED` | Activated | — | — |

### InstallPluginsDialog

Window title: **Install Plug-ins** · file `r501_3db6881.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `lblShow` | Show: | — | — |
| — | ComboBox | `cbShow` | — | — | — |
| — | LineEdit | `edFind` | Find plug-in | — | — |
| — | PushButton | `btnFind` | Find | — | — |
| — | Label | `lblPlugins` | Plug-ins | — | — |
| — | TreeWidget | `tvPlugins` | — | — | — |
| — | Label | `lblDescription` | Description | — | — |
| — | TextBrowser | `brDescription` | — | — | — |
| — | Label | `lblLocation` | Location: | — | — |
| — | ComboBox | `cbLocation` | — | — | — |
| — | CheckBox | `cbOtherLocation` | Other: | — | — |
| — | LineEdit | `edOtherLocation` | — | — | — |
| — | PushButton | `btnInstall` | Install | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### INSTRUMENTCHANGEDIALOG

Window title: **Instrument Change** · file `r280_3d282b2.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_INSTRUMENTCHANGEDIALOG_INSTRUCTIONS_STATIC` | Use this to change the instrument of a staff part way through the score. | — | — |
| — | Label | `findLabel_6` | Find: | — | — |
| — | LineEdit | `ID_INSTRUMENTCHANGEDIALOG_FIND` | — | — | — |
| — | Label | `ensemblesLabel_6` | Choose from: | — | — |
| — | ComboBox | `ID_INSTRUMENTCHANGEDIALOG_ENSEMBLES` | — | — | — |
| — | TreeView | `ID_INSTRUMENTCHANGEDIALOG_INSTRUMENTS` | — | — | — |
| — | CheckBox | `ID_INSTRUMENTCHANGEDIALOG_SHOW_PREVIOUSINSTR_TEXT` | Announce at last note of previous instrument | — | unchecked |
| — | Label | `ID_INSTRUMENTCHANGEDIALOG_WARNING_TEXT_STATIC` | Text to precede instrument name: | — | — |
| — | LineEdit | `ID_INSTRUMENTCHANGEDIALOG_WARNING_TEXT_EDIT` | — | — | — |
| — | CheckBox | `ID_DISPLAY_IN_ENGLISH` | Display instrument names in English | — | unchecked |
| — | CheckBox | `ID_INSTRUMENTCHANGEDIALOG_ADD_CLEF` | Add clef (if necessary) | — | unchecked |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### GUITAR_INSTRUMENTNAMES_DIALOG

Window title: **Instrument Names** · file `r496_3db3787.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `—` | Full | — | — |
| — | Label | `—` | Short | — | — |
| — | Label | `—` | None | — | — |
| — | Label | `—` | At start of score: | — | — |
| — | RadioButton | `—` | — | — | unchecked |
| — | RadioButton | `—` | — | — | unchecked |
| — | RadioButton | `—` | — | — | unchecked |
| — | Label | `—` | Subsequently: | — | — |
| — | RadioButton | `—` | — | — | unchecked |
| — | RadioButton | `—` | — | — | unchecked |
| — | RadioButton | `—` | — | — | unchecked |
| — | DialogButtonBox | `—` | — | — | — |
| — | PushButton | `—` | OK | — | — |
| — | PushButton | `—` | Cancel | — | — |

### CHOOSEINSTRUMENTDIALOG

Window title: **Instruments** · file `r380_3d6e4c9.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `EDITINSTRUMENTS_ENSEMBLE_PROMPT` | Ensemble: | — | — |
| — | Label | `CHOOSEINSTRUMENT_FROM_PROMPT` | Available: | — | — |
| — | Label | `CHOOSEINSTRUMENT_TO_PROMPT` | Instruments to choose: | — | — |
| — | ListWidget | `CHOOSEINSTRUMENT_ENSEMBLE` | — | — | — |
| — | ListWidget | `CHOOSEINSTRUMENT_FROM` | — | — | — |
| — | ListWidget | `CHOOSEINSTRUMENT_TO` | — | — | — |
| — | Label | `EDITINSTRUMENTS_SECTION_PROMPT2` | Family: | — | — |
| — | ListWidget | `CHOOSEINSTRUMENT_FAMILY` | — | — | — |
| — | PushButton | `CHOOSEINSTRUMENT_ADD` | Add >> | — | — |
| — | PushButton | `CHOOSEINSTRUMENT_REMOVE` | Remove | — | — |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### OPTINSTRUMENTDIALOG

Window title: **Instruments** · file `r346_3d57c98.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `IDC_CUSTOM1` | Instruments To Replace | — | — |
| Instruments To Replace | Label | `OPTINSTRUMENT_PHOTOSCOREPROMPT` | Instruments in file: | — | — |
| Instruments To Replace | ListWidget | `OPTINSTRUMENT_PHOTOSCORE` | — | — | — |
| — | GroupBox | `IDC_CUSTOM2` | Replace With | — | — |
| Replace With | Label | `findLabel_6` | Find: | — | — |
| Replace With | LineEdit | `OPTINSTRUMENT_FIND` | — | — | — |
| Replace With | Label | `ensemblesLabel_6` | Choose from: | — | — |
| Replace With | ComboBox | `OPTINSTRUMENT_ENSEMBLES` | — | — | — |
| Replace With | TreeView | `OPTINSTRUMENT_INSTRUMENTS` | — | — | — |
| Replace With | PushButton | `OPTINSTRUMENT_ADD` | Add >> | — | — |
| Replace With | Label | `OPTINSTRUMENT_TO_PROMPT` | Instruments to create: | — | — |
| Replace With | TableView | `OPTINSTRUMENT_TO` | — | — | — |
| Replace With | PushButton | `OPTINSTRUMENT_REMOVE` | Remove | — | — |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### EDITINSTRUMENTSDIALOG

Window title: **Instruments and Staves** · file `r323_3d470fb.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `—` | Add Instrument | — | — |
| Add Instrument | Label | `—` | Ensemble: | — | — |
| Add Instrument | Label | `—` | Instruments in Family: | — | — |
| Add Instrument | ListWidget | `—` | — | — | — |
| Add Instrument | ListWidget | `—` | — | — | — |
| Add Instrument | Label | `—` | Family: | — | — |
| Add Instrument | ListWidget | `—` | — | — | — |
| Add Instrument | CheckBox | `—` | Display instrument names in English | — | unchecked |
| Add Instrument | Label | `—` | Play using this device: | — | — |
| Add Instrument | ComboBox | `—` | — | — | — |
| — | GroupBox | `—` | Staves in Score | — | — |
| Staves in Score | ListWidget | `—` | — | — | — |
| — | PushButton | `—` | Add | — | — |
| — | PushButton | `—` | Move Up | — | — |
| — | PushButton | `—` | Move Down | — | — |
| — | PushButton | `—` | Extra Staff Above | — | — |
| — | PushButton | `—` | Extra Staff Below | — | — |
| — | PushButton | `—` | Remove | — | — |
| — | DialogButtonBox | `—` | — | — | — |

### KEYSIGNATUREDIALOG

Window title: **Key Signature** · file `r240_3d0b7c1.txt` (exact). Opened from: Notations > Common > Key Signature > More Options (K) — Reference p.342.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | RadioButton | `IDC_RADIO_MAJOR` | Major keys | — | unchecked |
| — | RadioButton | `IDC_RADIO_MINOR` | Minor keys | — | unchecked |
| — | Label | `ID_STATIC_SHARPS` | Sharps: | — | — |
| — | TableView | `ID_SHARPS` | — | — | — |
| — | Label | `ID_STATIC_FLATS` | Flats: | — | — |
| — | TableView | `ID_FLATS` | — | — | — |
| — | CheckBox | `ID_HIDEKEYSIG` | Hide | — | unchecked |
| — | CheckBox | `ID_LOCAL_KEYSIG` | One staff only | — | unchecked |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### IDD_ENTERKEYWORDNAME

Window title: **Keyword Name** · file `r321_3d46470.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | LineEdit | `IDC_KEYWORDNAME` | — | — | — |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### LINESTYLEDIALOG

Window title: **Line** · file `r369_3d68560.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `ID_STATIC_313` | Name: | — | — |
| — | LineEdit | `LS_NAME` | — | — | — |
| — | GroupBox | `IDC_CUSTOM1` | Line | — | — |
| Line | Label | `ID_STATIC_315` | Style | — | — |
| Line | ComboBox | `LS_STYLE` | — | — | — |
| Line | Label | `ID_STATIC_316` | Width | — | — |
| Line | LineEdit | `LS_WIDTH` | — | — | — |
| Line | Label | `ID_STATIC_317` | spaces | — | — |
| Line | CheckBox | `LS_HORIZONTAL` | Horizontal | — | unchecked |
| Line | CheckBox | `LS_ANTIALIAS` | Smooth on screen | — | unchecked |
| Line | Label | `LS_DASH_STATIC` | Dash | — | — |
| Line | LineEdit | `LS_DASH` | — | — | — |
| Line | Label | `ID_STATIC_318` | spaces | — | — |
| Line | Label | `LS_GAP_STATIC` | Gap | — | — |
| Line | LineEdit | `LS_GAP` | — | — | — |
| Line | Label | `ID_STATIC_319` | spaces | — | — |
| Line | CheckBox | `LS_DRAW_LINE_AFTER_START_SYMBOL` | Right of symbols/text | — | unchecked |
| — | GroupBox | `IDC_CUSTOM2` | Start | — | — |
| Start | PushButton | `LS_SELECT_START_SYMBOL` | Select... | — | — |
| Start | Label | `LS_START_ITEM_DY_SPACES_STATIC` | spaces right | — | — |
| Start | RadioButton | `LS_START_SYMBOL_ENABLED` | Symbol | — | unchecked |
| Start | LineEdit | `LS_START_ITEM_DY` | — | — | — |
| Start | Label | `LS_START_ITEM_DX_SPACES_STATIC` | spaces up | — | — |
| Start | RadioButton | `LS_START_CAP_ARROW` | Arrow | — | unchecked |
| Start | ComboBox | `LS_START_CAP_ARROW_TYPE` | — | — | — |
| Start | RadioButton | `LS_START_CAP_NOTCH` | Hook | — | unchecked |
| Start | LineEdit | `LS_START_CAP_NOTCH_HEIGHT` | — | — | — |
| Start | LineEdit | `LS_START_ITEM_DX` | — | — | — |
| Start | Label | `ID_STATIC_320` | Cap: | — | — |
| Start | RadioButton | `LS_START_TEXT_ENABLED` | Text | — | unchecked |
| Start | Label | `ID_STATIC_321` | spaces up | — | — |
| Start | PushButton | `LS_START_TEXT_SET_BUTTON` | Edit... | — | — |
| Start | RadioButton | `LS_START_CAP_NONE` | None | — | unchecked |
| Start | RadioButton | `LS_NO_START` | None | — | unchecked |
| — | GroupBox | `IDC_CUSTOM3` | Continuation | — | — |
| Continuation | Label | `LS_MID_ITEM_DY_SPACES_STATIC` | spaces right | — | — |
| Continuation | RadioButton | `LS_MID_SYMBOL_ENABLED` | Symbol | — | — |
| Continuation | Label | `LS_MID_ITEM_DX_SPACES_STATIC` | spaces up | — | — |
| Continuation | RadioButton | `LS_MID_TEXT_ENABLED` | Text | — | — |
| Continuation | PushButton | `LS_MID_TEXT_SET_BUTTON` | Edit... | — | — |
| Continuation | LineEdit | `LS_MID_ITEM_DX` | — | — | — |
| Continuation | RadioButton | `LS_MID_NO` | None | — | — |
| Continuation | PushButton | `LS_SELECT_MID_SYMBOL` | Select... | — | — |
| Continuation | LineEdit | `LS_MID_ITEM_DY` | — | — | — |
| — | GroupBox | `IDC_CUSTOM4` | End | — | — |
| End | RadioButton | `LS_NO_END` | None | — | — |
| End | Label | `ID_STATIC_322` | Cap: | — | — |
| End | LineEdit | `LS_END_ITEM_DY` | — | — | — |
| End | RadioButton | `LS_END_SYMBOL_ENABLED` | Symbol | — | — |
| End | PushButton | `LS_END_TEXT_SET_BUTTON` | Edit... | — | — |
| End | RadioButton | `LS_END_TEXT_ENABLED` | Text | — | — |
| End | LineEdit | `LS_END_CAP_NOTCH_HEIGHT` | — | — | — |
| End | Label | `ID_STATIC_323` | spaces up | — | — |
| End | Label | `LS_END_ITEM_DX_SPACES_STATIC` | spaces up | — | — |
| End | Label | `LS_END_ITEM_DY_SPACES_STATIC` | spaces right | — | — |
| End | RadioButton | `LS_END_CAP_NOTCH` | Hook | — | unchecked |
| End | RadioButton | `LS_END_CAP_ARROW` | Arrow | — | unchecked |
| End | RadioButton | `LS_END_CAP_NONE` | None | — | unchecked |
| End | PushButton | `LS_SELECT_END_SYMBOL` | Select... | — | — |
| End | ComboBox | `LS_END_CAP_ARROW_TYPE` | — | — | — |
| End | LineEdit | `LS_END_ITEM_DX` | — | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### LINESTYLESDIALOG

Window title: **Lines** · file `r386_3d71e2d.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `LINE_STAFF_STYLES_PROMPT` | Staff lines: | — | — |
| — | TableView | `LINE_STAFF_STYLES` | — | — | — |
| — | Label | `LINE_SYSTEM_STYLES_PROMPT` | System lines: | — | — |
| — | TableView | `LINE_SYSTEM_STYLES` | — | — | — |
| — | Label | `IDC_STATIC_LINESTYLE_NAME` | — | — | — |
| — | PushButton | `LSM_MODIFY` | Edit... | — | — |
| — | PushButton | `LSM_CREATE` | New... | — | — |
| — | PushButton | `LSM_DELETE` | Delete | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### Dialog

Window title: **Link Source** · file `r279_3d27de7.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `label` | Sibelius will embed a copy of the image for ease of use when sharing files. | — | — |
| — | Label | `label_2` | You can also choose whether to link against an external file. | — | — |
| — | CheckBox | `checkLink` | Link to external file | — | — |
| — | RadioButton | `radioAbsolute` | Absolute path | — | — |
| — | RadioButton | `radioRelative` | Relative path | — | — |
| — | LineEdit | `editPath` | — | — | — |
| — | PushButton | `buttonBrowse` | Browse... | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### IDD_LIVETEMPOCONFIGURATIONDIALOG

Window title: **Live Tempo Options** · file `r253_3d132ae.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `IDS_LEADIN` | Count-in | — | — |
| Count-in | Label | `IDS_LEADIN_DESCRIPTION` | This allows you to alter the length of the count-in when starting to record Live Tempo. | — | — |
| Count-in | SpinBox | `IDC_LEADIN_SPIN` | — | range 0–99 step 1 | value 0 |
| Count-in | RadioButton | `IDC_LEADIN_BARS` | bars | — | unchecked |
| Count-in | RadioButton | `IDC_LEADIN_BEATS` | beats | — | unchecked |
| — | GroupBox | `IDS_USE_BEAT_MULTIPLES` | Beat Multiples | — | — |
| Beat Multiples | Label | `IDS_BEAT_MULTIPLES_DESCRIPTION` | When 'Allow beat multiples' is switched on, Sibelius allows your taps to be interpreted as subdivisions (e.g. tapping eighth notes in 4/4) or multiple beats (e.g. tapping one in a bar in 3/4). | — | — |
| Beat Multiples | CheckBox | `IDC_USE_BEAT_MULTIPLES` | Allow beat multiples | — | checked |
| — | GroupBox | `IDS_SENSITIVITY` | Sensitivity | — | — |
| Sensitivity | Label | `IDS_LEADIN` | Adjust this slider to make the playback during Live Tempo recording smoother or more responsive according to your preference. | — | — |
| Sensitivity | Label | `IDS_SMOOTHER` | Smoother | — | — |
| Sensitivity | Slider | `IDC_SENSITIVITY_SLIDER` | — | range 0–99 step 1 | value 0 |
| Sensitivity | Label | `IDS_LEADIN` | More responsive | — | — |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### IDD_LIVETEMPOTAPPOINTS

Window title: **Live Tempo Tap Points** · file `r399_3d7b711.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `IDC_LT_TP_OPERATION_STATIC` | Add or Remove Tap Points | — | — |
| Add or Remove Tap Points | RadioButton | `IDC_IT_TP_ADD_TAP_POINTS` | Add tap points | — | unchecked |
| Add or Remove Tap Points | RadioButton | `IDC_LT_TP_REMOVE_TAP_POINTS` | Remove tap points | — | unchecked |
| — | GroupBox | `IDC_LT_TP_RANGE_STATIC` | Range of Operation | — | — |
| Range of Operation | RadioButton | `IDC_LT_TP_APPLY_TO_RANGE_TOP_STAFF_RHYTHM` | Use rhythm of top staff of selection | — | unchecked |
| Range of Operation | CheckBox | `IDC_LT_TP_INCLUDE_RESTS` | Include rests | — | unchecked |
| Range of Operation | RadioButton | `IDC_LT_TP_APPLY_TO_SELECTION_RANGE` | Apply to range of selection | — | unchecked |
| Range of Operation | RadioButton | `IDC_LT_TP_APPLY_TO_ENTIRE_SCORE` | Apply to entire score | — | unchecked |
| Range of Operation | CheckBox | `IDC_LT_TP_REPLACE_EXISTING` | Replace existing tap points | — | unchecked |
| — | GroupBox | `IDC_LT_TP_FREQUENCY_STATIC` | Frequency of tap points | — | — |
| Frequency of tap points | RadioButton | `IDC_LT_TP_FREQ_BEAT` | Apply a tap point every beat | — | unchecked |
| Frequency of tap points | RadioButton | `IDC_LT_TP_FREQ_BAR_BEGINNING` | Apply a tap point at the start of every bar | — | unchecked |
| Frequency of tap points | RadioButton | `IDC_LT_TP_FREQ_EVERY_HALF_BAR` | Apply a tap point every half bar | — | unchecked |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### IDD_TEACHER_LOG_IN_DIALOG

Window title: **Log-in** · file `r516_3dbec15.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_INFO_STATIC` | Enter the teacher password from the Licence Server Control Panel to interact with other computers in your classroom. | — | — |
| — | LineEdit | `IDC_PASSWORD_EDIT` | — | — | — |
| — | CheckBox | `IDC_REMEMBER_ME_CHECKBOX` | Keep me logged in on this computer | — | unchecked |
| — | Label | `IDC_PASSWORD_STATIC` | (This saves your password so you don't need to log in next time.) | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### SoundLoadingLowMemoryDialog

Window title: **Low Memory Warning** · file `r289_3d2d742.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `label` | — | — | — |
| — | RadioButton | `switchConfigButton` | Switch to a different playback configuration | — | — |
| — | ListWidget | `configListWidget` | — | — | — |
| — | RadioButton | `reduceButton` | Reduce number of slots | — | — |
| — | LineEdit | `slotLimitEdit` | — | — | — |
| — | RadioButton | `continueButton` | Continue loading | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### IDD_DODGER_DIALOG

Window title: **Magnetic Layout Options** · file `r309_3d3d4fe.txt` (exact). Opened from: Layout > Magnetic Layout launcher — Reference p.664.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | TableView | `IDC_LISTOBJECTS` | — | — | — |
| — | GroupBox | `IDC_AVOIDANCEGROUPBOX` | Avoid Collisions | — | — |
| Avoid Collisions | CheckBox | `IDC_CHECKFIXED` | Avoid collisions by moving (spaces): | — | unchecked |
| Avoid Collisions | CheckBox | `IDC_CHECKFREEDOMUP` | Up: | — | unchecked |
| Avoid Collisions | CheckBox | `IDC_CHECKFREEDOMLEFT` | Left: | — | unchecked |
| Avoid Collisions | DoubleSpinBox | `IDC_SPINFREEDOMLEFT` | — | range 0.000000000000000–99.000000000000000 step 1.000000000000000 | value 0.000000000000000 |
| Avoid Collisions | CheckBox | `IDC_CHECKFREEDOMDOWN` | Down: | — | unchecked |
| Avoid Collisions | DoubleSpinBox | `IDC_SPINFREEDOMDOWN` | — | range 0.000000000000000–99.000000000000000 step 1.000000000000000 | value 0.000000000000000 |
| Avoid Collisions | CheckBox | `IDC_CHECKFREEDOMRIGHT` | Right: | — | unchecked |
| Avoid Collisions | DoubleSpinBox | `IDC_SPINFREEDOMRIGHT` | — | range 0.000000000000000–99.000000000000000 step 1.000000000000000 | value 0.000000000000000 |
| Avoid Collisions | DoubleSpinBox | `IDC_SPINFREEDOMUP` | — | — | — |
| Avoid Collisions | Label | `IDC_STATIC` | Minimum distance around object (spaces): | — | — |
| Avoid Collisions | Label | `IDC_STATIC` | Above: | — | — |
| Avoid Collisions | DoubleSpinBox | `IDC_SPINMARGINUP` | — | range 0.000000000000000–99.000000000000000 step 1.000000000000000 | value 0.000000000000000 |
| Avoid Collisions | Label | `IDC_STATIC` | Left: | — | — |
| Avoid Collisions | DoubleSpinBox | `IDC_SPINMARGINLEFT` | — | range 0.000000000000000–99.000000000000000 step 1.000000000000000 | value 0.000000000000000 |
| Avoid Collisions | Label | `IDC_STATIC` | Below: | — | — |
| Avoid Collisions | DoubleSpinBox | `IDC_SPINMARGINDOWN` | — | range 0.000000000000000–99.000000000000000 step 1.000000000000000 | value 0.000000000000000 |
| Avoid Collisions | Label | `IDC_STATIC` | Right: | — | — |
| Avoid Collisions | DoubleSpinBox | `IDC_SPINMARGINRIGHT` | — | range 0.000000000000000–99.000000000000000 step 1.000000000000000 | value 0.000000000000000 |
| — | GroupBox | `IDC_GROUPSGROUPBOX` | Grouped Objects | — | — |
| Grouped Objects | CheckBox | `IDC_CHECK_BUCKET_HORIZONTALLY` | Group similar objects in primary group: | — | unchecked |
| Grouped Objects | ComboBox | `IDC_COMBO_BUCKETS_HORIZONTAL` | — | — | — |
| Grouped Objects | CheckBox | `IDC_CHECK_BUCKET_VERTICALLY` | Group similar objects in secondary group: | — | unchecked |
| Grouped Objects | ComboBox | `IDC_COMBO_BUCKETS_VERTICAL` | — | — | — |
| Grouped Objects | Label | `IDC_STATIC` | Grouped objects must be within: | — | — |
| Grouped Objects | CheckBox | `IDC_CHECK_XCATCHMENT` | — | — | unchecked |
| Grouped Objects | DoubleSpinBox | `IDC_SPIN_XCATCHMENT` | — | range 0.000000000000000–99.000000000000000 step 1.000000000000000 | value 0.000000000000000 |
| Grouped Objects | Label | `IDC_STATIC` | spaces horizontally | — | — |
| Grouped Objects | CheckBox | `IDC_CHECK_YCATCHMENT` | — | — | unchecked |
| Grouped Objects | DoubleSpinBox | `IDC_SPIN_YCATCHMENT` | — | range 0.000000000000000–99.000000000000000 step 1.000000000000000 | value 0.000000000000000 |
| Grouped Objects | Label | `IDC_STATIC` | spaces vertically | — | — |
| Grouped Objects | Label | `IDC_STATIC` | With a maximum gap between objects of: | — | — |
| Grouped Objects | CheckBox | `IDC_CHECK_XEXTENSIBILITY` | — | — | unchecked |
| Grouped Objects | DoubleSpinBox | `IDC_SPIN_XEXTENSIBILITY` | — | range 0.000000000000000–99.000000000000000 step 1.000000000000000 | value 0.000000000000000 |
| Grouped Objects | Label | `IDC_STATIC` | spaces horizontally | — | — |
| Grouped Objects | CheckBox | `IDC_CHECK_YEXTENSIBILITY` | — | — | unchecked |
| Grouped Objects | DoubleSpinBox | `IDC_SPIN_YEXTENSIBILITY` | — | range 0.000000000000000–99.000000000000000 step 1.000000000000000 | value 0.000000000000000 |
| Grouped Objects | Label | `IDC_STATIC` | spaces vertically | — | — |
| Grouped Objects | CheckBox | `IDC_CHECK_SPLITTABLE` | Split group under duress | — | unchecked |
| Grouped Objects | Label | `IDC_OVERRIDDENSTATIC` | Overridden attributes: | — | — |
| Grouped Objects | TableView | `IDC_LISTMASK` | — | — | — |
| — | CheckBox | `IDC_CHECKSANITY` | Show all types of object | — | unchecked |
| — | PushButton | `ID_BUTTONRESTORE` | Restore Defaults | — | — |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### IDD_ENTEREMAILRECIPIENTDIALOG

Window title: **Mail To** · file `r436_3d909e5.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_STATIC` | Type the name of the person you want to send the score to, their email address, and then edit the message. When you're ready, click Send to send the email using your email program. | — | — |
| — | Label | `IDC_STATIC_NAME` | Name: | — | — |
| — | Label | `IDC_STATIC_EMAILADDRESS` | Address: | — | — |
| — | LineEdit | `IDC_NAME` | — | — | — |
| — | LineEdit | `IDC_EMAILADDRESS` | — | — | — |
| — | Label | `IDC_INVALID_EMAIL_ERROR_TEXT` | This email address is invalid | — | — |
| — | Label | `IDC_STATIC_SUBJECT` | Subject: | — | — |
| — | LineEdit | `IDC_SUBJECT` | — | — | — |
| — | Label | `IDC_STATIC_MESSAGE` | Message: | — | — |
| — | PlainTextEdit | `IDC_EDIT_MESSAGE_TEXT` | — | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### PLUGINDATADIALOG

Window title: **ManuScript Data** · file `r412_3d824e0.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `ID_STATIC_370` | Data (e.g. Name \\\"value\\\") : | — | — |
| — | PlainTextEdit | `ID_PLUGINDATACODE` | — | — | — |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### PLUGINMETHODDIALOG

Window title: **ManuScript Method** · file `r440_3d93a18.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `ID_STATIC_371` | Name: | — | — |
| — | LineEdit | `ID_PLUGINMETHODNAME` | — | — | — |
| — | Label | `ID_STATIC_372` | Parameters: | — | — |
| — | LineEdit | `ID_PLUGINMETHODPARAMS` | — | — | — |
| — | PlainTextEdit | `ID_PLUGINMETHODCODE` | — | — | — |
| — | PushButton | `ID_PLUGINSYNTAXCHECK` | Check Syntax | — | — |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### EDITPLUGINDIALOG

Window title: **ManuScript Plug-in** · file `r438_3d923bc.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `ID_STATIC_51` | Methods: | — | — |
| — | ListWidget | `ID_PLUGINMETHODS` | — | — | — |
| — | Label | `ID_STATIC_52` | Dialogs: | — | — |
| — | ListWidget | `ID_PLUGINDIALOGS` | — | — | — |
| — | Label | `ID_STATIC_53` | Data: | — | — |
| — | ListWidget | `ID_PLUGINDATA` | — | — | — |
| — | RadioButton | `ID_PLUGINCHOOSEMETHOD` | Method | — | unchecked |
| — | RadioButton | `ID_PLUGINCHOOSEDIALOG` | Dialog | — | unchecked |
| — | RadioButton | `ID_PLUGINCHOOSEDATA` | Data | — | unchecked |
| — | PushButton | `ID_PLUGINADD` | Add | — | — |
| — | PushButton | `ID_PLUGINEDIT` | Edit | — | — |
| — | PushButton | `ID_PLUGINDELETE` | Delete | — | — |
| — | PushButton | `ID_PLUGINRUN` | Run | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### IDD_EDITCOMMANDSETSDIALOG

Window title: **Menu and Shortcut Sets** · file `r314_3d403fb.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | ListWidget | `IDC_LIBLIST` | — | — | — |
| — | PushButton | `IDC_DUPLICATE` | Duplicate | — | — |
| — | PushButton | `IDC_RENAME` | Rename | — | — |
| — | PushButton | `IDC_DELETE` | Delete | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### ARRANGEWARNINGDIALOG

Window title: **Message** · file `r396_3d78b6a.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_ARRANGEWARNINGDIALOG_TEXT1` | — | — | — |
| — | Label | `IDC_ARRANGEWARNINGDIALOG_TEXT2` | — | — | — |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### IDD_MIDIEXPORTOPTIONSDIALOG

Window title: **MIDI Export Options** · file `r442_3d948ae.txt` (exact). Opened from: File > Export > MIDI — Reference p.98.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `IDC_TARGETDEVICE_GROUPBOX` | Target Device | — | — |
| Target Device | Label | `IDS_TARGETDEVICESSTRING` | This MIDI file will be played back using: | — | — |
| Target Device | RadioButton | `IDC_USECURRENTDEVICES` | The current playback devices | — | unchecked |
| Target Device | RadioButton | `IDC_USESPECIFICDEVICETYPE` | A different playback device: | — | unchecked |
| Target Device | ComboBox | `IDC_SOUNDSETCOMBO` | — | — | — |
| — | GroupBox | `IDC_MIDIFILETYPE_GROUPBOX` | MIDI File Type | — | — |
| MIDI File Type | RadioButton | `IDC_TYPE0` | Type 0 | — | unchecked |
| MIDI File Type | RadioButton | `IDC_TYPE1` | Type 1 | — | unchecked |
| MIDI File Type | Label | `IDS_TICKRESOLUTION` | Tick resolution: | — | — |
| MIDI File Type | ComboBox | `IDC_TICKRESOLUTION` | — | — | — |
| MIDI File Type | Label | `IDS_PPQN` | PPQN | — | — |
| MIDI File Type | CheckBox | `IDC_EXPORT_PICKUP_BARS` | Export pick-up bars as full bars padded with rests | — | unchecked |
| — | GroupBox | `IDS_INSTRUMENTS_GROUPBOX` | Instruments | — | — |
| Instruments | CheckBox | `IDC_OMIT_MUTED_INSTRUMENTS_CHECK` | Omit muted instruments | — | unchecked |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### Dialog

Window title: **Missing Fonts** · file `r497_3db3f28.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `label` | One or more fonts in your score were not found on your computer. For each, choose a font and style to replace it with, or choose '(Unchanged)' to let Sibelius substitute the font when the score is drawn without modifying the score. To make this score always use the fonts Sibelius would draw it with on this computer, click 'Use Defaults'. | — | — |
| — | TableView | `tableWidget` | — | — | — |
| — | PushButton | `useDefaults` | Use Defaults | — | — |
| — | CheckBox | `dontShowAgain` | Don't show this again | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### Dialog

Window title: **Missing Graphic Files** · file `r418_3d864c0.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `label` | One or more graphics in your score are linked to external files that can no longer be found. For each, choose whether to find the external file, unlink so that it no longer depends on an external file, or delete it from your score. | — | — |
| — | TableView | `tableFiles` | — | — | — |
| — | PushButton | `buttonFind` | Find Graphic... | — | — |
| — | PushButton | `buttonUnlink` | Unlink | — | — |
| — | PushButton | `buttonDelete` | Delete | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### IDD_USO_APPEARANCE_OPTIONS_DLG

Window title: **More Update Score Options** · file `r338_3d51c79.txt` (exact). Opened from: Update Score > More Options... — Reference p.28.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | CheckBox | `IDC_SLURS_ON_NORMAL` | Magnetic slurs on normal notes | — | unchecked |
| — | CheckBox | `IDC_SLURS_CONVERT_CROSS` | Magnetic slurs on cross-staff notes | — | checked |
| — | CheckBox | `IDC_UPDATE_STEMS` | Version 1.3 stem length rule | — | unchecked |
| — | CheckBox | `IDC_UPDATE_VOICE_POSITIONING` | Version 2 voice positioning rule | — | unchecked |
| — | CheckBox | `IDC_UPDATE_TUPLETS` | Magnetic tuplets | — | unchecked |
| — | CheckBox | `IDC_UPDATE_FIX_ENHARMONICS` | Adjust note spelling in transposing instruments in remote keys | — | unchecked |
| — | CheckBox | `IDC_CONTRACT_SPACINGS` | Allow note and staff spacings to be contracted | — | unchecked |
| — | CheckBox | `IDC_UPDATE_BEAM_ANGLES` | Optical beam positions | — | unchecked |
| — | CheckBox | `IDC_UPDATE_TIE_OPTIONS` | Optical ties | — | unchecked |
| — | CheckBox | `IDC_RESPACE_SCORE` | Optical note spacing | — | unchecked |
| — | CheckBox | `IDC_NEW_CONFLICTING_VOICES_RULE` | Hidden notes and rests don't affect stem directions and rests | — | unchecked |
| — | Label | `IDS_RESPACE_SCORE` | This will change the note spacing of the whole score. Any previous manual adjustments to note spacing will be lost. | — | — |
| — | CheckBox | `IDC_V5_TEXT_Y_POSITIONING_RULE` | Version 5 vertical text positioning rule | — | unchecked |
| — | CheckBox | `IDC__BEAMRESTS_NORMAL_STEM_LENGTHS` | Adjust stem lengths to avoid beamed rests | — | unchecked |
| — | CheckBox | `IDC_USE_AUTO_CAUTIONARIES` | Draw automatic cautionary accidentals | — | unchecked |
| — | CheckBox | `IDC_USE_NEW_SLUR_DIRECTION_RULE` | Position slurs on mixed stem notes above the notes | — | unchecked |
| — | CheckBox | `IDC_EXTEND_TUPLETS_TO_LAST_NOTE` | Extend tuplet brackets to last note in tuplet | — | unchecked |
| — | PushButton | `IDB_SELECTALL` | Use All | — | — |
| — | PushButton | `IDB_SELECTNONE` | Use None | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### IDD_NEWCHORDLIBRARYDIALOG

Window title: **New Chord Diagram Library** · file `r312_3d3fca0.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_STATIC` | Please enter a name for the new library: | — | — |
| — | LineEdit | `IDC_NAME` | — | — | — |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### NEWPLUGINDIALOG

Window title: **New ManuScript Plug-in** · file `r504_3db95a4.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `ID_STATIC_346` | Name (without spaces): | — | — |
| — | LineEdit | `ID_PLUGINNAME` | — | — | — |
| — | CheckBox | `ID_ADDPLUGINTOMENU` | Add to Plug-ins menu | — | unchecked |
| — | Label | `ID_STATIC_347` | Menu name: | — | — |
| — | LineEdit | `ID_PLUGINMENUTEXT` | — | — | — |
| — | Label | `ID_PLUGINMENUCATEGORY_PROMPT` | Category name: | — | — |
| — | LineEdit | `ID_PLUGINMENUCATEGORY` | — | — | — |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### IDD_VIRTUALPARTEDITDIALOG

Window title: **New Part / Score Subset** · file `r421_3d87434.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_VIRTUAL_PART_EDIT_STATIC` | Staves available: | — | — |
| — | ListWidget | `IDC_STAVES_NOT_IN_PART` | — | — | — |
| — | RadioButton | `IDC_BUTTON_NEW_PART` | Create New Part | — | — |
| — | RadioButton | `IDC_BUTTON_NEW_SUBSET` | Create New Score Subset | — | — |
| — | PushButton | `IDC_ADD_TO_PART` | Add Staves >> | — | — |
| — | PushButton | `IDC_REMOVE_FROM_PART` | << Remove Staves | — | — |
| — | Label | `IDC_VIRTUAL_PART_EDIT_STATIC2` | Included Staves: | — | — |
| — | ListWidget | `IDC_STAVES_IN_PART` | — | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### IDD_CREATE_VERSION_DIALOG_NO_COMMENT_ON_CLOSE

Window title: **New Version** · file `r358_3d6030c.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_INFO_FOR_CLOSE_STATIC` | Do you want to create a version and save the changes to your score now? | — | — |
| — | Label | `IDC_NAME_STATIC` | Version name: | — | — |
| — | LineEdit | `IDC_VERSION_NAME_EDIT` | — | — | — |
| — | PushButton | `IDC_YES` | Yes | — | — |
| — | PushButton | `IDC_NO` | No | — | — |
| — | PushButton | `IDCANCEL` | Cancel | — | — |

### IDD_CREATE_VERSION_DIALOG_NO_COMMENT

Window title: **New Version** · file `r353_3d5cb82.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_NAME_STATIC` | Version name: | — | — |
| — | LineEdit | `IDC_VERSION_NAME_EDIT` | — | — | — |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### IDD_CREATE_VERSION_DIALOG_WITH_COMMENT_ON_CLOSE

Window title: **New Version** · file `r360_3d610b2.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_INFO_FOR_CLOSE_STATIC` | Do you want to create a version and save the changes to your score now? | — | — |
| — | Label | `IDC_NAME_STATIC` | Version name: | — | — |
| — | LineEdit | `IDC_VERSION_NAME_EDIT` | — | — | — |
| — | Label | `IDC_COMMENT_STATIC` | Comment: | — | — |
| — | PlainTextEdit | `IDC_COMMENT_EDIT` | — | — | — |
| — | PushButton | `IDC_YES` | Yes | — | — |
| — | PushButton | `IDC_NO` | No | — | — |
| — | PushButton | `IDCANCEL` | Cancel | — | — |

### IDD_CREATE_VERSION_DIALOG_WITH_COMMENT

Window title: **New Version** · file `r355_3d5dd1e.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_NAME_STATIC` | Version name: | — | — |
| — | LineEdit | `IDC_VERSION_NAME_EDIT` | — | — | — |
| — | Label | `IDC_COMMENT_STATIC` | Comment: | — | — |
| — | PlainTextEdit | `IDC_COMMENT_EDIT` | — | — | — |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### IDD_NEW_EDIT_VOICING_DIALOG

Window title: **New Voicing** · file `r473_3da811c.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `IDC_SPECIFY_VOICING_GROUPBOX` | Specify Voicing | — | — |
| Specify Voicing | Label | `IDC_SPECIFY_VOICING_STATIC` | Specify a voicing to be associated with this chord type (for a chord build on C). You can either play notes in from a MIDI device, or click keys on the keyboard below: | — | — |
| Specify Voicing | Label | `IDC_C1_STATIC` | Foo | — | — |
| Specify Voicing | Label | `IDC_C2_STATIC` | Bar | — | — |
| Specify Voicing | Label | `IDC_C3_STATIC` | Baz | — | — |
| Specify Voicing | Label | `IDC_CHORD_NOTES_STATIC` | Chord notes: | — | — |
| Specify Voicing | LineEdit | `IDC_CHORD_NOTES_EDIT` | — | — | — |
| Specify Voicing | CheckBox | `IDC_ANY_OCTAVE_CHECK` | Play in any octave (switch this off to make a voicing octave-specific) | — | unchecked |
| Specify Voicing | PushButton | `IDC_OCTAVE_UP` | > | — | — |
| Specify Voicing | PushButton | `IDC_OCTAVE_DOWN` | < | — | — |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### NEW_EDIT_INSTRUMENT_DIALOG

Window title: **(none: embedded pane/page)** · file `r401_3d7c5f5.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `ID_NEW_EDIT_INSTRUMENT_DIALOG_NAME_GROUPBOX` | Name | — | — |
| Name | Label | `ID_NEW_EDIT_INSTRUMENT_DIALOG_NAME_LANGUAGE_STATIC` | Language: | — | — |
| Name | ComboBox | `ID_NEW_EDIT_INSTRUMENT_DIALOG_NAME_LANGUAGE_COMBO` | — | — | — |
| Name | Label | `ID_NEW_EDIT_INSTRUMENT_DIALOG_NAME_STATIC` | Name in dialogs: | — | — |
| Name | LineEdit | `ID_NEW_EDIT_INSTRUMENT_DIALOG_NAME_EDIT` | — | — | — |
| Name | Label | `ID_NEW_EDIT_INSTRUMENT_DIALOG_LONGSCORENAME_STATIC` | Full name in score: | — | — |
| Name | LineEdit | `ID_NEW_EDIT_INSTRUMENT_DIALOG_LONGSCORENAME_EDIT` | — | — | — |
| Name | Label | `ID_NEW_EDIT_INSTRUMENT_DIALOG_SHORTSCORENAME_STATIC` | Short name in score: | — | — |
| Name | LineEdit | `ID_NEW_EDIT_INSTRUMENT_DIALOG_SHORTSCORENAME_EDIT` | — | — | — |
| Name | Label | `ID_NEW_EDIT_INSTRUMENT_DIALOG_PLAYBACK_INSTRUMENT_CHANGE_STATIC` | Instrument change name: | — | — |
| Name | Label | `ID_NEW_EDIT_INSTRUMENT_DIALOG_PLAYBACK_INSTRUMENT_CHANGE_WARNING_STATIC` | Instrument change warning name: | — | — |
| Name | LineEdit | `ID_NEW_EDIT_INSTRUMENT_DIALOG_INSTRUMENT_CHANGE_WARNING_NAME_EDIT` | — | — | — |
| Name | LineEdit | `ID_NEW_EDIT_INSTRUMENT_DIALOG_INSTRUMENT_CHANGE_NAME_EDIT` | — | — | — |
| — | GroupBox | `ID_NEW_EDIT_INSTRUMENT_DIALOG_NOTATION_OPTIONS_GROUPBOX` | Notation Options | — | — |
| Notation Options | Label | `ID_NEW_EDIT_INSTRUMENT_DIALOG_STAFFTYPE_STATIC` | Type of staff: | — | — |
| Notation Options | RadioButton | `ID_NEW_EDIT_INSTRUMENT_DIALOG_NOTATION_OPTIONS_PITCHED` | Pitched | — | unchecked |
| Notation Options | Label | `ID_NEW_EDIT_INSTRUMENT_DIALOG_NOTATION_OPTIONS_PITCHED_STAVES_STATIC` | Number of staves: | — | — |
| Notation Options | ComboBox | `ID_NEW_EDIT_INSTRUMENT_DIALOG_NOTATION_OPTIONS_PITCHED_STAVES_COMBO` | — | — | — |
| Notation Options | RadioButton | `ID_NEW_EDIT_INSTRUMENT_DIALOG_NOTATION_OPTIONS_UNPITCHED` | Unpitched percussion | — | unchecked |
| Notation Options | RadioButton | `ID_NEW_EDIT_INSTRUMENT_DIALOG_NOTATION_OPTIONS_TAB` | Tablature | — | unchecked |
| Notation Options | CheckBox | `ID_NEW_EDIT_INSTRUMENT_DIALOG_VOCAL_STAFF_CHECK` | Vocal staff | — | unchecked |
| Notation Options | PushButton | `ID_NEW_EDIT_INSTRUMENT_DIALOG_NOTATION_OPTIONS_EDIT_STAFFTYPE` | Edit Staff Type... | — | — |
| Notation Options | Label | `ID_NEW_EDIT_INSTRUMENT_DIALOG_NOTATION_OPTIONS_PRIMARYSCORECLEF_STATIC` | Sounding pitch clef: | — | — |
| Notation Options | LineEdit | `ID_NEW_EDIT_INSTRUMENT_DIALOG_NOTATION_OPTIONS_PRIMARYSCORECLEF_EDIT` | — | — | — |
| Notation Options | PushButton | `ID_NEW_EDIT_INSTRUMENT_DIALOG_NOTATION_OPTIONS_PRIMARYSCORECLEF_CHOOSE` | Choose... | — | — |
| Notation Options | CheckBox | `ID_NEW_EDIT_INSTRUMENT_DIALOG_NOTATION_OPTIONS_PARTCLEF_CHECKBOX` | Transposed pitch clef: | — | unchecked |
| Notation Options | LineEdit | `ID_NEW_EDIT_INSTRUMENT_DIALOG_NOTATION_OPTIONS_PARTCLEF_EDIT` | — | — | — |
| Notation Options | PushButton | `ID_NEW_EDIT_INSTRUMENT_DIALOG_NOTATION_OPTIONS_PARTCLEF_CHOOSE` | Choose... | — | — |
| Notation Options | Label | `ID_NEW_EDIT_INSTRUMENT_DIALOG_NOTATION_OPTIONS_SECONDARYSCORECLEF_STATIC` | Clef for second staff: | — | — |
| Notation Options | LineEdit | `ID_NEW_EDIT_INSTRUMENT_DIALOG_NOTATION_OPTIONS_SECONDARYSCORECLEF_EDIT` | — | — | — |
| Notation Options | PushButton | `ID_NEW_EDIT_INSTRUMENT_DIALOG_NOTATION_OPTIONS_SECONDARYSCORECLEF_CHOOSE` | Choose... | — | — |
| Notation Options | Label | `ID_NEW_EDIT_INSTRUMENT_DIALOG_NOTATION_OPTIONS_BRACKET_STATIC` | Bracket with: | — | — |
| Notation Options | ComboBox | `ID_NEW_EDIT_INSTRUMENT_DIALOG_NOTATION_OPTIONS_BRACKET_COMBO` | — | — | — |
| — | GroupBox | `ID_NEW_EDIT_INSTRUMENT_DIALOG_RANGE_GROUPBOX` | Range | — | — |
| Range | Label | `ID_NEW_EDIT_INSTRUMENT_DIALOG_RANGE_STATIC` | Notes outside the range are drawn in red. | — | — |
| Range | ComboBox | `ID_NEW_EDIT_INSTRUMENT_DIALOG_RANGE_COMFORTABLE_LOWEST_NOTENAME` | — | — | — |
| Range | Label | `ID_NEW_EDIT_INSTRUMENT_DIALOG_RANGE_COMFORTABLE_STATIC` | Comfortable: | — | — |
| Range | Label | `ID_NEW_EDIT_INSTRUMENT_DIALOG_RANGE_PROFESSIONAL_STATIC` | Professional: | — | — |
| Range | ComboBox | `ID_NEW_EDIT_INSTRUMENT_DIALOG_RANGE_PROFESSIONAL_LOWEST_NOTENAME` | — | — | — |
| Range | ComboBox | `ID_NEW_EDIT_INSTRUMENT_DIALOG_RANGE_PROFESSIONAL_LOWEST_OCTAVE` | — | — | — |
| Range | ComboBox | `ID_NEW_EDIT_INSTRUMENT_DIALOG_RANGE_PROFESSIONAL_HIGHEST_NOTENAME` | — | — | — |
| Range | ComboBox | `ID_NEW_EDIT_INSTRUMENT_DIALOG_RANGE_COMFORTABLE_LOWEST_OCTAVE` | — | — | — |
| Range | ComboBox | `ID_NEW_EDIT_INSTRUMENT_DIALOG_RANGE_COMFORTABLE_HIGHEST_NOTENAME` | — | — | — |
| Range | ComboBox | `ID_NEW_EDIT_INSTRUMENT_DIALOG_RANGE_COMFORTABLE_HIGHEST_OCTAVE` | — | — | — |
| Range | ComboBox | `ID_NEW_EDIT_INSTRUMENT_DIALOG_RANGE_PROFESSIONAL_HIGHEST_OCTAVE` | — | — | — |
| Range | Label | `ID_NEW_EDIT_INSTRUMENT_DIALOG_RANGE_LOWEST_STATIC` | Lowest | — | — |
| Range | Label | `ID_NEW_EDIT_INSTRUMENT_DIALOG_RANGE_HIGHEST_STATIC` | Highest | — | — |
| — | GroupBox | `ID_NEW_EDIT_INSTRUMENT_DIALOG_TRANSPOSITION` | Transposition | — | — |
| Transposition | ComboBox | `ID_NEW_EDIT_INSTRUMENT_DIALOG_TRANSPOSITION_WRITTENMIDDLEC_NONTRANS_NOTENAME` | — | — | — |
| Transposition | ComboBox | `ID_NEW_EDIT_INSTRUMENT_DIALOG_TRANSPOSITION_WRITTENMIDDLEC_NONTRANS_OCTAVE` | — | — | — |
| Transposition | ComboBox | `ID_NEW_EDIT_INSTRUMENT_DIALOG_TRANSPOSITION_WRITTENMIDDLEC_TRANS_NOTENAME` | — | — | — |
| Transposition | ComboBox | `ID_NEW_EDIT_INSTRUMENT_DIALOG_TRANSPOSITION_WRITTENMIDDLEC_TRANS_OCTAVE` | — | — | — |
| Transposition | Label | `ID_NEW_EDIT_INSTRUMENT_DIALOG_TRANSPOSITION_WRITTENMIDDLEC_STATIC` | Written middle C sounds as: | — | — |
| Transposition | Label | `ID_NEW_EDIT_INSTRUMENT_DIALOG_TRANSPOSITION_NONTRANS_STATIC` | Non-transposing score | — | — |
| Transposition | Label | `ID_NEW_EDIT_INSTRUMENT_DIALOG_TRANSPOSITION_TRANS_STATIC` | Transposing score | — | — |
| — | GroupBox | `ID_NEW_EDIT_INSTRUMENT_DIALOG_PLAYBACK_GROUPBOX` | Playback Defaults | — | — |
| Playback Defaults | Label | `ID_NEW_EDIT_INSTRUMENT_DIALOG_PLAYBACK_BESTSOUND_STATIC` | Best sound: | — | — |
| Playback Defaults | LineEdit | `ID_NEW_EDIT_INSTRUMENT_DIALOG_PLAYBACK_BESTSOUND_EDIT` | — | — | — |
| Playback Defaults | Label | `ID_NEW_EDIT_INSTRUMENT_DIALOG_PLAYBACK_PAN_STATIC1` | Pan: | — | — |
| Playback Defaults | PushButton | `ID_NEW_EDIT_INSTRUMENT_DIALOG_PLAYBACK_BESTSOUND_CHOOSE` | Choose... | — | — |
| Playback Defaults | SpinBox | `ID_NEW_EDIT_INSTRUMENT_DIALOG_PLAYBACK_PAN_SPIN` | — | range 0–99 step 1 | value 0 |
| Playback Defaults | Label | `ID_NEW_EDIT_INSTRUMENT_DIALOG_PLAYBACK_PAN_STATIC2` | (-100 = full left, 100 = full right) | — | — |
| Playback Defaults | Label | `ID_NEW_EDIT_INSTRUMENT_DIALOG_PLAYBACK_DISTANCE_STATIC1` | Distance: | — | — |
| Playback Defaults | SpinBox | `ID_NEW_EDIT_INSTRUMENT_DIALOG_PLAYBACK_DISTANCE_SPIN` | — | range 0–99 step 1 | value 0 |
| Playback Defaults | Label | `ID_NEW_EDIT_INSTRUMENT_DIALOG_PLAYBACK_DISTANCE_STATIC2` | (0-255) | — | — |
| Playback Defaults | Label | `ID_NEW_EDIT_INSTRUMENT_DIALOG_PLAYBACK_VOLUME_STATIC2` | (0-127) | — | — |
| Playback Defaults | SpinBox | `ID_NEW_EDIT_INSTRUMENT_DIALOG_PLAYBACK_VOLUME_SPIN` | — | range 0–99 step 1 | value 0 |
| Playback Defaults | Label | `ID_NEW_EDIT_INSTRUMENT_DIALOG_PLAYBACK_VOLUME_STATIC1` | Volume: | — | — |
| Playback Defaults | ComboBox | `ID_NEW_EDIT_INSTRUMENT_DIALOG_PLAYBACK_GLISS_COMBO` | — | — | — |
| Playback Defaults | Label | `ID_NEW_EDIT_INSTRUMENT_DIALOG_PLAYBACK_GLISS_STATIC` | Glissando type: | — | — |
| — | GroupBox | `IDC_CHORD_SYMBOLS_GROUP` | Chord Symbols | — | — |
| Chord Symbols | Label | `IDC_TAB_INSTRUMENT_BLURB_STATIC` | Tab instrument to use for string tunings: | — | — |
| Chord Symbols | ComboBox | `IDC_CHORD_DIAGRAM_INSTRUMENT_COMBO` | — | — | — |
| Chord Symbols | CheckBox | `IDC_SHOW_GUITAR_DIAGRAMS_CHECK` | Show guitar chord diagrams by default | — | unchecked |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### SPACINGTABLEDIALOG

Window title: **Note Spacing Rule** · file `r476_3da9736.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `ID_STATIC_427` | To apply new values to existing notes, select a passage and choose Reset Note Spacing. | — | — |
| — | GroupBox | `IDC_CUSTOM1` | Note Spacings | — | — |
| Note Spacings | RadioButton | `IDC_EMPTY_BW_TIMESIG` | Empty bar width determined by time signature | — | unchecked |
| Note Spacings | RadioButton | `IDC_EMPTY_BW_FIXED` | Fixed empty bar width: | — | unchecked |
| Note Spacings | LineEdit | `IDC_FIXEDBARRESTWIDTH` | — | — | — |
| Note Spacings | Label | `ID_STATIC_444` | spaces | — | — |
| Note Spacings | Label | `ID_STATIC_445` | Before first note in bar: | — | — |
| Note Spacings | LineEdit | `IDC_DEFAULTSTARTOFBARGAP` | — | — | — |
| Note Spacings | Label | `ID_STATIC_446` | spaces | — | — |
| Note Spacings | Label | `ID_STATIC_429` | Short notes: | — | — |
| Note Spacings | LineEdit | `IDC_MINIMUM` | — | — | — |
| Note Spacings | Label | `ID_STATIC_430` | spaces | — | — |
| Note Spacings | Label | `ID_STATIC_431` | 16th note (semiquaver): | — | — |
| Note Spacings | LineEdit | `IDC_SIXTEENTH` | — | — | — |
| Note Spacings | Label | `ID_STATIC_432` | spaces | — | — |
| Note Spacings | Label | `ID_STATIC_433` | Eighth note (quaver): | — | — |
| Note Spacings | LineEdit | `IDC_EIGHTH` | — | — | — |
| Note Spacings | Label | `ID_STATIC_434` | spaces | — | — |
| Note Spacings | Label | `ID_STATIC_435` | Quarter note (crotchet): | — | — |
| Note Spacings | LineEdit | `IDC_QUARTER` | — | — | — |
| Note Spacings | Label | `ID_STATIC_436` | spaces | — | — |
| Note Spacings | Label | `ID_STATIC_437` | Half note (minim): | — | — |
| Note Spacings | LineEdit | `IDC_HALF` | — | — | — |
| Note Spacings | Label | `ID_STATIC_438` | spaces | — | — |
| Note Spacings | Label | `ID_STATIC_439` | Whole note (semibreve): | — | — |
| Note Spacings | LineEdit | `IDC_WHOLE` | — | — | — |
| Note Spacings | Label | `ID_STATIC_440` | spaces | — | — |
| Note Spacings | Label | `ID_STATIC_441` | Double whole note (breve): | — | — |
| Note Spacings | LineEdit | `IDC_DOUBLEWHOLE` | — | — | — |
| Note Spacings | Label | `ID_STATIC_442` | spaces | — | — |
| Note Spacings | CheckBox | `IDC_ALLOW_SPACE_FOR_VOICE_CONFLICTS` | Allow extra space for colliding voices | — | unchecked |
| — | GroupBox | `IDC_LEADING_SEPERATOR2` | Grace Notes | — | — |
| Grace Notes | Label | `IDC_LEADING_EXPLANATION` | Space around grace notes: | — | — |
| Grace Notes | LineEdit | `IDC_GRACE_SPACE` | — | — | — |
| Grace Notes | Label | `ID_STATIC_453` | spaces | — | — |
| Grace Notes | Label | `IDC_LEADING_EXPLANATION` | Extra space after last grace note: | — | — |
| Grace Notes | LineEdit | `IDC_LAST_GRACE_SPACE` | — | — | — |
| Grace Notes | Label | `ID_STATIC_454` | spaces | — | — |
| — | GroupBox | `IDC_CHORD_SYMBOLS_GROUPBOX` | Chord Symbols | — | — |
| Chord Symbols | CheckBox | `IDC_SPACE_CHORD_SYMBOLS` | Allow space for chord symbols | — | unchecked |
| Chord Symbols | Label | `IDC_MIN_GAP_BETWEN_CHORDS_STATIC` | Minimum gap between chords: | — | — |
| Chord Symbols | LineEdit | `IDC_SPACE_BETWEEN_CHORDS_EDIT` | — | — | — |
| Chord Symbols | Label | `IDC_SPACES_STATIC` | spaces | — | — |
| — | GroupBox | `IDC_LEADING_SEPERATOR` | Minimum Space | — | — |
| Minimum Space | Label | `IDC_LEADING_EXPLANATION` | This is the minimum space required to prevent the music looking cramped when the spacing is tight. | — | — |
| Minimum Space | Label | `IDC_LEADING_EXPLANATION` | Around noteheads (and dots): | — | — |
| Minimum Space | LineEdit | `IDC_MIN_NOTE` | — | — | — |
| Minimum Space | Label | `ID_STATIC_451` | spaces | — | — |
| Minimum Space | Label | `IDC_LEADING_EXPLANATION` | Before accidentals: | — | — |
| Minimum Space | LineEdit | `IDC_MIN_ACCIDENTAL` | — | — | — |
| Minimum Space | Label | `ID_STATIC_450` | spaces | — | — |
| Minimum Space | Label | `IDC_BEFORE_ARPEGGIO_STATIC` | Before arpeggio: | — | — |
| Minimum Space | LineEdit | `IDC_BEFORE_ARPEGGIO` | — | — | — |
| Minimum Space | Label | `IDC_BEFORE_ARPEGGIO_SPACES_STATIC` | spaces | — | — |
| Minimum Space | Label | `IDC_LEADING_EXPLANATION` | After tails with stem up: | — | — |
| Minimum Space | LineEdit | `IDC_MIN_HOOK` | — | — | — |
| Minimum Space | Label | `ID_STATIC_449` | spaces | — | — |
| Minimum Space | Label | `IDC_LEADING_EXPLANATION` | Around leger lines: | — | — |
| Minimum Space | LineEdit | `IDC_MIN_LEGER` | — | — | — |
| Minimum Space | Label | `ID_STATIC_448` | spaces | — | — |
| Minimum Space | Label | `ID_STATIC_455` | After start of bar: | — | — |
| Minimum Space | LineEdit | `IDC_MIN_START_OF_BAR` | — | — | — |
| Minimum Space | Label | `ID_STATIC_456` | spaces | — | — |
| Minimum Space | Label | `ID_STATIC_447` | Before end of bar: | — | — |
| Minimum Space | LineEdit | `IDC_MIN_END_OF_BAR` | — | — | — |
| Minimum Space | Label | `ID_STATIC_452` | spaces | — | — |
| — | GroupBox | `IDC_LYRICS_SEPERATOR2` | Ties | — | — |
| Ties | Label | `IDC_LEADING_EXPLANATION2` | Min space (tie above/below note): | — | — |
| Ties | LineEdit | `HS_MIN_TIE_SPACING` | — | — | — |
| Ties | Label | `ID_STATIC_457` | spaces | — | — |
| Ties | Label | `IDC_LEADING_EXPLANATION3` | Min space (tie between notes): | — | — |
| Ties | LineEdit | `HS_MIN_TIE_SPACING_CHORDS` | — | — | — |
| Ties | Label | `ID_STATIC_458` | spaces | — | — |
| — | GroupBox | `IDC_LYRICS_SEPERATOR` | Lyrics | — | — |
| Lyrics | CheckBox | `ID_INCLUDE_LYRIC_WIDTH` | Allow space for lyrics | — | unchecked |
| Lyrics | CheckBox | `IDC_LYRICS_OVERHANG_BARLINE` | Allow first syllable to overhang barline | — | unchecked |
| Lyrics | CheckBox | `IDC_ALLOW_SPACE_FOR_HYPHEN` | Allow extra space for hyphens | — | unchecked |
| Lyrics | Label | `ID_STATIC_139` | Minimum gap between lyrics: | — | — |
| Lyrics | LineEdit | `IDC_SPACE_BETWEEN_LYRICS` | — | — | — |
| Lyrics | Label | `ID_STATIC_140` | spaces | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### NOTESTYLEDIALOG

Window title: **Notehead** · file `r354_3d5cfb5.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `ID_STATIC_348` | Name: | — | — |
| — | LineEdit | `ID_NSNAME` | — | — | — |
| — | CheckBox | `IDC_NOTEHEAD_PLAYS` | Plays | — | unchecked |
| — | CheckBox | `IDC_NOTEHEAD_TRANSPOSES` | Transposes | — | unchecked |
| — | CheckBox | `IDC_NOTEHEAD_ACCIDENTALS` | Accidental | — | unchecked |
| — | CheckBox | `IDC_NOTEHEAD_LEGERS` | Leger lines | — | unchecked |
| — | CheckBox | `IDC_NOTEHEAD_STEM` | Stem | — | unchecked |
| — | GroupBox | `IDC_CUSTOM1` | Notehead Symbols | — | — |
| Notehead Symbols | Label | `ID_STATIC_350` | Quarter note | — | — |
| Notehead Symbols | Label | `ID_STATIC_351` | Half note | — | — |
| Notehead Symbols | Label | `ID_STATIC_352` | Whole note | — | — |
| Notehead Symbols | Label | `ID_STATIC_353` | Double whole note | — | — |
| Notehead Symbols | PushButton | `ID_NSCHANGESYMBOL` | Change Symbol... | — | — |
| Notehead Symbols | Label | `IDC_NOTEHEAD_STEMUP` | Stem Up: | — | — |
| Notehead Symbols | Label | `IDC_NOTEHEAD_STEMUP_SHORTEN` | Shorten stem by | — | — |
| Notehead Symbols | LineEdit | `IDC_NOTEHEAD_SHORTENUP_EDIT` | — | — | — |
| Notehead Symbols | Label | `IDC_NOTEHEAD_SHORTENUPSPACES` | spaces | — | — |
| Notehead Symbols | Label | `IDC_NOTEHEAD_MOVEHEADRIGHT` | Move notehead | — | — |
| Notehead Symbols | LineEdit | `IDC_NOTEHEAD_RIGHT_EDIT` | — | — | — |
| Notehead Symbols | Label | `IDC_NOTEHEAD_SPACESRIGHT` | spaces right | — | — |
| Notehead Symbols | Label | `IDC_NOTEHEAD_MOVENOTEHEADUP` | Move notehead | — | — |
| Notehead Symbols | LineEdit | `IDC_NOTEHEAD_UP_EDIT` | — | — | — |
| Notehead Symbols | Label | `IDC_NOTEHEAD_SPACESUP` | spaces up | — | — |
| Notehead Symbols | Label | `IDC_NOTEHEAD_STEMDOWN_SHORTEN` | Shorten stem by | — | — |
| Notehead Symbols | LineEdit | `IDC_NOTEHEAD_SHORTENDOWN_EDIT` | — | — | — |
| Notehead Symbols | Label | `IDC_NOTEHEAD_SHORTENDOWNSPACES` | spaces | — | — |
| Notehead Symbols | Label | `IDC_NOTEHEAD_MOVEHEADLEFT` | Move notehead | — | — |
| Notehead Symbols | Label | `IDC_NOTEHEAD_MOVENOTEHEADDOWN` | Move notehead | — | — |
| Notehead Symbols | LineEdit | `IDC_NOTEHEAD_LEFT_EDIT` | — | — | — |
| Notehead Symbols | Label | `IDC_NOTEHEAD_SPACESLEFT` | spaces left | — | — |
| Notehead Symbols | LineEdit | `IDC_NOTEHEAD_DOWN_EDIT` | — | — | — |
| Notehead Symbols | Label | `IDC_NOTEHEAD_SPACESDOWN` | spaces down | — | — |
| Notehead Symbols | Label | `IDC_NOTEHEAD_STEMDOWN` | Stem Down: | — | — |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### NOTESSTAVETYPEDIALOG

Window title: **(none: embedded pane/page)** · file `r245_3d0e6cd.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `IDC_STEM_DIRECTION_SEPARATOR` | Note Properties | — | — |
| Note Properties | CheckBox | `ID_ST_SHOWRHYTHM` | Rhythms (stems, dots, ties, rests etc.) | — | unchecked |
| Note Properties | CheckBox | `IDC_LEVEL_BEAMS` | Beams always horizontal | — | unchecked |
| Note Properties | CheckBox | `ID_ST_LEGERLINES` | Leger lines | — | unchecked |
| Note Properties | CheckBox | `ID_ST_BARRESTS` | Bar rests | — | unchecked |
| Note Properties | CheckBox | `IDC_ARTIC_ABOVE` | Articulations always above the staff | — | unchecked |
| — | GroupBox | `IDC_STEM_LENGTH_SEPARATOR` | Stem Lengths | — | — |
| Stem Lengths | RadioButton | `IDC_NORMAL_STEM_LENGTHS` | Normal stem lengths | — | unchecked |
| Stem Lengths | Label | `IDC_NOTES_IN_A_SINGLE_VOICE` | Stems on notes in a single voice: | — | — |
| Stem Lengths | RadioButton | `IDC_STEMS_ABOVE_OR_BELOW_STAVE` | Extend stems outside staff | — | unchecked |
| Stem Lengths | RadioButton | `IDC_STEMS_DOWN_ON_MID_LINE` | Down for notes on middle staff line (or above) | — | unchecked |
| Stem Lengths | Label | `IDC_BEAM_SPACE_STATIC` | Allow space for | — | — |
| Stem Lengths | SpinBox | `IDC_NUM_BEAMS_SPACE_SPIN` | — | range 0–6 step 1 | value 0 |
| Stem Lengths | Label | `IDC_BEAMS_STATIC` | beams | — | — |
| Stem Lengths | Label | `IDC_EXTRA_SPACE_STATIC` | Extra space to allow | — | — |
| Stem Lengths | LineEdit | `IDC_EXTRA_SPACE` | — | — | — |
| Stem Lengths | Label | `IDC_SPACES_STATIC` | spaces | — | — |
| Stem Lengths | RadioButton | `IDC_STEMS_UP_ON_MID_LINE` | Up for notes on middle staff line (or below) | — | unchecked |
| Stem Lengths | RadioButton | `IDC_ALL_STEMS_DOWN` | Always down | — | unchecked |
| Stem Lengths | RadioButton | `IDC_ALL_STEMS_UP` | Always up | — | unchecked |
| Stem Lengths | CheckBox | `IDC_CLIP_EXTENDED_STEMS` | Only draw stems beyond extra space | — | unchecked |
| — | GroupBox | `IDC_STEM_DIRECTION_SEPARATOR2` | Rest Positions | — | — |
| Rest Positions | DoubleSpinBox | `ID_BARREST_DISTANCE_SPIN` | — | range -100.000000000000000–100.000000000000000 step 0.250000000000000 | — |
| Rest Positions | Label | `ID_BARREST_VC1_DISTANCE_STATIC_LHS` | Distance of displaced voice 1 bar rests from staff center: | — | — |
| Rest Positions | DoubleSpinBox | `ID_BARREST_VC1_DISTANCE_SPIN` | — | range -100.000000000000000–100.000000000000000 step 0.250000000000000 | — |
| Rest Positions | Label | `ID_BARREST_VC1_DISTANCE_STATIC_RHS` | staff line gaps | — | — |
| Rest Positions | Label | `ID_BARREST_VC2_DISTANCE_STATIC_LHS` | Distance of displaced voice 2 bar rests from staff center: | — | — |
| Rest Positions | DoubleSpinBox | `ID_BARREST_VC2_DISTANCE_SPIN` | — | range -100.000000000000000–100.000000000000000 step 0.250000000000000 | — |
| Rest Positions | Label | `ID_BARREST_VC2_DISTANCE_STATIC_RHS` | staff line gaps | — | — |
| Rest Positions | Label | `ID_NOTEREST_DISTANCE_STATIC_LHS` | Offset of other rests from staff center: | — | — |
| Rest Positions | Label | `ID_NOTEREST_DISTANCE_STATIC_RHS` | staff line gaps | — | — |
| Rest Positions | DoubleSpinBox | `ID_NOTEREST_DISTANCE_SPIN` | — | range -100.000000000000000–100.000000000000000 step 0.250000000000000 | — |
| Rest Positions | Label | `ID_NOTEREST_VC1_DISTANCE_STATIC_RHS` | staff line gaps | — | — |
| Rest Positions | DoubleSpinBox | `ID_NOTEREST_VC1_DISTANCE_SPIN` | — | range -100.000000000000000–100.000000000000000 step 0.250000000000000 | — |
| Rest Positions | Label | `ID_NOTEREST_VC1_DISTANCE_STATIC_LHS2` | Offset of other rests displaced for voice 1 from staff center: | — | — |
| Rest Positions | Label | `ID_NOTEREST_VC2_DISTANCE_STATIC_RHS` | staff line gaps | — | — |
| Rest Positions | DoubleSpinBox | `ID_NOTEREST_VC2_DISTANCE_SPIN` | — | range -100.000000000000000–100.000000000000000 step 0.250000000000000 | — |
| Rest Positions | Label | `ID_NOTEREST_VC2_DISTANCE_STATIC_LHS` | Offset of other rests displaced for voice 2 from staff center: | — | — |
| Rest Positions | Label | `ID_BARREST_DISTANCE_STATIC_LHS` | Distance of bar rests from staff center: | — | — |
| Rest Positions | Label | `ID_BARREST_DISTANCE_STATIC_RHS` | staff line gaps | — | — |

### OKNOTAGAINDIALOG

Window title: **(none: embedded pane/page)** · file `r542_4ad1e4e.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `ID_MESSAGE` | — | — | — |
| — | CheckBox | `ID_NOTAGAINCHECKBOX` | Don't say this again | — | unchecked |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### MXMLIMPORTDIALOG

Window title: **Open MusicXML File** · file `r450_3d98836.txt` (exact). Opened from: opening a MusicXML file — Reference p.45.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `IDC_LAYOUT_FORMATTING_GROUPBOX` | Layout and formatting | — | — |
| Layout and formatting | CheckBox | `IDC_USE_PAGE_SIZES_FROM_XML_FILE` | Use page and staff size from MusicXML file | — | unchecked |
| Layout and formatting | Label | `IDC_STATICPAPERSIZE` | Paper size: | — | — |
| Layout and formatting | ComboBox | `IDC_PAGESIZE` | — | — | — |
| Layout and formatting | Label | `IDC_STATICORIENTATION` | Orientation: | — | — |
| Layout and formatting | RadioButton | `IDC_PORTRAIT` | Portrait | — | unchecked |
| Layout and formatting | RadioButton | `IDC_LANDSCAPE` | Landscape | — | unchecked |
| Layout and formatting | CheckBox | `IDC_USE_LAYOUT_FROM_XML_FILE` | Use layout and formatting from MusicXML file | — | unchecked |
| Layout and formatting | Label | `IDC_STATIC_HOUSESTYLE` | House style: | — | — |
| Layout and formatting | ComboBox | `IDC_HOUSESTYLE` | — | — | — |
| — | GroupBox | `IDC_INSTRUMENTS_GROUPBOX` | Instruments | — | — |
| Instruments | CheckBox | `IDC_SIBELIUS_CHOOSES_INSTRUMENTS` | Let %app choose instruments | — | unchecked |
| Instruments | CheckBox | `IDC_USEXMLINSTRUMENTNAMES` | Use instrument names from MusicXML file | — | unchecked |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### OPTIMPORTDIALOG

Window title: **Open PhotoScore or AudioScore File** · file `r402_3d7e0b4.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | CheckBox | `OPTIMPORTTRANSPOSE` | This is a transposing Score | — | unchecked |
| — | RadioButton | `OPTIMPORTDEFAULTINSTRUMENTS` | Use default instruments | — | unchecked |
| — | RadioButton | `OPTIMPORTCHOOSEINSTRUMENTS` | Choose instruments | — | unchecked |
| — | RadioButton | `OPTIMPORTAUTOMATICINSTRUMENTS` | Let %app choose instruments | — | unchecked |
| — | CheckBox | `OPTIMPORTUSESCANNEDPAGEDIMENSIONS` | Use scanned page dimensions | — | unchecked |
| — | Label | `IDC_STATICPAPERSIZE` | Paper size: | — | — |
| — | ComboBox | `IDC_PAGESIZE` | — | — | — |
| — | RadioButton | `IDC_PORTRAIT` | Portrait | — | unchecked |
| — | RadioButton | `IDC_LANDSCAPE` | Landscape | — | unchecked |
| — | Label | `IDC_STATIC_HOUSESTYLE` | House style: | — | — |
| — | ComboBox | `IDC_HOUSESTYLE` | — | — | — |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### PAGENUMBERCHANGEDIALOG

Window title: **Page Number Change** · file `r403_3d7e7c0.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | CheckBox | `IDC_NEWPAGENUMBER` | New page number: | — | unchecked |
| — | Label | `IDC_FORMAT` | Format: | — | — |
| — | SpinBox | `IDC_SPIN` | — | range 1–99999 step 1 | — |
| — | ComboBox | `IDC_FORMAT_COMBO` | — | — | — |
| — | RadioButton | `IDC_HIDEFIRST_PN` | Hide first page number | — | unchecked |
| — | RadioButton | `IDC_SHOW_PN` | Show page numbers | — | unchecked |
| — | RadioButton | `IDC_HIDE_PN` | Hide page numbers | — | unchecked |
| — | RadioButton | `IDC_HIDE_PN_UNTIL_AFTER_NEXT_PAGE_OF_MUSIC` | Hide page numbers until after next page of music | — | unchecked |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### PERCUSSIONSTAVETYPEDIALOG

Window title: **(none: embedded pane/page)** · file `r284_3d2a0e4.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | ScrollBar | `ID_ST_SCROLLER` | — | — | — |
| — | PushButton | `ID_ST_ADD` | New | — | — |
| — | PushButton | `ID_ST_DELETE` | Delete | — | — |
| — | GroupBox | `IDC_CUSTOM1` | Edit Note | — | — |
| Edit Note | Label | `ID_STATIC_458` | Notehead: | — | — |
| Edit Note | ComboBox | `ID_ST_NOTEHEAD` | — | — | — |
| Edit Note | Label | `IDC_STATIC` | Position on staff: | — | — |
| Edit Note | PushButton | `IDC_PERCUSSIONSTAVE_MOVEDOWN` | Down | — | — |
| Edit Note | Label | `ID_ARTICULATION_STATIC` | Articulation: | — | — |
| Edit Note | ComboBox | `IDC_ARTICULATIONCOMBO` | — | — | — |
| Edit Note | Label | `ID_ST_SOUND_STATIC` | Best sound: | — | — |
| Edit Note | LineEdit | `ID_ST_SOUND_EDIT` | — | — | — |
| Edit Note | PushButton | `ID_ST_CHOOSE_SOUND` | Choose Sound... | — | — |
| Edit Note | Label | `IDS_DRUM_INPUT_PITCH` | Input using pitch | — | — |
| Edit Note | ComboBox | `IDC_DRUM_INPUT_PITCH` | — | — | — |
| Edit Note | PushButton | `IDC_PERCUSSIONSTAVE_MOVEUP` | Up | — | — |
| Edit Note | ComboBox | `IDC_DRUM_INPUT_OCTAVE` | — | — | — |

### PERFORMANCEDIALOG

Window title: **Performance** · file `r437_3d90fc3.txt` (exact). Opened from: Play > Interpretation > Performance — Reference p.585.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `IDC_CUSTOM1` | Style | — | — |
| Style | Label | `ID_ESPRESSIVO` | Espressivo: | — | — |
| Style | ComboBox | `IDC_BASE_ESPRESSIVO_LEVEL` | — | — | — |
| Style | Label | `ID_RUBATO` | Rubato: | — | — |
| Style | ComboBox | `IDC_RUBATO` | — | — | — |
| Style | Label | `IDC_STATIC_SWING` | Rhythmic feel: | — | — |
| Style | ComboBox | `IDC_SWING` | — | — | — |
| Style | CheckBox | `cbUseNewEspressivo` | Use Espressivo 2 | — | — |
| — | GroupBox | `IDC_CUSTOM2` | Reverb | — | — |
| Reverb | CheckBox | `RD_SENDREVERB` | Use reverb | — | unchecked |
| Reverb | ComboBox | `IDC_REVERBTYPE_LIST` | — | — | — |
| — | GroupBox | `IDC_CUSTOM7` | Gap after final barlines | — | — |
| Gap after final barlines | LineEdit | `IDC_FINELENGTH` | — | — | — |
| Gap after final barlines | Label | `IDS_BEATS` | quarters (crotchets) | — | — |
| Gap after final barlines | CheckBox | `IDC_PLAY_GAPSAFTERSECTIONENDS` | Also play gap after section ends | — | unchecked |
| — | GroupBox | `IDC_MIXER_FADERS_GROUP` | Mixer Faders | — | — |
| Mixer Faders | CheckBox | `IDC_MIXER_FADERS_SCALE_NOTE_VELOCITY_CHECK` | Mixer faders scale note velocity as well as volume | — | unchecked |
| — | GroupBox | `gbEmphasizeMeter` | Emphasize Meter | — | — |
| Emphasize Meter | Label | `lblPitchedInstruments` | Pitched instruments: | — | — |
| Emphasize Meter | Label | `lblUnpitchedPercussion` | Unpitched percussion: | — | — |
| Emphasize Meter | ComboBox | `cbPitchedEmphasis` | — | — | — |
| Emphasize Meter | ComboBox | `cbUnpitchedEmphasis` | — | — | — |
| — | GroupBox | `ornamentsGroup` | Ornaments | — | — |
| Ornaments | CheckBox | `cbPlayMordents` | Play back mordents | — | — |
| — | GroupBox | `IDC_NOTE_DURATIONS_GROUP` | Note Durations | — | — |
| Note Durations | Label | `IDC_STATIC_PLAIN` | Unslurred notes: | — | — |
| Note Durations | LineEdit | `IDC_PLAIN_NOTES` | — | — | — |
| Note Durations | Label | `IDC_STATIC_PERCENT` | % of written duration | — | — |
| Note Durations | Label | `IDC_NOTE_MESSAGE` | To adjust the durations of slurred notes, use the options on the Lines page of Play > Dictionary. | — | — |
| Note Durations | CheckBox | `IDC_PLAY_TIES_BETWEEN_VOICES` | Play ties between different voices | — | unchecked |
| — | GroupBox | `IDC_DYNAMICS_GROUP` | Dynamics between keyboard staves | — | — |
| Dynamics between keyboard staves | CheckBox | `IDC_DYNAMICS_AFFECT_ADJACENT` | Affect adjacent staff | — | unchecked |
| Dynamics between keyboard staves | Label | `IDS_NUMBEROFSPACES` | Minimum distance from center of staff: | — | — |
| Dynamics between keyboard staves | LineEdit | `IDC_NUM_SPACES` | — | — | — |
| Dynamics between keyboard staves | Label | `IDC_NUMBEROFSPACES_SUFFIX` | spaces | — | — |
| — | GroupBox | `IDC_REWIRE_GROUP` | ReWire | — | — |
| ReWire | Label | `IDS_REWIRE_MODE` | ReWire mode: | — | — |
| ReWire | RadioButton | `IDC_FIXED_TEMPO` | Fixed tempo | — | unchecked |
| ReWire | Label | `IDC_FIXED_TEMPO_STATIC` | For passing Sibelius's audio into your ReWire host, where bar and beat synchronization is not important. | — | — |
| ReWire | RadioButton | `IDC_TEMPO_TRACK` | Tempo track | — | unchecked |
| ReWire | Label | `IDC_TEMPO_TRACK_STATIC` | For augmenting a score with audio tracks running in your ReWire host, where bar and beat synchronization is important. | — | — |
| ReWire | Label | `IDC_TEMPO_TRACK_MORE_STATIC` | Ensure that the project in your ReWire host uses the same tempo track as your score, e.g. by exporting a MIDI file from one application and importing it into the other. | — | — |
| — | GroupBox | `gbGraceNotes` | Grace Notes | — | — |
| Grace Notes | CheckBox | `cbPlayAppoggiaturasOnTheBeat` | Play back single appoggiaturas at the attached note position | — | — |
| Grace Notes | Label | `lblFlamDragDrumPreset` | Velocity reduction for grace notes on unpitched staves: | — | — |
| Grace Notes | ComboBox | `cbFlamDragDrumPreset` | — | — | — |
| — | GroupBox | `gbHiddenNotes` | Hidden Items | — | — |
| Hidden Items | CheckBox | `cbPlayHiddenNotes` | Play back hidden notes | — | — |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### DEVICEOWNERSHIPDIALOG

Window title: **Play in Background** · file `r350_3d5b5f9.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `—` | %app Owns MIDI Devices | — | — |
| %app Owns MIDI Devices | RadioButton | `—` | Never | — | unchecked |
| %app Owns MIDI Devices | RadioButton | `—` | When in foreground | — | unchecked |
| %app Owns MIDI Devices | RadioButton | `—` | Always | — | unchecked |
| %app Owns MIDI Devices | CheckBox | `—` | But don't play when in background | — | unchecked |
| — | Label | `—` | This lets you choose whether %app is allowed to play, and control your MIDI devices, when it's not the foreground program. | — | — |
| — | DialogButtonBox | `—` | — | — | — |

### IDD_PLAYBACKCONFIGSDIALOG_SIMPLE

Window title: **Playback Devices** · file `r435_3d90168.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `IDC_AVAILABLE_DEVS_GROUPBOX` | Available Devices | — | — |
| Available Devices | Label | `IDC_STATIC` | Select the playback device you wish to use | — | — |
| Available Devices | RadioButton | `IDC_ENHANCED_RADIO` | Enhanced MIDI playback sounds | — | unchecked |
| Available Devices | Label | `IDC_ENHANCED_BLURB_STATIC` | Use a device with better General MIDI sounds than the default system device. This uses more memory. | — | — |
| Available Devices | RadioButton | `IDC_BASIC_RADIO` | Basic system MIDI playback sounds | — | unchecked |
| Available Devices | Label | `IDC_BASIC_BLURB_STATIC` | Use your computer's built-in General MIDI sounds. This uses the least memory for playing back scores. | — | — |
| Available Devices | RadioButton | `IDC_OTHER_RADIO` | My own playback device | — | unchecked |
| Available Devices | Label | `IDC_OTHER_BLURB_STATIC` | To listen to %app's playback through a MIDI playback device connected to your computer, choose it from the list. | — | — |
| Available Devices | ListWidget | `IDC_PLAYBACKDEVICELIST` | — | — | — |
| Available Devices | CheckBox | `IDC_PREFER_DOWNLOADED_SOUNDS_CHECK` | Prefer sounds I've downloaded | — | unchecked |
| — | PushButton | `IDC_BUTOPTS` | Audio Engine Options... | — | — |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### IDD_PLAYBACKCONFIGSDIALOG

Window title: **Playback Devices** · file `r427_3d8a891.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_STATIC` | Configuration: | — | — |
| — | ComboBox | `IDC_COMBOCONFIG` | — | — | — |
| — | PushButton | `IDC_BUTSAVE` | Save | — | — |
| — | PushButton | `IDC_BUTNEW` | New... | — | — |
| — | PushButton | `IDC_BUTRENAME` | Rename... | — | — |
| — | PushButton | `IDC_BUTDELETE` | Delete | — | — |
| — | TabWidget | `ID_TABCONTROL` | — | — | index 1 |
| ID_TABCONTROL | TabBar | `qt_tabwidget_tabbar` | — | — | index 0 |
| ID_TABCONTROL | ToolButton | `toolButton` | — | — | — |
| ID_TABCONTROL | ToolButton | `toolButton` | — | — | — |
| — | PushButton | `IDC_BUTOPTS` | Audio Engine Options... | — | — |
| — | PushButton | `IDC_DUMP_SOUNDIDTREE` | Dump SoundIDTree | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### PLUGINTRACEDIALOG

Window title: **(none: embedded pane/page)** · file `r515_3dbe7b4.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | PlainTextEdit | `TRACE_MESSAGES` | — | — | — |
| — | CheckBox | `TRACE_TRACING` | Trace function calls | — | unchecked |
| — | PushButton | `TRACE_CLEAR` | Clear | — | — |
| — | PushButton | `TRACE_CLOSE` | Close | — | — |

### PrintFullScoreOrPartsTable

Window title: **(none: embedded pane/page)** · file `r328_3d4adf9.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `lblPrintPartsIcon` | — | — | — |
| — | CheckBox | `cbPrintFullScore` | — | — | — |
| — | Label | `lblFullScoreIcon` | — | — | — |
| — | Label | `lblPrintParts` | Print parts && score subsets | — | — |
| — | Label | `lblPrintFullScore` | Print full score | — | — |
| — | CheckBox | `cbPrintParts` | — | — | — |

### PROGRESSDIALOG

Window title: **(none: embedded pane/page)** · file `r539_4ad1389.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `ID_PROGRESSSTATUS` | — | — | — |
| — | ProgressBar | `ID_PROGRESS` | — | range 0–100 | value -1 |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### RESULTSDIALOG

Window title: **Proof-reading Notes** · file `r316_3d40f92.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | TableView | `MS_RESULTS` | — | — | — |
| — | PushButton | `ID_SAVERESULTS` | Save Messages | — | — |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |
| — | PushButton | `pushButton` | OK | — | — |

### PROPERTYSHEET_DIALOG

Window title: **(none: embedded pane/page)** · file `r543_4ad228e.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | TabWidget | `ID_TABCONTROL` | — | — | index 0 |
| ID_TABCONTROL | TabBar | `qt_tabwidget_tabbar` | — | — | index 0 |
| ID_TABCONTROL | ToolButton | `toolButton` | — | — | — |
| ID_TABCONTROL | ToolButton | `toolButton` | — | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### PROPERTYSHEET_LIST_DIALOG

Window title: **(none: embedded pane/page)** · file `r544_4ad2747.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | ComboBox | `ID_TABLIST` | — | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### PROPERTYSHEET_LISTBOX_DIALOG

Window title: **(none: embedded pane/page)** · file `r545_4ad2a96.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | ListWidget | `IDC_LISTBOXPROPSHEET_PAGELIST` | — | — | — |
| — | Label | `IDC_LISTBOXPROPSHEET_TITLE` | Text goes here | — | — |
| — | Label | `ID_LISTBOXPROPSHEET_TABFRAME` | — | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### RADIOPROPERTIESDIALOG

Window title: **Radio Button Properties** · file `r398_3d7ac57.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_ID_STATIC` | ID: | — | — |
| — | Label | `ID_STATIC_22` | Text: | — | — |
| — | LineEdit | `IDC_ID_EDIT` | — | — | — |
| — | LineEdit | `ID_DLGEDTITLE` | — | — | — |
| — | GroupBox | `IDC_CUSTOM1` | Position | — | — |
| Position | Label | `ID_STATIC_24` | X: | — | — |
| Position | LineEdit | `ID_DLGEDX` | — | — | — |
| Position | Label | `ID_STATIC_25` | Y: | — | — |
| Position | LineEdit | `ID_DLGEDY` | — | — | — |
| — | GroupBox | `IDC_CUSTOM2` | Size | — | — |
| Size | Label | `ID_STATIC_27` | Width: | — | — |
| Size | LineEdit | `ID_DLGEDWIDTH` | — | — | — |
| Size | Label | `ID_STATIC_28` | Height: | — | — |
| Size | LineEdit | `ID_DLGEDHEIGHT` | — | — | — |
| — | GroupBox | `IDC_CUSTOM3` | Action | — | — |
| Action | Label | `ID_STATIC_29` | Variable storing control's value: | — | — |
| Action | Label | `ID_STATIC_30` | Method called if clicked: | — | — |
| Action | LineEdit | `ID_DLGEDVALUE` | — | — | — |
| Action | LineEdit | `ID_DLGEDMETHOD` | — | — | — |
| Action | CheckBox | `ID_DLGEDENDDIALOG` | Click closes dialog, returning... | — | unchecked |
| Action | RadioButton | `RD_TRUE` | True | — | unchecked |
| Action | RadioButton | `RD_FALSE` | False | — | unchecked |
| Action | CheckBox | `ID_DLGEDFOCUS` | Give this control focus | — | unchecked |
| Action | CheckBox | `IDC_DLGED_STARTGROUP` | Start a new radio button group | — | unchecked |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### REDODIALOG

Window title: **Redo History** · file `r368_3d677d9.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `ID_STATIC_415` | Choose an action to redo up to. The first action to redo is at the top. | — | — |
| — | ListWidget | `ID_REDOLIST` | — | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### REHEARSALMARKDIALOG

Window title: **Rehearsal Mark** · file `r381_3d6ebf7.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | RadioButton | `IDC_CONSECUTIVE` | Consecutive | — | unchecked |
| — | RadioButton | `IDC_STARTAT` | Start at: | — | unchecked |
| — | CheckBox | `IDC_CHECK_NEW_PREFIX_SUFFIX` | New prefix/suffix | — | unchecked |
| — | CheckBox | `IDC_CHECK_OVERRIDE_DEFAULTS` | Override defaults | — | unchecked |
| — | Label | `IDC_STATIC_REHEARSAL_MARK_SUFFIX` | Suffix: | — | — |
| — | Label | `IDC_STATIC_REHEARSAL_MARK_PREFIX` | Prefix: | — | — |
| — | LineEdit | `IDC_REHEARSAL_MARK_PREFIX_TEXT` | — | — | — |
| — | LineEdit | `IDC_REHEARSAL_MARK_SUFFIX_TEXT` | — | — | — |
| — | LineEdit | `IDC_STARTAT_TEXT` | — | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### IDD_WORKSHEET_RENAME_DIALOG

Window title: **Rename Dialog** · file `r364_3d65b5a.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_STATIC` | New name: | — | — |
| — | LineEdit | `IDC_WORKSHEET_RENAME_EDIT` | — | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### IDD_PLAYREPEATSDIALOG

Window title: **Repeats** · file `r416_3d85950.txt` (exact). Opened from: Play > Interpretation > Repeats — Reference p.604.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | RadioButton | `IDC_NOREPEATS` | Don't play repeats | — | unchecked |
| — | RadioButton | `IDC_AUTOREPEATS` | Automatic repeats playback | — | unchecked |
| — | CheckBox | `IDC_REPEATAFTERDSDC` | Play repeats after a D.S. or D.C. jump | — | unchecked |
| — | RadioButton | `IDC_MANUALREPEATS` | Manual repeats playback | — | unchecked |
| — | Label | `IDC_REPEATSTATIC` | Enter the order in which you want the bars to play back, as a comma separated list. Use a dash for ranges. For example, '1-4, 6-8, 6-8'. | — | — |
| — | PlainTextEdit | `IDC_BPSEDIT` | — | — | — |
| — | PushButton | `IDC_SETDEFAULT_BPS` | Restore Default Order | — | — |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### REPEATTEXTSTYLEDIALOG

Window title: **(none: embedded pane/page)** · file `r443_3d95189.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `IDC_CUSTOM1` | Repeat | — | — |
| Repeat | CheckBox | `TSPD_REPEAT_ENABLE` | Repeat on | — | unchecked |
| Repeat | RadioButton | `TSPD_REPEAT_LEFT` | Left pages | — | unchecked |
| Repeat | RadioButton | `TSPD_REPEAT_RIGHT` | Right pages | — | unchecked |
| Repeat | RadioButton | `TSPD_REPEAT_ALL` | All pages | — | unchecked |
| Repeat | CheckBox | `TSPD_NOTON1STPAGE` | Hidden on first page | — | unchecked |

### SCRIPTDIALOG

Window title: **Run Script** · file `r337_3d518db.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | PlainTextEdit | `ID_SCRIPT` | — | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### SAVEAUDIODIALOG

Window title: **(none: embedded pane/page)** · file `r247_3d0fb1c.txt` (exact). Opened from: File > Export > Audio — Reference p.88.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `lblBlurb` | Export an audio file of the playback of this score. | — | — |
| — | Label | `lblPlaybackConfiguration` | Playback Configuration | — | — |
| — | Label | `lblConfig` | Configuration: | — | — |
| — | ComboBox | `cbPlaybackConfig` | — | — | — |
| — | Label | `label` | — | — | — |
| — | Label | `lblCannotUseConfig` | You can't use this playback configuration for exporting audio because it does not contain any virtual instruments. Please choose another playback configuration above. | — | — |
| — | Label | `label_2` | — | — | — |
| — | Label | `lblMaybeChangeConfig` | Some of the devices in the chosen playback configuration are not virtual instruments. Only those staves set to play back via virtual instruments will be exported. | — | — |
| — | CheckBox | `cbOmitMutedInstruments` | Omit muted instruments | — | — |
| — | Label | `lblPlaybackLine` | Playback Line | — | — |
| — | RadioButton | `rbExportFromStart` | Export from start | — | — |
| — | RadioButton | `rbExportFromPlaybackLine` | Export from playback line position | — | — |
| — | Label | `label_3` | — | — | — |
| — | Label | `lblBeginningOfScoreNotExported` | The beginning of the score will not be exported. | — | — |
| — | Label | `lblFolderTitle` | Folder | — | — |
| — | LineEdit | `fileNameEdit` | — | — | — |
| — | Label | `ID_SAVE_GRAPHICS_SAVE_TO` | Save to folder: | — | — |
| — | Label | `IDC_SAVE_GRAPHICS_FILENAME_STATIC` | Filename: | — | — |
| — | LineEdit | `folderEdit` | — | — | — |
| — | PushButton | `browseButton` | Browse... | — | — |
| — | Label | `label_12` | — | — | — |
| — | Label | `label_13` | You must enter a valid filename and folder. | — | — |
| — | Label | `lblWarningIcon` | — | — | — |
| — | Label | `lblOverwriteFilesWarning` | Hello. The warning text for this doodad is set at run-time. | — | — |
| — | Label | `lblSizeAndDuration` | Format, Size and Duration | — | — |
| — | Label | `label_16` | Format: | — | — |
| — | ComboBox | `cbFileFormat` | — | "MP3" · "WAV" · "AIFF" | — |
| — | Label | `ID_SAVE_AUDIO_FILESIZE` | Approximate file size: | — | — |
| — | Label | `lblFileSizeReadOut` | Static | — | — |
| — | Label | `ID_SAVE_AUDIO_DURATION` | Duration: | — | — |
| — | Label | `lblFileDurationReadOut` | Static | — | — |
| — | Label | `lblBitDepth` | Bit depth: | — | — |
| — | ComboBox | `cbBitDepth` | — | "16-bit" · "24-bit" · "32-bit" | — |
| — | Label | `label_9` | Sample rate: | — | — |
| — | ComboBox | `cbSampleRate` | — | "44.1 kHz" · "48 kHz" · "96 kHz" · "192 kHz" | — |
| — | Label | `lblBitRate` | Bit rate: | — | — |
| — | ComboBox | `cbBitRate` | — | "128 kbps" | — |
| — | Label | `label_4` | — | — | — |
| — | Label | `label_5` | The score is empty, so there is no audio to export! | — | — |
| — | Label | `label_14` | — | — | — |
| — | Label | `lblNotAllStavesWillBeExportedWarning` | You have selected one or more staves in the score. Sibelius will only export audio from the selected staves. If you want to export audio from all staves, go back to the score and clear the selection before you export audio. | — | — |
| — | Label | `label_15` | — | — | — |
| — | Label | `lblExportingPartOnlyWarning` | You are currently viewing a part. Sibelius will only export audio from the staves in the current part. If you want to export audio from all staves, go back to the score and switch the view to the full score before you export audio. | — | — |
| — | Label | `label_6` | — | — | — |
| — | Label | `label_7` | This feature is disabled because Sibelius isn't activated. (To activate, choose File > Help, then click Activate Sibelius.) | — | — |
| — | Label | `label_10` | — | — | — |
| — | Label | `label_11` | This feature is not available while Sibelius is running in ReWire mode. Please quit your ReWire host and restart Sibelius to export audio. | — | — |
| — | CommandLinkButton | `exportAudioButton` | Export | — | — |

### SAVEGRAPHICSDIALOG

Window title: **(none: embedded pane/page)** · file `r344_3d556d6.txt` (exact). Opened from: File > Export > Graphics — Reference p.93.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `lblBlurb` | Exports a selection, systems or pages from the current score as one or more graphics files. | — | — |
| — | Label | `label` | — | — | — |
| — | Label | `label_2` | To export graphics in Panorama, you must first make a graphic selection. Use Home > Clipboard > Select Graphic, or switch from View > Document View > Panorama before exporting. | — | — |
| — | ComboBox | `ID_SAVE_GRAPHICS_APPS` | — | — | — |
| — | Label | `IDC_CUSTOM1` | Graphics format: | — | — |
| — | Label | `lblPagesTitle` | Pages | — | — |
| — | RadioButton | `ID_SAVE_GRAPHICS_ALL` | All | — | unchecked |
| — | RadioButton | `IDC_MARQUIS_SELECTION` | Graphic selection | — | unchecked |
| — | RadioButton | `ID_SAVE_GRAPHICS_SELECTED_SYSTEMS` | Selected system(s) | — | unchecked |
| — | RadioButton | `ID_SAVE_GRAPHICS_PAGES` | Pages: | — | unchecked |
| — | LineEdit | `ID_SAVE_GRAPHICS_RANGE` | — | — | — |
| — | Label | `ID_SAVE_GRAPHICS_RD` | Enter individual numbers or page ranges separated by commas, e.g. 1,2,5,3,7-12 | — | — |
| — | Label | `label_3` | — | — | — |
| — | Label | `label_4` | Page range error. | — | — |
| — | Label | `lblOptionsTitle` | Options | — | — |
| — | CheckBox | `IDC_MONOCHROME` | Monochrome | — | unchecked |
| — | CheckBox | `IDC_ANTIALIASED` | Anti-aliased | — | unchecked |
| — | CheckBox | `IDC_VIEW_OPTIONS` | Include View options | — | unchecked |
| — | CheckBox | `IDC_OBJECT_COLOURS` | Include colored objects | — | unchecked |
| — | Label | `ID_SAVE_GRAPHICS_SAVE_TO` | Substitute: | — | — |
| — | CheckBox | `ID_SAVE_GRAPHICS_LINES` | Lines | — | unchecked |
| — | CheckBox | `ID_SAVE_GRAPHICS_BRACES` | Braces | — | unchecked |
| — | Label | `ID_SAVE_GRAPHICS_SUBSTITUTE_EXPLANATION` | These options may fix problems some other programs have with drawing the graphics. | — | — |
| — | Label | `lblSizeTitle` | Size | — | — |
| — | Label | `ID_SAVE_GRAPHICS_DPI_STATIC` | Dots per inch: | — | — |
| — | ComboBox | `ID_SAVE_GRAPHICS_DPI` | — | — | — |
| — | Label | `label_8` | [Dimensions placeholder label] | — | — |
| — | CheckBox | `IDC_INTEGRAL_STAVE_HEIGHT` | Adjust size to improve staves | — | unchecked |
| — | CheckBox | `ID_SAVE_GRAPHICS_CALCBBOX` | Use smallest bounding box | — | unchecked |
| — | Label | `lblFolderTitle` | Folder | — | — |
| — | Label | `IDC_SAVE_GRAPHICS_FILENAME_STATIC` | Filename: | — | — |
| — | Label | `ID_SAVE_GRAPHICS_SAVE_TO` | Save to folder: | — | — |
| — | LineEdit | `ID_SAVE_GRAPHICS_FILENAME` | — | — | — |
| — | LineEdit | `IDC_SAVE_GRAPHICS_FOLDER` | — | — | — |
| — | CheckBox | `IDC_SAVE_GRAPHICS_CREATE_SUBFOLDER` | Create subfolder: | — | unchecked |
| — | LineEdit | `IDC_SAVE_GRAPHICS_SUBFOLDER` | — | — | — |
| — | PushButton | `ID_SAVE_GRAPHICS_BROWSE` | Browse... | — | — |
| — | Label | `label_5` | — | — | — |
| — | Label | `label_6` | You must enter a valid filename and folder. | — | — |
| — | Label | `lblWarningIcon` | — | — | — |
| — | Label | `label_7` | Hello. The warning text for this doodad is set at run-time. | — | — |
| — | Label | `label_9` | — | — | — |
| — | Label | `label_10` | This feature is disabled because Sibelius isn't activated. (To activate, choose File > Help, then click Activate Sibelius.) | — | — |
| — | CommandLinkButton | `exportGraphicsButton` | Export | — | — |

### SaveManuscriptPaperWindow

Window title: **(none: embedded pane/page)** · file `r242_3d0c452.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `lblBlurb` | Export a template based on this score so that you can create future scores using the same instrumentation and house style settings. All of the music in this score will be removed from the template, but this score will not be affected. | — | — |
| — | Label | `lblNameTitle` | Name | — | — |
| — | Label | `label` | Name: | — | — |
| — | LineEdit | `edName` | — | — | — |
| — | Label | `label_5` | — | — | — |
| — | Label | `label_6` | A manuscript paper with the same name already exists in the chosen category. If you proceed, the existing manuscript paper will be overwritten with this one. | — | — |
| — | CheckBox | `cbKeepTitleEtAl` | Keep title, composer, etc. text | — | — |
| — | Label | `lblBlurbAboutKeepingComposerTextEtAl` | If you want to delete the title, composer, arranger, lyricist, dedication and subtitle information in the current score from the exported manuscript paper, switch off this option. | — | — |
| — | Label | `lblCategoryTitle` | Category | — | — |
| — | Label | `lblChooseCategory` | Choose a category: | — | — |
| — | ListWidget | `lbCategory` | — | — | — |
| — | CheckBox | `cbOtherCategory` | Other: | — | — |
| — | LineEdit | `edOtherCategory` | — | — | — |
| — | Label | `label_7` | — | — | — |
| — | Label | `label_8` | A category with this name already exists. Please choose a different name. | — | — |
| — | Label | `label_9` | — | — | — |
| — | Label | `label_10` | This feature is disabled because Sibelius isn't activated. (To activate, choose File > Help, then click Activate Sibelius.) | — | — |
| — | CommandLinkButton | `exportManuscriptPaperButton` | Export | — | — |

### SCORCHPROPERTIESDIALOG

Window title: **(none: embedded pane/page)** · file `r363_3d64573.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `ID_SCORCHPROPS_VIEWPAGES_SEP` | Display in 'View' Mode | — | — |
| Display in 'View' Mode | Label | `IDC_STATIC` | Show: | — | — |
| Display in 'View' Mode | RadioButton | `ID_SCORCH_VIEWPAGESALL` | All | — | unchecked |
| Display in 'View' Mode | RadioButton | `ID_SCORCH_VIEWPAGESFIRST` | First | — | unchecked |
| Display in 'View' Mode | LineEdit | `ID_SCORCH_VIEWPAGESFIRST_COUNT` | — | — | — |
| Display in 'View' Mode | Label | `ID_VIEW_MODE_PAGES_STATIC` | pages | — | — |
| Display in 'View' Mode | CheckBox | `ID_SCORCH_VIEWALLPAGESONCDROM` | All for scores on CD-ROM | — | unchecked |
| Display in 'View' Mode | CheckBox | `IDC_WATERMARK_VIEWPAGES` | Watermark | — | unchecked |
| Display in 'View' Mode | LineEdit | `IDC_WATERMARK_TEXT_VIEWPAGES` | — | — | — |
| Display in 'View' Mode | CheckBox | `IDC_VIEWMODE_DISPLAY_OPAQUE_WATERMARK` | Make watermark opaque | — | unchecked |
| — | GroupBox | `ID_SCORCHPROPS_VIEW_MODE_SEP` | Printing in 'View' Mode | — | — |
| Printing in 'View' Mode | Label | `ID_PRINT_CAPTION_VIEW` | Print: | — | — |
| Printing in 'View' Mode | RadioButton | `ID_PRINT_ALL_VIEW` | All | — | unchecked |
| Printing in 'View' Mode | RadioButton | `ID_PRINT_FIRST_VIEW` | First | — | unchecked |
| Printing in 'View' Mode | LineEdit | `ID_PRINT_NUM_VIEW` | — | — | — |
| Printing in 'View' Mode | Label | `ID_PRINT_PAGES_VIEW` | pages | — | — |
| Printing in 'View' Mode | CheckBox | `ID_WATERMARK_VIEW` | Watermark | — | unchecked |
| Printing in 'View' Mode | CheckBox | `IDC_VIEWMODE_PRINT_OPAQUE_WATERMARK` | Make watermark opaque | — | unchecked |
| Printing in 'View' Mode | LineEdit | `ID_WATERMARK_TEXT_VIEW` | — | — | — |
| — | GroupBox | `ID_SCORCHPROPS_PRINT_MODE_SEP` | Printing in 'Print' Mode | — | — |
| Printing in 'Print' Mode | Label | `ID_PRINT_CAPTION_PRINT` | Print: | — | — |
| Printing in 'Print' Mode | RadioButton | `ID_PRINT_ALL_PRINT` | All | — | unchecked |
| Printing in 'Print' Mode | RadioButton | `ID_PRINT_FIRST_PRINT` | First | — | unchecked |
| Printing in 'Print' Mode | LineEdit | `ID_PRINT_NUM_PRINT` | — | — | — |
| Printing in 'Print' Mode | Label | `ID_PRINT_PAGES_PRINT` | pages | — | — |
| Printing in 'Print' Mode | CheckBox | `ID_WATERMARK_PRINT` | Watermark | — | unchecked |
| Printing in 'Print' Mode | LineEdit | `ID_WATERMARK_TEXT_PRINT` | — | — | — |
| Printing in 'Print' Mode | CheckBox | `IDC_PRINTMODE_PRINT_OPAQUE_WATERMARK` | Make watermark opaque | — | unchecked |
| — | GroupBox | `ID_SCORCHPROPS_DISPLAY_PRINTMODE_GROUPBOX` | Display in 'Print' Mode | — | — |
| Display in 'Print' Mode | Label | `IDC_PRINTMODE_DISPLAY_SHOW_STATIC` | Show: | — | — |
| Display in 'Print' Mode | RadioButton | `ID_PRINTMODE_DISPLAY_ALLPAGES_RADIO` | All | — | unchecked |
| Display in 'Print' Mode | RadioButton | `ID_PRINTMODE_DISPLAY_FIRSTPAGES_RADIO` | First | — | unchecked |
| Display in 'Print' Mode | LineEdit | `ID_PRINTMODE_DISPLAY_NPAGES_EDIT` | — | — | — |
| Display in 'Print' Mode | Label | `ID_PRINTMODE_DISPLAY_PAGES_STATIC` | pages | — | — |
| Display in 'Print' Mode | CheckBox | `ID_WATERMARK_PRINTMODE_DISPLAY` | Watermark | — | unchecked |
| Display in 'Print' Mode | CheckBox | `IDC_PRINTMODE_DISPLAY_OPAQUE_WATERMARK` | Make watermark opaque | — | unchecked |
| Display in 'Print' Mode | LineEdit | `ID_WATERMARK_PRINTMODE_DISPLAY_TEXT_VIEW` | — | — | — |
| — | PushButton | `IDC_CHECKSCORE` | Check Score | — | — |
| — | GroupBox | `ID_SCORCHPROPS_PLAY_SEP` | Play | — | — |
| Play | RadioButton | `ID_SCORCH_PLAY_BARS` | Bars from: | — | unchecked |
| Play | RadioButton | `ID_SCORCH_PLAY_DURATION` | Duration: | — | unchecked |
| Play | CheckBox | `ID_SCORCH_PLAYALLONCDROM` | All for scores on CD-ROM | — | unchecked |
| Play | RadioButton | `ID_SCORCH_PLAY_NONE` | None | — | unchecked |
| Play | LineEdit | `ID_SCORCH_PLAY_BARS_FROM` | — | — | — |
| Play | RadioButton | `ID_SCORCH_PLAY_ALL` | All | — | unchecked |
| Play | Label | `ID_SCORCH_PLAY_BARS_TO_PROMPT` | to: | — | — |
| Play | LineEdit | `ID_SCORCH_PLAY_BARS_TO` | — | — | — |
| Play | LineEdit | `ID_SCORCH_PLAY_DURATION_SECS` | — | — | — |
| Play | Label | `ID_SCORCH_PLAY_DURATION_FROMBAR_PROMPT` | secs from bar: | — | — |
| Play | LineEdit | `ID_SCORCH_PLAY_DURATION_FROMBAR` | — | — | — |
| — | GroupBox | `ID_SCORCHPROPS_SCORCH_BUTTONS_SEP` | Scorch Buttons | — | — |
| Scorch Buttons | CheckBox | `ID_SCORCH_ENABLE_TRANSPOSE` | Transpose | — | unchecked |
| Scorch Buttons | CheckBox | `ID_SCORCH_ENABLE_SUBSTITUTEINSTRUMENTS` | Instruments | — | unchecked |
| Scorch Buttons | PushButton | `ID_SCORCH_CHOOSE_SUBSTITUTEINSTRUMENTS` | Choose... | — | — |
| — | GroupBox | `IDC_PASSWORDS_SCRIPTS_GROUPBOX` | Passwords and Scripts | — | — |
| Passwords and Scripts | Label | `ID_SCORCH_VENDOR_ID_PROMPT` | Vendor password 1: | — | — |
| Passwords and Scripts | LineEdit | `ID_SCORCH_VENDOR_ID` | — | — | — |
| Passwords and Scripts | Label | `ID_SCORCH_VENDOR_SECRET_PROMPT` | Vendor password 2: | — | — |
| Passwords and Scripts | LineEdit | `ID_SCORCH_VENDOR_SECRET` | — | — | — |
| Passwords and Scripts | Label | `ID_PASSWORDS_SUPPLIED_BY_SIBELIUS` | (These passwords are supplied by Avid.) | — | — |
| Passwords and Scripts | Label | `ID_NOTIFY_SCORE_CHANGED` | Notify server if score is changed: | — | — |
| Passwords and Scripts | CheckBox | `ID_NOTIFY_SCORE_CHANGED_VIEW` | In 'view' mode | — | unchecked |
| Passwords and Scripts | CheckBox | `ID_NOTIFY_SCORE_CHANGED_PRINT` | In 'print' mode | — | unchecked |
| Passwords and Scripts | Label | `ID_SCORE_CHANGED_CAPTION` | 'Score changed' script: | — | — |
| Passwords and Scripts | LineEdit | `IDC_SCORE_CHANGED_SCRIPT` | — | — | — |
| Passwords and Scripts | Label | `ID_SCORCH_SECURITY_PRINTING_SCRIPT_PROMPT` | 'Please authorize' script: | — | — |
| Passwords and Scripts | LineEdit | `ID_SCORCH_SECURITY_PRINTING_SCRIPT` | — | — | — |
| Passwords and Scripts | Label | `ID_SCORCH_SECURITY_PRINTING_SECRET_PROMPT` | 'Authorized' password: | — | — |
| Passwords and Scripts | LineEdit | `ID_SCORCH_SECURITY_PRINTING_SECRET` | — | — | — |
| Passwords and Scripts | Label | `ID_PLEASE_CHOOSE_PASSWORD` | (Please choose a different password for each score.) | — | — |
| Passwords and Scripts | Label | `ID_SCORCH_LOG_PRINT_SCRIPT_PROMPT` | 'Printed OK' script: | — | — |
| Passwords and Scripts | LineEdit | `ID_SCORCH_LOG_PRINT_SCRIPT` | — | — | — |

### SELECTBARSDIALOG

Window title: **Select Bars** · file `r404_3d7eed5.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_SELECTFROM` | Select from bar | — | — |
| — | LineEdit | `IDC_SB_FROMBAR` | — | — | — |
| — | Label | `IDC_TO` | to | — | — |
| — | RadioButton | `IDC_RADIO_TOBAR` | bar | — | unchecked |
| — | LineEdit | `IDC_SB_TOBAR` | — | — | — |
| — | RadioButton | `IDC_RADIO_ENDOFSCORE` | end of score | — | unchecked |
| — | CheckBox | `IDC_MAKESYSTEMSEL` | Make system selection | — | unchecked |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### IDD_SETIDEADESTINATIONDIALOG

Window title: **Set Idea Destination** · file `r272_3d247eb.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_STATICCHOOSEDESTINATION` | Choose the destination of the imported Ideas: | — | — |
| — | RadioButton | `IDC_ADDTOIDEASLIBRARY` | Ideas library | — | unchecked |
| — | RadioButton | `IDC_ADDTOSCORE` | Open score: | — | unchecked |
| — | ListWidget | `IDC_OPENSCORELIST` | — | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### IDD_HITPOINT_SHIFT

Window title: **Shift Hit Points** · file `r313_3d40035.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDS_HITPOINT_SHIFT` | Enter the timecode offset to add to all the hit points (may be negative): | — | — |
| — | LineEdit | `IDC_HITPOINT_SHIFT` | — | — | — |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### SHOWSTAVESDIALOG

Window title: **Show Empty Staves** · file `r461_3da0f90.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | ListWidget | `ID_SHOWSTAVES` | — | — | — |
| — | PushButton | `ID_SELECTALLSTAVES` | Select All | — | — |
| — | PushButton | `ID_DESELECTALLSTAVES` | Deselect All | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### IDD_SPECIALPAGEBREAKDIALOG

Window title: **Special Page Break** · file `r378_3d6d9a6.txt` (exact). Opened from: Layout > Breaks > Special Page Break (Command+Shift+Return) — Reference p.671.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | CheckBox | `IDC_BLANK_PAGES` | Blank page(s): | — | unchecked |
| — | RadioButton | `IDC_NUM_BLANK_PAGES` | Number of blank pages: | — | unchecked |
| — | LineEdit | `IDC_NUM_BLANK_PAGES_EDIT` | — | — | — |
| — | RadioButton | `IDC_START_MUSIC_ON_NEXT_LEFT_PAGE` | Music restarts on next left-hand page | — | unchecked |
| — | RadioButton | `IDC_START_MUSIC_ON_NEXT_RIGHT_PAGE` | Music restarts on next right-hand page | — | unchecked |
| — | CheckBox | `IDC_NEW_MARGINS` | New margins: | — | unchecked |
| — | PushButton | `IDC_MARGINS` | Margins... | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### IDD_SUMMARY_OF_DIFFERENCES

Window title: **Summary of Differences** · file `r370_3d69927.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | PlainTextEdit | `IDC_SUMMARY_EDIT` | — | — | — |
| — | PushButton | `IDC_CLOSE` | Close | — | — |

### SYMBOLDIALOG

Window title: **Symbol** · file `r373_3d6ac24.txt` (exact). Opened from: Notations > Symbols > More (Z) — Reference p.378.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `ID_STATIC_466` | Name: | — | — |
| — | LineEdit | `ID_SYMBOLNAME` | — | — | — |
| — | Label | `label_4` | By default, attach to: | — | — |
| — | RadioButton | `rbAttachToStaff` | Staff | — | — |
| — | RadioButton | `rbAttachToSystem` | System | — | — |
| — | CheckBox | `cbDrawOnAllStaves` | Draw on all staves | — | — |
| — | GroupBox | `IDC_CUSTOM1` | Character | — | — |
| Character | RadioButton | `radioGraphic` | Graphic | — | — |
| Character | PushButton | `buttonSelectGraphic` | Import... | — | — |
| Character | Label | `label_3` | Filename: | — | — |
| Character | LineEdit | `editFilename` | — | — | — |
| Character | RadioButton | `radioCharacter` | Character | — | — |
| Character | Label | `ID_STATIC_468` | Music font: | — | — |
| Character | Label | `ID_STATIC_469` | Number: | — | — |
| Character | ComboBox | `ID_SYMBOLSTYLE` | — | — | — |
| Character | LineEdit | `ID_SYMBOLCHARACTER` | — | — | — |
| Character | TableView | `ID_STYLECHARSLIST` | — | — | — |
| — | GroupBox | `IDC_CUSTOM2` | Position | — | — |
| Position | PushButton | `ID_SYMBOLUP` | — | — | — |
| Position | Label | `ID_STATIC_471` | spaces | — | — |
| Position | Label | `ID_STATIC_472` | spaces | — | — |
| Position | PushButton | `ID_SYMBOLLEFT` | — | — | — |
| Position | PushButton | `ID_SYMBOLRIGHT` | — | — | — |
| Position | Label | `label` | degrees | — | — |
| Position | Label | `label_2` | % scale | — | — |
| Position | PushButton | `ID_SYMBOLDOWN` | — | — | — |
| Position | DoubleSpinBox | `ID_SYMBOLY` | — | range -99.989999999999995–? step 0.010000000000000 | — |
| Position | DoubleSpinBox | `ID_SYMBOLX` | — | range -99.989999999999995–? step 0.010000000000000 | — |
| Position | DoubleSpinBox | `ID_SYMBOLROT` | — | range -180.000000000000000–180.000000000000000 step 6.000000000000000 | — |
| Position | DoubleSpinBox | `ID_SYMBOLSCALE` | — | range 0.010000000000000–1000.000000000000000 | — |
| — | GroupBox | `IDC_CUSTOM3` | Symbols | — | — |
| Symbols | ListWidget | `ID_SUBSYMBOLS` | — | — | — |
| Symbols | PushButton | `ID_ADDSUBSYMBOL` | Add... | — | — |
| Symbols | PushButton | `ID_DELETESUBSYMBOL` | Delete | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### SYMBOLSDIALOG

Window title: **Symbol** · file `r392_3d75645.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | TableView | `ID_SYMBOLSLIST` | — | — | — |
| — | Label | `ID_SYMBOL_SIZE` | Size: | — | — |
| — | RadioButton | `ID_SYMBOLNORMALSIZE` | Normal | — | unchecked |
| — | RadioButton | `ID_SYMBOLCUESIZE` | Cue size | — | unchecked |
| — | RadioButton | `ID_SYMBOLGRACESIZE` | Grace note size | — | unchecked |
| — | RadioButton | `ID_SYMBOLCUEGRACE` | Cue grace note size | — | unchecked |
| — | Label | `ID_ATTACH` | Attach to: | — | — |
| — | RadioButton | `ID_STAVESYMBOL` | Staff | — | unchecked |
| — | RadioButton | `ID_SYSTEMSYMBOL` | System | — | unchecked |
| — | CheckBox | `cbDrawOnAllStaves` | Draw on all staves | — | — |
| — | Label | `ID_SYMBOL_NAME` | Symbol | — | — |
| — | PushButton | `ID_MODIFYSYMBOL` | Edit... | — | — |
| — | PushButton | `ID_NEWSYMBOL` | New... | — | — |
| — | PushButton | `ID_DELETESYMBOL` | Delete | — | — |
| — | PushButton | `ID_SHOWSTYLES` | Music Fonts... | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### FORMATSECTIONSDIALOG

Window title: **System Object Positions** · file `r261_3d17fb9.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `ID_STATIC_64` | This lets you choose which staves multiple system objects (e.g. tempo text) can appear above. You can select up to 11 staves (including the compulsory top staff and the optional bottom staff). | — | — |
| — | ListWidget | `ID_STAVES` | — | — | — |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### GUITAR_TAB_DIALOG

Window title: **Tab** · file `r456_3d9d188.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | CheckBox | `—` | Use 'full' on tab bends | — | unchecked |
| — | CheckBox | `—` | Use arrows on tab bends | — | unchecked |
| — | DialogButtonBox | `—` | — | — | — |
| — | PushButton | `—` | OK | — | — |
| — | PushButton | `—` | Cancel | — | — |

### TABBEDSTAVETYPEDIALOG

Window title: **(none: embedded pane/page)** · file `r322_3d467a1.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `ID_STATIC_462` | Select a string, then choose a pitch. | — | — |
| — | Label | `ID_STATIC_463` | Pitch: | — | — |
| — | ComboBox | `ID_ST_PITCH` | — | — | — |
| — | RadioButton | `IDC_PITCH_SHARPS` | Show sharps | — | unchecked |
| — | RadioButton | `IDC_PITCH_FLATS` | Show flats | — | unchecked |
| — | Label | `ID_STARTING_FRET_NUMBER_LABEL` | Initial Fret Number: | — | — |
| — | SpinBox | `ID_ST_STARTING_FRET_NUMBER` | — | range 1–13 | — |
| — | GroupBox | `IDC_CUSTOM1` | Tab Notes | — | — |
| Tab Notes | CheckBox | `ID_ST_WHITE_BEHIND_TAB` | White out around notes | — | unchecked |
| Tab Notes | CheckBox | `ID_ST_STEMS_BETWEEN_CHORD_NOTES` | Draw stems between notes in chords | — | unchecked |
| Tab Notes | RadioButton | `ID_ST_ASNUMBERS` | Use numbers | — | unchecked |
| Tab Notes | RadioButton | `ID_ST_ASLETTERS` | Use letters | — | unchecked |
| Tab Notes | CheckBox | `ID_ST_ONSPACES` | Draw notes between staff lines | — | unchecked |

### LINESTYLECAPTIONDIALOG

Window title: **Text** · file `r341_3d536ef.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | ComboBox | `ID_CAPTION_TEXTSTYLE` | — | — | — |
| — | Label | `ID_STATIC_310` | Text style: | — | — |
| — | CheckBox | `IDC_FIRST_SYSTEM_ONLY` | Draw on first system only | — | unchecked |
| — | Label | `ID_STATIC_309` | Text: | — | — |
| — | PlainTextEdit | `ID_CAPTION_TEXT` | — | — | — |
| — | CheckBox | `IDC_CENTERED_TEXT` | Centered Text | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### TEXTPROPERTIESDIALOG

Window title: **Text Properties** · file `r394_3d76eb2.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_ID_STATIC` | ID: | — | — |
| — | LineEdit | `IDC_ID_EDIT` | — | — | — |
| — | Label | `ID_STATIC_22` | Text: | — | — |
| — | LineEdit | `ID_DLGEDTITLE` | — | — | — |
| — | Label | `IDC_DLGED_TEXTALIGNMENTLABEL` | Alignment: | — | — |
| — | RadioButton | `IDC_DLGED_LEFTALIGN` | Left | — | unchecked |
| — | RadioButton | `IDC_DLGED_RIGHTALIGN` | Right | — | unchecked |
| — | GroupBox | `IDC_CUSTOM2` | Size | — | — |
| Size | Label | `ID_STATIC_27` | Width: | — | — |
| Size | LineEdit | `ID_DLGEDWIDTH` | — | — | — |
| Size | Label | `ID_STATIC_28` | Height: | — | — |
| Size | LineEdit | `ID_DLGEDHEIGHT` | — | — | — |
| — | GroupBox | `IDC_CUSTOM1` | Position | — | — |
| Position | Label | `ID_STATIC_24` | X: | — | — |
| Position | LineEdit | `ID_DLGEDX` | — | — | — |
| Position | Label | `ID_STATIC_25` | Y: | — | — |
| Position | LineEdit | `ID_DLGEDY` | — | — | — |
| — | GroupBox | `IDC_CUSTOM3` | Action | — | — |
| Action | Label | `ID_STATIC_29` | Variable storing control's value: | — | — |
| Action | LineEdit | `ID_DLGEDVALUE` | — | — | — |
| Action | Label | `ID_STATIC_30` | Method called if clicked: | — | — |
| Action | LineEdit | `ID_DLGEDMETHOD` | — | — | — |
| Action | CheckBox | `ID_DLGEDENDDIALOG` | Click closes dialog, returning... | — | unchecked |
| Action | RadioButton | `RD_TRUE` | True | — | unchecked |
| Action | RadioButton | `RD_FALSE` | False | — | unchecked |
| Action | CheckBox | `ID_DLGEDFOCUS` | Give this control focus | — | unchecked |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### TierLimitationDialog

Window title: **(none: embedded pane/page)** · file `r535_4ad049a.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `title` | %1 | — | — |
| — | Label | `body` | %1 | — | — |
| — | PushButton | `button1` | Activate | — | — |
| — | PushButton | `buyOnline` | Buy Online | — | — |
| — | PushButton | `startTrial` | Start 30-day Trial | — | — |

### TIMESIGNATUREDIALOG

Window title: **Time Signature** · file `r260_3d174e7.txt` (exact). Opened from: Notations > Common > Time Signature > More Options (T) — Reference p.347.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | RadioButton | `ITS_TWO_TWO` | — | — | unchecked |
| — | RadioButton | `ITS_TWO_FOUR` | — | — | unchecked |
| — | RadioButton | `ITS_THREE_FOUR` | — | — | unchecked |
| — | RadioButton | `ITS_FOUR_FOUR` | — | — | unchecked |
| — | RadioButton | `ITS_SIX_EIGHT` | — | — | unchecked |
| — | RadioButton | `ITS_COMMON_TIME` | — | — | unchecked |
| — | RadioButton | `ITS_ALLABREVE` | — | — | unchecked |
| — | RadioButton | `ITS_USER` | Other: | — | unchecked |
| — | ComboBox | `ITS_USER_TOP` | — | — | — |
| — | ComboBox | `ITS_USER_BOTTOM` | — | — | — |
| — | CheckBox | `ITS_REWRITEBARS` | Rewrite bars up to next time signature | — | unchecked |
| — | CheckBox | `ITS_ALLOWCAUTIONARY` | Allow cautionary | — | unchecked |
| — | GroupBox | `IDC_CUSTOM1` | Pickup (Upbeat) | — | — |
| Pickup (Upbeat) | CheckBox | `ITS_CREATE_UPBEATBAR` | Start with bar of length: | — | unchecked |
| Pickup (Upbeat) | ComboBox | `ITS_UPBEATBAR_LENGTH` | — | — | — |
| — | PushButton | `IDC_BEAMGROUPS_BUTTON` | Beam and Rest Groups... | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### TIMECODESETTINGSDIALOG

Window title: **Timecode and Duration** · file `r519_3dc05e2.txt` (exact). Opened from: Play > Video > Timecode — Reference p.615.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | GroupBox | `IDC_CUSTOM3` | Start Time | — | — |
| Start Time | Label | `IDS_TIMECODE_SCORESTARTTIME` | Timecode of first bar | — | — |
| Start Time | Label | `IDS_TIMECODE_SCORESTARTTIME` | Start video at: | — | — |
| Start Time | Label | `IDS_VIDEO_OFFSET` | Start video from: | — | — |
| Start Time | LineEdit | `IDC_SCORE_START` | — | — | — |
| Start Time | RadioButton | `IDC_RADIO_START_OF_SCORE` | start of score | — | unchecked |
| Start Time | RadioButton | `IDC_RADIO_IN_SCORE` | — | — | unchecked |
| Start Time | LineEdit | `IDC_VIDEO_START` | — | — | — |
| Start Time | Label | `IDS_TIMECODE_SCORESTARTTIME` | in score | — | — |
| Start Time | LineEdit | `IDC_VIDEO_OFFSET` | — | — | — |
| Start Time | Label | `IDS_TIMECODE_SCORESTARTTIME` | into video | — | — |
| — | GroupBox | `IDC_CUSTOM1` | Timecode | — | — |
| Timecode | RadioButton | `IDC_TIMECODE_ABOVE_BAR` | Above every bar | — | unchecked |
| Timecode | RadioButton | `IDC_TIMECODE_AT_START_SYSTEM` | At start of every system | — | unchecked |
| Timecode | RadioButton | `IDC_TIMECODE_NONE` | None | — | unchecked |
| Timecode | CheckBox | `IDC_HIDE_ABOVE_FIRST_BAR` | Hide above first bar | — | unchecked |
| — | GroupBox | `IDC_DURATIONSEPARATOR` | Duration | — | — |
| Duration | CheckBox | `IDC_TIMECODE_DURATION` | Duration at end of score | — | unchecked |
| — | GroupBox | `IDC_POS_SEP` | Position | — | — |
| Position | Label | `IDS_STAT_STAVES` | Show timecode and hit points on: | — | — |
| Position | ComboBox | `IDC_TIMECODE_STAVE` | — | — | — |
| — | GroupBox | `IDC_CUSTOM2` | Units | — | — |
| Units | RadioButton | `ID_TIMECODE_SECS` | Seconds (1:23' 04\") | — | unchecked |
| Units | RadioButton | `ID_TIMECODE_TENTH_SECS` | 0.1 seconds (1:23' 04.5\") | — | unchecked |
| Units | RadioButton | `ID_TIMECODE_FRAMES` | Frames (01:23:04:15) | — | unchecked |
| Units | RadioButton | `IDC_TIMECODE_15` | 15 | — | unchecked |
| Units | RadioButton | `IDC_TIMECODE_24` | 24 | — | unchecked |
| Units | RadioButton | `IDC_TIMECODE_25` | 25 | — | unchecked |
| Units | RadioButton | `IDC_TIMECODE_29_97` | 29&.97 (non-drop) | — | unchecked |
| Units | RadioButton | `IDC_TIMECODE_29_97_DROP` | 29.97 (drop) | — | unchecked |
| Units | RadioButton | `IDC_TIMECODE_30` | 30 (non-drop) | — | unchecked |
| Units | RadioButton | `IDC_TIMECODE_100` | 100 (centiseconds) | — | unchecked |
| Units | RadioButton | `IDC_TIMECODE_23_97` | 23.97 | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### TRANSPOSEDIALOG

Window title: **Transpose** · file `r301_3d38998.txt` (exact). Opened from: Note Input > Note Input > Transpose (Shift+T) — Reference p.275.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | RadioButton | `IDC_TRANSPOSE_BY_KEY` | Transpose by key | — | unchecked |
| — | RadioButton | `IDC_KEY_CLOSEST` | Closest | — | unchecked |
| — | RadioButton | `IDC_KEY_UP` | Up | — | unchecked |
| — | RadioButton | `IDC_KEY_DOWN` | Down | — | unchecked |
| — | RadioButton | `IDC_TRANSPOSE_BY_INTERVAL` | Transpose by interval | — | unchecked |
| — | RadioButton | `IDC_INTERVAL_UP` | Up | — | unchecked |
| — | RadioButton | `IDC_INTERVAL_DOWN` | Down | — | unchecked |
| — | ComboBox | `IDC_SEMITONES` | — | — | — |
| — | ComboBox | `IDC_INTERVAL` | — | — | — |
| — | ComboBox | `IDC_KEY_NAME` | — | — | — |
| — | Label | `IDC_MAJOR_OR_MINOR` | Static | — | — |
| — | GroupBox | `groupBox` | Options | — | — |
| Options | CheckBox | `IDC_INCLUDE_KEY_CHANGE` | Change key at start | — | unchecked |
| Options | CheckBox | `IDC_KEY_CHANGE_PERSISTS` | Allow change of key to persist | — | unchecked |
| Options | CheckBox | `IDC_DOUBLE` | Use double sharps/flats | — | unchecked |
| Options | CheckBox | `IDC_TRANSPOSE_KEYS` | Transpose key signatures | — | unchecked |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### ID_TUPLET_DIALOG

Window title: **Tuplet** · file `r359_3d6089b.txt` (exact). Opened from: Note Input > Note Input > Triplets > Other — Reference p.267.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | LineEdit | `ID_TUP_TEXT` | — | — | — |
| — | GroupBox | `IDC_CUSTOM1` | Format | — | — |
| Format | RadioButton | `ID_TUP_NUMBER` | Number | — | unchecked |
| Format | RadioButton | `IDC_AUTO` | Auto-bracket | — | unchecked |
| Format | RadioButton | `ID_TUP_RATIO` | Ratio | — | unchecked |
| Format | RadioButton | `IDC_BRACKET` | Bracket | — | unchecked |
| Format | RadioButton | `ID_TUP_RATIONOTE` | Ratio + note | — | unchecked |
| Format | RadioButton | `IDC_NO_BRACKET` | No bracket | — | unchecked |
| Format | RadioButton | `ID_TUP_NONE` | None | — | unchecked |
| — | GroupBox | `IDC_DURATION_GROUP` | Duration | — | — |
| Duration | RadioButton | `IDC_EXTEND_TO_LAST_NOTE` | Extend to last note in tuplet | — | unchecked |
| Duration | RadioButton | `IDC_EXTEND_TO_FIRST_NOTE_AFTER` | Extend to first note after tuplet | — | unchecked |
| — | Label | `ID_STATIC_495` | Instead of using this dialog you can just select a note and type Ctrl + a number. | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### IDD_WORKSHEET_SEARCH_CRITERIA_DIALOG

Window title: **Type of Material** · file `r339_3d525c3.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_WORKSHEET_PAGE_SELECTION_CRITERIA_SIZE_STATIC` | Size of group: | — | — |
| — | RadioButton | `IDC_WORKSHEET_PAGE_SELECTION_CRITERIA_SIZE_NOPREF` | Any | — | unchecked |
| — | RadioButton | `IDC_WORKSHEET_PAGE_SELECTION_CRITERIA_SIZE_ATLEASTONE` | Materials for: | — | unchecked |
| — | Label | `IDC_WORKSHEET_PAGE_SELECTION_CRITERIA_COMPLETED_STATIC` | How to use: | — | — |
| — | RadioButton | `IDC_WORKSHEET_PAGE_SELECTION_CRITERIA_COMPLETE_NOPREFERENCE` | Any | — | unchecked |
| — | RadioButton | `IDC_WORKSHEET_PAGE_SELECTION_CRITERIA_COMPLETE_ATLEASTONE` | Can be completed: | — | unchecked |
| — | CheckBox | `IDC_WORKSHEET_PAGE_SELECTION_CRITERIA_ONPAPER_CHECK` | On paper | — | unchecked |
| — | CheckBox | `IDC_WORKSHEET_PAGE_SELECTION_CRITERIA_ATCOMPUTER_CHECK` | At the computer | — | unchecked |
| — | CheckBox | `IDC_WORKSHEET_PAGE_SELECTION_CRITERIA_PERFORMANCE_CHECK` | By performing | — | unchecked |
| — | CheckBox | `IDC_WORKSHEET_PAGE_SELECTION_CRITERIA_INDIVIDUAL_CHECK` | Individuals | — | unchecked |
| — | CheckBox | `IDC_WORKSHEET_PAGE_SELECTION_CRITERIA_LIMITEDGROUP_CHECK` | Small groups | — | unchecked |
| — | CheckBox | `IDC_WORKSHEET_PAGE_SELECTION_CRITERIA_ANYSIZEGROUP_CHECK` | Groups of any size | — | unchecked |
| — | DialogButtonBox | `dialogButtonBox` | — | — | — |

### UNDODIALOG

Window title: **Undo History** · file `r379_3d6e0dc.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `ID_STATIC_496` | Choose an action to undo back to. Your most recent action is at the top. | — | — |
| — | ListWidget | `ID_UNDOLIST` | — | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### dlgUpdatePluginOptions

Window title: **Update Plug-in** · file `r510_3dbc6a4.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `lblInfo` | The plug-in you have chosen to download is already installed on your computer. Please choose which of its existing components you would like to update. | — | — |
| — | Label | `lblWarning` | Any changes you have made to the plug-in's components yourself will be lost as part of the update process. | — | — |
| — | CheckBox | `cbPlugins` | Plug-ins | — | checked |
| — | CheckBox | `cbHouseStyle` | House styles | — | checked |
| — | CheckBox | `cbManuscriptPapers` | Manuscript papers | — | checked |
| — | CheckBox | `cbDocumentation` | Documentation | — | checked |
| — | Label | `lblPluginsUpToDate` | (Up to date) | — | — |
| — | Label | `lblHouseStylesUpToDate` | (Up to date) | — | — |
| — | Label | `lblManuscriptPapersUpToDate` | (Up to date) | — | — |
| — | Label | `lblDocumentationUpToDate` | (Up to date) | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### IDD_UPDATE_SCORE_DIALOG

Window title: **Update Score** · file `r507_3dbb361.txt` (exact). Opened from: opening a Sibelius 5-or-earlier score — Reference p.27.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | CheckBox | `IDC_CREATE_VIRTUAL_PARTS` | Create dynamic parts | — | unchecked |
| — | Label | `IDS_CREATE_VIRTUAL_PARTS` | If you want parts for this score, we recommend you switch on this option. | — | — |
| — | CheckBox | `IDC_PLAY_REPEATS` | Play repeats | — | unchecked |
| — | CheckBox | `IDC_PRESERVE_CUSTOM_BEAMS` | Keep custom beam groupings | — | unchecked |
| — | CheckBox | `IDC_USESAMESOUNDS` | Use same sounds as in previous version (where possible) | — | unchecked |
| — | CheckBox | `IDC_USE_MAGNETIC_LAYOUT` | Use Magnetic Layout | — | unchecked |
| — | Label | `IDS_MAGNETIC_LAYOUT_STATIC` | Switching this on is recommended, but the appearance of your score will change as objects will be moved to avoid collisions. | — | — |
| — | CheckBox | `IDC_CONVERT_CHORD_SYMBOLS_CHECK` | Convert chord symbol text | — | unchecked |
| — | Label | `IDC_CHORD_SYMBOL_BLURB_STATIC` | This will only apply to Sibelius's chord fonts. Any other chord fonts used in the score will not be converted. | — | — |
| — | Label | `ID_STATIC_UPDATEINFO` | This score was saved in an older version of Sibelius. If you want to, you can switch on new options to improve the score's appearance. If in doubt, just click OK. | — | — |
| — | PushButton | `IDB_SHOW_APPEARENCE_OPTIONS` | More Options... | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### UploadToScoreExchangeBackStageWindow

Window title: **(none: embedded pane/page)** · file `r472_3da6f4a.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `lblBlurb` | Publish your score (and any parts) to ScoreExchange.com, for other people to view, play, purchase and print. | — | — |
| — | Label | `lblYourAccount` | Your Account | — | — |
| — | Label | `lblPleaseSignIn` | Please sign into your Score Exchange account to begin. | — | — |
| — | Label | `lblEmailAddress` | Email address: | — | — |
| — | Label | `lblPassword` | Password: | — | — |
| — | LineEdit | `edEmailAddress` | — | — | — |
| — | LineEdit | `edPassword` | — | — | — |
| — | CheckBox | `cbKeepMeSignedIn` | Keep me signed in | — | — |
| — | PushButton | `btnSignIn` | Sign In | — | — |
| — | Label | `lblNoAccount` | If you don't already have a Score Exchange account, register for one online. | — | — |
| — | PushButton | `btnRegister` | Register | — | — |
| — | Label | `emailAddressOkIcon` | — | — | — |
| — | Label | `label_8` | — | — | — |
| — | Label | `lblSignInError` | [Greetings. An error message goes here.] | — | — |
| — | Label | `lblSignedIn` | You are currently signed in. Go you! You rock. | — | — |
| — | PushButton | `btnSignOut` | Sign Out | — | — |
| — | Label | `lblScoreInfo` | Score Info | — | — |
| — | Label | `lblScoreInfoBlurb` | Score Exchange will use the information below to provide more detail about your score when it is uploaded. Choose File > Info to change or add any information. | — | — |
| — | Label | `lblTitle` | [empty] | — | — |
| — | Label | `lblTitleTitle` | Title: | — | — |
| — | Label | `lblArrangerTitle` | Arranger: | — | — |
| — | Label | `lblDedicationTitle` | Dedication: | — | — |
| — | Label | `lblSubtitleTitle` | Subtitle: | — | — |
| — | Label | `lblComposerTitle` | Composer: | — | — |
| — | Label | `lblLyricistTitle` | Lyricist: | — | — |
| — | Label | `lblCopyrightTitle` | Copyright: | — | — |
| — | Label | `lblYearTitle` | Year of composition: | — | — |
| — | Label | `lblSubtitle` | [empty] | — | — |
| — | Label | `lblDedication` | [empty] | — | — |
| — | Label | `lblComposer` | [empty] | — | — |
| — | Label | `lblLyricist` | [empty] | — | — |
| — | Label | `lblArranger` | [empty] | — | — |
| — | Label | `lblCopyright` | [empty] | — | — |
| — | Label | `lblYear` | [empty] | — | — |
| — | Label | `label_4` | — | — | — |
| — | Label | `lblNoTitleOrComposerWarning` | Score Exchange will automatically display the title and composer information about your score. You haven’t specified %1 in the Info tab, so it won’t be displayed. Go to the Info tab to set the missing information now. | — | — |
| — | Label | `lblInstrumentalParts` | Instrumental Parts | — | — |
| — | Label | `lblPartsBlurb` | These parts will be separately available on Score Exchange unless you choose not to make them available. | — | — |
| — | ListWidget | `lbParts` | — | — | — |
| — | PushButton | `btnSelectAllParts` | Select All | — | — |
| — | PushButton | `btnSelectNoParts` | Select None | — | — |
| — | Label | `label_18` | — | — | — |
| — | Label | `lblNotSignedInErrorGroup` | You must sign in to your Score Exchange account to upload this score. | — | — |
| — | Label | `label_7` | — | — | — |
| — | Label | `label_9` | This feature is disabled because Sibelius isn't activated. (To activate, choose File > Help, then click Activate Sibelius.) | — | — |
| — | Label | `label_3` | — | — | — |
| — | Label | `lblNotAllPartsSelected` | One or more parts will be removed from this score when you upload to Score Exchange. | — | — |
| — | CommandLinkButton | `uploadButton` | Publish | — | — |
| — | Label | `savedScoreIcon` | — | — | — |
| — | Label | `lblSavingScore` | Saving score | — | — |
| — | Label | `lblSendingScore` | Sending score to Score Exchange | — | — |
| — | Label | `scoreSentIcon` | — | — | — |
| — | Label | `lblScoreNotSent` | Your score could not be sent. | — | — |

### VERTICALTEXTSTYLEDIALOG

Window title: **(none: embedded pane/page)** · file `r415_3d84fb0.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `ID_STATIC_474` | Line spacing: | — | — |
| — | LineEdit | `TS_LEADING` | — | — | — |
| — | Label | `ID_STATIC_475` | % | — | — |
| — | Label | `gapAfterParagraphStatic` | Gap after paragraph: | — | — |
| — | LineEdit | `IDC_GAP_AFTER_PARAGRAPH` | — | — | — |
| — | Label | `spacesStatic` | spaces | — | — |
| — | Label | `IDC_SCORE_STATIC` | Score | — | — |
| — | Label | `IDC_SCORE_STATIC2` | Parts | — | — |
| — | RadioButton | `IDC_ALIGNTOPORBOTTOM` | Snap to top or bottom of page: | — | unchecked |
| — | LineEdit | `TSPD_SNAP_EDIT` | — | — | — |
| — | LineEdit | `TSPD_SNAP_IN_PARTS_EDIT` | — | — | — |
| — | RadioButton | `TSPD_SNAP_TOPOFPAGE` | mm from top margin | — | unchecked |
| — | RadioButton | `TSPD_SNAP_BOTTOMOFPAGE` | mm from bottom margin | — | unchecked |
| — | CheckBox | `TSPD_FIRST_PAGE_MARGINS_ONLY_VERT` | Relative to first page margins only | — | unchecked |
| — | RadioButton | `IDC_POSITIONWHERECLICKED` | Allow anywhere on the page | — | unchecked |
| — | RadioButton | `IDC_ALIGNTONOTE` | Multiple system object positions: | — | unchecked |
| — | CheckBox | `TSPD_ALL_STAVES` | All staves | — | unchecked |
| — | CheckBox | `TSPD_TOP_STAVE` | Top staff | — | unchecked |
| — | CheckBox | `TSPD_SECOND_POSITION` | 2nd position | — | unchecked |
| — | CheckBox | `TSPD_THIRD_POSITION` | 3rd position | — | unchecked |
| — | CheckBox | `TSPD_FOURTH_POSITION` | 4th position | — | unchecked |
| — | CheckBox | `TSPD_BOTTOM_POSITION` | Bottom staff | — | unchecked |

### WelcomeMessage

Window title: **(none: embedded pane/page)** · file `r540_4ad1723.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `title` | Welcome to Sibelius | — | — |
| — | Label | `body` | If you already have a license,<br>click below to log in via Avid Link | — | — |
| — | PushButton | `activateButton` | Activate | — | — |

### MUSICTERMSLISTDIALOG

Window title: **Word Menus** · file `r292_3d2f738.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `—` | Menus: | — | — |
| — | ListWidget | `—` | — | — | — |
| — | Label | `—` | One of these menus appears if you click the right mouse button when editing text. You can make a particular menu appear for each type of text by editing the text style. | — | — |
| — | PushButton | `—` | Edit... | — | — |
| — | PushButton | `—` | New... | — | — |
| — | PushButton | `—` | Delete | — | — |
| — | DialogButtonBox | `—` | — | — | — |
| — | PushButton | `—` | OK | — | — |

### IDD_WORKSHEET_EXERCISE_WIZARD

Window title: **Worksheet Creator** · file `r422_3d87a99.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `IDC_WORKSHEET_WIZARD_PAGE_TITLE` | — | — | — |
| — | Label | `IDC_WORKSHEET_WIZARD_PAGE_FRAME` | — | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |
| — | PushButton | `IDPREV` | &< Previous | — | — |
| — | PushButton | `IDNEXT` | Next > | — | — |
| — | PushButton | `IDB_WORKSHEET_IDFINISHED` | Finish | — | — |

### IDD_XFIMPORTCHANNELSDIALOG

Window title: **XF Channel Selection** · file `r251_3d12846.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | TableView | `tableView` | — | — | — |
| — | PushButton | `ID_SELECTALL` | All | — | — |
| — | PushButton | `ID_SELECTNONE` | None | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### YESNONOTAGAINDIALOG

Window title: **(none: embedded pane/page)** · file `r246_3d0f75d.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `ID_YESNOTEXT` | — | — | — |
| — | CheckBox | `ID_NOTAGAINCHECKBOX` | Don't say this again | — | unchecked |
| — | DialogButtonBox | `buttonBox` | — | — | — |

### YESNONOTAGAINDIALOG

Window title: **(none: embedded pane/page)** · file `r541_4ad19ad.txt` (exact). Opened from: not documented.

| Group path | Type | Object name | Label / text | Options / range | Design state |
|---|---|---|---|---|---|
| — | Label | `ID_YESNOTEXT` | — | — | — |
| — | DialogButtonBox | `buttonBox` | — | — | — |
| — | CheckBox | `ID_NOTAGAINCHECKBOX` | Don't say this again | — | unchecked |

## 5. Preferences pages

The following classes are documented control by control in [../preferences/PREFERENCES.md](../preferences/PREFERENCES.md):

- `IDD_COMMANDSETDIALOG` (r388_3d72d49.txt)
- `IDD_MUSICFONTEQUIVALENTS` (r451_3d99208.txt)
- `IDD_NEWCOMMANDSETDIALOG` (r308_3d3d0b3.txt)
- `IDD_PREFERENCESDIALOG_ACCESSIBILITY` (r249_3d11724.txt)
- `IDD_PREFERENCESDIALOG_APPEARANCE` (r238_3d0a52c.txt)
- `IDD_PREFERENCESDIALOG_DISPLAY` (r290_3d2db6d.txt)
- `IDD_PREFERENCESDIALOG_FILES` (r505_3db9b08.txt)
- `IDD_PREFERENCESDIALOG_GENERAL` (r409_3d809e7.txt)
- `IDD_PREFERENCESDIALOG_IDEAS` (r400_3d7bf17.txt)
- `IDD_PREFERENCESDIALOG_INPUTDEVICES` (r393_3d75fac.txt)
- `IDD_PREFERENCESDIALOG_LANGUAGE` (r410_3d81ac7.txt)
- `IDD_PREFERENCESDIALOG_MIDI` (r285_3d2aa53.txt)
- `IDD_PREFERENCESDIALOG_MIDI` (r458_3d9dbd8.txt)
- `IDD_PREFERENCESDIALOG_MOUSE` (r286_3d2bdf7.txt)
- `IDD_PREFERENCESDIALOG_MUSICTERMS` (r291_3d2e949.txt)
- `IDD_PREFERENCESDIALOG_OTHER` (r503_3db7f2e.txt)
- `IDD_PREFERENCESDIALOG_PASTEASCUE` (r390_3d749a6.txt)
- `IDD_PREFERENCESDIALOG_PATHS` (r498_3db4380.txt)
- `IDD_PREFERENCESDIALOG_PLAYBACK` (r395_3d77968.txt)
- `IDD_PREFERENCESDIALOG_SCORE_POSITION` (r288_3d2cde9.txt)
- `IDD_PREFERENCESDIALOG_STATUSBAR` (r514_3dbe38c.txt)
- `IDD_PREFERENCESDIALOG_TIMELINE` (r499_3db4fe9.txt)
- `IDD_PREFERENCESDIALOG_VERSIONS` (r408_3d8034f.txt)
- `IDD_SIMPLE_PREFERENCES_DIALOG` (r262_3d18404.txt)
- `IDD_TEXTFONTEQUIVALENTS` (r452_3d9a1d0.txt)
