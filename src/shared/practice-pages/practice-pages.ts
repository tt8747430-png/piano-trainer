import { PAGE_TILES, type Tile } from '@piano/ui/music'
import { type AppPath, isAtOrUnder } from '@/shared/lib'

export const PRACTICE_PAGES = {
  chords: { to: '/practice/chords', tile: PAGE_TILES.chords },
  scales: { to: '/practice/scales', tile: PAGE_TILES.scales },
  intervals: { to: '/practice/intervals', tile: PAGE_TILES.intervals },
  progressions: { to: '/practice/progressions', tile: PAGE_TILES.progressions },
  accompaniment: { to: '/practice/accompaniment', tile: PAGE_TILES.patterns },
  chordPlayer: { to: '/practice/chord-player', tile: PAGE_TILES.chordPlayer },
  chordFinder: { to: '/practice/chord-finder', tile: PAGE_TILES.chordFinder },
  exercises: { to: '/practice/exercises', tile: PAGE_TILES.exercises },
  sightReading: { to: '/practice/sight-reading', tile: PAGE_TILES.sightReading },
  melodiesByEar: { to: '/practice/melodies-by-ear', tile: PAGE_TILES.melodiesByEar },
  metronome: { to: '/practice/metronome', tile: PAGE_TILES.metronome },
  circleOfFifths: { to: '/practice/circle-of-fifths', tile: PAGE_TILES.circleOfFifths },
  tuner: { to: '/practice/tuner', tile: PAGE_TILES.tuner },
} as const satisfies Readonly<Record<string, { to: AppPath; tile: Tile }>>
export type PracticePageId = keyof typeof PRACTICE_PAGES

export const PRACTICE_GROUPS = [
  { id: 'theory', pages: ['chords', 'scales', 'intervals', 'progressions', 'accompaniment'] },
  { id: 'exercises', pages: ['sightReading', 'melodiesByEar', 'exercises'] },
  { id: 'tools', pages: ['chordPlayer', 'metronome', 'tuner', 'chordFinder', 'circleOfFifths'] },
] as const satisfies readonly { id: string; pages: readonly PracticePageId[] }[]

export const PRACTICE_PAGE_IDS: readonly PracticePageId[] = PRACTICE_GROUPS.flatMap(
  (group) => group.pages,
)

export function practicePageAt(pathname: string): PracticePageId | null {
  const found = PRACTICE_PAGE_IDS.find((page) => {
    const { to } = PRACTICE_PAGES[page]
    return isAtOrUnder(pathname, to)
  })
  return found ?? null
}
