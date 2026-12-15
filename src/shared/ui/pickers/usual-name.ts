import { rootSpelling, type PitchClass, type SpelledNote } from '@/shared/lib/music'

export const usualName = (pc: PitchClass): SpelledNote => rootSpelling(pc, false)
