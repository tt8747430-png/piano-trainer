import type { ShownKeys } from '@piano/ui/music'
import {
  kindComingDown,
  ownFingering,
  placeScale,
  runFingering,
  scaleKey,
  type PlacedTone,
  type ScaleKind,
  type SpelledNote,
} from '@piano/music'
import type { TimedMusic } from '@piano/music/notation'
import { scaleRun } from '@/shared/lib/schedule'
import { scaleShown } from './marks'

export function scaleExample(
  root: SpelledNote,
  kind: ScaleKind,
): { readonly shown: ShownKeys; readonly music: TimedMusic } {
  const fingered = (way: ScaleKind, notes: readonly PlacedTone[]) => {
    const keys = notes.map((key) => key.midi)
    const fingering = ownFingering(kind, 0)
    return {
      rh: runFingering(root, way, 0, keys, 'rh', fingering),
      lh: runFingering(root, way, 0, keys, 'lh', fingering),
    }
  }
  const placed = placeScale(root, kind)
  const fingers = fingered(kind, placed)
  const downKind = kindComingDown(kind)
  const down = placeScale(root, downKind)
  return {
    shown: scaleShown(placed, { hand: 'rh', fingers: fingers.rh }),
    music: scaleRun(
      { notes: placed, fingers },
      {
        rhythm: 'even',
        hands: 'rh',
        key: scaleKey(root, kind),
        down: { notes: down, fingers: fingered(downKind, down) },
      },
    ),
  }
}
