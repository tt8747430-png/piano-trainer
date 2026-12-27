import type { Midi } from './pitch'

const LEAST_NOTES = 3
const STEADY = 3
const STRUCK = 1.5

export interface ChordHearing {
  readonly keys: string
  readonly times: number
  readonly said: string
  readonly floor: number
}

export const NO_CHORD_HEARD: ChordHearing = { keys: '', times: 0, said: '', floor: Infinity }

export function steadyChord(
  before: ChordHearing,
  heard: readonly Midi[],
  level: number,
): { readonly hearing: ChordHearing; readonly chord: readonly Midi[] | null } {
  if (heard.length === 0) return { hearing: NO_CHORD_HEARD, chord: null }
  const keys = heard.join('-')
  const times = keys === before.keys ? before.times + 1 : 1
  const struck = level >= before.floor * STRUCK
  const said = struck ? '' : before.said
  const fading = said !== '' && heard.every((key) => said.split('-').includes(String(key)))
  const chord = times >= STEADY && heard.length >= LEAST_NOTES && !fading ? heard : null
  const floor = struck ? level : Math.min(before.floor, level)
  return { hearing: { keys, times, said: chord ? keys : said, floor }, chord }
}
