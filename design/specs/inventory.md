# The canvas inventory

Every board, every layer it opens and every kit component, built by `checks/inventory.py` from the
boards themselves; run it after a rebuild. A layer is named by its `aria-label` (`{{x}}` is a name set by state).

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
| SharedFolder | — |
| SharedFolderLaptop | menu: Ana Popescu |
| Archive | menu: New; sheet or dialog: Apply style to; question: {{permT}}; question: Apply to all folders?; question: Delete “Hymns”?; menu: {{whoT}} |
| ArchiveLaptop | menu: Ana Popescu; menu: New; sheet or dialog: Apply style to; question: {{permT}}; question: Apply to all folders?; question: Delete “Hymns”?; menu: {{whoT}} |
| Trash | menu: New; sheet or dialog: Apply style to; question: {{permT}}; question: Apply to all folders?; question: Delete “Hymns”?; menu: {{whoT}} |
| TrashLaptop | menu: Ana Popescu; menu: New; sheet or dialog: Apply style to; question: {{permT}}; question: Apply to all folders?; question: Delete “Hymns”?; menu: {{whoT}} |
| Groups | sheet or dialog: New group; sheet or dialog: Join with a link; sheet or dialog: Choose a folder; sheet or dialog: Share with a group; question: {{rmT}}; question: Delete Choir accompanists?; question: Stop sharing Choir hymns? |
| GroupsLaptop | menu: Ana Popescu; sheet or dialog: New group; sheet or dialog: Join with a link; sheet or dialog: Choose a folder; sheet or dialog: Share with a group; question: {{rmT}}; question: Delete Choir accompanists?; question: Stop sharing Choir hymns? |
| Song | menu: Amazing Grace; sheet or dialog: Title and credits |
| SongLaptop | menu: Ana Popescu; menu: Amazing Grace; sheet or dialog: Title and credits |
| SongSettings | sheet or dialog: About this; question: Unpublish it?; sheet or dialog: Licence; sheet or dialog: Export |
| SongSettingsLaptop | menu: Ana Popescu; sheet or dialog: About this; question: Unpublish it?; sheet or dialog: Licence; sheet or dialog: Export |
| Section | sheet or dialog: About this; question: Unpublish it?; sheet or dialog: Licence; sheet or dialog: Export |
| SectionLaptop | menu: Ana Popescu; sheet or dialog: About this; question: Unpublish it?; sheet or dialog: Licence; sheet or dialog: Export |
| Editor | sheet or dialog: Amazing Grace; sheet or dialog: About publishing; sheet or dialog: Credits; sheet or dialog: Instruments; sheet or dialog: Add an instrument |
| EditorLaptop | sheet or dialog: Amazing Grace; sheet or dialog: About publishing; sheet or dialog: Go to bar; sheet or dialog: Credits; sheet or dialog: Instruments; sheet or dialog: Add an instrument |
| EditorDraft | sheet or dialog: Amazing Grace; sheet or dialog: Credits; sheet or dialog: Instruments; sheet or dialog: Add an instrument; sheet or dialog: Version history; question: Publish Amazing Grace?; question: Restore this version?; question: Discard changes? |
| EditorDraftLaptop | sheet or dialog: Amazing Grace; sheet or dialog: Credits; sheet or dialog: Instruments; sheet or dialog: Add an instrument; sheet or dialog: Version history; question: Publish Amazing Grace?; question: Restore this version?; question: Discard changes? |
| Takes | menu: {{moreT}}; sheet or dialog: Into |
| TakesLaptop | menu: Ana Popescu; menu: {{moreT}}; sheet or dialog: Into |
| Take | question: {{keepT}} |
| TakeLaptop | menu: Ana Popescu; question: {{keepT}} |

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
| PlayWalk | sheet or dialog: Setup; sheet or dialog: About this |
| PlayWalkLaptop | menu: Ana Popescu; sheet or dialog: Setup; sheet or dialog: About this |
| PlayChromatic | sheet or dialog: Setup; sheet or dialog: About this |
| PlayChromaticLaptop | menu: Ana Popescu; sheet or dialog: Setup; sheet or dialog: About this |
| PlayProgression | sheet or dialog: Setup; sheet or dialog: About this |
| PlayProgressionLaptop | menu: Ana Popescu; sheet or dialog: Setup; sheet or dialog: About this |
| PlayExercise | sheet or dialog: Setup; sheet or dialog: About this |
| PlayExerciseLaptop | menu: Ana Popescu; sheet or dialog: Setup; sheet or dialog: About this |
| PlayerPractice | — |
| PlayerViewDiagrams | — |
| PlayerViewGrid | — |
| PlayerViewLyrics | — |
| PlayerSettings | — |
| PlayerKey | — |
| PlayerDiagrams | — |

