import { RunHero, RunResults } from '@piano/ui/music'
import { StatTile } from '@piano/ui'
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
import { TABLET, useMediaQuery, useLocale } from '@piano/ui/lib'
import { ButtonLink, Docked, Group, BackButton, ScreenHeader } from '@piano/ui'
import { useToday } from '@/widgets/practice-days'
import { PractiseMistakes, RunAnswers } from '@/widgets/player'
import { replayHref } from '../model/replay'
import { useHistoryDay } from '../model/runs'

const JAM_KEY = 'play:jam:'

function Retry({ run }: { run: QuizRun }) {
  const { t } = useTranslation('account')
  const wide = useMediaQuery(TABLET)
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
    <ButtonLink
      size="lg"
      className="w-full sm:mx-auto sm:w-90"
      render={
        <Link
          to="/practice/trainer/$trainerId"
          params={{ trainerId: place.trainerId }}
          search={search}
        />
      }
    >
      {t('profile.history.result.retry')}
    </ButtonLink>
  )
  const practise = (
    <PractiseMistakes
      mistakes={mistakes}
      className="sm:mx-auto sm:w-90"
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
  return wide ? (
    <div className="flex flex-col gap-3">
      {practise}
      {retry}
    </div>
  ) : (
    <>
      {practise}
      <Docked className="pt-3">{retry}</Docked>
    </>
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
      back={<BackButton />}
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
  const navigate = useNavigate()
  const record = useProgress(selectTrainerRecord(run.key))
  const later = useProgress(
    (state) => state.history.filter((each) => each.key === run.key && each.at > run.at).length,
  )
  const again = (change: Parameters<typeof replayHref>[1]) =>
    void navigate({ href: replayHref(run.href, change) })
  return (
    <RunResults
      run={run}
      jam={run.key.startsWith(JAM_KEY)}
      best={record ? record.best : null}
      attempt={Math.max(1, (record?.runs ?? 1) - later)}
      onMistakes={(bars) => again({ bars })}
      onRetry={(tempo) => again({ tempo })}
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
  const { t } = useTranslation('account')
  const locale = useLocale()
  const record = useProgress((state) => (run ? selectTrainerRecord(run.key)(state) : undefined))
  const name = useRunName()(run?.key ?? '')
  if (!run || name === null)
    return (
      <div className="flex flex-col gap-6">
        <ScreenHeader title={t('profile.history.title')} back={<BackButton />} />
        <Group>
          <p className="px-4 py-3 text-pretty text-muted-foreground">{t('profile.history.gone')}</p>
        </Group>
      </div>
    )
  const perfect = run.accuracy === 100
  const right = Math.round((run.accuracy / 100) * run.answered)
  const isBest = record?.best === run.accuracy
  return (
    <div className="flex flex-col">
      {header(run.at)}
      <div className="mx-auto flex w-full max-w-xl flex-col gap-5 pt-2 pb-docked-8 sm:gap-6 sm:pb-4 lg:pt-6">
        <RunHero accuracy={run.accuracy} title={name}>
          <p className="text-muted-foreground tabular-nums">
            {perfect
              ? t('profile.history.result.perfect')
              : t('profile.history.result.correct', { right, count: run.answered })}
          </p>
        </RunHero>
        <dl className="grid grid-cols-3 gap-3 narrow-phone:grid-cols-1">
          <StatTile
            figure={t('profile.history.accuracy', { percent: run.accuracy })}
            label={t('profile.history.result.accuracy')}
          />
          <StatTile figure={String(run.streak)} label={t('profile.history.result.streak')} />
          <StatTile
            figure={t('profile.history.result.seconds', {
              s: new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(
                run.averageMs / 1000,
              ),
            })}
            label={t('profile.history.result.pace')}
          />
        </dl>
        {record && record.best > 0 ? (
          <p className="text-center text-subhead text-muted-foreground tabular-nums">
            {isBest
              ? t('profile.history.result.newBest')
              : t('profile.history.result.best', { percent: record.best })}
          </p>
        ) : null}
        <RunAnswers answers={run.answers} />
        <Retry run={run} />
      </div>
    </div>
  )
}
