import { useParams, useRouter, useSearch } from '@tanstack/react-router'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { selectHistory, useProgress } from '@/entities/progress'
import { MidiButton } from '@/features/playback'
import {
  CUSTOM,
  forgetMistakesAsk,
  isTrainerId,
  mistakesAsked,
  mistakesOf,
  nextLevelAfter,
  useLevelName,
  type Question,
  type RunState,
  type TrainerId,
  type TrainerView,
} from '@/features/trainer'
import { createVisitMemory, useSetSearch } from '@/shared/lib'
import { ScreenHeader } from '@piano/ui'
import { PractiseMistakes } from '@/widgets/player'
import { TrainerSetup, useTrainerHow } from '@/widgets/player-setup'
import { useTrainerScreen } from '../model/use-trainer-screen'
import { TrainerRecordLine } from './TrainerRecordLine'
import { TrainerRunView } from './TrainerRunView'

interface Running {
  readonly questions?: readonly Question[] | undefined
  readonly ended?: RunState
}

const endedRuns = createVisitMemory<Running | null>()

export function TrainerPage() {
  const { trainerId } = useParams({ from: '/shell/practice/trainer/$trainerId' })
  return isTrainerId(trainerId) ? <TrainerScreenView key={trainerId} id={trainerId} /> : null
}

function TrainerScreenView({ id }: { id: TrainerId }) {
  const { t } = useTranslation(['quiz', 'common'])
  const view = useSearch({ from: '/shell/practice/trainer/$trainerId' })
  const setView = useSetSearch<TrainerView>()
  const { trainer, level, asks, runKey, runId, record } = useTrainerScreen(id, view)
  const history = useProgress(selectHistory)
  const mistakes = useMemo(() => mistakesOf(history, runKey), [history, runKey])
  const { history: visits } = useRouter()
  const visit = useCallback(() => `${runKey} ${visits.location.state.__TSR_key}`, [runKey, visits])
  const [running, setRunning] = useState<Running | null>(() =>
    mistakesAsked(runKey) && mistakes.length > 0
      ? { questions: mistakes }
      : (endedRuns.read(visits, visit()) ?? null),
  )
  useEffect(forgetMistakesAsk, [])
  const levelName = useLevelName()
  const levels = [...trainer.levels, ...(trainer.custom.length > 0 ? [CUSTOM] : [])].map(
    (value) => ({ value, label: levelName(id, value) }),
  )
  const how = useTrainerHow(trainer, view)
  const questions = running?.questions
  const keepEnded = useCallback(
    (ended: RunState | null) => endedRuns.keep(visits, visit(), ended && { questions, ended }),
    [questions, visit, visits],
  )
  const close = () => {
    endedRuns.keep(visits, visit(), null)
    setRunning(null)
  }
  const title = t(`trainers.${id}`)
  return (
    <div className="board-screen flex flex-col gap-6 landscape-phone:gap-0">
      <ScreenHeader
        column={running ? undefined : 'at-every-size'}
        title={title}
        info={running ? undefined : how}
        back={running ? { close: true, onClick: close } : true}
        tools={id === 'terms' ? undefined : <MidiButton />}
      />
      {running ? (
        <TrainerRunView
          key={running.questions ? 'mistakes' : runId}
          asks={asks}
          questions={running.questions}
          rounds={running.questions?.length ?? view.rounds}
          limit={view.limit}
          runKey={runKey}
          ended={running.ended}
          onEnded={keepEnded}
          onDone={close}
          nextLevel={(summary) => {
            const next = running.questions
              ? undefined
              : nextLevelAfter(summary, trainer.levels, level)
            if (next === undefined) return undefined
            return {
              name: levelName(id, next),
              go: () => {
                close()
                setRunning({})
                setView({ level: next })
              },
            }
          }}
        />
      ) : (
        <TrainerSetup
          trainer={trainer}
          view={view}
          level={level}
          levels={levels}
          onChange={setView}
          onStart={() => setRunning({})}
          lead={
            <PractiseMistakes
              mistakes={mistakes}
              onStart={() => setRunning({ questions: mistakes })}
            />
          }
          footer={<TrainerRecordLine record={record} />}
        />
      )}
    </div>
  )
}
