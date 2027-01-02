import { foldText } from '@piano/ui/lib'
import type { IndexEntry, IndexGroup, IndexKind } from './index-entries'

const PALETTE_GROUPS = [
  'practice',
  'songs',
  'playlists',
  'lessons',
  'glossary',
  'profile',
  'settings',
] as const
type PaletteGroupId = (typeof PALETTE_GROUPS)[number]

const GROUP_OF: Readonly<Record<IndexKind, PaletteGroupId>> = {
  pages: 'practice',
  chords: 'practice',
  scales: 'practice',
  intervals: 'practice',
  progressions: 'practice',
  patterns: 'practice',
  exercises: 'practice',
  drills: 'practice',
  songs: 'songs',
  playlists: 'playlists',
  lessons: 'lessons',
  courses: 'lessons',
  terms: 'glossary',
  profile: 'profile',
  settings: 'settings',
}

const MOST_PER_GROUP = 6

interface PaletteGroup {
  readonly id: PaletteGroupId
  readonly entries: readonly IndexEntry[]
}

function bestOfEachKind(kinds: readonly IndexGroup[]): readonly IndexEntry[] {
  const firsts = kinds.flatMap(({ entries }) => entries.slice(0, 1))
  const others = kinds.flatMap(({ entries }) => entries.slice(1))
  const kept = new Set([...firsts, ...others].slice(0, MOST_PER_GROUP))
  return kinds.flatMap(({ entries }) => entries.filter((entry) => kept.has(entry)))
}

export function paletteGroups(found: readonly IndexGroup[], query: string): PaletteGroup[] {
  const typed = foldText(query)
  const groups = PALETTE_GROUPS.map((id) => ({
    id,
    entries: bestOfEachKind(found.filter((group) => GROUP_OF[group.kind] === id)),
  })).filter((group) => group.entries.length > 0)
  const named = (group: PaletteGroup) =>
    group.entries.some(({ title, otherTitles = [] }) =>
      [title, ...otherTitles].some((each) => foldText(each) === typed),
    )
  return [...groups.filter(named), ...groups.filter((group) => !named(group))]
}
