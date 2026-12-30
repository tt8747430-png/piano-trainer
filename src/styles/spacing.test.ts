import { expect, it } from 'vitest'

const SOURCES = import.meta.glob<string>(
  ['/src/**/*.{tsx,ts}', '/packages/ui/src/**/*.{tsx,ts}', '!/**/*.test.*', '!/**/content/**'],
  { query: '?raw', import: 'default', eager: true },
)
const GAP = /(?<![\w-])-?(?:gap|space|p|m)(?:-?[xytbselr])?-(\d+(?:\.\d+)?)(?![\w.%/])/g
const SCALE = new Set(['0', '1', '2', '3', '4', '6', '8', '12'])

const KEPT = {
  'keeps a 44 px target or text box around a 24 px line': {
    '/packages/ui/src/Chevron.tsx': '1.5',
    '/packages/ui/src/Field.tsx': '2.5',
    '/packages/ui/src/Group.tsx': '2.5',
    '/packages/ui/src/Picker.tsx': '1.5',
    '/packages/ui/src/music/NoteRoll.tsx': '5.5',
    '/src/pages/public-library/ui/RateStars.tsx': '2.5',
    '/src/widgets/collection/ui/SortableParts.tsx': '2.5',
    '/src/widgets/document/ui/LessonTable.tsx': '2.5',
    '/src/widgets/document/ui/TableFields.tsx': '2.5',
    '/src/widgets/player-setup/ui/recordings/Waveform.tsx': '1.5 5.5 9',
    '/src/widgets/score-view/ui/SheetField.tsx': '0.75 1.5',
  },
  'lines a small sign up with the words or the edge beside it': {
    '/packages/ui/src/Checkbox.tsx': '0.5',
    '/src/features/files/ui/PasteSheet.tsx': '0.5',
    '/src/features/playback/ui/BluetoothSteps.tsx': '0.75',
    '/src/features/playback/ui/ScaleChordGrid.tsx': '0.5',
    '/src/pages/admin/ui/text/ShownText.tsx': '0.5 1.5',
    '/src/pages/admin/ui/text/TranslationRow.tsx': '0.5',
    '/src/pages/chord-finder/ui/FoundChordName.tsx': '0.5',
    '/src/pages/exercise/ui/ExercisePage.tsx': '0.5',
    '/src/pages/pattern/ui/PatternPage.tsx': '0.5',
    '/src/pages/player/ui/JamCard.tsx': '0.5',
    '/src/pages/progression/ui/ProgressionScreen.tsx': '0.5',
    '/src/pages/songs/ui/AllSongsShelf.tsx': '0.5',
    '/src/pages/voicing/ui/VoicingPage.tsx': '0.5',
    '/src/widgets/item-head/ui/ContinueAction.tsx': '5',
    '/src/widgets/player/ui/TrainerProgress.tsx': '1.5 2.5',
    '/src/widgets/score-panels/palette/CommentKeys.tsx': '0.5',
    '/src/widgets/settings-screen/ui/AccountCard.tsx': '0.5 0.75',
  },
  'starts under the words of the row above, past its sign': {
    '/packages/ui/src/ReorderableList.tsx': '13',
    '/packages/ui/src/ScreenHeader.tsx': '11',
    '/packages/ui/src/SearchWindow.tsx': '5',
    '/src/widgets/score-panels/takes/TakesPage.tsx': '18',
    '/src/widgets/settings-screen/ui/SettingsNav.tsx': '10.5',
  },
  'is part of a drawing or of the engraved score': {
    '/packages/ui/src/music/HandsPicture.tsx': '0.75',
    '/packages/ui/src/music/ItemPicture.tsx': '0.5',
    '/packages/ui/src/music/RunStaff.tsx': '7',
    '/packages/ui/src/music/piano-keyboard/Key.tsx': '0.5 2.5',
    '/packages/ui/src/music/score/ScoreSkeleton.tsx': '0.5',
    '/src/pages/chords/ui/ChordStaff.tsx': '0.5',
    '/src/pages/circle-of-fifths/ui/KeyWheel.tsx': '0.5',
    '/src/pages/piece/ui/YourPractice.tsx': '0.5',
    '/src/pages/profile/ui/HistoryPage.tsx': '0.5',
    '/src/pages/scales/ui/KeyFifths.tsx': '0.5',
    '/src/pages/settings/ui/GeneralChoices.tsx': '2.5',
    '/src/widgets/player/ui/ChordTile.tsx': '0.5',
    '/src/widgets/score-panels/palette/MarkKeys.tsx': '0.5',
    '/src/widgets/score-panels/palette/faces/mark-faces.tsx': '0.5',
    '/src/widgets/score-panels/palette/palette-keys.tsx': '0.5',
    '/src/widgets/score-view/ui/BarButton.tsx': '1.5 4.5',
    '/src/widgets/score-view/ui/ChordChart.tsx': '1.25 1.5 5.5',
    '/src/widgets/score-view/ui/GridView.tsx': '24',
    '/src/widgets/score-view/ui/PrintedBar.tsx': '1.5 4.5',
    '/src/widgets/score-view/ui/PrintedDiagrams.tsx': '0.5',
    '/src/widgets/score-view/ui/RepeatSign.tsx': '0.5',
  },
  'is the inside of a small control with a height of its own': {
    '/packages/ui/src/Stepper.tsx': '0.75',
    '/packages/ui/src/button-look.ts': '0.75',
    '/packages/ui/src/music/PlayerBar.tsx': '0.5',
    '/packages/ui/src/music/PlayerTransport.tsx': '0.5',
    '/packages/ui/src/primitives/kbd.tsx': '1.5',
    '/packages/ui/src/primitives/switch.tsx': '0.5',
    '/src/pages/player/ui/JamTiles.tsx': '0.5',
    '/src/widgets/collection/ui/SelectRow.tsx': '1.5',
    '/src/widgets/score-panels/palette/NoteInputKeys.tsx': '0.5',
    '/src/widgets/score-panels/palette/PaletteSheet.tsx': '0.5 1.5',
  },
  'overlaps the faces of a group': {
    '/src/pages/admin/ui/GroupsTab.tsx': '1.5',
    '/src/pages/design-system/ui/groups/Feedback.tsx': '1.5',
  },
  'leaves room for a bar over the page or its foot': {
    '/packages/ui/src/Sheet.tsx': '0.5',
    '/src/pages/account/ui/AccountScreen.tsx': '20',
    '/src/pages/circle-of-fifths/ui/CircleOfFifthsPage.tsx': '1.5',
    '/src/pages/design-system/ui/DesignSystemPage.tsx': '20',
    '/src/pages/glossary/ui/GlossaryPage.tsx': '24',
    '/src/pages/lesson/ui/LessonLayout.tsx': '36',
    '/src/pages/piece/ui/PieceView.tsx': '24',
    '/src/pages/score-editor/ui/EditorGate.tsx': '15',
    '/src/pages/score-editor/ui/ScoreEditor.tsx': '15',
    '/src/pages/song-archive/ui/ShelfList.tsx': '28',
    '/src/pages/songs/ui/SongsOverview.tsx': '24',
    '/src/pages/tuner/ui/TunerPage.tsx': '4.5',
    '/src/pages/voicings/ui/VoicingsPage.tsx': '44',
    '/src/widgets/document/ui/RichTextEditor.tsx': '28',
    '/src/widgets/player/ui/TrainerBoard.tsx': '14',
  },
  'follows the measured place of the page it stands for': {
    '/src/app/RoutePending.tsx': '1.5 2.5 15 24 88',
  },
}

it('spaces everything by 4, 8, 12, 16, 24, 32 or 48 px, but for the gaps with a reason of their own', () => {
  const found = Object.entries(SOURCES).flatMap(([path, text]) => {
    const values = new Set([...text.matchAll(GAP)].flatMap(([, value]) => value ?? []))
    const off = [...values].filter((value) => !SCALE.has(value))
    return off.length === 0
      ? []
      : [[path, off.toSorted((a, b) => Number(a) - Number(b)).join(' ')] as const]
  })
  expect(Object.fromEntries(found)).toEqual(Object.assign({}, ...Object.values(KEPT)))
})
