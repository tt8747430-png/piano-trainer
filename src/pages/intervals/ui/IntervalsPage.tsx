import { ListVideo, Settings } from 'lucide-react'
import {
  Piano,
  PianoButton,
  intervalExample,
  isMidiConnected,
  useMidiChord,
  useMidiConnection,
  writesInterval,
} from '@/features/playback'
import { Button, PlayButton, ScreenHeader, Sheet, Toolbar } from '@piano/ui'
import { useSearch } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useSetSearch } from '@/shared/lib'
import type { IntervalView } from '../model/interval-view'
import { IntervalSettings } from './IntervalSettings'
import { useNoteSpelling } from '@piano/ui/lib'
import { MusicPicker, usePlayKey } from '@piano/ui/music'
import { useEffect, useMemo, useState } from 'react'
import { selectIntervals, useSettings } from '@/entities/settings'
import { keysAround, noteFromParam, noteParam } from '@piano/music'
import { INTERVAL_WAYS } from '@/shared/lib/schedule'
import { usePlayback, usePlayhead } from '@/shared/lib/services'
import {
  ROW_INTERVALS,
  intervalRun,
  oneInterval,
  type IntervalRun,
  type RowInterval,
} from '../model/interval-rows'
import { intervalMusic } from '../model/interval-music'
import { playedInterval } from '../model/played-interval'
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

const NOTHING_RUN: IntervalRun = { names: [], onsets: [], sounds: [] }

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
  const [run, setRun] = useState(NOTHING_RUN)
  const running = playback.playing === 'all'
  const reached = usePlayhead(running ? playback.handle : null, run.onsets)
  const sounding = reached === null ? undefined : run.names[reached]
  const shown = sounding ?? chosen
  const example = useMemo(() => intervalExample(root, shown), [root, shown])
  const low = Math.min(...example.shown.keys)
  const compound = running || Math.max(...example.shown.keys) - low > 12
  const range = keysAround(low, compound ? [2, 26] : [7, 21], [12, 36])
  const music = useMemo(() => intervalMusic(example.music, view.way), [example.music, view.way])
  const play = (name: RowInterval) =>
    playback.toggle(name, () => oneInterval(root, name, view.way, speed))
  const written = ROW_INTERVALS.filter((name) => writesInterval(root, name))
  const playAll = () =>
    playback.toggle('all', () => {
      const next = intervalRun(
        root,
        view.way,
        speed,
        order === 'shuffled' ? shuffled(written) : written,
      )
      setRun(next)
      return next.sounds
    })
  const playShown = () => (running ? playAll() : play(chosen))
  usePlayKey(playShown)
  const { stop } = playback
  useEffect(() => () => stop(), [stop, view.root, view.way, speed])
  const connected = isMidiConnected(useMidiConnection().connection)
  useMidiChord((keys) => {
    const played = running ? undefined : playedInterval(keys, root)
    if (played) onChange({ root: noteParam(played.root), iv: played.name })
  })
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
      <div className="flex flex-col gap-4 lg:gap-8">
        <Piano {...example.shown} place="page" range={range} />
        <div className="flex min-w-0 flex-col gap-4 lg:mx-auto lg:w-full lg:max-w-220 lg:gap-6">
          <IntervalHero
            name={shown}
            way={view.way}
            music={music}
            playing={running || playback.playing === chosen}
            onPlay={playShown}
          />
          {connected ? (
            <p className="text-sm text-muted-foreground">{t('intervals.playIt')}</p>
          ) : null}
          <IntervalTiles
            names={written}
            chosen={shown}
            sounding={sounding !== undefined}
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
            playing={running || playback.playing === chosen}
            onPlay={playShown}
            menu={{
              label: t('intervals.playAs'),
              actions: INTERVAL_WAYS.map((way) => ({
                key: way,
                heading: t('intervals.playAs'),
                label: t(`intervals.way.${way}`),
                chosen: view.way === way,
                onSelect: () => onChange({ way }),
              })),
            }}
          />
          <Button
            label={t('intervals.playAll')}
            icon={ListVideo}
            pressed={running}
            onClick={playAll}
          >
            {t('intervals.all')}
          </Button>
        </Toolbar>
      </div>
    </div>
  )
}
