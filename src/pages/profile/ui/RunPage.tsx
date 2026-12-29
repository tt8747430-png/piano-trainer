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
import { Group, ScreenHeader, Button } from '@piano/ui'
import { useToday } from '@/widgets/practice-days'
import { PractiseMistakes, RunAnswers, useRoundFigures } from '@/widgets/player'
import { replayHref } from '../model/replay'
import { useHistoryDay } from '../model/runs'

const JAM_KEY = 'play:jam:'

function QuizActions({ run }: { run: QuizRun }) {
  const { t } = useTranslation('music')
  const navigate = useNavigate()
  const history = useProgress(selectHistory)
  const mistakes = useMemo(() => mistakesOf(history, run.key), [history, run.key])
  const place = runPlaceOf(run.key)
  if (!place) return null
  const search = {
    ...(place.level === 'all' ? {} : { level: place.level }),
    ...(place.drill ? { drill: place.drill } : {}),
  }
  const retry = (
    <Button
      className="w-full"
      render={
        <Link
          to="/practice/trainer/$trainerId"
          params={{ trainerId: place.trainerId }}
          search={search}
        />
      }
      size="large"
    >
      {t('run.retry')}
    </Button>
  )
  const practise = (
    <PractiseMistakes
      mistakes={mistakes}
      onStart={() => {
        askMistakes(run.key)
        void navigate({
          to: '/practice/trainer/$trainerId',
          params: { trainerId: place.trainerId },
          search,
        })
      }}
    />
  )
  return (
    <div className="flex flex-col gap-3 landscape-phone:flex-row landscape-phone:items-center landscape-phone:*:min-w-0 landscape-phone:*:flex-1 landscape-phone:*:not-last:flex-4">
      {practise}
      {retry}
    </div>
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
      back
    />
  )
  if (run?.kind === 'played')
    return (
      <div className="flex flex-col">
        {header(run.at)}
        <PlayedResult run={run} />
      </div>
    )
  return <QuizResult run={run} header={header} />
}

function PlayedResult({ run }: { run: PlayedRun }) {
  const songRun = useSongRun()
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
        run,
        jam: run.key.startsWith(JAM_KEY),
        best: record ? record.best : null,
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
  const { t } = useTranslation(['account', 'music'])
  const rounds = useRoundFigures()
  const record = useProgress((state) => (run ? selectTrainerRecord(run.key)(state) : undefined))
  const name = useRunName()(run?.key ?? '')
  if (!run || name === null)
    return (
      <div className="flex flex-col gap-6">
        <ScreenHeader title={t('profile.history.title')} back />
        <Group>
          <p className="px-4 py-3 text-pretty text-muted-foreground">{t('profile.history.gone')}</p>
        </Group>
      </div>
    )
  return (
    <div className="flex flex-col">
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
        actions={<QuizActions run={run} />}
      >
        <RunAnswers answers={run.answers} />
      </RunSummary>
    </div>
  )
}
