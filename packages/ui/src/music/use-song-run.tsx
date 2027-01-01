import type { ComponentProps, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { BarMarks, StaffStep } from '@piano/music'
import { Button } from '../Button'
import { PlayButton } from '../PlayButton'
import {
  isMistake,
  playedGroups,
  mistakeBars,
  shownSteps,
  STEP_VERDICT,
  type RunStep,
} from './mistake-bars'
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
  readonly missed?: readonly number[]
  readonly chords: readonly (readonly StaffStep[])[]
  readonly rhythm?: RunRhythm
}

const FASTER = 8
const fasterThan = (tempo: number, ownTempo = Infinity): number =>
  tempo > ownTempo ? tempo + FASTER : Math.min(tempo + FASTER, ownTempo)
const NO_CHORDS: RunShown['chords'] = []
export interface RunNext {
  readonly label: string
  readonly go: () => void
}
interface SongRun {
  readonly run: RunShown
  readonly jam?: boolean
  readonly best: number | null
  readonly fastestClean?: number
  readonly attempt: number
  readonly onMistakes?: (bars: { first: number; last: number }) => void
  readonly onRetry: (tempo: number) => void
  readonly onNext?: RunNext | undefined
  readonly onListen?: () => void
  readonly done?: () => void
  readonly bars?: {
    readonly marks: readonly BarMarks[]
    readonly pickup: boolean
    readonly onLoop: (bars: { first: number; last: number }) => void
  }
  readonly ownTempo?: number
  readonly tempoNow?: number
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
      sub: t(`${r}.outOfTime`, { count: rhythm.notes - rhythm.hit - rhythm.missed }),
      label: t(`${r}.onAverage`),
    },
  ]
  return ({
    run,
    jam = false,
    best,
    fastestClean = 0,
    attempt,
    onMistakes,
    onRetry,
    onNext,
    onListen,
    done,
    bars: strip,
    ownTempo,
    tempoNow = run.tempo,
    foot,
  }) => {
    const steps = shownSteps(run.steps, run)
    const played = steps.filter((step) => step !== 'unplayed')
    const bars = played.length
    const right = played.filter((step) => !isMistake(step)).length
    const pauses = played.filter((step) => step === 'pause').length
    const perfect = run.accuracy === 100
    const clean = perfect && steps.every((step) => step === 'clean')
    const fastest = Math.max(fastestClean, clean ? run.tempo : 0)
    const mistakes = jam || !onMistakes ? null : mistakeBars(steps)
    const chords = run.chords.length === steps.length ? run.chords : NO_CHORDS
    const drawn =
      strip && chords.length === 0
        ? playedGroups(steps, strip.pickup).flatMap((group) => group.steps)
        : []
    const signs = [
      ['clean', 'clean'],
      ['slip', run.rhythm ? 'missedOrOut' : 'slip'],
      ['missed', 'missed'],
      ['pause', 'pause'],
      ['unplayed', 'unplayed'],
    ] as const
    const retryTempo =
      tempoNow === run.tempo && !mistakes && perfect ? fasterThan(run.tempo, ownTempo) : tempoNow
    const retry =
      retryTempo === run.tempo ? t(`${r}.retry`) : t(`${r}.retryAt`, { tempo: retryTempo })
    const nextFirst = onNext !== undefined && perfect
    const next = onNext ? (
      <Button tone={nextFirst ? 'primary' : 'outline'} size="large" onClick={onNext.go}>
        {onNext.label}
      </Button>
    ) : null
    const acts = (
      <>
        {nextFirst ? next : null}
        {mistakes && onMistakes ? (
          <PlayButton size="large" playing={false} onPlay={() => onMistakes(mistakes)}>
            {t(`${r}.mistakes`)}
          </PlayButton>
        ) : null}
        {mistakes || nextFirst ? (
          <Button tone="outline" size="large" onClick={() => onRetry(retryTempo)}>
            {retry}
          </Button>
        ) : (
          <PlayButton size="large" playing={false} onPlay={() => onRetry(retryTempo)}>
            {retry}
          </PlayButton>
        )}
        {nextFirst ? null : next}
        {onListen ? (
          <Button tone="outline" size="large" onClick={onListen}>
            {t(`${r}.listen`)}
          </Button>
        ) : null}
        {done ? (
          <Button tone="outline" size="large" onClick={done}>
            {t(`${r}.done`)}
          </Button>
        ) : null}
      </>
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
      record: {
        best,
        attempt,
        part: bars < steps.length,
        fastest:
          jam || fastest === 0
            ? undefined
            : t(
                fastestClean > 0 && fastest > fastestClean
                  ? `${r}.newFastestClean`
                  : `${r}.fastestClean`,
                { tempo: fastest },
              ),
      },
      actions: acts,
      foot,
      legend:
        drawn.length === 0 || (perfect && pauses === 0)
          ? undefined
          : signs
              .filter(([step]) => drawn.includes(step))
              .map(([step, word]) => ({ mark: STEP_VERDICT[step], word: t(`${r}.${word}`) })),
      children: (
        <>
          {offsetMs === null || lean === null || lean === 'steady' ? null : (
            <p className="text-center text-lg leading-tight font-semibold text-warning">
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
