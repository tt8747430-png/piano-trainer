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
  const { rounds, show, chords, roots, inversions, scales, intervals, ways, arpeggio } = view
  const { kinds, descending, from, to, accidentals } = view
  const asks = useMemo(() => {
    const asked = { rounds, drill, show, chords, roots, inversions, scales, intervals, ways }
    const more = { arpeggio, kinds, descending, from, to, accidentals }
    return trainer.asks(level, { ...asked, ...more })
  }, [
    trainer,
    level,
    rounds,
    drill,
    show,
    chords,
    roots,
    inversions,
    scales,
    intervals,
    ways,
    arpeggio,
    kinds,
    descending,
    from,
    to,
    accidentals,
  ])
  const runId = [
    level,
    rounds,
    drill,
    show,
    chords,
    roots,
    inversions,
    scales,
    intervals,
    ways,
    arpeggio,
    kinds,
    descending,
    from,
    to,
    accidentals,
  ].join('|')
  const runKey = runKeyOf(trainer, level, drill)
  const record = useProgress(selectTrainerRecord(runKey))
  return { trainer, level, drill, asks, runKey, runId, record }
}
