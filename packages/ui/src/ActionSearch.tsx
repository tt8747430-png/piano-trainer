import { Keyboard } from 'lucide-react'
import { lazy, Suspense, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { keysSaid, useRunnableShortcuts, useShortcutsPlatform } from './lib'
import type { SearchedItem } from './SearchWindow'

const SearchWindow = lazy(() =>
  import('./SearchWindow').then((module) => ({ default: module.SearchWindow })),
)

export function ActionSearch({
  actions = [],
  found,
  open,
  onOpenChange,
}: {
  actions?: readonly SearchedItem[]
  found: readonly SearchedItem[]
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { t } = useTranslation('common')
  const [used, setUsed] = useState(open)
  if (open && !used) setUsed(true)
  const mac = useShortcutsPlatform()
  const runnable = useRunnableShortcuts()
  const pressed = new Map(
    runnable.map((shortcut) => [shortcut.label, keysSaid(shortcut.keys, mac)]),
  )
  const first = new Set(actions.map((action) => action.id))
  const all = [
    ...actions,
    ...found
      .filter(({ id }) => !first.has(id))
      .map((item) => ({
        ...item,
        keys: item.keys ?? pressed.get(item.label),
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
  if (!used) return null
  return (
    <Suspense>
      <SearchWindow
        open={open}
        onOpenChange={onOpenChange}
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
  )
}
