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
import { ActSearch, RailButton, type SearchedAct } from '@/shared/ui'
import { useOpenShortcuts } from './open-shortcuts'

const SEARCH: Combo = { code: 'KeyK', mod: true }
const QUICK_SEARCH: Combo = { code: 'Slash' }

export function RailActs({
  acts,
  quickOnly = false,
}: {
  acts: readonly SearchedAct[]
  quickOnly?: boolean
}) {
  const { t } = useTranslation('player')
  const openShortcuts = useOpenShortcuts()
  const [searching, setSearching] = useState(false)
  const mac = useShortcutsPlatform()
  const search = () => setSearching(true)
  const runnable = useRunnableShortcuts()
  const named = new Set([...acts.map((act) => act.label), t('rail.search')])
  const more: SearchedAct[] = runnable
    .filter((shortcut) => !named.has(shortcut.label))
    .map((shortcut, index) => ({
      id: `key-${index}`,
      label: shortcut.label,
      icon: Keyboard,
      keys: keysSaid(shortcut.keys, mac),
      run: shortcut.run,
    }))
  const searchKey = quickOnly ? QUICK_SEARCH : SEARCH
  useShortcuts(
    t('shortcuts.panels'),
    quickOnly
      ? [{ label: t('rail.search'), combo: QUICK_SEARCH, run: search }]
      : [
          { label: t('rail.search'), combo: SEARCH, run: search },
          { label: t('rail.search'), combo: QUICK_SEARCH, run: search },
        ],
  )
  return (
    <>
      <RailButton
        label={t('rail.search')}
        icon={Search}
        tab={false}
        tip={keyHint(t('rail.search'), searchKey, mac)}
        onClick={search}
      />
      <RailButton
        label={t('rail.shortcuts')}
        icon={Keyboard}
        tab={false}
        tip={tipWithKeys(t('rail.shortcuts'), ['?'], mac)}
        onClick={openShortcuts}
      />
      <ActSearch open={searching} onOpenChange={setSearching} acts={acts} more={more} />
    </>
  )
}
