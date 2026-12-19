import { STAGES, type Stage } from '@/entities/step'
import {
  ALL,
  FAVOURITES,
  RECENT,
  type LibraryItem,
  type LibraryShown,
  LIBRARY_FILTERS_OFF,
  type PracticeLibraryView,
} from '@/features/manage-items'

export const PATTERN_VIEW: PracticeLibraryView = {
  q: '',
  sort: 'group',
  place: ALL,
  ...LIBRARY_FILTERS_OFF,
}

export type FoldIcon = 'recent' | 'favourites' | 'book' | 'list'

interface FoldPart {
  readonly title: string | null
  readonly rows: readonly LibraryItem[]
}

export interface PatternFold {
  readonly id: string
  readonly title: string
  readonly icon: FoldIcon
  readonly count: number
  readonly parts: readonly FoldPart[]
}

const partsBy = (
  rows: readonly LibraryItem[],
  partOf: (item: LibraryItem) => string | null,
): FoldPart[] => {
  const parts = new Map<string | null, LibraryItem[]>()
  for (const row of rows) {
    const title = partOf(row)
    parts.set(title, [...(parts.get(title) ?? []), row])
  }
  return [...parts].map(([title, each]) => ({ title, rows: each }))
}

export function patternFolds(
  shown: LibraryShown,
  sort: PracticeLibraryView['sort'],
  {
    names,
    partOf,
  }: {
    names: { readonly az: string; readonly ungraded: string; stage(stage: Stage): string }
    partOf: (item: LibraryItem) => string | null
  },
): PatternFold[] {
  const fold = (
    id: string,
    title: string,
    icon: FoldIcon,
    parts: readonly FoldPart[],
  ): PatternFold => ({
    id,
    title,
    icon,
    count: parts.reduce((total, part) => total + part.rows.length, 0),
    parts,
  })
  if (sort === 'name')
    return shown.items.length > 0
      ? [fold('az', names.az, 'list', [{ title: null, rows: shown.items }])]
      : []
  if (sort === 'level')
    return [...STAGES, null]
      .map((stage) =>
        fold(stage ?? 'ungraded', stage ? names.stage(stage) : names.ungraded, 'list', [
          { title: null, rows: shown.items.filter((item) => (item.stage ?? null) === stage) },
        ]),
      )
      .filter((each) => each.count > 0)
  return shown.sections.map((section) =>
    section.id === RECENT || section.id === FAVOURITES
      ? fold(section.id, section.name, section.id === RECENT ? 'recent' : 'favourites', [
          { title: null, rows: section.items },
        ])
      : fold(section.id, section.name, 'book', partsBy(section.items, partOf)),
  )
}

export const foldsOpen = (narrowed: boolean, id: string): boolean =>
  narrowed || id === RECENT || id === FAVOURITES
