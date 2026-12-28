import { ArrowUpDown, ChevronDown, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { ActionMenu } from './ActionMenu'
import { Button } from './Button'
import { handOnFocus, screenTitle } from './hand-on-focus'
import { cn } from './lib/cn'
import { elementIn } from './lib/elements'
import type { SearchFilter } from './search-filter'
import { SearchBox } from './SearchBox'

export function FilteredSearch({
  at,
  search,
  filters,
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
  onClear?: () => void
  hidden?: { readonly shown: number; readonly count: number }
  children?: ReactNode
}) {
  const beside = search !== undefined && filters.length === 1
  const box = search ? (
    <div className="flex items-center gap-2">
      <div className="min-w-0 flex-1">
        <SearchBox {...search} />
      </div>
      {beside ? <Filters filters={filters} /> : null}
    </div>
  ) : null
  if (at === 'bar') return box
  return (
    <div className="flex flex-col gap-3 empty:hidden lg:flex-row lg:flex-wrap lg:items-center lg:gap-x-6">
      {at === 'row' ? <div className="w-full">{box}</div> : null}
      {children}
      {beside ? null : <Filters filters={filters} />}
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
  if (!hides && !many) return null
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

function Filters({ filters }: { filters: readonly SearchFilter[] }) {
  const { t } = useTranslation('common')
  if (filters.length === 0) return null
  return (
    <ul
      aria-label={t('library.filters.title')}
      className="flex gap-2 max-lg:not-only:-mx-gutter max-lg:not-only:-my-1.25 max-lg:not-only:overflow-x-auto max-lg:not-only:px-gutter max-lg:not-only:py-1.25 max-lg:not-only:scrollbar-none lg:flex-wrap"
    >
      {filters.map((filter) => (
        <li key={filter.id} className="flex min-w-0 shrink-0">
          <Filter filter={filter} />
        </li>
      ))}
    </ul>
  )
}

const CHIP =
  'inline-flex h-11 max-w-full min-w-0 items-center gap-2 rounded-control text-sm font-medium whitespace-nowrap'

function Filter({ filter }: { filter: SearchFilter }) {
  const { t } = useTranslation('common')
  const { title, shown, on, sorts, options } = filter
  const Sign = sorts ? ArrowUpDown : ChevronDown
  const chosen = options.find((option) => option.chosen)?.label ?? ''
  const name =
    options.length < 2 ? (
      <span className="truncate ps-4">{shown}</span>
    ) : (
      <ActionMenu
        label={title}
        button={
          <button
            type="button"
            aria-label={t('labelled', { label: title, value: chosen })}
            className={cn(
              CHIP,
              on
                ? 'ps-4 pe-1'
                : 'choice bg-card px-4 text-foreground line-in aria-expanded:bg-muted',
            )}
          >
            {sorts ? <Sign aria-hidden className="size-4 text-muted-foreground" /> : null}
            <span className="truncate">{shown}</span>
            {on || sorts ? null : <Sign aria-hidden className="size-4 text-muted-foreground" />}
          </button>
        }
        actions={options.map(({ key, label, count, chosen: checked, choose }) => ({
          key,
          label,
          checked,
          onSelect: choose,
          ...(count === undefined ? {} : { value: String(count) }),
        }))}
      />
    )
  if (!on) return name
  return (
    <span className={cn(CHIP, 'gap-0 font-semibold chosen-look')}>
      {name}
      <button
        type="button"
        aria-label={t('library.filters.remove', { name: shown })}
        onClick={(event) => {
          const place = event.currentTarget.closest('li')
          handOnFocus(
            () =>
              (place?.isConnected ? elementIn(place, 'button', HTMLElement) : null) ??
              screenTitle(),
          )
          filter.off()
        }}
        className="group/off grid h-11 w-11 shrink-0 cursor-default place-items-center rounded-control focus-visible:-outline-offset-3"
      >
        <span className="grid size-7 place-items-center rounded-inner transition-colors duration-quick ease-out group-hover/off:bg-chosen-edge/20 group-hover/off:duration-0">
          <X aria-hidden className="size-4" />
        </span>
      </button>
    </span>
  )
}
