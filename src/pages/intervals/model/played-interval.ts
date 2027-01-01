import { writesInterval } from '@/features/playback'
import {
  C_MAJOR,
  INTERVALS,
  pitchClass,
  pitchClassOf,
  sameNote,
  spellAbove,
  spellInKey,
  type Midi,
  type SpelledNote,
} from '@piano/music'
import { ROW_INTERVALS, type RowInterval } from './interval-rows'

interface PlayedInterval {
  readonly root: SpelledNote
  readonly name: RowInterval
}

export function playedInterval(
  keys: readonly Midi[],
  from: SpelledNote,
): PlayedInterval | undefined {
  const [low, high, ...more] = [...keys].sort((a, b) => a - b)
  if (low === undefined || high === undefined || more.length > 0) return undefined
  const root = pitchClassOf(from) === pitchClass(low) ? from : spellInKey(pitchClass(low), C_MAJOR)
  const upper = spellInKey(pitchClass(high), C_MAJOR)
  const names = ROW_INTERVALS.filter(
    (name) => INTERVALS[name].semitones === high - low && writesInterval(root, name),
  )
  const name = names.find((each) => sameNote(spellAbove(root, INTERVALS[each]), upper)) ?? names[0]
  return name && { root, name }
}
