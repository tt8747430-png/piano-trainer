import { expect, it } from 'vitest'
import { GROUPS } from './pages'

const REASONS: Readonly<Record<string, string>> = {
  PieceLink: 'a link with no look of its own',
  StepLink: 'a link with no look of its own',
  CourseLessonLink: 'a link with no look of its own',
  TempoChangePopover: 'shown on the page of TempoPopover',
  ProgressionStaff: 'WrittenMusic filled from a progression',
  ProgressionFunctions: 'ChordFunctionTiles filled from a progression',
  TrainerRunResults: 'RunSummary filled from a drill or a check',
  SongPlayerBar: 'shown on the page of PlayerBar',
  MicrophoneRow: 'Row filled from the microphone',
  PieceInversions: 'context',
  SearchPaletteProvider: 'context',
  LearnedRow: 'Row as a switch with the learner’s progress',
  PlaylistMissing: 'StatusMessage with the way back to Songs',
  PublicCover: 'ItemPicture with the chords of a public song',
  PieceCover: 'ItemPicture with a song’s own cover or first notes',
  PlaylistCover: 'ItemPicture with the first notes of a playlist’s songs',
  SharedPlaylistCover: 'ItemPicture with the first notes of a shared playlist’s songs',
  SharedPlaylistShape: 'Skeletons of a shared playlist’s page while it loads',
  SongRow: 'Row filled from a song, with its menu',
  SongPrint: 'only on paper: what the printer gets of a song',
  PractiseMistakes: 'a Button with a run of the Player',
  PlayerArea: 'names an area of the screen, draws nothing',
  NotFoundPage: 'a whole page',
  ResetStepsRow: 'a Row that clears the learner’s steps',
  PianoButton: 'a Button that opens PianoSettings',
  NewInLibrary: 'an ActionMenu with the library’s own New',
  PublishRow: 'a Row with the publishing state of a draft',
  PhoneSearchButton: 'a Button that opens the search',
  LoadFailed: 'StatusMessage for a page that needs the internet, with the way on to Songs',
  NothingFound: 'StatusMessage with the way on to the search',
  SkillDrillLink: 'a Row that opens the drill of a skill',
  VoicingSheet: 'a Dialog that saves a voicing',
  LatestRuns: 'a Group of RunRow with the learner’s last runs',
  AgainFromKeys: 'one line of text beside a run’s result, once a MIDI piano is connected',
  NextToday: 'a Row with the next part of today’s practice',
}

const FILES: Readonly<Record<string, string>> = import.meta.glob(
  [
    '/src/*/**/*.{ts,tsx}',
    '!/src/**/*.test.{ts,tsx}',
    '!/src/**/testing/**',
    '!/src/pages/design-system/**',
  ],
  { query: '?raw', import: 'default', eager: true },
)

const sliceOf = (path: string) => /^\/src\/([\w-]+\/[\w-]+)/.exec(path)?.[1] ?? path

const namesIn = (list: string) =>
  list.split(',').flatMap((each) => {
    const name = each.trim().split(' as ')[0] ?? ''
    return /^[A-Z]\w*[a-z]\w*$/.test(name) ? [name] : []
  })

function sharedComponents(): string[] {
  const made = new Map<string, Set<string>>()
  for (const [path, text] of Object.entries(FILES))
    if (path.endsWith('.tsx'))
      for (const [, name] of text.matchAll(/^export (?:function|const) ([A-Z]\w*)\b/gm))
        if (name && namesIn(name).length > 0) made.set(`${sliceOf(path)}:${name}`, new Set())
  for (const [path, text] of Object.entries(FILES))
    for (const [, list = '', from = ''] of text.matchAll(
      /^import \{([^}]*)\} from '@\/([\w-]+\/[\w-]+)[^']*'/gm,
    ))
      for (const name of namesIn(list)) made.get(`${from}:${name}`)?.add(sliceOf(path))
  return [...made]
    .filter(([, users]) => users.size > 1)
    .map(([key]) => key.slice(key.indexOf(':') + 1))
}

it('shows every component that two parts of the app use, or says why not', () => {
  const shown = new Set<string>(Object.values(GROUPS).flat())
  const shared = sharedComponents()
  expect(shared.length).toBeGreaterThan(40)
  expect(shared.filter((name) => !shown.has(name) && !(name in REASONS))).toEqual([])
  expect(Object.keys(REASONS).filter((name) => shown.has(name) || !shared.includes(name))).toEqual(
    [],
  )
})
