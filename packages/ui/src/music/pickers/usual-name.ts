import { rootSpelling, type PitchClass, type SpelledNote } from '@piano/music'

export const usualName = (pc: PitchClass): SpelledNote => rootSpelling(pc, false)
