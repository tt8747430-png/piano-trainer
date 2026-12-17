import type { Performance } from '@/shared/lib/arrangement'
import { C_MAJOR, MIDDLE_C, shapeNotes, type Shape } from '@/shared/lib/music'
import { exercisePerformance } from './performance'
import { BAR } from './time'

export function voicingDrill(shapes: readonly Shape[]): Performance {
  return exercisePerformance({
    key: C_MAJOR,
    notes: shapes.flatMap((shape, at) =>
      shapeNotes(shape).map(({ key, note }) => ({
        midi: key,
        spelled: note,
        hand: key < MIDDLE_C ? ('lh' as const) : ('rh' as const),
        startTick: at * BAR,
        durationTicks: BAR,
      })),
    ),
    harmony: [],
  })
}
