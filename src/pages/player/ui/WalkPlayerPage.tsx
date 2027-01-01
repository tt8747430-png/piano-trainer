import { PAGE_TILES } from '@piano/ui/music'
import { useUp } from '@piano/ui/lib'
import { useSearch } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { WALK } from '@/features/playback'
import { useScaleName } from '@/shared/i18n'
import { useSetSearch } from '@/shared/lib'
import { useWalkPlayer } from '../model/use-walk-player'
import type { WalkSearch } from '../model/walk-search'
import { PatternRunSettings } from './PatternRunSettings'
import { RunLayout } from './RunLayout'
import { WalkSetup } from './WalkSetup'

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
        <PatternRunSettings
          figures={choice}
          fit={WALK.fit}
          swing={search.swing}
          onFigures={changeSetup}
          onSwing={player.setSwing}
        />
      }
    />
  )
}
