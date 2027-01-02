import { pitchClassOf, type ScaleKind, type SpelledNote } from '@piano/music'

export const scaleExercised = (root: SpelledNote, kind: ScaleKind): string =>
  `scale@${pitchClassOf(root)}:${kind}`
