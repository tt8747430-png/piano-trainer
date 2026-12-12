# The canvas inventory

Every board, every layer it opens and every kit component, built by `checks/inventory.py` from the
boards themselves; `design/canvas/rebuild.sh` runs it. A layer is named by its `aria-label` (`{{x}}` is a name set by state).

## Pages, by area

### Songs

| Board | Layers it opens |
| --- | --- |
| Songs | menu: New; sheet or dialog: New playlist; sheet or dialog: New song; sheet or dialog: Import; sheet or dialog: Record |
| SongsLaptop | menu: Ana Popescu; menu: Sort; menu: New; menu: {{rowT}}; sheet or dialog: New playlist; sheet or dialog: New song; sheet or dialog: Import; sheet or dialog: Record |
| AllSongs | menu: New; menu: Sort; menu: {{rowT}}; sheet or dialog: New playlist; sheet or dialog: New song; sheet or dialog: Import; sheet or dialog: Record |
| AllSongsLaptop | menu: Ana Popescu; menu: Sort; menu: New; menu: {{rowT}}; sheet or dialog: New playlist; sheet or dialog: New song; sheet or dialog: Import; sheet or dialog: Record |
| Explore | menu: Order; sheet or dialog: Report this song? |
| ExploreLaptop | menu: Ana Popescu; menu: Order; sheet or dialog: Report this song? |
| Folder | menu: New; menu: Sort; menu: {{rowT}}; sheet or dialog: New playlist; sheet or dialog: New song; sheet or dialog: Import; sheet or dialog: Record; menu: Hymns |
| FolderLaptop | menu: Ana Popescu; menu: Sort; menu: New; menu: {{rowT}}; menu: Hymns; sheet or dialog: New playlist; sheet or dialog: New song; sheet or dialog: Import; sheet or dialog: Record |
| SharedFolder | menu: {{rowT}} |
| SharedFolderLaptop | menu: Ana Popescu; menu: {{rowT}} |
| Archive | sheet or dialog: Apply style to; question: {{permT}}; question: Apply to all folders?; question: Delete “Hymns”?; menu: {{whoT}} |
| ArchiveLaptop | menu: Ana Popescu; sheet or dialog: Apply style to; question: {{permT}}; question: Apply to all folders?; question: Delete “Hymns”?; menu: {{whoT}} |
| Trash | sheet or dialog: Apply style to; question: {{permT}}; question: Apply to all folders?; question: Delete “Hymns”?; menu: {{whoT}} |
| TrashLaptop | menu: Ana Popescu; sheet or dialog: Apply style to; question: {{permT}}; question: Apply to all folders?; question: Delete “Hymns”?; menu: {{whoT}} |
| Groups | sheet or dialog: New group; sheet or dialog: Join with a link; sheet or dialog: Choose a folder; sheet or dialog: Share with a group; question: {{rmT}}; question: Delete Choir accompanists?; question: Stop sharing Choir hymns? |
| GroupsLaptop | menu: Ana Popescu; sheet or dialog: New group; sheet or dialog: Join with a link; sheet or dialog: Choose a folder; sheet or dialog: Share with a group; question: {{rmT}}; question: Delete Choir accompanists?; question: Stop sharing Choir hymns? |
| SongSettings | sheet or dialog: {{pageT}}; question: Unpublish it?; sheet or dialog: Licence; sheet or dialog: Export |
| SongSettingsLaptop | menu: Ana Popescu; sheet or dialog: {{pageT}}; question: Unpublish it?; sheet or dialog: Licence; sheet or dialog: Export |
| Editor | sheet or dialog: Versions; menu: {{v.name}}; sheet or dialog: View; sheet or dialog: Accompaniment; sheet or dialog: Export; sheet or dialog: Version history; sheet or dialog: Playback options; sheet or dialog: Audio; sheet or dialog: Transpose; sheet or dialog: MIDI keyboard; sheet or dialog: Credits; sheet or dialog: Instruments; sheet or dialog: New instrument; sheet or dialog: Layout; menu: Select; menu: Selection; menu: Add to the score; menu: {{ctxSubL}}; menu: Section; sheet or dialog: Properties; sheet or dialog: Type a tempo; sheet or dialog: Type a key; sheet or dialog: Type a time signature; sheet or dialog: Section words; sheet or dialog: Clefs; sheet or dialog: Key signatures; sheet or dialog: Time signatures; sheet or dialog: Tempo; sheet or dialog: Dynamics; sheet or dialog: Ornaments; sheet or dialog: Repeat structures; sheet or dialog: Bars and barlines; sheet or dialog: Holds and pauses; sheet or dialog: Playing techniques; sheet or dialog: Rehearsal mark; sheet or dialog: Text; sheet or dialog: Lyrics; sheet or dialog: Chord symbols; sheet or dialog: Fingering |
| EditorLaptop | menu: Amazing Grace; menu: Export; menu: {{v.name}}; menu: {{ntOptL}}; menu: View mode; menu: Zoom; menu: Select; menu: Selection; menu: Add to the score; menu: {{ctxSubL}}; menu: Section; sheet or dialog: Rename version; sheet or dialog: Version history; sheet or dialog: Playback options; sheet or dialog: Transpose; sheet or dialog: MIDI keyboard; sheet or dialog: Export; sheet or dialog: Search for an act; sheet or dialog: Shortcuts; sheet or dialog: Credits; sheet or dialog: Go to bar; sheet or dialog: Type a tempo; sheet or dialog: Type a key; sheet or dialog: Type a time signature; sheet or dialog: Section words; sheet or dialog: Clefs; sheet or dialog: Key signatures; sheet or dialog: Time signatures; sheet or dialog: Tempo; sheet or dialog: Dynamics; sheet or dialog: Ornaments; sheet or dialog: Repeat structures; sheet or dialog: Bars and barlines; sheet or dialog: Holds and pauses; sheet or dialog: Playing techniques; sheet or dialog: Rehearsal mark; sheet or dialog: Text; sheet or dialog: Lyrics; sheet or dialog: Chord symbols; sheet or dialog: Fingering |
| EditorDraft | menu: Select; menu: Selection; menu: Add to the score; menu: {{ctxSubL}}; menu: Section; sheet or dialog: Type a tempo; sheet or dialog: Type a key; sheet or dialog: Type a time signature; sheet or dialog: Section words; sheet or dialog: Clefs; sheet or dialog: Key signatures; sheet or dialog: Time signatures; sheet or dialog: Tempo; sheet or dialog: Dynamics; sheet or dialog: Ornaments; sheet or dialog: Repeat structures; sheet or dialog: Bars and barlines; sheet or dialog: Holds and pauses; sheet or dialog: Playing techniques; sheet or dialog: Rehearsal mark; sheet or dialog: Text; sheet or dialog: Lyrics; sheet or dialog: Chord symbols; sheet or dialog: Fingering; sheet or dialog: Versions; menu: {{v.name}}; sheet or dialog: View; sheet or dialog: Accompaniment; sheet or dialog: Export; sheet or dialog: Version history; sheet or dialog: Playback options; sheet or dialog: Audio; sheet or dialog: Transpose; sheet or dialog: MIDI keyboard; sheet or dialog: Credits; sheet or dialog: Instruments; sheet or dialog: New instrument; sheet or dialog: Layout; sheet or dialog: Publishing history; question: Publish Amazing Grace?; question: Restore this version?; question: Discard changes? |
| EditorDraftLaptop | menu: Amazing Grace; menu: Export; menu: {{v.name}}; menu: {{ntOptL}}; menu: View mode; menu: Zoom; menu: Select; menu: Selection; menu: Add to the score; menu: {{ctxSubL}}; menu: Section; sheet or dialog: Rename version; sheet or dialog: Version history; sheet or dialog: Playback options; sheet or dialog: Transpose; sheet or dialog: MIDI keyboard; sheet or dialog: Export; sheet or dialog: Search for an act; sheet or dialog: Shortcuts; sheet or dialog: Credits; sheet or dialog: Go to bar; sheet or dialog: Type a tempo; sheet or dialog: Type a key; sheet or dialog: Type a time signature; sheet or dialog: Section words; sheet or dialog: Clefs; sheet or dialog: Key signatures; sheet or dialog: Time signatures; sheet or dialog: Tempo; sheet or dialog: Dynamics; sheet or dialog: Ornaments; sheet or dialog: Repeat structures; sheet or dialog: Bars and barlines; sheet or dialog: Holds and pauses; sheet or dialog: Playing techniques; sheet or dialog: Rehearsal mark; sheet or dialog: Text; sheet or dialog: Lyrics; sheet or dialog: Chord symbols; sheet or dialog: Fingering; sheet or dialog: Publishing history; question: Publish Amazing Grace?; question: Restore this version?; question: Discard changes? |
| Recordings | menu: {{moreT}}; sheet or dialog: Into |
| RecordingsLaptop | menu: {{moreT}}; sheet or dialog: Into |
| Recording | question: {{keepT}} |
| RecordingLaptop | menu: Ana Popescu; question: {{keepT}} |

