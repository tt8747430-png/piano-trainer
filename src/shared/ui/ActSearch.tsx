import { Autocomplete } from '@base-ui/react/autocomplete'
import { Search } from 'lucide-react'
import { useState, type ComponentType } from 'react'
import { useTranslation } from 'react-i18next'
import { cn, matchesQuery } from '@/shared/lib'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from './primitives/dialog'

export interface SearchedAct {
  readonly id: string
  readonly label: string
  readonly icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean }>
  readonly keys?: string | undefined
  readonly run: () => void
}

interface ActGroup {
  readonly value: string
  readonly items: readonly SearchedAct[]
}

// A command palette: Base UI's Autocomplete, shown inline in a dialog, keeps focus in its field
// and moves the highlight with the arrows; Enter or a click runs the highlighted act.
export function ActSearch({
  open,
  onOpenChange,
  acts,
  more = [],
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  acts: readonly SearchedAct[]
  more?: readonly SearchedAct[]
}) {
  const { t } = useTranslation('common')
  const [query, setQuery] = useState('')
  const first = acts.filter((act) => matchesQuery([act.label], query))
  const rest = more.filter((act) => matchesQuery([act.label], query))
  const groups: ActGroup[] = [
    { value: query.trim() ? t('actSearch.found') : t('actSearch.suggested'), items: first },
    { value: t('actSearch.shortcuts'), items: rest },
  ].filter((group) => group.items.length > 0)
  const close = (next: boolean) => {
    if (!next) setQuery('')
    onOpenChange(next)
  }
  const run = (act: SearchedAct) => {
    close(false)
    act.run()
  }
  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent
        showCloseButton={false}
        className="top-50 flex -translate-y-0 flex-col gap-0 overflow-hidden rounded-sheet bg-card p-0 text-base text-foreground shadow-[0_0_0_1px_var(--color-border),var(--elevation-2)] ring-0 sm:max-w-146"
      >
        <DialogTitle className="sr-only">{t('actSearch.title')}</DialogTitle>
        <DialogDescription className="sr-only">{t('actSearch.title')}</DialogDescription>
        <Autocomplete.Root
          inline
          open
          items={groups}
          filter={null}
          value={query}
          onValueChange={setQuery}
          itemToStringValue={(act: SearchedAct) => act.label}
          autoHighlight
          keepHighlight
        >
          <label className="flex h-15 shrink-0 items-center gap-3 px-5 line-b">
            <Search aria-hidden className="size-5 shrink-0 text-muted-foreground" />
            <Autocomplete.Input
              type="search"
              aria-label={t('actSearch.title')}
              placeholder={t('actSearch.placeholder')}
              enterKeyHint="search"
              autoCapitalize="off"
              spellCheck={false}
              className="h-11 min-w-0 flex-1 bg-transparent text-[1.0625rem] text-foreground outline-none placeholder:text-muted-foreground"
            />
          </label>
          <Autocomplete.List
            aria-label={t('actSearch.title')}
            className="flex max-h-[min(28rem,55dvh)] flex-col overflow-y-auto overscroll-contain px-2 pt-2 pb-3"
          >
            {(group: ActGroup, g: number) => (
              <Autocomplete.Group key={group.value} items={group.items} className="flex flex-col">
                <Autocomplete.GroupLabel
                  className={cn(
                    'px-3 pb-2 text-footnote font-semibold text-muted-foreground',
                    g === 0 ? 'pt-2' : 'pt-4',
                  )}
                >
                  {group.value}
                </Autocomplete.GroupLabel>
                <Autocomplete.Collection>
                  {(act: SearchedAct) => (
                    <Autocomplete.Item
                      key={act.id}
                      value={act}
                      onClick={() => run(act)}
                      className="flex min-h-12 shrink-0 cursor-default items-center gap-3 rounded-thumb px-3 text-left data-highlighted:bg-muted"
                    >
                      <span className="grid size-6 shrink-0 place-items-center text-muted-foreground">
                        <act.icon aria-hidden className="size-5" />
                      </span>
                      <span className="flex-1 text-subhead">{act.label}</span>
                      {act.keys ? (
                        <kbd className="font-sans text-footnote text-muted-foreground">
                          {act.keys}
                        </kbd>
                      ) : null}
                    </Autocomplete.Item>
                  )}
                </Autocomplete.Collection>
              </Autocomplete.Group>
            )}
          </Autocomplete.List>
          <Autocomplete.Empty className="px-5 py-3 text-subhead text-muted-foreground empty:hidden">
            {t('actSearch.none', { query: query.trim() })}
          </Autocomplete.Empty>
        </Autocomplete.Root>
        <div className="flex h-11 shrink-0 items-center gap-4 px-5 text-footnote text-muted-foreground line-t">
          <span>{t('actSearch.choose')}</span>
          <span>{t('actSearch.do')}</span>
          <span>{t('actSearch.close')}</span>
        </div>
      </DialogContent>
    </Dialog>
  )
}
