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

export const sortWays = (sort: LibrarySort) =>
  sort === 'played' || sort === 'added' ? BY_DATE : BY_NAME
