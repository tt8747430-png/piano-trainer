import { Keyboard, Search } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  keyHint,
  QUICK_SEARCH,
  tipWithKeys,
  useShortcuts,
  useShortcutsPlatform,
  type Combo,
} from './lib'
import { ActionSearch } from './ActionSearch'
import { Button } from './Button'
import type { SearchedItem } from './SearchWindow'

interface OwnSearch {
  readonly actions: readonly SearchedItem[]
  readonly more?: () => readonly SearchedItem[]
  readonly slash?: boolean
}

interface AppSearch {
  readonly onSearch: () => void
}

export type RailSearch = (OwnSearch | AppSearch) & { readonly onShortcuts: () => void }

const SEARCH: Combo = { code: 'KeyK', mod: true }

export function RailTools({ onShortcuts, ...search }: RailSearch) {
  const { t } = useTranslation('common')
  const mac = useShortcutsPlatform()
  return (
    <>
      {'onSearch' in search ? (
        <SearchTool onSearch={search.onSearch} />
      ) : (
        <SearchOfActions {...search} />
      )}
      <Button
        tone="ghost"
        icon={Keyboard}
        label={t('shortcuts.title')}
        title={tipWithKeys(t('shortcuts.title'), ['?'], mac)}
        onClick={onShortcuts}
      />
    </>
  )
}

function SearchTool({ onSearch }: AppSearch) {
  const { t } = useTranslation('common')
  const mac = useShortcutsPlatform()
  return (
    <Button
      tone="ghost"
      icon={Search}
      label={t('nav.search')}
      title={keyHint(t('nav.search'), SEARCH, mac)}
      onClick={onSearch}
    />
  )
}

function SearchOfActions({ actions, more, slash = true }: OwnSearch) {
  const { t } = useTranslation('common')
  const [searching, setSearching] = useState(false)
  const [found, setFound] = useState<readonly SearchedItem[]>([])
  const search = () => {
    setFound(more?.() ?? [])
    setSearching(true)
  }
  useShortcuts(t('panels'), [
    { label: t('nav.search'), combo: SEARCH, run: search },
    ...(slash ? [{ label: t('nav.search'), combo: QUICK_SEARCH, run: search }] : []),
  ])
  return (
    <>
      <SearchTool onSearch={search} />
      <ActionSearch actions={actions} found={found} open={searching} onOpenChange={setSearching} />
    </>
  )
}
