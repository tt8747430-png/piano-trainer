import type { ReactNode } from 'react'
import { ActiveFilterChips } from './ActiveFilterChips'
import { FilterSheet } from './FilterSheet'
import { HiddenByFilters } from './HiddenByFilters'
import type { SearchFilter } from './search-filter'
import { SearchField } from './SearchField'

export function FilteredSearch({
  at,
  search,
  filters,
  showLabel,
  onClear,
  hidden,
  children,
}: {
  at: 'row' | 'bar' | 'under'
  search?: {
    readonly value: string
    readonly onChange: (value: string) => void
    readonly label: string
    readonly hint?: string
    readonly screen?: string
  }
  filters: readonly SearchFilter[]
  showLabel: string
  onClear: () => void
  hidden?: { readonly shown: number; readonly count: number }
  children?: ReactNode
}) {
  const on = filters.filter((filter) => filter.on)
  const box = (
    <div className="flex items-center gap-2">
      {search ? (
        <div className={at === 'bar' ? 'w-48 @5xl/head:w-72' : 'min-w-0 flex-1'}>
          <SearchField {...search} />
        </div>
      ) : null}
      {filters.length > 0 ? (
        <FilterSheet
          sorted={filters.some((filter) => !filter.counts)}
          activeCount={on.length}
          resultLabel={showLabel}
          onClear={onClear}
        >
          {filters.map((filter) => filter.field)}
        </FilterSheet>
      ) : null}
    </div>
  )
  if (at === 'bar') return box
  return (
    <div className="flex flex-col gap-3 empty:hidden">
      {at === 'row' ? box : null}
      {children}
      <ActiveFilterChips
        chips={on.flatMap(({ id, chip, off }) =>
          chip === undefined ? [] : [{ id, name: chip, off }],
        )}
      />
      {hidden ? (
        <HiddenByFilters shown={hidden.shown} hidden={hidden.count} onClear={onClear} />
      ) : null}
    </div>
  )
}
