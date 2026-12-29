import type { ComponentProps, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { StaffStep } from '@piano/music'
import { Button } from '../Button'
import { playedGroups, mistakeBars, shownSteps, STEP_VERDICT, type RunStep } from './mistake-bars'
import { RunBars } from './RunBars'
import { RunStaves } from './RunStaves'
import type { RunFigure, RunSummary } from './RunSummary'
import { signedMs, timingLean } from './timing-lean'

interface RunRhythm {
  readonly notes: number
  readonly hit: number
  readonly missed: number
  readonly extra: number
  readonly offsetMs: number | null
}

interface RunShown {
  readonly title: string
  readonly tempo: number
  readonly accuracy: number
  readonly steps: readonly RunStep[]
  readonly unplayed?: readonly number[]
  readonly chords: readonly (readonly StaffStep[])[]
  readonly rhythm?: RunRhythm
}

const FASTER = 8
const NO_CHORDS: RunShown['chords'] = []
interface SongRun {
  readonly run: RunShown
  readonly jam?: boolean
  readonly best: number | null
  readonly attempt: number
  readonly onMistakes: (bars: { first: number; last: number }) => void
  readonly onRetry: (tempo: number) => void
  readonly onListen?: () => void
  readonly done?: () => void
  readonly bars?: {
    readonly pickup: boolean
    readonly onLoop: (bars: { first: number; last: number }) => void
  }
  readonly ownTempo?: number
  readonly foot?: ReactNode
}

export function useSongRun(): (shown: SongRun) => ComponentProps<typeof RunSummary> {
  const { t } = useTranslation('music')
  const r = 'run'
  const rhythmFigures = (rhythm: RunRhythm, accuracy: number): readonly RunFigure[] => [
    {
      figure: t('run.percent', { percent: accuracy }),
      sub: t(`${r}.ofAll`, { right: rhythm.hit, count: rhythm.notes + rhythm.extra }),
      label: t(`${r}.accuracy`),
    },
    {
      figure: String(rhythm.missed),
      sub: t(`${r}.extra`, { count: rhythm.extra }),
      label: t(`${r}.missed`),
    },
    {
      figure: rhythm.offsetMs === null ? '—' : signedMs(rhythm.offsetMs),
      ...(rhythm.offsetMs === null ? {} : { unit: t('rhythm.ms') }),
      label: t(`${r}.onAverage`),
    },
  ]
  return ({
    run,
    jam = false,
    best,
    attempt,
    onMistakes,
    onRetry,
    onListen,
    done,
    bars: strip,
    ownTempo,
    foot,
  }) => {
    const steps = shownSteps(run.steps, run.unplayed)
    const played = steps.filter((step) => step !== 'unplayed')
    const bars = played.length
    const right = played.filter((step) => step !== 'slip').length
    const pauses = played.filter((step) => step === 'pause').length
    const perfect = run.accuracy === 100
    const mistakes = jam ? null : mistakeBars(steps)
    const chords = run.chords.length === steps.length ? run.chords : NO_CHORDS
    const drawn =
      chords.length === 0 && strip
        ? playedGroups(steps, strip.pickup).flatMap((group) => group.steps)
        : steps
    const listen = onListen ? (
      <Button tone="quiet" size="large" className="flex-1" onClick={onListen}>
        {t(`${r}.listen`)}
      </Button>
    ) : null
    const acts = (
      <div className="grid gap-2 landscape-phone:flex landscape-phone:*:flex-1">
        {mistakes ? (
          <>
            <Button size="large" onClick={() => onMistakes(mistakes)}>
              {t(`${r}.mistakes`)}
            </Button>
            <div className="flex gap-2 landscape-phone:flex-2">
              <Button
                tone="quiet"
                size="large"
                className="flex-1"
                onClick={() => onRetry(run.tempo)}
              >
                {t(`${r}.retry`)}
              </Button>
              {listen}
              {done ? (
                <Button tone="quiet" size="large" className="flex-1" onClick={done}>
                  {t(`${r}.done`)}
                </Button>
              ) : null}
            </div>
          </>
        ) : (
          <>
            <Button size="large" onClick={() => onRetry(perfect ? run.tempo + FASTER : run.tempo)}>
              {perfect ? t(`${r}.retryAt`, { tempo: run.tempo + FASTER }) : t(`${r}.retry`)}
            </Button>
            {listen || done ? (
              <div className="flex gap-2 landscape-phone:flex-2">
                {listen}
                {done ? (
                  <Button tone="quiet" size="large" className="flex-1" onClick={done}>
                    {t(`${r}.done`)}
                  </Button>
                ) : null}
              </div>
            ) : null}
          </>
        )}
      </div>
    )
    const offsetMs = run.rhythm?.offsetMs ?? null
    const lean = timingLean(offsetMs)
    const figures: readonly RunFigure[] = run.rhythm
      ? rhythmFigures(run.rhythm, run.accuracy)
      : [
          {
            figure: t('run.percent', { percent: run.accuracy }),
            sub:
              chords.length > 0 || jam
                ? t(`${r}.ofAll`, { right, count: bars })
                : right === bars
                  ? t(`${r}.noMistakes`)
                  : t(`${r}.mistakesIn`, { count: bars - right }),
            label: t(`${r}.accuracy`),
          },
          ...(jam
            ? []
            : [
                {
                  figure: String(pauses),
                  sub: t(chords.length > 0 ? `${r}.ofChords` : `${r}.ofBars`, { count: bars }),
                  label: t(`${r}.pauses`),
                },
              ]),
          {
            figure: String(run.tempo),
            unit: t('tempoPicker.unit'),
            ...(jam
              ? {}
              : {
                  sub:
                    ownTempo === undefined
                      ? t(`${r}.inWait`)
                      : ownTempo === run.tempo
                        ? t(`${r}.scoreTempo`)
                        : t(`${r}.scoreTempoIs`, { tempo: ownTempo }),
                }),
            label: t(`${r}.tempo`),
          },
        ]
    return {
      title: run.title,
      accuracy: run.accuracy,
      figures,
      record: { best, attempt, part: bars < steps.length },
      actions: acts,
      foot,
      legend:
        (perfect && pauses === 0) || (chords.length === 0 && !strip)
          ? undefined
          : [
              { mark: STEP_VERDICT.clean, word: t(`${r}.clean`) },
              { mark: STEP_VERDICT.slip, word: t(run.rhythm ? `${r}.missed` : `${r}.slip`) },
              ...(jam || run.rhythm ? [] : [{ mark: STEP_VERDICT.pause, word: t(`${r}.pause`) }]),
              ...(drawn.includes('unplayed')
                ? [{ mark: STEP_VERDICT.unplayed, word: t(`${r}.unplayed`) }]
                : []),
            ],
      children: (
        <>
          {offsetMs === null || lean === null || lean === 'steady' ? null : (
            <p className="text-center text-lg leading-natural font-semibold text-tint-yellow-text">
              {t(`rhythm.lean.${lean}`, { ms: Math.abs(offsetMs) })}
            </p>
          )}
          {chords.length > 0 ? <RunStaves chords={chords} steps={steps} /> : null}
          {strip && chords.length === 0 ? <RunBars steps={steps} {...strip} /> : null}
        </>
      ),
    }
  }
}
