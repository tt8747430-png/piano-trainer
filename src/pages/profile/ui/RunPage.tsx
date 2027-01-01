import { RunSummary, useSongRun } from '@piano/ui/music'
import { Link, useNavigate, useParams } from '@tanstack/react-router'
import { useMemo, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  localDay,
  selectHistory,
  selectRun,
  selectTrainerRecord,
  useProgress,
  type PlayedRun,
  type QuizRun,
} from '@/entities/progress'
import { askMistakes, mistakesOf, runPlaceOf, useRunName } from '@/features/trainer'
import { clockSaid } from '@/shared/lib'
import { useLocale } from '@piano/ui/lib'
import { ScreenHeader, Button, StatusMessage, PlayButton } from '@piano/ui'
import { useToday } from '@/widgets/practice-days'
import { PractiseMistakes, RunAnswers, useRoundFigures } from '@/widgets/player'
import { replayHref } from '../model/replay'
import { useRunTitle } from '../model/run-title'
import { useHistoryDay } from '../model/runs'

const JAM_KEY = 'play:jam:'

type RunPlace = NonNullable<ReturnType<typeof runPlaceOf>>

const trainerAt = ({ trainerId, level, drill }: RunPlace) =>
  ({
    to: '/practice/trainer/$trainerId',
    params: { trainerId },
    search: { ...(level === 'all' ? {} : { level }), ...(drill ? { drill } : {}) },
  }) as const

function RetryRun({ place }: { place: RunPlace }) {
  const { t } = useTranslation('music')
  return (
    <PlayButton render={<Link {...trainerAt(place)} />} size="large">
      {t('run.retry')}
    </PlayButton>
  )
}

function RunMistakes({ run, place }: { run: QuizRun; place: RunPlace }) {
  const navigate = useNavigate()
  const history = useProgress(selectHistory)
  const mistakes = useMemo(() => mistakesOf(history, run.key), [history, run.key])
  return (
    <PractiseMistakes
      mistakes={mistakes}
      onStart={() => {
        askMistakes(run.key)
        void navigate(trainerAt(place))
      }}
    />
  )
}

export function RunPage() {
  const { t } = useTranslation('account')
  const locale = useLocale()
  const { runId } = useParams({ from: '/shell/profile/history/$runId' })
  const run = useProgress(selectRun(runId))
  const dayName = useHistoryDay(useToday())
  const header = (at: string) => (
    <ScreenHeader
      title={t('profile.history.runTitle', {
        day: dayName(localDay(new Date(at))),
        time: clockSaid(at, locale),
      })}
      column="at-every-size"
      back
    />
  )
  if (run?.kind === 'played')
    return (
      <div className="flex flex-col [--page-column:none] lg:[--page-column:--spacing(190)]">
        {header(run.at)}
        <PlayedResult run={run} />
      </div>
    )
  return <QuizResult run={run} header={header} />
}

function PlayedResult({ run }: { run: PlayedRun }) {
  const songRun = useSongRun()
  const titleOf = useRunTitle()
  const navigate = useNavigate()
  const record = useProgress(selectTrainerRecord(run.key))
  const later = useProgress(
    (state) => state.history.filter((each) => each.key === run.key && each.at > run.at).length,
  )
  const again = (change: Parameters<typeof replayHref>[1]) =>
    void navigate({ href: replayHref(run.href, change) })
  return (
    <RunSummary
      {...songRun({
        run: { ...run, title: titleOf(run) },
        jam: run.key.startsWith(JAM_KEY),
        best: record ? record.best : null,
        fastestClean: record?.fastestClean ?? 0,
        attempt: Math.max(1, (record?.runs ?? 1) - later),
        onMistakes: (bars) => again({ bars }),
        onRetry: (tempo) => again({ tempo }),
      })}
    />
  )
}

function QuizResult({
  run,
  header,
}: {
  run: QuizRun | undefined
  header: (at: string) => ReactNode
}) {
  const { t } = useTranslation(['account', 'music', 'common'])
  const rounds = useRoundFigures()
  const record = useProgress((state) => (run ? selectTrainerRecord(run.key)(state) : undefined))
  const name = useRunName()(run?.key ?? '')
  const place = run ? runPlaceOf(run.key) : null
  if (!run || name === null)
    return (
      <div className="flex flex-col gap-6">
        <ScreenHeader column="at-every-size" title={t('profile.history.title')} back />
        <StatusMessage
          kind="missing"
          title={t('profile.history.gone')}
          action={
            <Button tone="outline" render={<Link to="/profile/history" />} size="large">
              {t('common:notFound.toHistory')}
            </Button>
          }
        />
      </div>
    )
  return (
    <div className="flex flex-col [--page-column:none] lg:[--page-column:--spacing(190)]">
      {header(run.at)}
      <RunSummary
        title={name.trainer}
        accuracy={run.accuracy}
        line={[name.level, run.accuracy === 100 && t('music:run.perfect')]
          .filter(Boolean)
          .join(' · ')}
        figures={rounds.ofAnswers({
          accuracy: run.accuracy,
          right: Math.round((run.accuracy / 100) * run.answered),
          answered: run.answered,
          averageMs: run.averageMs,
          streak: run.streak,
        })}
        record={{ best: record?.best ?? null }}
        actions={place ? <RetryRun place={place} /> : undefined}
      >
        <div className="flex flex-col gap-6">
          <RunAnswers answers={run.answers} />
          {place ? <RunMistakes run={run} place={place} /> : null}
        </div>
      </RunSummary>
    </div>
  )
}
