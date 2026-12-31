import { PAGE_TILES } from '@piano/ui/music'
import { useUp } from '@piano/ui/lib'
import { useSearch } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useScaleName } from '@/shared/i18n'
import { useSetSearch } from '@/shared/lib'
import { useWalkPlayer } from '../model/use-walk-player'
import type { WalkSearch } from '../model/walk-search'
import { RunLayout } from './RunLayout'
import { WalkSettings, WalkSetup } from './WalkSetup'

export function WalkPlayerPage() {
  const { t } = useTranslation('player')
  const scaleName = useScaleName()
  const search = useSearch({ from: '/shell/play/walk' })
  const close = useUp()
  const setSearch = useSetSearch<WalkSearch>()
  const { choice, performance, player, changeSetup } = useWalkPlayer(search, setSearch)
  const scale = scaleName(choice.root, choice.kind)
  return (
    <RunLayout
      tile={PAGE_TILES.chords}
      title={t('walk.title', { scale })}
      heading={t('walk.name')}
      scale={scale}
      onClose={close}
      view={search}
      player={player}
      performance={performance}
      keys={1}
      setup={<WalkSetup choice={choice} onChange={changeSetup} />}
      settings={
        <WalkSettings
          choice={choice}
          swing={search.swing}
          onChange={changeSetup}
          onSwing={player.setSwing}
        />
      }
    />
  )
}
