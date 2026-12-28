import type { Midi } from '@piano/music'
import type { KeyMarks } from './key-look'

export interface ShownKeys {
  readonly keys: readonly Midi[]
  readonly marks: KeyMarks
}

export const NONE_SHOWN: ShownKeys = { keys: [], marks: new Map() }

export const unmarked = (keys: readonly Midi[]): ShownKeys => ({ keys, marks: new Map() })
