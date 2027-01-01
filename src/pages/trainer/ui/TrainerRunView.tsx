import { useEffect } from 'react'
import { AgainFromKeys } from '@/features/playback'
import type { RunKey } from '@/entities/progress'
import { selectTrainer, useSettings } from '@/entities/settings'
import { useAnswerRecord } from '@/features/progress'
import {
  useTrainer,
  type Asks,
  type Question,
  type RunState,
  type RunSummary,
} from '@/features/trainer'
import { TrainerRunResults, TrainerBoard, type LevelOffer } from '@/widgets/player'
import { NextToday } from '@/widgets/practice-days'
import { TimeLeft } from './TimeLeft'

export function TrainerRunView({
  asks,
  questions,
  rounds,
  limit,
  runKey,
  ended,
  onEnded,
  onDone,
  nextLevel,
}: {
  asks: Asks
  questions?: readonly Question[] | undefined
  rounds: number
  limit?: number | undefined
  runKey: RunKey
  ended?: RunState | undefined
  onEnded: (run: RunState | null) => void
  onDone: () => void
  nextLevel?: (summary: RunSummary) => LevelOffer | undefined
}) {
  const { autoNext } = useSettings(selectTrainer)
  const record = useAnswerRecord()
  const trainer = useTrainer(asks, {
    record,
    rounds,
    questions,
    ended,
    runKey,
    autoNext,
    ...(limit ? { limit } : {}),
  })
  const over = trainer.summary ? trainer.run : null
  useEffect(() => onEnded(over), [over, onEnded])
  if (trainer.summary) {
    return (
      <TrainerRunResults
        summary={trainer.summary}
        onAgain={trainer.again}
        onReview={trainer.review}
        onDone={onDone}
        nextLevel={nextLevel?.(trainer.summary)}
        next={
          <>
            <AgainFromKeys onAgain={trainer.again} />
            <NextToday />
          </>
        }
      />
    )
  }
  return (
    <TrainerBoard
      trainer={trainer}
      asks={asks}
      onStop={trainer.stop}
      timer={
        limit ? (
          <TimeLeft key={trainer.number} seconds={limit} running={!trainer.round.result} />
        ) : null
      }
    />
  )
}
