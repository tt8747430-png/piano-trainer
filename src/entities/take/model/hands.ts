import type { Hand, Midi, Tick } from '@/shared/lib/music'
import type { QuantisedNote } from './quantise'

export type HandSplit = Midi | 'auto'

export interface HandedNote extends QuantisedNote {
  readonly hand: Hand
}

const RIGHT_AT = 67
const LEFT_AT = 48
const REACH = 14
const OVERREACH = 100

const spanOf = (keys: readonly number[]): number =>
  keys.length === 0 ? 0 : (keys.at(-1) ?? 0) - (keys[0] ?? 0)

const meanOf = (keys: readonly number[], was: number): number =>
  keys.length === 0 ? was : keys.reduce((sum, key) => sum + key, 0) / keys.length

const farFrom = (keys: readonly number[], at: number): number =>
  keys.reduce((sum, key) => sum + Math.abs(key - at), 0) + (spanOf(keys) > REACH ? OVERREACH : 0)

function automatic(notes: readonly QuantisedNote[]): Map<QuantisedNote, Hand> {
  const onsets = new Map<Tick, QuantisedNote[]>()
  for (const note of notes)
    onsets.set(note.startTick, [...(onsets.get(note.startTick) ?? []), note])
  const hands = new Map<QuantisedNote, Hand>()
  let right = RIGHT_AT
  let left = LEFT_AT
  for (const [, struck] of [...onsets].sort(([a], [b]) => a - b)) {
    const rising = struck.toSorted((a, b) => a.midi - b.midi)
    const keys = rising.map((note) => note.midi)
    const cuts = Array.from({ length: keys.length + 1 }, (_, cut) => cut)
    const costOf = (cut: number) =>
      farFrom(keys.slice(0, cut), left) + farFrom(keys.slice(cut), right)
    const cut = cuts.reduce((best, each) => (costOf(each) < costOf(best) ? each : best))
    rising.forEach((note, i) => hands.set(note, i < cut ? 'lh' : 'rh'))
    left = meanOf(keys.slice(0, cut), left)
    right = meanOf(keys.slice(cut), right)
  }
  return hands
}

export function handsOf(notes: readonly QuantisedNote[], split: HandSplit): HandedNote[] {
  if (split !== 'auto')
    return notes.map((note) => ({ ...note, hand: note.midi >= split ? 'rh' : 'lh' }))
  const hands = automatic(notes)
  return notes.map((note) => ({ ...note, hand: hands.get(note) ?? 'rh' }))
}
