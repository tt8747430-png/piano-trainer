import { Button } from '@piano/ui'
import { chordSummary } from '@/features/playback'
import { CHART, PERFORMANCE } from '../../model/example-song'
import { useTranslation } from 'react-i18next'
import { ChordDetailsSheet, SongChartView, SongPreview } from '@/widgets/score-view'
import { declaration, written } from '../../model/code-of'
import { Live, Show, Specimen } from '../Specimen'

const CHART_LOOK = {
  lyrics: true,
  diagramsStrip: true,
  lyricsStrip: true,
  pinned: true,
  textSize: 'medium',
} as const

const AT: { beatGroup: number; loop: { first: number; last: number } | null } = {
  beatGroup: 0,
  loop: null,
}
const [FIRST = null] = chordSummary(PERFORMANCE)
const CHORD =
  FIRST &&
  written(
    FIRST,
    'chord',
    declaration((print) => `const [chord] = chordSummary(${print(PERFORMANCE)})`, chordSummary),
  )

const LEARNING = { open: false, held: 1 }
const CHART_VIEWS = ['grid', 'lyrics', 'diagrams'] as const

export function Songs() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="SongPreview">
        <Show wide>
          <SongPreview song={{ title: t('words.ode'), music: CHART }} />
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
                  performance={PERFORMANCE}
                  headings={[]}
                  beatGroup={now.beatGroup}
                  clock={null}
                  playing={false}
                  onJump={(beatGroup) => set({ ...now, beatGroup })}
                  loop={now.loop}
                  onLoopChange={(loop) => set({ ...now, loop })}
                  look={CHART_LOOK}
                />
              </div>
            )}
          </Live>
        ))}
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
