import { Search } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useSetSearch, useSearchPalette } from '@/shared/lib'
import {
  FilterChips,
  FilterChoice,
  FilterFoot,
  FilterGroup,
  FilterSheet,
  SearchField,
} from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'
import type { SongsFilter } from '../model/songs-filter'
import type { LibraryPage } from '../model/use-library-page'

export function LibrarySearch({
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
  const count = Number(chosen !== 'any')
  const field = (
    <SearchField
      value={filter.q}
      onChange={(q) => set({ q })}
      label={label ?? t('all.search')}
      hint={label ?? t('all.search')}
      screen={screen}
    />
  )
  const box =
    keys.length === 0 ? (
      field
    ) : (
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">{field}</div>
        <FilterSheet
          count={count}
          foot={(close) => (
            <FilterFoot
              on={count > 0}
              onClear={() => set({ key: 'any' })}
              show={view.shown > 0 ? t('filter.show', { count: view.shown }) : t('filter.showNone')}
              onShow={close}
            />
          )}
        >
          <FilterGroup title={t('music:key.label')}>
            <FilterChoice pressed={chosen === 'any'} onPress={() => set({ key: 'any' })}>
              {t('filter.anyKey')}
            </FilterChoice>
            {keys.map(({ key, count: songs }) => (
              <FilterChoice
                key={key}
                pressed={chosen === key}
                onPress={() => set({ key })}
                count={songs}
              >
                {keyName(key)}
              </FilterChoice>
            ))}
          </FilterGroup>
        </FilterSheet>
      </div>
    )
  if (at === 'bar') return box
  const under = (
    <>
      {filter.q.trim() === '' ? null : <SearchEverywhere query={filter.q} />}
      <FilterChips
        chips={
          chosen === 'any'
            ? []
            : [{ id: 'key', name: keyName(chosen), off: () => set({ key: 'any' }) }]
        }
      />
    </>
  )
  return (
    <div className="flex flex-col gap-3 empty:hidden">
      {at === 'row' ? box : null}
      {under}
    </div>
  )
}

export function SearchEverywhere({ query }: { query: string }) {
  const { t } = useTranslation('search')
  const palette = useSearchPalette()
  return (
    <Button variant="soft" className="self-start" onClick={() => palette.open(query)}>
      <Search aria-hidden />
      {t('everywhere')}
    </Button>
  )
}
