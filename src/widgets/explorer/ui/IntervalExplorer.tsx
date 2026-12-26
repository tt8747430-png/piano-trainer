import { ListVideo } from 'lucide-react'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { selectIntervals, useSettings } from '@/entities/settings'
import { ScreenKeyboard, intervalExample, writesInterval } from '@/features/playback'
import { useNoteSpelling } from '@/shared/i18n'
import { keysAround, noteFromParam, noteParam, pitchClassOf } from '@/shared/lib/music'
import { notate } from '@/shared/lib/notation'
import { usePlayback } from '@/shared/lib/services'
import {
  ActionMenu,
  FloatingActions,
  FloatingPiece,
  FloatingPieces,
  FloatingPlaySplit,
  PitchPicker,
  usePlayKey,
  usualName,
} from '@/shared/ui'
import { ROW_INTERVALS, everyInterval, oneInterval, type RowInterval } from '../model/interval-rows'
import { intervalMusic } from '../model/interval-music'
import { INTERVAL_PLAY_WAYS, type IntervalView } from '../model/interval-view'
import { IntervalHero } from './IntervalHero'
import { IntervalTiles } from './IntervalTiles'
import { useIntervalName } from './use-interval-name'

function shuffled(names: readonly RowInterval[]): RowInterval[] {
  const order = [...names]
  for (let at = order.length - 1; at > 0; at -= 1) {
    const other = Math.floor(Math.random() * (at + 1))
    const here = order[at]
    const there = order[other]
    if (here === undefined || there === undefined) continue
    order[at] = there
    order[other] = here
  }
  return order
}

export function IntervalExplorer({
  view,
  onChange,
}: {
  view: IntervalView
  onChange: (change: Partial<IntervalView>) => void
}) {
  const { t } = useTranslation('practice')
  const said = useIntervalName()
  const spell = useNoteSpelling()
  const { order, speed } = useSettings(selectIntervals)
  const playback = usePlayback<RowInterval | 'all'>()
  const root = noteFromParam(view.root)
  const chosen: RowInterval = writesInterval(root, view.iv) ? view.iv : 'P5'
  const example = useMemo(() => intervalExample(root, chosen), [root, chosen])
  const low = Math.min(...example.shown.keys)
  const compound = Math.max(...example.shown.keys) - low > 12
  const least = keysAround(low, compound ? [2, 26] : [7, 17], [12, 36])
  const score = useMemo(
    () => notate(intervalMusic(example.music, view.way)),
    [example.music, view.way],
  )
  const play = (name: RowInterval) =>
    playback.toggle(name, () => oneInterval(root, name, view.way, speed))
  usePlayKey(() => play(chosen))
  const playAll = () =>
    playback.toggle('all', () =>
      everyInterval(
        root,
        view.way,
        speed,
        order === 'shuffled' ? shuffled(ROW_INTERVALS) : ROW_INTERVALS,
      ),
    )
  const fromName = spell(usualName(pitchClassOf(root)))
  return (
    <div className="flex flex-col gap-4 lg:gap-7">
      <ScreenKeyboard shown={example.shown} place="page" least={least} fitInView />
      <div className="flex min-w-0 flex-col gap-4 lg:mx-auto lg:w-full lg:max-w-220 lg:gap-6">
        <IntervalHero
          name={chosen}
          score={score}
          highest={low + (compound ? 24 : 12)}
          playing={playback.playing === chosen}
          onPlay={() => play(chosen)}
        />
        <IntervalTiles
          names={ROW_INTERVALS.filter((name) => writesInterval(root, name))}
          chosen={chosen}
          onPick={(name) => {
            onChange({ iv: name })
            play(name)
          }}
        />
      </div>
      <FloatingActions>
        <FloatingPieces label={t('transport')}>
          <PitchPicker
            label={t('intervals.from')}
            value={pitchClassOf(root)}
            onChange={(pc) => onChange({ root: noteParam(usualName(pc)) })}
            trigger={
              <FloatingPiece
                label={t('intervals.fromNote', { note: fromName })}
                caption={t('intervals.from')}
                captionFirst
                round
                aria-haspopup="dialog"
              >
                <span className="text-lg font-bold">{fromName}</span>
              </FloatingPiece>
            }
          />
          <FloatingPlaySplit
            label={t('intervals.play', { name: said(chosen).short })}
            playing={playback.playing === chosen}
            onPlay={() => play(chosen)}
            menuLabel={t('intervals.playAs')}
            menu={(trigger) => (
              <ActionMenu
                label={t('intervals.playAs')}
                align="end"
                render={trigger}
                trigger={null}
                actions={INTERVAL_PLAY_WAYS.map((way) => ({
                  key: way,
                  group: t('intervals.playAs'),
                  label: t(`intervals.way.${way}`),
                  checked: view.way === way,
                  onSelect: () => onChange({ way }),
                }))}
              />
            )}
          />
          <FloatingPiece
            label={t('intervals.playAll')}
            caption={t('intervals.all')}
            round
            aria-pressed={playback.playing === 'all'}
            onClick={playAll}
          >
            <ListVideo aria-hidden />
          </FloatingPiece>
        </FloatingPieces>
      </FloatingActions>
    </div>
  )
}