### The Player

| Board | Layers it opens |
| --- | --- |
| Player | — |
| PlayerLaptop | — |
| PlayerLoop | — |
| PlayerLaptopLoop | — |
| PlayerKeyboard | — |
| PlayerLaptopKeyboard | — |
| PlayerDone | — |
| PlayerDoneLaptop | — |
| PlayerHands | — |
| PlayerLaptopParts | — |
| PlayerViewSheet | — |
| PlayerLaptopSheet | — |
| PlayWalk | sheet or dialog: Setup; sheet or dialog: Tempo ladder |
| PlayWalkLaptop | menu: Ana Popescu; sheet or dialog: Setup; sheet or dialog: Tempo ladder |
| PlayChromatic | sheet or dialog: Setup; sheet or dialog: Tempo ladder |
| PlayChromaticLaptop | menu: Ana Popescu; sheet or dialog: Setup; sheet or dialog: Tempo ladder |
| PlayProgression | sheet or dialog: Setup; sheet or dialog: Tempo ladder |
| PlayProgressionLaptop | menu: Ana Popescu; sheet or dialog: Setup; sheet or dialog: Tempo ladder |
| PlayExercise | sheet or dialog: Setup; sheet or dialog: Tempo ladder |
| PlayExerciseLaptop | menu: Ana Popescu; sheet or dialog: Setup; sheet or dialog: Tempo ladder |
| PlayerDiagrams | — |
| PlayerLaptopDiagrams | — |
| PlayerViewGrid | — |
| PlayerLaptopGrid | — |
| PlayerViewLyrics | — |
| PlayerLaptopLyrics | — |
| EditorDiagrams | — |
| EditorLaptopDiagrams | — |
| EditorGrid | — |
| EditorLaptopGrid | — |
| EditorLyrics | — |
| EditorLaptopLyrics | — |
| EditorDraftDiagrams | — |
| EditorDraftLaptopDiagrams | — |
| EditorDraftGrid | — |
| EditorDraftLaptopGrid | — |
| EditorDraftLyrics | — |
| EditorDraftLaptopLyrics | — |
| PlayerPractice | — |
| PlayerViewDiagrams | — |
| PlayerSettings | — |
| PlayerKey | — |

