import { useUp } from '@piano/ui/lib'
import { PAGE_TILES } from '@piano/ui/music'
import { useSearch } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSetSearch } from '@/shared/lib'
import { SIGHT_READING_LEVELS } from '@/shared/lib/exercise'
import { PlayingSection, usePracticePlayer } from '@/widgets/player'
import { PlayerSettingsSheet } from '@/widgets/player-setup'
import { PlayableScore, type SheetViewChoice } from '@/widgets/score-view'
import { shownHand } from '../model/run-music'
import {
  anotherPiece,
  sightReadingMusic,
  type SightReadingSearch,
} from '../model/sight-reading-search'
import { useNextLevel } from '../model/use-next-level'
import { RunLayout } from './RunLayout'
import { SightReadingSetup } from './SightReadingSetup'

const OWN_TEMPO = 60
const SHEET: SheetViewChoice = {
  layout: 'lines',
  chordSymbols: false,
  lyrics: false,
  hidden: [],
}

export function SightReadingPage() {
  const { t } = useTranslation(['player', 'practice'])
  const search = useSearch({ from: '/shell/practice/sight-reading' })
  const setSearch = useSetSearch<SightReadingSearch>()
  const close = useUp()
  const harder = useNextLevel(SIGHT_READING_LEVELS, search.level)
  const [page, setPage] = useState('main')
  const { level, key, beats, bars, hands, piece } = search
  const performance = useMemo(
    () => sightReadingMusic({ level, key, beats, bars, hands, piece }),
    [level, key, beats, bars, hands, piece],
  )
  const view = shownHand(performance, search)
  const player = usePracticePlayer(performance, view, setSearch, OWN_TEMPO)
  const { playing, beatGroup } = player.practice.state
  const title = t('practice:pages.sightReading')
  const change = (next: Partial<SightReadingSearch>) => {
    player.practice.stop()
    setSearch({ loop: undefined, ...next })
  }
  const played = search.cover && playing ? (performance.beatGroups[beatGroup]?.bar ?? 0) : 0
  const covered = useMemo(() => new Set(Array.from({ length: played }, (_, bar) => bar)), [played])
  return (
    <RunLayout
      tile={PAGE_TILES.sightReading}
      title={t('player:exercise.title', {
        name: title,
        of: t('player:sightReading.numbered', { level }),
      })}
      heading={title}
      onClose={close}
      view={view}
      player={player}
      performance={performance}
      keys={1}
      place={null}
      unaided={search.hints ? undefined : 'read'}
      nextLevel={
        harder && {
          name: t('player:run.levelNamed', {
            level: harder,
            brings: t(`player:sightReading.levels.${harder}`),
          }),
          go: () => change({ level: harder, piece: anotherPiece(piece) }),
        }
      }
      onNext={{
        label: t('player:sightReading.newPiece'),
        go: () => change({ piece: anotherPiece(piece) }),
      }}
      music={
        <PlayableScore
          view={{ ...SHEET, fingers: player.fingers, positions: player.positions }}
          sheet={{ title: '', performance }}
          at={{ current: beatGroup, clock: player.practice.clock, playing }}
          loop={player.loop}
          covered={covered}
          onJump={player.practice.jumpToBeatGroup}
          onLoopChange={player.setLoop}
        />
      }
      setup={<SightReadingSetup search={search} onChange={change} onShow={setSearch} />}
      settings={
        <PlayerSettingsSheet page={page} onPage={setPage}>
          <PlayingSection swing={view.swing} onSwing={player.setSwing} />
        </PlayerSettingsSheet>
      }
    />
  )
}