### Practice

| Board | Layers it opens |
| --- | --- |
| Main | — |
| Laptop | menu: Ana Popescu |
| Chords | menu: Play as; menu: Hands; sheet or dialog: Piano; sheet or dialog: {{nextTitle}}; sheet or dialog: Key; sheet or dialog: Voicing; sheet or dialog: Root; sheet or dialog: Chord type; sheet or dialog: In the bass |
| ChordsLaptop | menu: Ana Popescu; menu: Play as; menu: Hands; sheet or dialog: Piano; sheet or dialog: {{nextTitle}}; sheet or dialog: Key; sheet or dialog: Voicing; sheet or dialog: Root; sheet or dialog: In the bass; sheet or dialog: Chord type |
| PlayChord | — |
| PlayChordLaptop | menu: Ana Popescu |
| Scales | menu: Play; menu: Hands; sheet or dialog: Tempo; sheet or dialog: Tonic; sheet or dialog: Scale; sheet or dialog: Scale settings; sheet or dialog: Piano |
| ScalesLaptop | menu: Ana Popescu; menu: Play; menu: Hands; sheet or dialog: Tempo; sheet or dialog: Tonic; sheet or dialog: Scale; sheet or dialog: Scale settings; sheet or dialog: Piano |
| Intervals | sheet or dialog: {{name}}; menu: Play as; sheet or dialog: From; sheet or dialog: Interval settings; sheet or dialog: Piano |
| IntervalsLaptop | menu: Ana Popescu; sheet or dialog: {{name}}; menu: Play as; sheet or dialog: From; sheet or dialog: Interval settings; sheet or dialog: Piano |
| Progressions | menu: New; menu: {{rowT}}; sheet or dialog: Rename; sheet or dialog: Sort and filter; sheet or dialog: New folder |
| ProgressionsLaptop | menu: Ana Popescu; menu: {{rowT}}; sheet or dialog: Rename; sheet or dialog: Sort and filter; menu: New; sheet or dialog: New folder |
| Progression | menu: What it plays; sheet or dialog: Key; sheet or dialog: Progression settings; sheet or dialog: Piano |
| ProgressionLaptop | menu: Ana Popescu; menu: What it plays; sheet or dialog: Key; sheet or dialog: Progression settings; sheet or dialog: Piano |
| ProgressionEdit | sheet or dialog: About this; sheet or dialog: Publishing; question: Discard your changes? |
| ProgressionEditLaptop | menu: Ana Popescu; sheet or dialog: About this; sheet or dialog: Publishing; question: Discard your changes? |
| Accompaniment | menu: New; menu: {{rowT}}; sheet or dialog: Rename; sheet or dialog: Sort and filter; sheet or dialog: New folder |
| AccompanimentLaptop | menu: Ana Popescu; menu: {{rowT}}; sheet or dialog: Rename; sheet or dialog: Sort and filter; menu: New; sheet or dialog: New folder |
| Pattern | menu: Play over; sheet or dialog: {{name}}; sheet or dialog: Piano |
| PatternLaptop | menu: Ana Popescu; menu: Play over; sheet or dialog: {{name}}; sheet or dialog: Piano |
| PatternNew | sheet or dialog: {{name}} |
| PatternNewLaptop | menu: Ana Popescu; sheet or dialog: {{name}} |
| ChordPlayer | sheet or dialog: {{selSym}}; sheet or dialog: {{tagTitle}}; sheet or dialog: Share; sheet or dialog: Style; sheet or dialog: Key; sheet or dialog: Tempo; sheet or dialog: Repeats; sheet or dialog: Chord player settings; sheet or dialog: Piano; sheet or dialog: Chord sheet |
| ChordPlayerLaptop | menu: Ana Popescu; sheet or dialog: {{selSym}}; sheet or dialog: {{tagTitle}}; sheet or dialog: Share; sheet or dialog: Style; sheet or dialog: Key; sheet or dialog: Tempo; sheet or dialog: Repeats; sheet or dialog: Chord player settings; sheet or dialog: Piano; sheet or dialog: Chord sheet |
| FingerTechnique | menu: New; menu: {{rowT}}; sheet or dialog: Rename; sheet or dialog: Sort and filter; sheet or dialog: New folder |
| FingerTechniqueLaptop | menu: Ana Popescu; menu: {{rowT}}; sheet or dialog: Rename; sheet or dialog: Sort and filter; menu: New; sheet or dialog: New folder |
| JazzVocabulary | menu: New; menu: {{rowT}}; sheet or dialog: Rename; sheet or dialog: Sort and filter; sheet or dialog: New folder |
| JazzVocabularyLaptop | menu: Ana Popescu; menu: {{rowT}}; sheet or dialog: Rename; sheet or dialog: Sort and filter; menu: New; sheet or dialog: New folder |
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
| Profile | question: Clear all notifications?; sheet or dialog: Notifications |
| ProfileLaptop | menu: Ana Popescu; question: Clear all notifications?; sheet or dialog: Notifications |
| PracticeResult | — |
| PracticeResultLaptop | menu: Ana Popescu |
| Settings | sheet or dialog: About this; question: Sign out?; question: Reset progress?; question: Remove downloaded piano samples?; question: Restore this backup?; question: Delete your account?; sheet or dialog: Change photo; sheet or dialog: Connect a Bluetooth MIDI keyboard; sheet or dialog: Shortcuts; sheet or dialog: {{swTitle}} |
| SettingsLaptop | menu: Ana Popescu; sheet or dialog: About this; question: Sign out?; question: Reset progress?; question: Remove downloaded piano samples?; question: Restore this backup?; question: Delete your account?; sheet or dialog: Change photo; sheet or dialog: Connect a Bluetooth MIDI keyboard; sheet or dialog: Shortcuts; sheet or dialog: {{swTitle}} |
| Admin | question: {{dlg.t}}; sheet or dialog: New group; sheet or dialog: Add member; sheet or dialog: {{mMenuT}}; sheet or dialog: New flag |
| AdminLaptop | menu: Ana Popescu; question: {{dlg.t}}; sheet or dialog: New group; sheet or dialog: Add member; sheet or dialog: {{mMenuT}}; sheet or dialog: New flag |
| Lesson | sheet or dialog: The colours; question: Delete How major scales work?; sheet or dialog: Insert; sheet or dialog: Scale; sheet or dialog: About Notes; sheet or dialog: {{blkT}}; sheet or dialog: How major scales work; sheet or dialog: In this lesson; sheet or dialog: Tools; sheet or dialog: Versions of How major scales work; sheet or dialog: Style: Scale |
| LessonLaptop | menu: Ana Popescu; sheet or dialog: The colours; question: Delete How major scales work?; sheet or dialog: Insert; sheet or dialog: Scale; sheet or dialog: About Notes; sheet or dialog: {{blkT}}; sheet or dialog: How major scales work; sheet or dialog: In this lesson; sheet or dialog: Tools; sheet or dialog: Versions of How major scales work; sheet or dialog: Style: Scale |
| Course | question: Delete Intro to Music Reading?; sheet or dialog: New lesson; menu: Publishing |
| CourseLaptop | menu: Ana Popescu; question: Delete Intro to Music Reading?; sheet or dialog: New lesson; menu: Publishing |
| YourLessonSettings | sheet or dialog: Rename; sheet or dialog: In courses |
| YourLessonSettingsLaptop | menu: Ana Popescu; sheet or dialog: Rename; sheet or dialog: In courses |
| YourCourseSettings | sheet or dialog: Rename |
| YourCourseSettingsLaptop | menu: Ana Popescu; sheet or dialog: Rename |
| SignIn | — |
| SignInLaptop | menu: Ana Popescu |
| Legal | — |
| LegalLaptop | menu: Ana Popescu |
| AppLayers | sheet or dialog: Search |
| AppLayersLaptop | menu: Ana Popescu; sheet or dialog: Search |
| Laptop | menu: Ana Popescu |
| Songs | menu: New; sheet or dialog: New playlist; sheet or dialog: New song; sheet or dialog: Import; sheet or dialog: Record |