### Practice

| Board | Layers it opens |
| --- | --- |
| Main | menu: New |
| Laptop | menu: Ana Popescu |
| Chords | menu: Play as; menu: Hands; sheet or dialog: Piano; sheet or dialog: {{nextTitle}}; sheet or dialog: Key; sheet or dialog: Voicing; sheet or dialog: Root; sheet or dialog: Chord type; sheet or dialog: In the bass |
| ChordsLaptop | menu: Ana Popescu; menu: Play as; menu: Hands; sheet or dialog: Piano; sheet or dialog: {{nextTitle}}; sheet or dialog: Key; sheet or dialog: Voicing; sheet or dialog: Root; sheet or dialog: In the bass; sheet or dialog: Chord type |
| PlayChord | — |
| PlayChordLaptop | menu: Ana Popescu |
| Scales | menu: Play; menu: Hands; sheet or dialog: Tempo; sheet or dialog: Tonic; sheet or dialog: Scale; sheet or dialog: Scale settings; sheet or dialog: Piano |
| ScalesLaptop | menu: Ana Popescu; menu: Play; menu: Hands; sheet or dialog: Tempo; sheet or dialog: Tonic; sheet or dialog: Scale; sheet or dialog: Scale settings; sheet or dialog: Piano |
| Intervals | sheet or dialog: {{name}}; menu: Play as; sheet or dialog: From; sheet or dialog: Interval settings; sheet or dialog: Piano |
| IntervalsLaptop | menu: Ana Popescu; sheet or dialog: {{name}}; menu: Play as; sheet or dialog: From; sheet or dialog: Interval settings; sheet or dialog: Piano |
| Progressions | menu: New; menu: {{secT}}; menu: {{rowT}}; sheet or dialog: Rename; sheet or dialog: Sort and filter; sheet or dialog: New folder |
| ProgressionsLaptop | menu: Ana Popescu; menu: {{rowT}}; sheet or dialog: {{moveT}}; sheet or dialog: Rename; sheet or dialog: Sort and filter; menu: New; sheet or dialog: New folder |
| Progression | menu: What it plays; sheet or dialog: Key; sheet or dialog: Progression settings; sheet or dialog: Piano |
| ProgressionLaptop | menu: Ana Popescu; menu: What it plays; sheet or dialog: Key; sheet or dialog: Progression settings; sheet or dialog: Piano |
| ProgressionEdit | sheet or dialog: About this; sheet or dialog: {{pageT}}; menu: Publishing; question: Discard your changes? |
| ProgressionEditLaptop | menu: Ana Popescu; sheet or dialog: About this; sheet or dialog: {{pageT}}; menu: Publishing; question: Discard your changes? |
| Accompaniment | menu: New; menu: {{secT}}; menu: {{rowT}}; sheet or dialog: Rename; sheet or dialog: Sort and filter; sheet or dialog: New folder |
| AccompanimentLaptop | menu: Ana Popescu; menu: {{rowT}}; sheet or dialog: {{moveT}}; sheet or dialog: Rename; sheet or dialog: Sort and filter; menu: New; sheet or dialog: New folder |
| Pattern | menu: Play over; sheet or dialog: Publish; sheet or dialog: {{name}}; sheet or dialog: Piano |
| PatternLaptop | menu: Ana Popescu; menu: Play over; sheet or dialog: Publish; sheet or dialog: {{name}}; sheet or dialog: Piano |
| PatternNew | sheet or dialog: {{name}} |
| PatternNewLaptop | menu: Ana Popescu; sheet or dialog: {{name}} |
| ChordPlayer | sheet or dialog: {{selSym}}; sheet or dialog: {{tagTitle}}; sheet or dialog: {{secTitle}}; sheet or dialog: Share; sheet or dialog: Style; sheet or dialog: Key; sheet or dialog: Tempo; sheet or dialog: Root; sheet or dialog: Quality; sheet or dialog: Bass note; sheet or dialog: Section; sheet or dialog: {{sheetsL}}; sheet or dialog: Export; sheet or dialog: Chart; sheet or dialog: MIDI; menu: Chord sheets; sheet or dialog: Chord sheets; menu: {{libRowT}}; sheet or dialog: Rename chord sheet; sheet or dialog: Save as my chord sheet; sheet or dialog: Playback options |
| ChordPlayerLaptop | sheet or dialog: {{selSym}}; sheet or dialog: {{tagTitle}}; sheet or dialog: {{secTitle}}; sheet or dialog: Share; sheet or dialog: Style; sheet or dialog: Key; sheet or dialog: Tempo; sheet or dialog: Root; sheet or dialog: Quality; sheet or dialog: Bass note; sheet or dialog: Section; sheet or dialog: Playback options; sheet or dialog: MIDI; menu: Chord sheets; menu: Export; sheet or dialog: Chord sheets; menu: {{libRowT}}; sheet or dialog: Rename chord sheet; sheet or dialog: Save as my chord sheet; sheet or dialog: Shortcuts; sheet or dialog: Search |
| FingerTechnique | menu: {{secT}}; menu: {{rowT}}; sheet or dialog: Rename; sheet or dialog: Sort and filter; sheet or dialog: New folder |
| FingerTechniqueLaptop | menu: Ana Popescu; menu: {{rowT}}; sheet or dialog: {{moveT}}; sheet or dialog: Rename; sheet or dialog: Sort and filter; sheet or dialog: New folder |
| JazzVocabulary | menu: {{secT}}; menu: {{rowT}}; sheet or dialog: Rename; sheet or dialog: Sort and filter; sheet or dialog: New folder |
| JazzVocabularyLaptop | menu: Ana Popescu; menu: {{rowT}}; sheet or dialog: {{moveT}}; sheet or dialog: Rename; sheet or dialog: Sort and filter; sheet or dialog: New folder |
| Exercise | sheet or dialog: Key; sheet or dialog: Piano |
| ExerciseLaptop | menu: Ana Popescu; sheet or dialog: Key; sheet or dialog: Piano |
| Check | sheet or dialog: Level; sheet or dialog: Chord qualities |
| CheckLaptop | menu: Ana Popescu; sheet or dialog: Level; sheet or dialog: Chord qualities |
| Metronome | sheet or dialog: Subdivision |
| MetronomeLaptop | menu: Ana Popescu; sheet or dialog: Subdivision |
| Tuner | — |
| TunerLaptop | menu: Ana Popescu |
| ChordFinder | sheet or dialog: Chord finder settings; sheet or dialog: Piano |
| ChordFinderLaptop | menu: Ana Popescu; sheet or dialog: Chord finder settings; sheet or dialog: Piano |
| CircleOfFifths | — |
| CircleOfFifthsLaptop | menu: Ana Popescu |

