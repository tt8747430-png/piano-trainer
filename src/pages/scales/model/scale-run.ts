import type { ShownKeys } from '@piano/ui/music'
import { scaleShown } from '@/features/playback'
import {
  fingeringsOf,
  midi,
  kindComingDown,
  noteFromParam,
  ownFingering,
  placeScale,
  runFingering,
  scaleKey,
  type Finger,
  type Fingering,
  type Hand,
  type PlacedTone,
  type ScaleKind,
  type Hands,
} from '@piano/music'
import type { TimedMusic } from '@piano/music/notation'
import { scaleRun } from '@/shared/lib/schedule'
import type { ScaleView } from './scale-view'

interface ScaleRun {
  readonly placed: readonly PlacedTone[]
  readonly fingering: Fingering
  readonly own: Fingering
  readonly fingerings: readonly Fingering[]
  readonly fingers: Readonly<Record<Hand, readonly Finger[]>>
  readonly down: {
    readonly placed: readonly PlacedTone[]
    readonly fingers: Readonly<Record<Hand, readonly Finger[]>>
  }
  readonly music: TimedMusic
}

export function scaleRunOf(
  view: Pick<
    ScaleView,
    'root' | 'kind' | 'start' | 'octaves' | 'fingering' | 'rhythm' | 'hands' | 'direction'
  >,
): ScaleRun {
  const root = noteFromParam(view.root)
  const start = view.start - 1
  const placed = placeScale(root, view.kind, start, view.octaves)
  const own = ownFingering(view.kind, start)
  const fingering = view.fingering ?? own
  const fingered = (kind: ScaleKind, notes: readonly PlacedTone[]) => {
    const keys = notes.map((key) => key.midi)
    return {
      rh: runFingering(root, kind, start, keys, 'rh', fingering),
      lh: runFingering(root, kind, start, keys, 'lh', fingering),
    }
  }
  const fingers = fingered(view.kind, placed)
  const downKind = kindComingDown(view.kind)
  const downNotes = placeScale(root, downKind, start, view.octaves)
  const down = { placed: downNotes, fingers: fingered(downKind, downNotes) }
  return {
    placed,
    fingering,
    own,
    fingerings: fingeringsOf(view.kind, start),
    fingers,
    down,
    music: scaleRun(
      { notes: placed, fingers },
      {
        rhythm: view.rhythm,
        hands: view.hands,
        key: scaleKey(root, view.kind),
        down: { notes: down.placed, fingers: down.fingers },
        direction: view.direction ?? 'both',
      },
    ),
  }
}

export function runShown(run: ScaleRun, hands: Hands): ShownKeys {
  const played = (hand: Hand, { placed, fingers }: Pick<ScaleRun, 'placed' | 'fingers'>) =>
    scaleShown(
      placed.map((key) => ({ ...key, midi: midi(key.midi - (hand === 'lh' ? 12 : 0)) })),
      { hand, fingers: fingers[hand] },
    ).marks
  const shown = hands === 'both' ? (['lh', 'rh'] as const) : [hands]
  const marks = new Map(
    shown.flatMap((hand) => [...played(hand, run.down), ...played(hand, run)]),
  )
  return { keys: [...marks.keys()], marks }
}
