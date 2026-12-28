import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { FilterIcon } from './icons/FilterIcon'
import { Button } from './primitives/button'
import { Sheet, SheetContent, SheetTrigger } from './Sheet'

export function FilterSheet({
  activeCount,
  sorted = false,
  resultLabel,
  onClear,
  children,
}: {
  activeCount: number
  sorted?: boolean
  resultLabel: string
  onClear: () => void
  children: ReactNode
}) {
  const { t } = useTranslation('common')
  const [open, setOpen] = useState(false)
  const title = t(sorted ? 'library.filters.sortTitle' : 'library.filters.title')
  const label = activeCount > 0 ? t('library.filters.on', { count: activeCount }) : title
  return (
    <Sheet laptop="popover" width="w-104" align="end" open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={<Button variant="quiet" size="icon" aria-label={label} title={label} />}
        className="relative"
      >
        <FilterIcon aria-hidden />
        {activeCount > 0 ? (
          <span
            aria-hidden
            data-slot="filter-count"
            className="pointer-events-none absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-inner bg-chosen-solid px-1 text-xs font-semibold text-chosen-solid-foreground tabular-nums"
          >
            {activeCount}
          </span>
        ) : null}
      </SheetTrigger>
      <SheetContent
        title={title}
        size="tall"
        footer={
          <div className="flex flex-wrap gap-3">
            <Button
              size="lg"
              variant="outline"
              disabled={activeCount === 0}
              onClick={onClear}
              className="flex-1 large-text:basis-full"
            >
              {t('library.clearFilters')}
            </Button>
            <Button
              size="lg"
              onClick={() => setOpen(false)}
              className="flex-1 large-text:basis-full"
            >
              {resultLabel}
            </Button>
          </div>
        }
      >
        <div className="flex flex-col gap-6">{children}</div>
      </SheetContent>
    </Sheet>
  )
}
