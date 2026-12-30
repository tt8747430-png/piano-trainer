import { Search } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useSetSearch, useSearchPalette } from '@/shared/lib'
import { Button, filterOf, SearchBox } from '@piano/ui'
import type { SongsFilter } from '../model/songs-filter'
import type { LibraryPage } from '../model/use-library-page'

export function SongLibrarySearch({
  filter,
  page,
  screen,
  label,
}: {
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
    <SearchBox
      value={filter.q}
      onChange={(q) => set({ q })}
      label={label ?? t('all.search')}
      screen={screen}
      filter={
        keys.length === 0
          ? undefined
          : filterOf({
              id: 'key',
              title: t('music:key.label'),
              value: chosen,
              any: 'any',
              options: [
                { value: 'any', label: t('filter.anyKey') },
                ...keys.map(({ key, count }) => ({ value: key, label: keyName(key), count })),
              ],
              onChange: (key) => set({ key }),
            })
      }
    />
  )
}

export function SearchEverything({ query }: { query: string }) {
  const { t } = useTranslation('common')
  const palette = useSearchPalette()
  return (
    <Button tone="outline" className="self-start" onClick={() => palette.open(query)} icon={Search}>
      {t('searchEverything')}
    </Button>
  )
}
