import { expect, it } from 'vitest'

const SOURCES = import.meta.glob<string>(
  [
    '/src/**/*.{tsx,ts}',
    '/packages/ui/src/**/*.{tsx,ts}',
    '!/**/*.test.*',
    '!/**/content/**',
    '!/src/pages/design-system/**',
    '!/packages/ui/src/primitives/**',
  ],
  { query: '?raw', import: 'default', eager: true },
)
const THICK = /(?<![\w-])(?:border|ring)(?:-[trblsexy])?-(?:[2-9]|\[[\d.]+px\])(?![\w.])/g
const OWN_FRAME =
  /rounded-(?:card|control)(?: [\w./:[\]()-]+)*? (?:ring-1 ring-border|border border-border)(?![\w-])/g

const KEPT = {
  'is the chosen one of several pictures or colours, or the place a dragged row will land': [
    '/packages/ui/src/Choice.tsx',
    '/packages/ui/src/ReorderableList.tsx',
    '/packages/ui/src/music/ChordFunctionTiles.tsx',
    '/packages/ui/src/music/piano-keyboard/Key.tsx',
    '/src/pages/settings/ui/AppearanceChoice.tsx',
    '/src/widgets/collection/ui/SelectRow.tsx',
    '/src/widgets/player/ui/ChordTile.tsx',
  ],
  'is a sign or a printed line drawn with it': [
    '/packages/ui/src/Checkbox.tsx',
    '/packages/ui/src/NoteProgress.tsx',
    '/packages/ui/src/music/HandsPicture.tsx',
    '/packages/ui/src/music/piano-3d/Piano3D.tsx',
    '/src/pages/voicing/ui/VoicingPage.tsx',
    '/src/widgets/player/ui/ModePrompt.tsx',
    '/src/widgets/score-panels/palette/faces/text-faces.tsx',
    '/src/widgets/score-view/ui/ChordChart.tsx',
    '/src/widgets/score-view/ui/ChordLearning.tsx',
    '/src/widgets/score-view/ui/CircledNotes.tsx',
    '/src/widgets/score-view/ui/PrintedBar.tsx',
  ],
  'cuts one round picture out of another it overlaps': [
    '/packages/ui/src/music/ItemPicture.tsx',
    '/src/pages/admin/ui/GroupsTab.tsx',
    '/src/pages/profile/ui/ProfilePage.tsx',
  ],
  'marks what is being edited or dropped on the score': [
    '/packages/ui/src/music/ScoreText.tsx',
    '/packages/ui/src/music/score/selection.ts',
    '/src/features/files/ui/use-song-drop.tsx',
    '/src/widgets/score-view/ui/DragGuides.tsx',
    '/src/widgets/score-view/ui/SheetField.tsx',
  ],
  'sounds now, on a square that is yellow already': ['/src/features/playback/ui/BeatSquares.tsx'],
}

const filesWith = (look: RegExp) =>
  Object.entries(SOURCES).flatMap(([path, text]) => (text.match(look) ? [path] : []))

it('draws a line thicker than 1 px only for a reason', () => {
  expect(filesWith(THICK).sort()).toEqual(Object.values(KEPT).flat().sort())
})

it('frames what stands on a page with card or tile, never by hand', () => {
  expect(filesWith(OWN_FRAME)).toEqual([])
})
