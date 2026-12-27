import { pitchClass, PITCH_CLASSES, type Midi } from './pitch'
import type { SpelledNote } from './note'
import { SCALE_KINDS, scaleRootSpelling, spellScale, type ScaleKind } from './scale'

export interface ScaleHolding {
  readonly root: SpelledNote
  readonly kind: ScaleKind
}

const FOUND_FROM = 3

export function scalesHolding(keys: readonly Midi[]): ScaleHolding[] {
  const played = new Set(keys.map((key) => pitchClass(key)))
  if (played.size < FOUND_FROM) return []
  return SCALE_KINDS.filter((kind) => kind !== 'chromatic').flatMap((kind) =>
    PITCH_CLASSES.flatMap((pc) => {
      const root = scaleRootSpelling(pc, kind)
      const held = new Set(spellScale(root, kind).map((tone) => tone.pitchClass))
      return [...played].every((each) => held.has(each)) ? [{ root, kind }] : []
    }),
  )
}
