import type { ComponentProps, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { StaffStep } from '@piano/music'
import { Button } from '../Button'
import { mistakeBars, STEP_VERDICT, type RunStep } from './mistake-bars'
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

export interface RunShown {
  readonly title: string
  readonly tempo: number
  readonly accuracy: number
  readonly steps: readonly RunStep[]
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
  readonly done?: () => void
  readonly foot?: ReactNode
}

export function useSongRun(): (shown: SongRun) => ComponentProps<typeof RunSummary> {
  const { t } = useTranslation('music')
  const r = 'run'
  const rhythmFigures = (rhythm: RunRhythm, accuracy: number): readonly RunFigure[] => [
    {
      figure: t('run.percent', { percent: accuracy }),
      sub: t(`${r}.ofAll`, { right: rhythm.hit, count: rhythm.notes }),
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
  return ({ run, jam = false, best, attempt, onMistakes, onRetry, done, foot }) => {
    const bars = run.steps.length
    const right = run.steps.filter((step) => step !== 'slip').length
    const pauses = run.steps.filter((step) => step === 'pause').length
    const perfect = run.accuracy === 100
    const mistakes = jam ? null : mistakeBars(run.steps)
    const chords = run.chords.length === bars ? run.chords : NO_CHORDS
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
            {done ? (
              <Button tone="quiet" size="large" onClick={done}>
                {t(`${r}.done`)}
              </Button>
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
            sub: t(`${r}.ofAll`, { right, count: bars }),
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
            ...(jam ? {} : { sub: t(`${r}.inWait`) }),
            label: t(`${r}.tempo`),
          },
        ]
    return {
      title: run.title,
      accuracy: run.accuracy,
      figures,
      record: { best, attempt },
      actions: acts,
      foot,
      legend:
        perfect || chords.length === 0
          ? undefined
          : [
              { mark: STEP_VERDICT.clean, word: t(`${r}.clean`) },
              { mark: STEP_VERDICT.slip, word: t(`${r}.slip`) },
              ...(jam ? [] : [{ mark: STEP_VERDICT.pause, word: t(`${r}.pause`) }]),
            ],
      children: (
        <>
          {offsetMs === null || lean === null || lean === 'steady' ? null : (
            <p className="text-center text-lg leading-natural font-semibold text-tint-yellow-text">
              {t(`rhythm.lean.${lean}`, { ms: Math.abs(offsetMs) })}
            </p>
          )}
          {chords.length > 0 ? <RunStaves chords={chords} steps={run.steps} /> : null}
        </>
      ),
    }
  }
}
