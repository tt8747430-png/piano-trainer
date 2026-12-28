import { Autocomplete } from '@base-ui/react/autocomplete'
import { Search } from 'lucide-react'
import { useState, type ComponentType } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from './lib/cn'
import { matchesQuery } from './lib/fold-text'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from './primitives/dialog'

export interface SearchedAction {
  readonly id: string
  readonly label: string
  readonly detail?: string
  readonly icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean }>
  readonly keys?: string | undefined
  readonly run: () => void
}

export interface SearchWords {
  readonly title: string
  readonly placeholder: string
  readonly all: string
  readonly found: string
  readonly none: (query: string) => string
  readonly go: string
}

interface ActionGroup {
  readonly value: string
  readonly items: readonly SearchedAction[]
}

function found(actions: readonly SearchedAction[], query: string): readonly SearchedAction[] {
  const named = actions.filter(({ label }) => matchesQuery([label], query))
  const told = actions.filter(
    (action) => !named.includes(action) && matchesQuery([action.label, action.detail ?? ''], query),
  )
  return [...named, ...told]
}

export function ActionSearch({
  open,
  onOpenChange,
  actions,
  more = [],
  words,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  actions: readonly SearchedAction[]
  more?: readonly SearchedAction[]
  words?: SearchWords
}) {
  const { t } = useTranslation('common')
  const [query, setQuery] = useState('')
  const said: SearchWords = words ?? {
    title: t('actionSearch.title'),
    placeholder: t('actionSearch.placeholder'),
    all: t('actionSearch.suggested'),
    found: t('actionSearch.found'),
    none: (missing) => t('actionSearch.none', { query: missing }),
    go: t('actionSearch.do'),
  }
  const first = found(actions, query)
  const rest = found(more, query)
  const groups: ActionGroup[] = [
    { value: query.trim() ? said.found : said.all, items: first },
    { value: t('actionSearch.shortcuts'), items: rest },
  ].filter((group) => group.items.length > 0)
  const close = (next: boolean) => {
    if (!next) setQuery('')
    onOpenChange(next)
  }
  const run = (action: SearchedAction) => {
    close(false)
    action.run()
  }
  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent
        showCloseButton={false}
        className="top-50 flex -translate-y-0 flex-col gap-0 overflow-hidden rounded-window bg-card p-0 text-base text-foreground shadow-[0_0_0_1px_var(--color-border),var(--elevation-menu)] ring-0 sm:max-w-146"
      >
        <DialogTitle className="sr-only">{said.title}</DialogTitle>
        <DialogDescription className="sr-only">{said.title}</DialogDescription>
        <Autocomplete.Root
          inline
          open
          items={groups}
          filter={null}
          value={query}
          onValueChange={setQuery}
          itemToStringValue={(action: SearchedAction) => action.label}
          autoHighlight
          keepHighlight
        >
          <label className="flex h-15 shrink-0 items-center gap-3 px-5 line-b">
            <Search aria-hidden className="size-5 shrink-0 text-muted-foreground" />
            <Autocomplete.Input
              type="search"
              aria-label={said.title}
              placeholder={said.placeholder}
              enterKeyHint="search"
              autoCapitalize="off"
              spellCheck={false}
              className="h-11 min-w-0 flex-1 bg-transparent text-[1.0625rem] text-foreground outline-none placeholder:text-muted-foreground"
            />
          </label>
          <Autocomplete.List
            aria-label={said.title}
            className="flex max-h-[min(28rem,55dvh)] flex-col overflow-y-auto overscroll-contain px-2 pt-2 pb-3"
          >
            {(group: ActionGroup, g: number) => (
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
                  {(action: SearchedAction) => (
                    <Autocomplete.Item
                      key={action.id}
                      value={action}
                      onClick={() => run(action)}
                      className="flex min-h-12 shrink-0 cursor-default items-center gap-3 rounded-inner px-3 text-left data-highlighted:bg-muted"
                    >
                      <span className="grid size-6 shrink-0 place-items-center text-muted-foreground">
                        <action.icon aria-hidden className="size-5" />
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col py-1.5">
                        <span className="text-subhead">{action.label}</span>
                        {action.detail ? (
                          <span className="truncate text-footnote text-muted-foreground">
                            {action.detail}
                          </span>
                        ) : null}
                      </span>
                      {action.keys ? (
                        <kbd className="not-any-pointer-fine:hidden font-sans text-footnote text-muted-foreground">
                          {action.keys}
                        </kbd>
                      ) : null}
                    </Autocomplete.Item>
                  )}
                </Autocomplete.Collection>
              </Autocomplete.Group>
            )}
          </Autocomplete.List>
          <Autocomplete.Empty className="px-5 py-3 text-subhead text-muted-foreground empty:hidden">
            {said.none(query.trim())}
          </Autocomplete.Empty>
        </Autocomplete.Root>
        <div className="flex h-11 shrink-0 items-center gap-4 px-5 text-footnote text-muted-foreground line-t">
          <span>{t('actionSearch.choose')}</span>
          <span>{said.go}</span>
          <span>{t('actionSearch.close')}</span>
        </div>
      </DialogContent>
    </Dialog>
  )
}
