import type { Midi } from '@/shared/lib/music'
import type { KeyMark } from './key-look'

export interface ShownKeys {
  readonly keys: readonly Midi[]
  readonly marks: ReadonlyMap<Midi, KeyMark>
}

export const NO_KEYS: ShownKeys = { keys: [], marks: new Map() }

export const unmarked = (keys: readonly Midi[]): ShownKeys => ({ keys, marks: new Map() })