### Learn, Profile and Settings

| Board | Layers it opens |
| --- | --- |
| Learn | menu: New; sheet or dialog: New; sheet or dialog: {{newT}}; sheet or dialog: New course |
| LearnLaptop | menu: Ana Popescu; menu: New; sheet or dialog: New; sheet or dialog: {{newT}}; sheet or dialog: New course |
| LearnLevel | sheet or dialog: Chapter |
| LearnLevelLaptop | menu: Ana Popescu; sheet or dialog: Chapter |
| LearnCourses | sheet or dialog: Courses; sheet or dialog: About the courses; sheet or dialog: New course |
| LearnCoursesLaptop | menu: Ana Popescu; sheet or dialog: Courses; sheet or dialog: About the courses; sheet or dialog: New course |
| LearnYours | menu: New; sheet or dialog: {{newT}}; sheet or dialog: Sort; menu: {{rowT}} |
| LearnYoursLaptop | menu: Ana Popescu; menu: New; sheet or dialog: New; sheet or dialog: {{newT}}; sheet or dialog: Sort; menu: {{rowT}} |
| Profile | menu: New; question: Clear all notifications?; sheet or dialog: Notifications |
| ProfileLaptop | menu: Ana Popescu; question: Clear all notifications?; sheet or dialog: Notifications |
| PracticeResult | — |
| PracticeResultLaptop | menu: Ana Popescu |
| Settings | sheet or dialog: About this; question: Sign out?; question: Reset progress?; question: Remove downloaded piano samples?; question: Restore this backup?; question: Delete your account?; sheet or dialog: Change photo; sheet or dialog: {{swTitle}} |
| SettingsLaptop | menu: Ana Popescu; sheet or dialog: About this; question: Sign out?; question: Reset progress?; question: Remove downloaded piano samples?; question: Restore this backup?; question: Delete your account?; sheet or dialog: Change photo; sheet or dialog: {{swTitle}} |
| Admin | question: {{dlg.t}}; sheet or dialog: New group; sheet or dialog: Add member; sheet or dialog: {{mMenuT}}; sheet or dialog: New flag |
| AdminLaptop | menu: Ana Popescu; question: {{dlg.t}}; sheet or dialog: New group; sheet or dialog: Add member; sheet or dialog: {{mMenuT}}; sheet or dialog: New flag |
| Lesson | sheet or dialog: {{pageT}}; question: Delete How major scales work?; sheet or dialog: Insert; sheet or dialog: Scale; sheet or dialog: About Notes; sheet or dialog: {{blkT}}; sheet or dialog: In this lesson; sheet or dialog: Versions of How major scales work; sheet or dialog: Style: Scale |
| LessonLaptop | menu: Ana Popescu; sheet or dialog: {{pageT}}; question: Delete How major scales work?; sheet or dialog: Insert; sheet or dialog: Scale; sheet or dialog: About Notes; sheet or dialog: {{blkT}}; sheet or dialog: In this lesson; sheet or dialog: Versions of How major scales work; sheet or dialog: Style: Scale |
| Course | sheet or dialog: {{pageT}}; question: Delete Intro to Music Reading?; sheet or dialog: New lesson; sheet or dialog: Versions of Intro to Music Reading |
| CourseLaptop | menu: Ana Popescu; sheet or dialog: {{pageT}}; question: Delete Intro to Music Reading?; sheet or dialog: New lesson; sheet or dialog: Versions of Intro to Music Reading |
| YourLessonSettings | sheet or dialog: {{pageT}}; question: Delete How major scales work?; sheet or dialog: Settings; sheet or dialog: Rename; sheet or dialog: In courses |
| YourLessonSettingsLaptop | menu: Ana Popescu; sheet or dialog: {{pageT}}; question: Delete How major scales work?; sheet or dialog: Settings; sheet or dialog: Rename; sheet or dialog: In courses |
| YourCourseSettings | sheet or dialog: {{pageT}}; question: Delete Intro to Music Reading?; sheet or dialog: Settings; sheet or dialog: Rename |
| YourCourseSettingsLaptop | menu: Ana Popescu; sheet or dialog: {{pageT}}; question: Delete Intro to Music Reading?; sheet or dialog: Settings; sheet or dialog: Rename |
| SignIn | — |
| SignInLaptop | menu: Account |
| Legal | — |
| LegalLaptop | menu: Ana Popescu |
| AppLayers | menu: New; sheet or dialog: Search |
| AppLayersLaptop | menu: Ana Popescu; sheet or dialog: Search |
| Laptop | menu: Ana Popescu |
| Songs | menu: New; sheet or dialog: New playlist; sheet or dialog: New song; sheet or dialog: Import; sheet or dialog: Record |

