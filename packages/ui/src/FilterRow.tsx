import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from './Button'
import { FilterChips } from './FilterChips'
import { handOnFocus, screenTitle } from './hand-on-focus'
import type { SearchFilter } from './search-filter'

export function FilterRow({
  filters,
  onClear,
  hidden,
  children,
}: {
  filters: readonly SearchFilter[]
  onClear?: () => void
  hidden?: { readonly shown: number; readonly count: number }
  children?: ReactNode
}) {
  return (
    <div className="flex flex-col gap-3 empty:hidden lg:flex-row lg:flex-wrap lg:items-center lg:gap-x-6">
      {children}
      <FilterChips filters={filters} />
      <Kept
        hidden={hidden}
        many={filters.filter((filter) => filter.on).length > 1}
        onClear={onClear}
      />
    </div>
  )
}

function Kept({
  hidden,
  many,
  onClear,
}: {
  hidden: { readonly shown: number; readonly count: number } | undefined
  many: boolean
  onClear: (() => void) | undefined
}) {
  const { t } = useTranslation('common')
  const hides = hidden !== undefined && hidden.count > 0 && hidden.shown > 0
  if (!hides && !(many && onClear)) return null
  return (
    <div className="flex flex-wrap items-center gap-x-3">
      {hides ? (
        <p role="status" className="text-sm text-muted-foreground tabular-nums">
          {t('library.filtered', { shown: hidden.shown, total: hidden.shown + hidden.count })}
        </p>
      ) : null}
      {onClear ? (
        <Button
          tone="link"
          onClick={() => {
            handOnFocus(screenTitle)
            onClear()
          }}
        >
          {t('library.clearFilters')}
        </Button>
      ) : null}
    </div>
  )
}
