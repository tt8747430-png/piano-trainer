import { useMemo } from 'react'
import { selectTrainerRecord, useProgress, type TrainerRecord } from '@/entities/progress'
import {
  drillOf,
  levelOf,
  runKeyOf,
  trainerOf,
  type Asks,
  type Drill,
  type Trainer,
  type TrainerId,
  type TrainerView,
} from '@/features/trainer'
import { useShallowStable } from '@/shared/lib'

interface TrainerScreen {
  readonly trainer: Trainer
  readonly level: string
  readonly drill: Drill | undefined
  readonly asks: Asks
  readonly runKey: ReturnType<typeof runKeyOf>
  readonly runId: string
  readonly record: TrainerRecord | undefined
}

export function useTrainerScreen(id: TrainerId, view: TrainerView): TrainerScreen {
  const trainer = trainerOf(id)
  const level = levelOf(trainer, view)
  const drill = drillOf(trainer, view)
  const params = useShallowStable({
    rounds: view.rounds,
    drill,
    show: view.show,
    chords: view.chords,
    roots: view.roots,
    inversions: view.inversions,
    scales: view.scales,
    intervals: view.intervals,
    ways: view.ways,
    arpeggio: view.arpeggio,
    kinds: view.kinds,
    descending: view.descending,
    from: view.from,
    to: view.to,
    accidentals: view.accidentals,
  })
  const runId = [level, ...Object.values(params)].join('|')
  const runKey = runKeyOf(trainer, level, drill)
  const record = useProgress(selectTrainerRecord(runKey))
  const asks = useMemo(() => trainer.asks(level, params), [trainer, level, params])
  return { trainer, level, drill, asks, runKey, runId, record }
}
