import type { FoundChord } from './chord-finder'
import { noteName } from './note'
import { pitchClass, type Midi } from './pitch'
export type VoicingKind =
  'quartal' | 'soWhat' | 'shell' | 'drop2' | 'drop3' | 'drop24' | 'close' | 'open'

const OCTAVE = 12
const FOURTH = 5
const MAJOR_THIRD = 4

export const lowestFirst = (keys: Iterable<Midi>): Midi[] =>
  [...new Set(keys)].sort((a, b) => a - b)
const steps = (sorted: readonly number[]): number[] =>
  sorted.slice(1).map((key, i) => key - (sorted[i] ?? key))
const within = (sorted: readonly number[]) => (sorted.at(-1) ?? 0) - (sorted[0] ?? 0) < OCTAVE

function dropped(sorted: readonly number[], fromTop: 2 | 3): boolean {
  const [lowest, ...rest] = sorted
  if (lowest === undefined || sorted.length !== 4) return false
  const raised = [...rest, lowest + OCTAVE].sort((a, b) => a - b)
  return within(raised) && raised.indexOf(lowest + OCTAVE) === raised.length - fromTop
}

function droppedTwice(sorted: readonly number[]): boolean {
  const [lowest, next, ...rest] = sorted
  if (lowest === undefined || next === undefined || sorted.length !== 4) return false
  const raised = [...rest, lowest + OCTAVE, next + OCTAVE].sort((a, b) => a - b)
  return (
    within(raised) &&
    raised.indexOf(lowest + OCTAVE) === raised.length - 4 &&
    raised.indexOf(next + OCTAVE) === raised.length - 2
  )
}

export function voicingKind(keys: readonly Midi[], found?: FoundChord): VoicingKind | undefined {
  const sorted = lowestFirst(keys)
  if (sorted.length < 3) return undefined
  if (new Set(sorted.map((key) => pitchClass(key))).size !== sorted.length) return undefined
  const gaps = steps(sorted)
  if (gaps.every((gap) => gap === FOURTH)) return 'quartal'
  if (
    gaps.length === 4 &&
    gaps.slice(0, 3).every((gap) => gap === FOURTH) &&
    gaps[3] === MAJOR_THIRD
  )
    return 'soWhat'
  if (found && isShell(sorted, found)) return 'shell'
  if (dropped(sorted, 2)) return 'drop2'
  if (dropped(sorted, 3)) return 'drop3'
  if (droppedTwice(sorted)) return 'drop24'
  return within(sorted) ? 'close' : 'open'
}

function isShell(sorted: readonly number[], found: FoundChord): boolean {
  if (sorted.length !== 3 || found.bass) return false
  const roles = sorted.map(
    (key) => found.chord.tones.find((tone) => tone.pitchClass === pitchClass(key))?.role,
  )
  return roles[0] === 'root' && roles.includes('3rd') && roles.includes('7th')
}

export function alteredSymbol(found: FoundChord): string | undefined {
  const { parts, chord } = found
  if (parts.size !== 7 || parts.seventh !== 'minor') return undefined
  if (parts.triad !== 'maj' && parts.triad !== 'aug') return undefined
  const altered = parts.alterations.length + (parts.triad === 'aug' ? 1 : 0)
  return altered >= 2 ? `${noteName(chord.root)}7alt` : undefined
}