### On no canvas page

PlayerApp, PlayerDesk: boards only the published canvas holds, kept by index.py as they are (the owner's own)

140 boards, 628 layers.

## Components

| Component | Kit | Used by |
| --- | --- | --- |
| `A4PAGE` | kit.py | editor.py |
| `ACCPANEL` | kit.py | editor.py |
| `ADDCARD` | lib.py | chordplayer.py, places.py |
| `ADDKEYS` | kit.py | chordplayer.py, editor.py, exercise.py |
| `ADDROW` | lib.py | admin.py, course.py, places.py, songs_more.py |
| `ANNBAR` | lib.py | the kit alone |
| `ANNKEYS` | lib.py | the kit alone |
| `ASK` | kit.py | admin.py, course.py, edit.py, editor_draft.py, practice_more.py, profile.py, settings.py, songs_more.py |
| `AUDPANEL` | kit.py | editor.py |
| `BANDHDR` | kit.py | editor.py |
| `BAR` | calm_kit.py | settings.py |
| `BARE` | lib.py | the kit alone |
| `BSHEET` | kit.py | admin.py, chord_finder.py, chordplayer.py, chords.py, course.py, edit.py, editor.py, editor_draft.py, exercise.py, flat_songs.py, global_parts.py, intervals.py, metronome.py, pattern.py, places.py, practice_more.py, practice_pages.py, profile.py, progression.py, recordings.py, results.py, scales.py, settings.py, songs_more.py, yours.py |
| `BTN` | kit.py | account.py, admin.py, chordplayer.py, course.py, edit.py, editor.py, editor_draft.py, flat_songs.py, global_parts.py, places.py, practice_more.py, practice_pages.py, profile.py, recordings.py, results.py, settings.py, songs.py, songs_more.py, tuner.py, yours.py |
| `CAPS` | kit.py | admin.py, chordplayer.py, course.py, edit.py, global_parts.py, intervals.py, places.py, practice_more.py, practice_pages.py, profile.py, settings.py, songs_more.py, yours.py |
| `CARD` | kit.py | exercise.py, global_parts.py, pattern.py, places.py, practice_more.py, practice_pages.py, profile.py, recordings.py, scales.py, settings.py, songs_more.py |
| `CHIPS` | kit.py | chordplayer.py, edit.py, songs_more.py, yours.py |
| `CLOSEB` | kit.py | account.py, practice_more.py, results.py |
| `DIALOGBOX` | kit.py | editor.py, global_parts.py, songs_more.py |
| `DLGFOOT` | kit.py | editor.py |
| `DOCK` | kit.py | edit.py, flat_songs.py, practice_pages.py, recordings.py, songs_more.py, yours.py |
| `DOCK_L` | kit.py | practice_pages.py |
| `DOTS` | kit.py | practice_pages.py |
| `DRAWERBACK` | kit.py | the kit alone |
| `EDITB` | kit.py | the kit alone |
| `EDITR` | kit.py | course.py, edit.py, places.py |
| `EMPTY` | kit.py | admin.py, chordplayer.py, editor_draft.py, flat_songs.py, global_parts.py, pattern.py, practice_more.py, recordings.py, songs_more.py, yours.py |
| `EMPTY_T` | kit.py | the kit alone |
| `EXPROWS` | kit.py | the kit alone |
| `FACES` | lib.py | songs_more.py |
| `FOLD` | kit.py | the kit alone |
| `FOLDKEYS` | kit.py | editor.py |
| `FRADIO` | kit.py | the kit alone |
| `FROW` | kit.py | chordplayer.py |
| `FROWS` | kit.py | chordplayer.py |
| `FSHEET` | kit.py | chordplayer.py, editor.py, editor_draft.py |
| `GEAR` | kit.py | practice_pages.py |
| `GROUP` | kit.py | account.py, admin.py, chord_finder.py, chordplayer.py, chords.py, course.py, edit.py, editor.py, exercise.py, flat_songs.py, metronome.py, pattern.py, places.py, practice_more.py, practice_pages.py, profile.py, progression.py, recordings.py, settings.py, songs_more.py, tuner.py, yours.py |
| `H2` | kit.py | course.py, global_parts.py, places.py, practice_pages.py, profile.py, songs.py, songs_more.py |
| `HDRKEYS` | kit.py | editor.py |
| `HDRPOPS` | kit.py | editor.py |
| `HDRTRANSPORT` | kit.py | chordplayer.py |
| `HEADG` | calm_parts.py | blocks.py, edit.py, practice_pages.py, recordings.py |
| `HISTKEYS` | kit.py | editor.py |
| `HISTVIEW` | kit.py | editor.py |
| `IB` | kit.py | admin.py, course.py, edit.py, flat_songs.py, global_parts.py, pattern.py, places.py, practice_more.py, practice_pages.py, profile.py, results.py, scales.py, settings.py, songs.py, songs_more.py |
| `ICON` | calm_kit.py | account.py, blocks.py, chordplayer.py, chords.py, course.py, edit.py, exercise.py, flat_songs.py, global_parts.py, places.py, practice_more.py, practice_pages.py, profile.py, recordings.py, scales.py, settings.py, songs.py, songs_more.py, yours.py |
| `INFOB` | kit.py | edit.py, intervals.py, pattern.py, practice_more.py, settings.py |
| `INFOTIP` | kit.py | edit.py, intervals.py, pattern.py, practice_more.py, settings.py |
| `KEYS` | calm_kit.py | editor.py, practice_pages.py, results.py, scales.py |
| `KEYSCARD_F` | kit.py | chordplayer.py, editor.py |
| `LABELLED` | kit.py | places.py, songs_more.py |
| `LAPSHEET` | lib.py | chordplayer.py, course.py, editor_draft.py, flat_songs.py, places.py, practice_more.py, songs_more.py, yours.py |
| `LCOL` | kit.py | flat_songs.py, pattern.py, practice_more.py, profile.py, songs_more.py, yours.py |
| `LGRIP` | lib.py | the kit alone |
| `LIB_ROW` | lib.py | the kit alone |
| `LINELABEL` | kit.py | editor.py |
| `LISTPICK` | kit.py | chordplayer.py |
| `LPAD` | kit.py | account.py, chord_finder.py, chords.py, circle.py, exercise.py, intervals.py, metronome.py, pattern.py, practice_more.py, progression.py, results.py, scales.py, songs_more.py, tuner.py |
| `LPLACEBAR` | kit.py | flat_songs.py, global_parts.py, places.py, songs_more.py |
| `LTITLEBAR` | kit.py | account.py, admin.py, flat_songs.py, pattern.py, places.py, practice_more.py, profile.py, recordings.py, songs_more.py, yours.py |
| `LTOP` | kit.py | course.py, edit.py, global_parts.py, practice_more.py, practice_pages.py, results.py, songs_more.py, yours.py |
| `MARK` | kit.py | settings.py |
| `MENUSHELL` | kit.py | the kit alone |
| `MODESW` | kit.py | the kit alone |
| `MUTEB` | kit.py | the kit alone |
| `NAMEFIELD` | lib.py | course.py, places.py, songs_more.py |
| `NEWDIAL` | kit.py | flat_songs.py, places.py, yours.py |
| `NEWFAB` | kit.py | admin.py, songs_more.py |
| `NEWMENU` | kit.py | places.py, yours.py |
| `NEWNAME` | lib.py | admin.py, chordplayer.py, songs_more.py |
| `NEWNAME_L` | lib.py | admin.py |
| `NONE` | lib.py | the kit alone |
| `NOTESOFF` | kit.py | the kit alone |
| `OCTGRID` | kit.py | chordplayer.py |
| `OPTSDRAWER` | kit.py | the kit alone |
| `PARTKEYS` | kit.py | editor.py |
| `PARTSECTION` | kit.py | the kit alone |
| `PHACTS` | kit.py | editor.py |
| `PHBAND` | kit.py | editor.py |
| `PHHIST` | kit.py | editor.py |
| `PHKEYS` | kit.py | the kit alone |
| `PHMENU` | kit.py | editor.py |
| `PHMODE` | kit.py | editor.py |
| `PHRASE` | kit.py | the kit alone |
| `PHROWS` | kit.py | chordplayer.py |
| `PHTRANSPORT` | kit.py | chordplayer.py |
| `PICKJS` | kit.py | the kit alone |
| `PICKKEYS` | kit.py | the kit alone |
| `PICKLAYER` | kit.py | the kit alone |
| `PILL` | calm_kit.py | the kit alone |
| `PLAYBTN` | kit.py | practice_more.py, practice_pages.py |
| `PLAYHEAD` | kit.py | editor.py |
| `POPOVER` | kit.py | chord_finder.py, chordplayer.py, chords.py, course.py, edit.py, editor.py, exercise.py, intervals.py, metronome.py, pattern.py, places.py, practice_more.py, practice_pages.py, profile.py, progression.py, recordings.py, results.py, scales.py, settings.py, yours.py |
| `PREVPILL` | kit.py | edit.py, settings.py |
| `PSEARCH` | kit.py | flat_songs.py, songs_more.py |
| `RENAMEDLG` | lib.py | editor.py |
| `ROOTGRID` | kit.py | chordplayer.py, edit.py, exercise.py, intervals.py, practice_more.py, practice_pages.py, progression.py |
| `ROWMENU` | kit.py | chordplayer.py, editor.py, flat_songs.py, practice_more.py, recordings.py, songs_more.py, yours.py |
| `ROWS` | calm_kit.py | admin.py |
| `SEARCHBOX` | kit.py | admin.py, flat_songs.py, settings.py, songs_more.py |
| `SEARCHCARD_F` | kit.py | editor.py |
| `SEARCHROW` | lib.py | the kit alone |
| `SECNAME` | kit.py | the kit alone |
| `SECTIONS` | lib.py | the kit alone |
| `SEGC` | kit.py | chordplayer.py, practice_more.py, practice_pages.py, recordings.py, settings.py, songs_more.py, yours.py |
| `SELFROM` | kit.py | editor.py |
| `SELKEYS` | kit.py | editor.py |
| `SELMENU` | kit.py | editor.py |
| `SELROW` | kit.py | the kit alone |
| `SHOWSTATES` | kit.py | account.py, admin.py, chord_finder.py, chordplayer.py, course.py, edit.py, editor.py, flat_songs.py, intervals.py, metronome.py, pattern.py, places.py, practice_more.py, practice_pages.py, recordings.py, scales.py, settings.py, songs_more.py, tuner.py, yours.py |
| `SIDEBAR` | calm_kit.py | chords.py |
| `SKELROW` | lib.py | the kit alone |
| `SONGMENU` | kit.py | the kit alone |
| `SONGMENU_KEYS` | kit.py | editor.py |
| `SONGS_SUB` | calm_kit.py | the kit alone |
| `STEPPER` | kit.py | practice_more.py |
| `SUBJECT` | kit.py | practice_pages.py |
| `SWITCHROW` | kit.py | the kit alone |
| `SZ` | kit.py | editor.py |
| `TABBAR` | kit.py | flat_songs.py, global_parts.py, places.py, practice_pages.py, profile.py |
| `TB` | kit.py | course.py, edit.py, flat_songs.py, places.py, recordings.py, songs_more.py, yours.py |
| `TBTN` | kit.py | editor.py |
| `TEXTBOXES` | kit.py | editor.py |
| `THINGPAGE` | kit.py | editor.py |
| `THINGWIN` | kit.py | course.py, edit.py, pattern.py, practice_more.py, songs_more.py, yours.py |
| `TITLEBAR` | kit.py | flat_songs.py, global_parts.py, places.py, practice_pages.py, profile.py, yours.py |
| `TOAST` | kit.py | chordplayer.py, chords.py, course.py, edit.py, places.py, settings.py, songs_more.py, yours.py |
| `TOGGLE` | kit.py | the kit alone |
| `TOP` | kit.py | account.py, admin.py, chords.py, course.py, edit.py, flat_songs.py, global_parts.py, pattern.py, places.py, practice_more.py, practice_pages.py, profile.py, progression.py, recordings.py, results.py, scales.py, settings.py, songs_more.py, yours.py |
| `TRROWS` | kit.py | the kit alone |
| `VERPANEL` | kit.py | editor.py |
| `VERSW` | kit.py | the kit alone |
| `VIEWPANEL` | kit.py | editor.py |
| `WAIT_SPIN` | kit.py | account.py, global_parts.py, settings.py |
| `WCHIPS` | kit.py | places.py, practice_more.py, songs_more.py |
| `WHEEL` | calm_kit.py | the kit alone |
