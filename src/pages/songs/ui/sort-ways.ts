import type { LibrarySort, SortDirection } from '@/entities/library'

interface SortWay {
  readonly value: SortDirection
  readonly name: 'aToZ' | 'zToA' | 'recentFirst' | 'oldestFirst'
}

const BY_NAME: readonly SortWay[] = [
  { value: 'ascending', name: 'aToZ' },
  { value: 'descending', name: 'zToA' },
]

const BY_DATE: readonly SortWay[] = [
  { value: 'descending', name: 'recentFirst' },
  { value: 'ascending', name: 'oldestFirst' },
]

const WAYS: Readonly<Record<LibrarySort, readonly SortWay[]>> = {
  playlist: [],
  played: BY_DATE,
  title: BY_NAME,
  composer: BY_NAME,
  added: BY_DATE,
}

export const sortWays = (sort: LibrarySort) => WAYS[sort]
