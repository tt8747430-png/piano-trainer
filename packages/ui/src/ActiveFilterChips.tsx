import { X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { handOnFocus, screenTitle } from './hand-on-focus'
import { elementsIn } from './lib/elements'

export interface ActiveFilter {
  readonly id: string
  readonly name: string
  readonly off: () => void
}

function keepFocusAfter(chip: HTMLElement) {
  const list = chip.closest('ul')
  const at = elementsIn(list, 'button', HTMLElement).indexOf(chip)
  handOnFocus(() => {
    const left = list?.isConnected ? elementsIn(list, 'button', HTMLElement) : []
    return left[at] ?? left.at(-1) ?? screenTitle()
  })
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
            onClick={(event) => {
              keepFocusAfter(event.currentTarget)
              chip.off()
            }}
            className="flex h-11 items-center gap-2 rounded-control border border-input bg-muted py-1 pr-2 pl-4 text-sm font-semibold whitespace-nowrap transition-colors duration-quick ease-out hover:border-foreground/40 hover:duration-0"
          >
            {chip.name}
            <X aria-hidden className="size-4 text-muted-foreground" />
          </button>
        </li>
      ))}
    </ul>
  )
}
