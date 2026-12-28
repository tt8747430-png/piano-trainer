import { Button } from '@piano/ui'
import { chordSummary } from '@/features/playback'
import { CHART, PERFORMANCE, SONG } from '../../model/example-song'
import { useTranslation } from 'react-i18next'
import { PieceCover } from '@/entities/library'
import { ChordDetailsSheet, SongChartView, SongPreview, SongPrint } from '@/widgets/score-view'
import { written } from '../../model/code-of'
import { Live, Show, Specimen } from '../Specimen'

const ENTRY = written(SONG, 'song')
const MUSIC = written(CHART, 'music')
const PLAYED = written(PERFORMANCE, 'performance')
const AT: { beatGroup: number; loop: { first: number; last: number } | null } = {
  beatGroup: 0,
  loop: null,
}
const [FIRST = null] = chordSummary(PERFORMANCE)
const CHORD = FIRST && written(FIRST, 'chord')

const LEARNING = { open: false, held: 1 }
const CHART_VIEWS = ['grid', 'lyrics', 'diagrams'] as const

export function Songs() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="PieceCover">
        <Show>
          <PieceCover entry={ENTRY} size="page" label={t('words.ode')} className="w-32" />
        </Show>
        <Show title={t('shows.sizes')}>
          <PieceCover entry={ENTRY} size="table" />
          <PieceCover entry={ENTRY} size="row" />
          <PieceCover entry={ENTRY} size="card" />
          <PieceCover entry={ENTRY} size="head" />
        </Show>
        <Show title={t('shows.shelf')}>
          <PieceCover entry={ENTRY} size="shelf" className="w-33" />
        </Show>
      </Specimen>
      <Specimen name="SongPreview">
        <Show wide>
          <SongPreview song={{ title: t('words.ode'), music: MUSIC }} />
        </Show>
      </Specimen>
      <Specimen name="SongChartView">
        {CHART_VIEWS.map((view) => (
          <Live key={view} start={AT} wide title={t(`shows.chart.${view}`)}>
            {(now, set) => (
              <div className="relative h-100">
                <SongChartView
                  view={view}
                  title={t('words.ode')}
                  performance={PLAYED}
                  headings={[]}
                  beatGroup={now.beatGroup}
                  clock={null}
                  playing={false}
                  onJump={(beatGroup) => set({ ...now, beatGroup })}
                  loop={now.loop}
                  onLoopChange={(loop) => set({ ...now, loop })}
                  words
                  diagramsStrip
                  lyricsStrip
                  pinned
                  textSize="medium"
                />
              </div>
            )}
          </Live>
        ))}
      </Specimen>
      <Specimen name="SongPrint">
        <Live start={false}>
          {(printing: boolean, set) => (
            <>
              <Button tone="outline" onClick={() => set(true)}>
                {t('words.print')}
              </Button>
              {printing ? (
                <SongPrint
                  view="grid"
                  title={t('words.ode')}
                  performance={PLAYED}
                  headings={[]}
                  tempo={CHART.tempo}
                  onDone={() => set(false)}
                />
              ) : null}
            </>
          )}
        </Live>
      </Specimen>
      <Specimen name="ChordDetailsSheet">
        <Live start={LEARNING}>
          {(now, set) => (
            <>
              <Button tone="outline" onClick={() => set({ ...now, open: true })}>
                {t('words.open')}
              </Button>
              {CHORD ? (
                <ChordDetailsSheet
                  open={now.open}
                  onOpenChange={(open) => set({ ...now, open })}
                  chord={CHORD}
                  learn={{
                    held: now.held,
                    needed: 3,
                    onHeld: () => set({ ...now, held: now.held + 1 }),
                  }}
                />
              ) : null}
            </>
          )}
        </Live>
      </Specimen>
    </>
  )
}
