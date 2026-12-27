import { Link } from '@tanstack/react-router'
import { ChevronRight } from 'lucide-react'
import { useMemo, useRef, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { PlayedRhythm, PlayedRun, RunStep } from '@/entities/progress'
import { cn, LAPTOP, useMediaQuery } from '@piano/ui/lib'
import { useElementSize } from '@/shared/lib'
import { Docked } from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
import { mistakeBars } from '../model/mistakes'
import { signedMs, timingLean } from '../model/timing-lean'
import { RunHero } from './RunHero'
import { RunRecord } from './RunRecord'
import { RunStaff } from './RunStaff'
import { StatTile } from './StatTile'

const FASTER = 8
const NO_CHORDS: PlayedRun['chords'] = []
const JAM_KEY = 'play:jam:'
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
        className="font-bold text-on-paint-grass"
      >
        ✓
      </span>
    )
  return (
    <span
      className={cn('font-semibold', step === 'slip' ? 'text-destructive' : 'text-on-paint-yellow')}
    >
      {t(`profile.history.result.${step}`)}
    </span>
  )
}

export function RunResults({
  run,
  best,
  attempt,
  onMistakes,
  onRetry,
  done,
  profile,
}: {
  run: PlayedRun
  best: number | null
  attempt: number
  onMistakes: (bars: { first: number; last: number }) => void
  onRetry: (tempo: number) => void
  done?: () => void
  profile?: ReactNode
}) {
  const { t } = useTranslation(['account', 'music'])
  const laptop = useMediaQuery(LAPTOP)
  const bars = run.steps.length
  const right = run.steps.filter((step) => step !== 'slip').length
  const pauses = run.steps.filter((step) => step === 'pause').length
  const perfect = run.accuracy === 100
  const jam = run.key.startsWith(JAM_KEY)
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
  const foot = (
    <div className="flex flex-col items-center">
      <RunRecord accuracy={run.accuracy} best={best} attempt={attempt} />
      {profile}
    </div>
  )
  return (
    <div
      className={cn(
        'mx-auto flex w-full flex-col',
        laptop ? 'max-w-190 gap-6 pt-6 pb-12' : 'gap-5 pt-2 pb-docked-8',
      )}
    >
      <RunHero accuracy={run.accuracy} title={run.title} />
      <dl
        className={cn(
          'grid narrow-phone:grid-cols-1',
          jam ? 'grid-cols-2' : 'grid-cols-3',
          laptop ? 'gap-4' : 'gap-3 narrow-phone:gap-2',
        )}
      >
        {run.rhythm ? (
          <RhythmTiles rhythm={run.rhythm} accuracy={run.accuracy} />
        ) : (
          <>
            <StatTile
              figure={t('profile.history.accuracy', { percent: run.accuracy })}
              sub={t(`${r}.ofAll`, { right, count: bars })}
              label={t(`${r}.accuracy`)}
            />
            {jam ? null : (
              <StatTile
                figure={String(pauses)}
                sub={t(chords.length > 0 ? `${r}.ofChords` : `${r}.ofBars`, { count: bars })}
                label={t(`${r}.pauses`)}
              />
            )}
            <StatTile
              figure={String(run.tempo)}
              unit={t('music:tempoField.unit')}
              {...(jam ? {} : { sub: t(`${r}.inWait`) })}
              label={t(`${r}.tempo`)}
            />
          </>
        )}
      </dl>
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
                <b className="text-on-paint-grass">✓</b> {t(`${r}.clean`)}
              </span>
              <span>
                <b className="text-destructive">●</b> {t(`${r}.slip`)}
              </span>
              {jam ? null : (
                <span>
                  <b className="text-on-paint-yellow">●</b> {t(`${r}.pause`)}
                </span>
              )}
            </p>
          )}
        </section>
      ) : null}
      {laptop ? (
        <div className="mx-auto flex w-full max-w-100 flex-col gap-4">
          {acts}
          {foot}
        </div>
      ) : (
        <>
          {foot}
          <Docked className="pt-3 pb-0">{acts}</Docked>
        </>
      )}
    </div>
  )
}

function RhythmTiles({ rhythm, accuracy }: { rhythm: PlayedRhythm; accuracy: number }) {
  const { t } = useTranslation(['account', 'player'])
  const r = 'profile.history.result'
  return (
    <>
      <StatTile
        figure={t('profile.history.accuracy', { percent: accuracy })}
        sub={t(`${r}.ofAll`, { right: rhythm.hit, count: rhythm.notes })}
        label={t(`${r}.accuracy`)}
      />
      <StatTile
        figure={String(rhythm.missed)}
        sub={t(`${r}.extra`, { count: rhythm.extra })}
        label={t(`${r}.missed`)}
      />
      <StatTile
        figure={rhythm.offsetMs === null ? '—' : signedMs(rhythm.offsetMs)}
        {...(rhythm.offsetMs === null ? {} : { unit: t('player:rhythm.ms') })}
        label={t(`${r}.onAverage`)}
      />
    </>
  )
}

function RhythmLean({ offsetMs }: { offsetMs: number | null }) {
  const { t } = useTranslation('player')
  const lean = timingLean(offsetMs)
  if (offsetMs === null || lean === null || lean === 'steady') return null
  return (
    <p className="text-center text-lg leading-natural font-semibold text-on-paint-yellow">
      {t(`rhythm.lean.${lean}`, { ms: Math.abs(offsetMs) })}
    </p>
  )
}

export function AllPractice() {
  const { t } = useTranslation('account')
  return (
    <Link
      to="/profile/history"
      className="flex min-h-11 items-center gap-1 rounded-control text-center text-subhead font-semibold text-link"
    >
      {t('profile.history.result.allPractice')}
      <ChevronRight aria-hidden className="size-4" />
    </Link>
  )
}
