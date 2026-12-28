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
import type { SearchedAction } from './ActionSearch'
import { RailButton } from './RailButton'

const ActionSearch = lazy(() =>
  import('./ActionSearch').then((module) => ({ default: module.ActionSearch })),
)

interface OwnSearch {
  readonly actions: readonly SearchedAction[]
  readonly slash?: boolean
}

interface AppSearch {
  readonly onSearch: () => void
}

export type RailSearch = (OwnSearch | AppSearch) & { readonly onShortcuts: () => void }

const SEARCH: Combo = { code: 'KeyK', mod: true }
const QUICK_SEARCH: Combo = { code: 'Slash' }

export function RailActions({ onShortcuts, ...search }: RailSearch) {
  const { t } = useTranslation('player')
  const mac = useShortcutsPlatform()
  return (
    <>
      {'onSearch' in search ? (
        <RailButton
          label={t('rail.search')}
          icon={Search}
          tip={keyHint(t('rail.search'), SEARCH, mac)}
          onClick={search.onSearch}
        />
      ) : (
        <RailSearchButton {...search} />
      )}
      <RailButton
        label={t('rail.shortcuts')}
        icon={Keyboard}
        tip={tipWithKeys(t('rail.shortcuts'), ['?'], mac)}
        onClick={onShortcuts}
      />
    </>
  )
}

function RailSearchButton({ actions, slash = true }: OwnSearch) {
  const { t } = useTranslation('player')
  const [searching, setSearching] = useState(false)
  const [used, setUsed] = useState(false)
  const mac = useShortcutsPlatform()
  const search = () => {
    setUsed(true)
    setSearching(true)
  }
  const runnable = useRunnableShortcuts()
  const named = new Set([...actions.map((action) => action.label), t('rail.search')])
  const more: SearchedAction[] = runnable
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
      <RailButton
        label={t('rail.search')}
        icon={Search}
        tip={keyHint(t('rail.search'), SEARCH, mac)}
        onClick={search}
      />
      {used ? (
        <Suspense>
          <ActionSearch
            open={searching}
            onOpenChange={setSearching}
            actions={actions}
            more={more}
          />
        </Suspense>
      ) : null}
    </>
  )
}
