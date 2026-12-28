import { ListVideo, Settings } from 'lucide-react'
import { Piano, PianoButton, intervalExample, writesInterval } from '@/features/playback'
import { Button, PlayButton, ScreenHeader, Sheet, Toolbar } from '@piano/ui'
import { useSearch } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useSetSearch } from '@/shared/lib'
import { INTERVAL_PLAY_WAYS, type IntervalView } from '../model/interval-view'
import { IntervalSettings } from './IntervalSettings'
import { useNoteSpelling } from '@piano/ui/lib'
import { MusicPicker, usePlayKey } from '@piano/ui/music'
import { useMemo } from 'react'
import { selectIntervals, useSettings } from '@/entities/settings'
import { keysAround, noteFromParam, noteParam } from '@piano/music'
import { usePlayback } from '@/shared/lib/services'
import { ROW_INTERVALS, type RowInterval, everyInterval, oneInterval } from '../model/interval-rows'
import { intervalMusic } from '../model/interval-music'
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

export function IntervalsPage() {
  const { t } = useTranslation('practice')
  const view = useSearch({ from: '/shell/practice/intervals' })
  const onChange = useSetSearch<IntervalView>()
  const said = useIntervalName()
  const spell = useNoteSpelling()
  const { order, speed } = useSettings(selectIntervals)
  const playback = usePlayback<RowInterval | 'all'>()
  const root = noteFromParam(view.root)
  const chosen: RowInterval = writesInterval(root, view.iv) ? view.iv : 'P5'
  const example = useMemo(() => intervalExample(root, chosen), [root, chosen])
  const low = Math.min(...example.shown.keys)
  const compound = Math.max(...example.shown.keys) - low > 12
  const range = keysAround(low, compound ? [2, 26] : [7, 17], [12, 36])
  const music = useMemo(() => intervalMusic(example.music, view.way), [example.music, view.way])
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
  const fromName = spell(root)
  return (
    <div className="flex flex-col gap-4">
      <ScreenHeader
        title={t('pages.intervals')}
        back
        settings={
          <>
            <Sheet
              laptop="side"
              title={t('intervals.settings')}
              button={<Button icon={Settings} label={t('intervals.settings')} />}
            >
              <IntervalSettings />
            </Sheet>
            <PianoButton />
          </>
        }
      />
      <div className="flex flex-col gap-4 lg:gap-7">
        <Piano {...example.shown} place="page" range={range} />
        <div className="flex min-w-0 flex-col gap-4 lg:mx-auto lg:w-full lg:max-w-220 lg:gap-6">
          <IntervalHero
            name={chosen}
            music={music}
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
        <Toolbar at="page" label={t('transport')}>
          <MusicPicker
            picks="note"
            label={t('intervals.from')}
            value={root}
            spellings="usual"
            onChange={(note) => onChange({ root: noteParam(note) })}
            trigger={
              <Button
                label={t('intervals.fromNote', { note: fromName })}
                icon={<>{fromName}</>}
                aria-haspopup="dialog"
              >
                {t('intervals.from')}
              </Button>
            }
          />
          <PlayButton
            label={t('intervals.play', { name: said(chosen).short })}
            playing={playback.playing === chosen}
            onPlay={() => play(chosen)}
            menu={{
              label: t('intervals.playAs'),
              actions: INTERVAL_PLAY_WAYS.map((way) => ({
                key: way,
                heading: t('intervals.playAs'),
                label: t(`intervals.way.${way}`),
                checked: view.way === way,
                onSelect: () => onChange({ way }),
              })),
            }}
          />
          <Button
            label={t('intervals.playAll')}
            icon={ListVideo}
            pressed={playback.playing === 'all'}
            onClick={playAll}
          >
            {t('intervals.all')}
          </Button>
        </Toolbar>
      </div>
    </div>
  )
}
