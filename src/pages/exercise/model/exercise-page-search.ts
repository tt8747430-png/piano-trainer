import type { Octaves, Tonality } from '@/entities/exercise'
import type { HanonNumber, HanonRhythm } from '@/shared/lib/exercise'
import type { NoteParam } from '@/shared/lib/music'
import type { Hands } from '@/shared/lib/schedule'

export interface ExercisePageSearch {
  readonly root?: NoteParam | undefined
  readonly tonality?: Tonality | undefined
  readonly hands?: Hands | undefined
  readonly octaves?: Octaves | undefined
  readonly tempo?: number | undefined
  readonly hanon?: HanonNumber | undefined
  readonly rhythm?: HanonRhythm | undefined
  readonly target?: number | undefined
  readonly order?: KeyOrder | undefined
}

type KeyOrder = 'chromatic'