### On no canvas page

PlayerApp, PlayerDesk: boards only the published canvas holds, kept by index.py as they are (the owner's own)

129 boards, 463 layers.

## Components

| Component | Kit | Used by |
| --- | --- | --- |
| `ADDCARD` | lib.py | practice_pages.py, places.py, chordplayer.py |
| `ADDROW` | lib.py | places.py, admin.py, course.py, songs_more.py |
| `BAR` | calm_kit.py | settings.py |
| `BARE` | lib.py | the kit alone |
| `BSHEET` | kit.py | practice_pages.py, songs.py, chords.py, editor.py, places.py, admin.py, edit.py, course.py, settings.py, profile.py, global_parts.py, songs_more.py, practice_more.py, editor_draft.py, results.py, yours.py, takes.py, scales.py, intervals.py, progression.py, pattern.py, metronome.py, chord_finder.py, exercise.py, flat_songs.py |
| `BTN` | kit.py | practice_pages.py, songs.py, editor.py, places.py, admin.py, edit.py, course.py, settings.py, profile.py, account.py, global_parts.py, songs_more.py, practice_more.py, editor_draft.py, results.py, yours.py, chordplayer.py, takes.py, tuner.py, flat_songs.py |
| `CAPS` | kit.py | practice_pages.py, songs.py, places.py, admin.py, edit.py, course.py, settings.py, profile.py, global_parts.py, songs_more.py, practice_more.py, yours.py, chordplayer.py |
| `CARD` | kit.py | practice_pages.py, places.py, settings.py, profile.py, global_parts.py, songs_more.py, practice_more.py, results.py, takes.py, scales.py, intervals.py, progression.py, pattern.py, exercise.py |
| `CHIPS` | kit.py | edit.py, yours.py |
| `CLOSEB` | kit.py | account.py, practice_more.py, results.py |
| `DOCK` | kit.py | practice_pages.py, edit.py, songs_more.py, yours.py, chordplayer.py, takes.py, flat_songs.py |
| `DOCK_L` | kit.py | practice_pages.py, chordplayer.py |
| `DOTS` | kit.py | practice_pages.py, songs.py |
| `EDITR` | kit.py | places.py, edit.py, course.py |
| `EMPTY_T` | kit.py | songs_more.py |
| `FACES` | lib.py | songs_more.py |
| `GEAR` | kit.py | practice_pages.py, chordplayer.py |
| `GROUP` | kit.py | practice_pages.py, songs.py, chords.py, editor.py, places.py, admin.py, edit.py, course.py, settings.py, profile.py, account.py, songs_more.py, practice_more.py, editor_draft.py, yours.py, chordplayer.py, takes.py, progression.py, pattern.py, metronome.py, tuner.py, chord_finder.py, exercise.py, flat_songs.py |
| `H2` | kit.py | practice_pages.py, songs.py, places.py, course.py, profile.py, global_parts.py, songs_more.py |
| `IB` | kit.py | practice_pages.py, songs.py, places.py, admin.py, edit.py, course.py, settings.py, profile.py, global_parts.py, songs_more.py, practice_more.py, chordplayer.py, scales.py, pattern.py, flat_songs.py |
| `INFOB` | kit.py | editor.py, edit.py, settings.py, practice_more.py, intervals.py, pattern.py |
| `INFOTIP` | kit.py | editor.py, edit.py, settings.py, practice_more.py, intervals.py, pattern.py |
| `KEYS` | calm_kit.py | practice_pages.py, songs.py, editor.py, results.py, scales.py |
| `LABELLED` | kit.py | places.py |
| `LAPSHEET` | lib.py | places.py, course.py, songs_more.py, practice_more.py, editor_draft.py, yours.py |
| `LCOL` | kit.py | profile.py, songs_more.py, practice_more.py, yours.py, pattern.py |
| `LEMPTY` | lib.py | admin.py, yours.py |
| `LIB_ROW` | lib.py | the kit alone |
| `LPAD` | kit.py | chords.py, account.py, songs_more.py, practice_more.py, results.py, scales.py, intervals.py, progression.py, pattern.py, metronome.py, tuner.py, chord_finder.py, circle.py, exercise.py |
| `LPLACEBAR` | kit.py | songs_more.py, flat_songs.py |
| `LTITLEBAR` | kit.py | places.py, admin.py, profile.py, account.py, global_parts.py, songs_more.py, practice_more.py, yours.py, takes.py, pattern.py |
| `LTOP` | kit.py | practice_pages.py, places.py, edit.py, course.py, global_parts.py, songs_more.py, practice_more.py, results.py, chordplayer.py |
| `MENUSHELL` | kit.py | the kit alone |
| `MODESW` | kit.py | editor.py |
| `NAMEFIELD` | lib.py | places.py, course.py |
| `NEWDIAL` | kit.py | places.py, songs_more.py, yours.py, flat_songs.py |
| `NEWFAB` | kit.py | admin.py, songs_more.py |
| `NEWMENU` | kit.py | places.py, yours.py |
| `NEWNAME` | lib.py | admin.py, songs_more.py |
| `NEWNAME_L` | lib.py | admin.py |
| `NONE` | lib.py | the kit alone |
| `PILL` | calm_kit.py | edit.py |
| `PLAYBTN` | kit.py | practice_pages.py, songs.py, practice_more.py, results.py |
| `POPOVER` | kit.py | practice_pages.py, songs.py, chords.py, editor.py, places.py, edit.py, settings.py, profile.py, practice_more.py, editor_draft.py, results.py, yours.py, chordplayer.py, takes.py, scales.py, intervals.py, progression.py, pattern.py, metronome.py, chord_finder.py, exercise.py |
| `PREVPILL` | kit.py | edit.py, settings.py |
| `PSEARCH` | kit.py | songs_more.py, flat_songs.py |
| `ROOTGRID` | kit.py | practice_pages.py, edit.py, practice_more.py, chordplayer.py, intervals.py, progression.py, exercise.py |
| `ROWMENU` | kit.py | songs.py, course.py, songs_more.py, yours.py, takes.py, flat_songs.py |
| `ROWS` | calm_kit.py | admin.py |
| `SEARCHROW` | lib.py | the kit alone |
| `SECTIONS` | lib.py | the kit alone |
| `SEGC` | kit.py | practice_pages.py, songs.py, settings.py, global_parts.py, songs_more.py, practice_more.py, yours.py, chordplayer.py, takes.py |
| `SHOWSTATES` | kit.py | practice_pages.py, editor.py, places.py, admin.py, edit.py, course.py, settings.py, account.py, songs_more.py, practice_more.py, yours.py, chordplayer.py, takes.py, scales.py, intervals.py, pattern.py, metronome.py, tuner.py, chord_finder.py, flat_songs.py |
| `SIDEBAR` | calm_kit.py | chords.py |
| `SKELROW` | lib.py | the kit alone |
| `SONGS_SUB` | calm_kit.py | the kit alone |
| `STEPPER` | kit.py | the kit alone |
| `SUBJECT` | kit.py | practice_pages.py |
| `TABBAR` | kit.py | practice_pages.py, places.py, profile.py, global_parts.py, flat_songs.py |
| `TB` | kit.py | places.py, edit.py, course.py, songs_more.py, yours.py, takes.py, flat_songs.py |
| `TITLEBAR` | kit.py | practice_pages.py, places.py, profile.py, global_parts.py, yours.py, flat_songs.py |
| `TOGGLE` | kit.py | practice_more.py |
| `TOP` | kit.py | practice_pages.py, songs.py, chords.py, places.py, admin.py, edit.py, course.py, settings.py, profile.py, account.py, global_parts.py, songs_more.py, practice_more.py, results.py, yours.py, chordplayer.py, takes.py, scales.py, progression.py, pattern.py, flat_songs.py |
| `WCHIPS` | kit.py | places.py |
| `WHEEL` | calm_kit.py | practice_pages.py, chordplayer.py |
