import { X } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export interface ActiveFilter {
  readonly id: string
  readonly name: string
  readonly off: () => void
}

export function ActiveFilterChips({ chips }: { chips: readonly ActiveFilter[] }) {
  const { t } = useTranslation('common')
  if (chips.length === 0) return null
  return (
    <ul
      aria-label={t('library.filters.chips')}
      className="-mx-gutter -my-1.25 flex gap-2 overflow-x-auto px-gutter py-1.25 scrollbar-none"
    >
      {chips.map((chip) => (
        <li key={chip.id} className="shrink-0">
          <button
            type="button"
            aria-label={t('library.filters.remove', { name: chip.name })}
            onClick={chip.off}
            className="flex h-11 items-center gap-2 rounded-control border border-input bg-muted py-1 pr-2 pl-4 text-sm font-semibold whitespace-nowrap transition-colors duration-quick hover:duration-0 ease-out hover:bg-muted"
          >
            {chip.name}
            <X aria-hidden className="size-4 text-muted-foreground" />
          </button>
        </li>
      ))}
    </ul>
  )
}
