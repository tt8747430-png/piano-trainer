import { REMEMBERED_CHORDS } from '@/entities/settings'
import { lowestFirst, type Midi } from '@piano/music'
import { namesChord } from './finding'

export interface ChordLog {
  readonly chords: readonly (readonly Midi[])[]
  readonly held: readonly Midi[]
  readonly letGo: boolean
}

export const EMPTY_LOG: ChordLog = { chords: [], held: [], letGo: true }

export function logKeys(log: ChordLog, keys: readonly Midi[]): ChordLog {
  const held = lowestFirst(keys)
  const added = held.some((key) => !log.held.includes(key))
  const removed = log.held.some((key) => !held.includes(key))
  if (!added) return { chords: log.chords, held, letGo: log.letGo || removed }
  const newest = log.chords.at(-1)
  if (newest && !log.letGo && !removed)
    return {
      chords: [...log.chords.slice(0, -1), lowestFirst([...newest, ...held])],
      held,
      letGo: false,
    }
  const kept = newest && !namesChord(newest) ? log.chords.slice(0, -1) : log.chords
  return { chords: [...kept, held].slice(-REMEMBERED_CHORDS), held, letGo: false }
}

export const withEarlier = (log: ChordLog, earlier: ChordLog['chords']): ChordLog => ({
  ...log,
  chords: [...earlier, ...log.chords].slice(-REMEMBERED_CHORDS),
})
