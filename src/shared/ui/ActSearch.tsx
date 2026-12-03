import { Search } from 'lucide-react'
import { useId, useState, type ComponentType, type KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { cn, matchesQuery } from '@/shared/lib'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from './primitives/dialog'

/** One act the screen offers to its search: its glyph, its name, its key, what it does. */
export type SearchedAct = {
  readonly id: string
  readonly label: string
  readonly icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean }>
  /** The key that does it, as the Shortcuts card prints it ("Space"); none, no key. */
  readonly keys?: string | undefined
  readonly run: () => void
}

/**
 * Search for an act, the rail's Search (the boards' SEARCHCARD_F; Flat's rail action, FLAT_UI_SHELL_AND_MOTION
 * §1.2): 584 wide and 200 from the top over the one scrim, 22 round; a 60 field over a hairline; Suggested, the
 * screen's acts as 48 rows (the glyph 24 in soft ink, the name 15, the key 13 at the end), the typed words
 * narrowing them; at its foot the keys to choose, do and close. ↑ ↓ choose, Enter does the act and closes.
 */
export function ActSearch({
  open,
  onOpenChange,
  acts,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  acts: readonly SearchedAct[]
}) {
  const { t } = useTranslation('common')
  const [query, setQuery] = useState('')
  const [chosen, setChosen] = useState(0)
  const listId = useId()
  const shown = acts.filter((act) => matchesQuery([act.label], query))
  const at = Math.min(chosen, Math.max(0, shown.length - 1))
  const close = (next: boolean) => {
    if (!next) {
      setQuery('')
      setChosen(0)
    }
    onOpenChange(next)
  }
  const run = (act: SearchedAct) => {
    close(false)
    act.run()
  }
  const keys = (event: KeyboardEvent<HTMLInputElement>) => {
    if (shown.length === 0) return
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const by = event.key === 'ArrowDown' ? 1 : -1
      setChosen((at + by + shown.length) % shown.length)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      const act = shown[at]
      if (act) run(act)
    }
  }
  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent
        showCloseButton={false}
        className="top-50 flex -translate-y-0 flex-col gap-0 overflow-hidden rounded-sheet bg-card p-0 text-base text-foreground shadow-[0_0_0_1px_var(--color-border),var(--elevation-2)] ring-0 sm:max-w-146"
      >
        <DialogTitle className="sr-only">{t('actSearch.title')}</DialogTitle>
        <DialogDescription className="sr-only">{t('actSearch.title')}</DialogDescription>
        <label className="flex h-15 shrink-0 items-center gap-3 px-5 shadow-[inset_0_-1px_0_var(--color-border)]">
          <Search aria-hidden className="size-5 shrink-0 text-muted-foreground" />
          <input
            type="search"
            role="combobox"
            aria-expanded
            aria-controls={listId}
            aria-activedescendant={shown[at] ? `${listId}-${shown[at].id}` : undefined}
            aria-label={t('actSearch.title')}
            placeholder={t('actSearch.placeholder')}
            enterKeyHint="search"
            autoCapitalize="off"
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setChosen(0)
            }}
            onKeyDown={keys}
            className="h-11 min-w-0 flex-1 bg-transparent text-[1.0625rem] text-foreground outline-none placeholder:text-muted-foreground"
          />
        </label>
        <div className="flex flex-col px-2 pt-2 pb-3">
          <span className="px-3 py-2 text-footnote font-semibold text-muted-foreground">
            {query.trim() ? t('actSearch.found') : t('actSearch.suggested')}
          </span>
          <div
            id={listId}
            role="listbox"
            aria-label={t('actSearch.title')}
            className="flex flex-col"
          >
            {shown.map((act, index) => (
              <button
                key={act.id}
                id={`${listId}-${act.id}`}
                type="button"
                role="option"
                aria-selected={index === at}
                tabIndex={-1}
                onClick={() => run(act)}
                onPointerMove={() => setChosen(index)}
                className={cn(
                  'flex min-h-12 items-center gap-3 rounded-thumb px-3 text-left',
                  index === at && 'bg-muted',
                )}
              >
                <span className="grid size-6 shrink-0 place-items-center text-muted-foreground">
                  <act.icon aria-hidden className="size-5" />
                </span>
                <span className="flex-1 text-subhead">{act.label}</span>
                {act.keys ? (
                  <kbd className="font-sans text-footnote text-muted-foreground">{act.keys}</kbd>
                ) : null}
              </button>
            ))}
            {shown.length === 0 ? (
              <p className="px-3 py-3 text-subhead text-muted-foreground">
                {t('actSearch.none', { query: query.trim() })}
              </p>
            ) : null}
          </div>
        </div>
        <div className="flex h-11 shrink-0 items-center gap-4 px-5 text-footnote text-muted-foreground shadow-[inset_0_1px_0_var(--color-border)]">
          <span>{t('actSearch.choose')}</span>
          <span>{t('actSearch.do')}</span>
          <span>{t('actSearch.close')}</span>
        </div>
      </DialogContent>
    </Dialog>
  )
}
