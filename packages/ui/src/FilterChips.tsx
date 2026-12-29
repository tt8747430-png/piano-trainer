import { ArrowUpDown, ChevronDown, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ActionMenu } from './ActionMenu'
import { handOnFocus, screenTitle } from './hand-on-focus'
import { cn } from './lib/cn'
import { elementIn } from './lib/elements'
import type { SearchFilter } from './search-filter'

export function FilterChips({ filters }: { filters: readonly SearchFilter[] }) {
  const { t } = useTranslation('common')
  const useful = filters.filter(({ on, options }) => on || options.length > 1)
  if (useful.length === 0) return null
  return (
    <ul
      aria-label={t('library.filters.title')}
      className="flex gap-2 max-lg:not-only:-mx-gutter max-lg:not-only:-my-1.25 max-lg:not-only:overflow-x-auto max-lg:not-only:px-gutter max-lg:not-only:py-1.25 max-lg:not-only:scrollbar-none lg:flex-wrap"
    >
      {useful.map((filter) => (
        <li key={filter.id} className="flex min-w-0 shrink-0">
          <FilterChip filter={filter} />
        </li>
      ))}
    </ul>
  )
}

const CHIP =
  'inline-flex h-11 max-w-full min-w-0 items-center gap-2 rounded-control text-sm font-medium whitespace-nowrap'

function FilterChip({ filter }: { filter: SearchFilter }) {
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
              'reacts',
              on ? 'ps-4 pe-1' : 'bg-card px-4 text-foreground line-in',
            )}
          >
            {sorts ? <Sign aria-hidden className="size-4 text-muted-foreground" /> : null}
            <span className="truncate">{shown}</span>
            {on || sorts ? null : <Sign aria-hidden className="size-4 text-muted-foreground" />}
          </button>
        }
        actions={options.map(({ key, label, count, chosen: isChosen, choose }) => ({
          key,
          label,
          chosen: isChosen,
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
        <span className="grid size-7 place-items-center rounded-inner reacts-surface group-hover/off:reacts-hover group-active/off:reacts-press">
          <X aria-hidden className="size-4" />
        </span>
      </button>
    </span>
  )
}
