import { useMemo, useRef, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { StaffStep } from '@piano/music'
import { cn, LAPTOP, useElementSize, useMediaQuery } from '../lib'
import { Button } from '../primitives/button'
import { mistakeBars, type RunStep } from './mistake-bars'
import { RunReport, type RunFigure } from './RunReport'
import { RunStaff } from './RunStaff'
import { signedMs, timingLean } from './timing-lean'

export interface RunRhythm {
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
const CLEF_WIDTH = 34
const STAFF_SCALE = 0.8
const CHORD_WIDTH = { phone: 76, laptop: 116 } as const
const MOST_IN_LINE = { phone: 4, laptop: 6 } as const

function Mark({ step }: { step: RunStep }) {
  const { t } = useTranslation('account')
  if (step === 'clean')
    return (
      <span
        aria-label={t('profile.history.result.clean')}
        className="font-bold text-tint-green-text"
      >
        ✓
      </span>
    )
  return (
    <span
      className={cn(
        'font-semibold',
        step === 'slip' ? 'text-destructive' : 'text-tint-yellow-text',
      )}
    >
      {t(`profile.history.result.${step}`)}
    </span>
  )
}

export function RunResults({
  run,
  jam = false,
  best,
  attempt,
  onMistakes,
  onRetry,
  done,
  profile,
}: {
  run: RunShown
  jam?: boolean
  best: number | null
  attempt: number
  onMistakes: (bars: { first: number; last: number }) => void
  onRetry: (tempo: number) => void
  done?: () => void
  profile?: ReactNode
}) {
  const { t } = useTranslation(['account', 'music'])
  const laptop = useMediaQuery(LAPTOP)
  const rhythmFigures = useRhythmFigures(run.rhythm, run.accuracy)
  const bars = run.steps.length
  const right = run.steps.filter((step) => step !== 'slip').length
  const pauses = run.steps.filter((step) => step === 'pause').length
  const perfect = run.accuracy === 100
  const mistakes = jam ? null : mistakeBars(run.steps)
  const chords = run.chords.length === bars ? run.chords : NO_CHORDS
  const size = laptop ? 'laptop' : 'phone'
  const staves = useRef<HTMLDivElement>(null)
  const { width } = useElementSize(staves)
  const perLine =
    width > 0
      ? Math.min(
          MOST_IN_LINE[size],
          Math.max(1, Math.floor((width - CLEF_WIDTH) / CHORD_WIDTH[size])),
        )
      : MOST_IN_LINE[size]
  const lines = useMemo(
    () =>
      Array.from({ length: Math.ceil(chords.length / perLine) }, (_, at) => ({
        start: at * perLine,
        line: chords.slice(at * perLine, (at + 1) * perLine),
      })),
    [chords, perLine],
  )
  const r = 'profile.history.result'
  const acts = (
    <div className="grid gap-2 landscape-phone:flex landscape-phone:*:flex-1">
      {mistakes ? (
        <>
          <Button size="lg" onClick={() => onMistakes(mistakes)}>
            {t(`${r}.mistakes`)}
          </Button>
          <div className="flex gap-2 landscape-phone:flex-2">
            <Button variant="quiet" size="lg" className="flex-1" onClick={() => onRetry(run.tempo)}>
              {t(`${r}.retry`)}
            </Button>
            {done ? (
              <Button variant="quiet" size="lg" className="flex-1" onClick={done}>
                {t(`${r}.done`)}
              </Button>
            ) : null}
          </div>
        </>
      ) : (
        <>
          <Button size="lg" onClick={() => onRetry(perfect ? run.tempo + FASTER : run.tempo)}>
            {perfect ? t(`${r}.retryAt`, { tempo: run.tempo + FASTER }) : t(`${r}.retry`)}
          </Button>
          {done ? (
            <Button variant="quiet" size="lg" onClick={done}>
              {t(`${r}.done`)}
            </Button>
          ) : null}
        </>
      )}
    </div>
  )
  const figures: readonly RunFigure[] = run.rhythm
    ? rhythmFigures
    : [
        {
          figure: t('profile.history.accuracy', { percent: run.accuracy }),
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
          unit: t('music:tempoForm.unit'),
          ...(jam ? {} : { sub: t(`${r}.inWait`) }),
          label: t(`${r}.tempo`),
        },
      ]
  return (
    <RunReport
      title={run.title}
      accuracy={run.accuracy}
      figures={figures}
      record={{ best, attempt }}
      actions={acts}
      foot={profile}
    >
      {run.rhythm ? <RhythmLean offsetMs={run.rhythm.offsetMs} /> : null}
      {chords.length > 0 ? (
        <section aria-label={t(`${r}.run`)} className="flex flex-col gap-2">
          <h2 className="font-sans text-sm leading-natural font-semibold">{t(`${r}.run`)}</h2>
          <div ref={staves} className="flex min-w-0 flex-col gap-1">
            {lines.map(({ start, line }) => (
              <RunStaff
                key={start}
                chords={line}
                width={CLEF_WIDTH + CHORD_WIDTH[size] * line.length}
                scale={STAFF_SCALE}
                marks={run.steps.slice(start, start + perLine).map((step, index) => (
                  <Mark key={index} step={step} />
                ))}
              />
            ))}
          </div>
          {perfect ? null : (
            <p className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-footnote leading-natural text-muted-foreground">
              <span>
                <b className="text-tint-green-text">✓</b> {t(`${r}.clean`)}
              </span>
              <span>
                <b className="text-destructive">●</b> {t(`${r}.slip`)}
              </span>
              {jam ? null : (
                <span>
                  <b className="text-tint-yellow-text">●</b> {t(`${r}.pause`)}
                </span>
              )}
            </p>
          )}
        </section>
      ) : null}
    </RunReport>
  )
}

function useRhythmFigures(rhythm: RunRhythm | undefined, accuracy: number): readonly RunFigure[] {
  const { t } = useTranslation(['account', 'player'])
  const r = 'profile.history.result'
  if (!rhythm) return []
  return [
    {
      figure: t('profile.history.accuracy', { percent: accuracy }),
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
      ...(rhythm.offsetMs === null ? {} : { unit: t('player:rhythm.ms') }),
      label: t(`${r}.onAverage`),
    },
  ]
}

function RhythmLean({ offsetMs }: { offsetMs: number | null }) {
  const { t } = useTranslation('player')
  const lean = timingLean(offsetMs)
  if (offsetMs === null || lean === null || lean === 'steady') return null
  return (
    <p className="text-center text-lg leading-natural font-semibold text-tint-yellow-text">
      {t(`rhythm.lean.${lean}`, { ms: Math.abs(offsetMs) })}
    </p>
  )
}
