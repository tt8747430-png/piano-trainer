import { useUp } from '@piano/ui/lib'
import { MusicPicker, PAGE_TILES } from '@piano/ui/music'
import { Choice, Picker } from '@piano/ui'
import { keyFromParam, keyParam } from '@piano/music'
import { useSearch } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { EAR_BARS, EAR_LEVELS } from '@/shared/lib/exercise'
import { useSetSearch } from '@/shared/lib'
import { PlayingSection } from '@/widgets/player'
import { PlayerSettingsSheet } from '@/widgets/player-setup'
import { PlayableScore, type SheetViewChoice } from '@/widgets/score-view'
import { melodyMusic, type MelodySearch } from '../model/melody-search'
import { anotherPiece } from '../model/sight-reading-search'
import { useHeardFirst } from '../model/use-heard-first'
import { useNextLevel } from '../model/use-next-level'
import { RunLayout } from './RunLayout'

const OWN_TEMPO = 80
const SHEET: SheetViewChoice = {
  layout: 'lines',
  chordSymbols: false,
  lyrics: false,
  hidden: ['bass'],
}

export function MelodiesByEarPage() {
  const { t } = useTranslation(['player', 'practice'])
  const search = useSearch({ from: '/shell/practice/melodies-by-ear' })
  const setSearch = useSetSearch<MelodySearch>()
  const close = useUp()
  const harder = useNextLevel(EAR_LEVELS, search.level)
  const [page, setPage] = useState('main')
  const { level, key, bars, piece } = search
  const performance = useMemo(
    () => melodyMusic({ level, key, bars, piece }),
    [level, key, bars, piece],
  )
  const { stage, view, player, restart } = useHeardFirst(performance, search, setSearch, OWN_TEMPO)
  const { beatGroup } = player.practice.state
  const title = t('practice:pages.melodiesByEar')
  const change = (next: Partial<MelodySearch>) => {
    restart()
    setSearch(next)
  }
  const found = stage === 'answering' ? Math.max(1, beatGroup) : 1
  return (
    <RunLayout
      tile={PAGE_TILES.melodiesByEar}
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
      unaided={stage === 'answering' ? 'ear' : 'hear'}
      tapsBack={search.mode === 'rhythm'}
      nextLevel={
        harder && {
          name: t('player:run.levelNamed', {
            level: harder,
            brings: t(`player:melody.levels.${harder}`),
          }),
          go: () => change({ level: harder, piece: anotherPiece(piece) }),
        }
      }
      onNext={{
        label: t('player:melody.another'),
        go: () => change({ piece: anotherPiece(piece) }),
      }}
      music={
        <PlayableScore
          view={{ ...SHEET, fingers: false, positions: player.positions }}
          sheet={{ title: '', performance }}
          at={{ current: beatGroup, clock: player.practice.clock, playing: stage !== 'before' }}
          coveredFrom={performance.beatGroups[found]?.tick}
        />
      }
      setup={
        <>
          <div className="flex flex-wrap gap-2 *:grow">
            <Picker
              label={t('player:sightReading.level')}
              value={level}
              options={EAR_LEVELS.map((each) => ({
                value: each,
                label: String(each),
                detail: t(`player:melody.levels.${each}`),
              }))}
              onChange={(next) => change({ level: next })}
            />
            <MusicPicker
              picks="key"
              label={t('player:key')}
              value={keyFromParam(key)}
              onChange={(next) => change({ key: keyParam(next) })}
            />
          </div>
          <Choice
            field
            label={t('player:melody.playBack')}
            value={search.mode}
            options={[
              { value: 'wait', label: t('player:melody.notes') },
              { value: 'rhythm', label: t('player:modes.rhythm.name') },
            ]}
            onChange={(mode) => change({ mode })}
          />
          <Choice
            field
            label={t('player:sightReading.length')}
            value={bars}
            options={EAR_BARS.map((count) => ({
              value: count,
              label: t('player:sightReading.bars', { count }),
            }))}
            onChange={(next) => change({ bars: next })}
          />
        </>
      }
      settings={
        <PlayerSettingsSheet page={page} onPage={setPage}>
          <PlayingSection swing={view.swing} onSwing={player.setSwing} />
        </PlayerSettingsSheet>
      }
    />
  )
}
