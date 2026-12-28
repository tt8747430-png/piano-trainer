import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { matchesQuery } from './lib/fold-text'
import { SearchWindow, type SearchedGroup, type SearchedItem } from './SearchWindow'

export interface SearchedAction extends SearchedItem {
  readonly run: () => void
  readonly alsoCalled?: string
}

export interface SearchWords {
  readonly title: string
  readonly placeholder: string
  readonly all: string
  readonly found: string
  readonly none: (query: string) => string
}

function found(actions: readonly SearchedAction[], query: string): readonly SearchedAction[] {
  const named = actions.filter(({ label }) => matchesQuery([label], query))
  const told = actions.filter(
    (action) =>
      !named.includes(action) &&
      matchesQuery([action.label, action.detail ?? '', action.alsoCalled ?? ''], query),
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
  }
  const first = found(actions, query)
  const rest = found(more, query)
  const groups: SearchedGroup[] = [
    { title: query.trim() ? said.found : said.all, items: first },
    { title: t('actionSearch.shortcuts'), items: rest },
  ]
  const close = (next: boolean) => {
    if (!next) setQuery('')
    onOpenChange(next)
  }
  const run = (id: string) => {
    const action = [...actions, ...more].find((each) => each.id === id)
    close(false)
    action?.run()
  }
  return (
    <SearchWindow
      open={open}
      onOpenChange={close}
      title={said.title}
      placeholder={said.placeholder}
      query={query}
      onQuery={setQuery}
      groups={groups}
      onChoose={run}
      empty={<p className="px-3 py-4 text-sm text-muted-foreground">{said.none(query.trim())}</p>}
    />
  )
}
