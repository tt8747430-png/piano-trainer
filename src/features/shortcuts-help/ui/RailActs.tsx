import { Keyboard, Search } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  keyHint,
  tipWithKeys,
  useShortcuts,
  useShortcutsPlatform,
  type Combo,
} from '@/shared/lib/shortcuts'
import { ActSearch, RailButton, type SearchedAct } from '@/shared/ui'
import { useOpenShortcuts } from './open-shortcuts'

const SEARCH: Combo = { code: 'KeyK', mod: true }

export function RailActs({ acts }: { acts: readonly SearchedAct[] }) {
  const { t } = useTranslation('player')
  const openShortcuts = useOpenShortcuts()
  const [searching, setSearching] = useState(false)
  const mac = useShortcutsPlatform()
  const search = () => setSearching(true)
  useShortcuts(t('shortcuts.panels'), [
    { label: t('rail.search'), combo: SEARCH, run: search },
    { label: t('rail.search'), combo: { code: 'Slash' }, run: search },
  ])
  return (
    <>
      <RailButton
        label={t('rail.search')}
        icon={Search}
        tab={false}
        tip={keyHint(t('rail.search'), SEARCH, mac)}
        onClick={search}
      />
      <RailButton
        label={t('rail.shortcuts')}
        icon={Keyboard}
        tab={false}
        tip={tipWithKeys(t('rail.shortcuts'), ['?'], mac)}
        onClick={openShortcuts}
      />
      <ActSearch open={searching} onOpenChange={setSearching} acts={acts} />
    </>
  )
}
