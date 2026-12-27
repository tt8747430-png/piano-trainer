import type { IndexEntry, IndexGroup, IndexKind } from './index-entries'

const PALETTE_GROUPS = [
  'practice',
  'songs',
  'playlists',
  'lessons',
  'glossary',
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
  songs: 'songs',
  playlists: 'playlists',
  lessons: 'lessons',
  courses: 'lessons',
  terms: 'glossary',
  settings: 'settings',
}

const MOST_PER_GROUP = 6

interface PaletteGroup {
  readonly id: PaletteGroupId
  readonly entries: readonly IndexEntry[]
}

export function paletteGroups(
  found: readonly IndexGroup[],
  most: number = MOST_PER_GROUP,
): PaletteGroup[] {
  return PALETTE_GROUPS.map((id) => ({
    id,
    entries: found
      .filter((group) => GROUP_OF[group.kind] === id)
      .flatMap((group) => group.entries)
      .slice(0, most),
  })).filter((group) => group.entries.length > 0)
}
