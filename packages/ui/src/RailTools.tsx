import { Keyboard, Search } from 'lucide-react'
import { lazy, Suspense, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  keyHint,
  keysSaid,
  tipWithKeys,
  useRunnableShortcuts,
  useShortcuts,
  useShortcutsPlatform,
  type Combo,
} from './lib'
import { Button } from './Button'
import type { SearchedItem } from './SearchWindow'

const SearchWindow = lazy(() =>
  import('./SearchWindow').then((module) => ({ default: module.SearchWindow })),
)

interface OwnSearch {
  readonly actions: readonly SearchedItem[]
  readonly slash?: boolean
}

interface AppSearch {
  readonly onSearch: () => void
}

export type RailSearch = (OwnSearch | AppSearch) & { readonly onShortcuts: () => void }

const SEARCH: Combo = { code: 'KeyK', mod: true }
const QUICK_SEARCH: Combo = { code: 'Slash' }

export function RailTools({ onShortcuts, ...search }: RailSearch) {
  const { t } = useTranslation('player')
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
        label={t('rail.shortcuts')}
        title={tipWithKeys(t('rail.shortcuts'), ['?'], mac)}
        onClick={onShortcuts}
      />
    </>
  )
}

function SearchTool({ onSearch }: AppSearch) {
  const { t } = useTranslation('player')
  const mac = useShortcutsPlatform()
  return (
    <Button
      tone="ghost"
      icon={Search}
      label={t('rail.search')}
      title={keyHint(t('rail.search'), SEARCH, mac)}
      onClick={onSearch}
    />
  )
}

function SearchOfActions({ actions, slash = true }: OwnSearch) {
  const { t } = useTranslation(['player', 'common'])
  const [searching, setSearching] = useState(false)
  const [used, setUsed] = useState(false)
  const mac = useShortcutsPlatform()
  const search = () => {
    setUsed(true)
    setSearching(true)
  }
  const runnable = useRunnableShortcuts()
  const named = new Set([...actions.map((action) => action.label), t('rail.search')])
  const shortcuts: SearchedItem[] = runnable
    .filter((shortcut) => !named.has(shortcut.label))
    .map((shortcut, index) => ({
      id: `key-${index}`,
      label: shortcut.label,
      icon: Keyboard,
      keys: keysSaid(shortcut.keys, mac),
      run: shortcut.run,
    }))
  useShortcuts(t('shortcuts.panels'), [
    { label: t('rail.search'), combo: SEARCH, run: search },
    ...(slash ? [{ label: t('rail.search'), combo: QUICK_SEARCH, run: search }] : []),
  ])
  return (
    <>
      <SearchTool onSearch={search} />
      {used ? (
        <Suspense>
          <SearchWindow
            open={searching}
            onOpenChange={setSearching}
            title={t('common:actionSearch.title')}
            placeholder={t('common:actionSearch.placeholder')}
            groups={[
              { title: t('common:actionSearch.actions'), items: actions },
              { title: t('common:actionSearch.shortcuts'), items: shortcuts },
            ]}
            empty={(query) => (
              <p className="px-3 py-4 text-sm text-muted-foreground">
                {t('common:actionSearch.none', { query })}
              </p>
            )}
          />
        </Suspense>
      ) : null}
    </>
  )
}
