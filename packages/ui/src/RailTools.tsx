import { Keyboard, Search } from 'lucide-react'
import { lazy, Suspense, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  keyHint,
  keysSaid,
  QUICK_SEARCH,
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
  const [used, setUsed] = useState(false)
  const [found, setFound] = useState<readonly SearchedItem[]>([])
  const mac = useShortcutsPlatform()
  const search = () => {
    setUsed(true)
    setFound(more?.() ?? [])
    setSearching(true)
  }
  const runnable = useRunnableShortcuts()
  const pressed = new Set(runnable.map((shortcut) => shortcut.label))
  const first = new Set(actions.map((action) => action.id))
  const all = [
    ...actions,
    ...found
      .filter(({ id }) => !first.has(id))
      .map((item) => ({
        ...item,
        onlyTyped: !pressed.has(item.label) && !pressed.has(item.alsoCalled ?? ''),
      })),
  ]
  const named = new Set([
    ...actions.map((action) => action.label),
    ...found.flatMap(({ label, alsoCalled }) => [label, alsoCalled]),
    t('nav.search'),
  ])
  const shortcuts: SearchedItem[] = runnable
    .filter((shortcut) => !named.has(shortcut.label))
    .map((shortcut, index) => ({
      id: `key-${index}`,
      label: shortcut.label,
      icon: Keyboard,
      keys: keysSaid(shortcut.keys, mac),
      run: shortcut.run,
    }))
  useShortcuts(t('panels'), [
    { label: t('nav.search'), combo: SEARCH, run: search },
    ...(slash ? [{ label: t('nav.search'), combo: QUICK_SEARCH, run: search }] : []),
  ])
  return (
    <>
      <SearchTool onSearch={search} />
      {used ? (
        <Suspense>
          <SearchWindow
            open={searching}
            onOpenChange={setSearching}
            title={t('actionSearch.title')}
            placeholder={t('actionSearch.placeholder')}
            groups={[
              { title: t('actionSearch.actions'), items: all },
              { title: t('actionSearch.shortcuts'), items: shortcuts },
            ]}
            empty={(query) => (
              <p className="px-3 py-4 text-sm text-muted-foreground">
                {t('actionSearch.none', { query })}
              </p>
            )}
          />
        </Suspense>
      ) : null}
    </>
  )
}
