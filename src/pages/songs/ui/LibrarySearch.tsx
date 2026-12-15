import { Search } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useSetSearch } from '@/shared/lib'
import { SearchField } from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'
import { useSearchPalette } from '@/widgets/search-palette'
import type { SongsFilter } from '../model/songs-filter'

export function LibrarySearch({
  filter,
  screen,
  label,
  inBar = false,
}: {
  filter: SongsFilter
  screen: string
  label?: string | undefined
  inBar?: boolean
}) {
  const { t } = useTranslation('songs')
  const set = useSetSearch<SongsFilter>()
  return (
    <div className="flex flex-col gap-3">
      <SearchField
        value={filter.q}
        onChange={(q) => set({ q })}
        label={label ?? t('all.search')}
        hint={label ?? t('all.search')}
        screen={screen}
      />
      {inBar || filter.q.trim() === '' ? null : <SearchEverywhere query={filter.q} />}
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
