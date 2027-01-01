import type { Catalog, CatalogEntry, ShownSegment } from '@/shared/lib/content-source'

export type TranslationFilter = 'all' | 'untranslated' | 'fuzzy'

interface RowsView {
  readonly filter: TranslationFilter
  readonly open: string | null
  readonly refused: ReadonlyMap<string, string>
}

interface TranslationRowItem {
  readonly segment: ShownSegment
  readonly entry: CatalogEntry
}

export function translationRows(
  segments: readonly ShownSegment[],
  catalog: Catalog,
  { filter, open, refused }: RowsView,
): TranslationRowItem[] {
  const seen = new Set<string>()
  return segments.flatMap((segment) => {
    const { hash } = segment
    const entry = catalog[hash]
    if (!entry || seen.has(hash)) return []
    seen.add(hash)
    const shown = filter === 'all' || entry.state === filter || hash === open || refused.has(hash)
    return shown ? [{ segment, entry }] : []
  })
}

export const refusedStill = (refused: ReadonlyMap<string, string>, catalog: Catalog): boolean =>
  [...refused.keys()].some((hash) => {
    const entry = catalog[hash]
    return entry !== undefined && entry.state !== 'obsolete'
  })
