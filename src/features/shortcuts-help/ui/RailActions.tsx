import { Keyboard, Search } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  keyHint,
  keysSaid,
  tipWithKeys,
  useRunnableShortcuts,
  useShortcuts,
  useShortcutsPlatform,
  type Combo,
} from '@/shared/lib/shortcuts'
import { ActionSearch, RailButton, type SearchedAction } from '@/shared/ui'
import { useOpenShortcuts } from './open-shortcuts'

const SEARCH: Combo = { code: 'KeyK', mod: true }
const QUICK_SEARCH: Combo = { code: 'Slash' }

export function RailActions({
  actions,
  slash = true,
}: {
  actions: readonly SearchedAction[]
  slash?: boolean
}) {
  const { t } = useTranslation('player')
  const openShortcuts = useOpenShortcuts()
  const [searching, setSearching] = useState(false)
  const mac = useShortcutsPlatform()
  const search = () => setSearching(true)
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
      <RailButton
        label={t('rail.shortcuts')}
        icon={Keyboard}
        tip={tipWithKeys(t('rail.shortcuts'), ['?'], mac)}
        onClick={openShortcuts}
      />
      <ActionSearch open={searching} onOpenChange={setSearching} actions={actions} more={more} />
    </>
  )
}
