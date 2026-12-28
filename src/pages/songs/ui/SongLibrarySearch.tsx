import { Search } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useSetSearch, useSearchPalette } from '@/shared/lib'
import { Button, FilteredSearch, filterOf } from '@piano/ui'
import type { SongsFilter } from '../model/songs-filter'
import type { LibraryPage } from '../model/use-library-page'

export function SongLibrarySearch({
  at,
  filter,
  page,
  screen,
  label,
}: {
  at: 'row' | 'bar' | 'under'
  filter: SongsFilter
  page: LibraryPage
  screen: string
  label?: string | undefined
}) {
  const { t } = useTranslation(['songs', 'music'])
  const set = useSetSearch<SongsFilter>()
  const { view, keyName } = page
  const chosen = filter.key
  const keys =
    chosen === 'any' || view.keys.some((each) => each.key === chosen)
      ? view.keys
      : [...view.keys, { key: chosen, count: 0 }]
  return (
    <FilteredSearch
      at={at}
      search={{
        value: filter.q,
        onChange: (q) => set({ q }),
        label: label ?? t('all.search'),
        hint: label ?? t('all.search'),
        screen,
      }}
      filters={
        keys.length === 0
          ? []
          : [
              filterOf({
                id: 'key',
                title: t('music:key.label'),
                value: chosen,
                any: 'any',
                options: [
                  { value: 'any', label: t('filter.anyKey') },
                  ...keys.map(({ key, count }) => ({ value: key, label: keyName(key), count })),
                ],
                onChange: (key) => set({ key }),
              }),
            ]
      }
      showLabel={view.shown > 0 ? t('filter.show', { count: view.shown }) : t('filter.showNone')}
      onClear={() => set({ key: 'any' })}
    >
      {filter.q.trim() === '' ? null : <SearchEverywhere query={filter.q} />}
    </FilteredSearch>
  )
}

function SearchEverywhere({ query }: { query: string }) {
  const { t } = useTranslation('search')
  const palette = useSearchPalette()
  return (
    <Button tone="outline" className="self-start" onClick={() => palette.open(query)} icon={Search}>
      {t('everywhere')}
    </Button>
  )
}
