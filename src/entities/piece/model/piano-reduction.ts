import type { PlacedNote } from '@piano/music/arrangement'
import { NOTE_VOICES, voiceField } from '@piano/music'
import { isSingleStaff, staffPlace } from '@piano/music/notation'
import { staffPlacesOf } from './cast'
import { byTime, type Draft } from './draft'
import { groupsOf, playersOf } from './players'
import { layoutOf } from './song-layouts'

type Line = readonly PlacedNote[]

function choirStaves(draft: Draft): readonly (readonly number[])[] {
  const closed = layoutOf(draft, 'closed').condensed
  if (closed.length > 0) return closed.map((group) => group.filter(isSingleStaff).map(staffPlace))
  const choir = groupsOf(draft).find((group) => group.choir)
  return playersOf(draft)
    .filter((player) => choir?.players.includes(player.id))
    .map(staffPlacesOf)
}

const linesOf = (draft: Draft, places: readonly number[]): Line[] =>
  places.flatMap((place) => {
    const notes = draft.staves[place]?.notes ?? []
    return NOTE_VOICES.map((voice) => notes.filter((n) => (n.voice ?? 1) === voice)).filter(
      (line) => line.length > 0,
    )
  })

interface ChoirLines {
  readonly upper: readonly Line[]
  readonly lower: readonly Line[]
}

function choirLines(draft: Draft): ChoirLines | undefined {
  const written = draft.hands.rh.length > 0 || draft.hands.lh.length > 0
  if (written && !draft.leadSheet) return undefined
  const [upper = [], ...lower] = choirStaves(draft).map((places) => linesOf(draft, places))
  const lines = { upper, lower: lower.flat() }
  return lines.upper.length + lines.lower.length < 2 ? undefined : lines
}

export const canReduceToPiano = (draft: Draft): boolean => choirLines(draft) !== undefined

const end = (n: PlacedNote) => n.startTick + n.durationTicks

function withoutDoubled(notes: readonly PlacedNote[]): PlacedNote[] {
  const doubled = new Set<PlacedNote>()
  const soundsTo = new Map<number, number>()
  for (const n of notes.toSorted(
    (a, b) => a.startTick - b.startTick || b.durationTicks - a.durationTicks,
  )) {
    if ((soundsTo.get(n.midi) ?? -1) >= end(n)) doubled.add(n)
    else soundsTo.set(n.midi, end(n))
  }
  return notes.filter((n) => !doubled.has(n))
}

interface HandVoice {
  readonly notes: PlacedNote[]
  readonly chords: PlacedNote[]
}

function firstAfter(chords: readonly PlacedNote[], tick: number): number {
  let low = 0
  let high = chords.length
  while (low < high) {
    const middle = (low + high) >> 1
    if ((chords[middle]?.startTick ?? 0) > tick) high = middle
    else low = middle + 1
  }
  return low
}

function joins({ notes, chords }: HandVoice, n: PlacedNote): boolean {
  const at = firstAfter(chords, n.startTick)
  const before = chords[at - 1]
  const after = chords[at]
  const sameChord = before?.startTick === n.startTick && before.durationTicks === n.durationTicks
  if (!sameChord) {
    if ((before && end(before) > n.startTick) || (after && after.startTick < end(n))) return false
    chords.splice(at, 0, n)
  }
  notes.push(n)
  return true
}

function oneHand(lines: readonly Line[]): PlacedNote[] {
  const voices: HandVoice[] = [{ notes: [], chords: [] }]
  for (const { midi, spelled, startTick, durationTicks } of withoutDoubled(lines.flat())) {
    const n: PlacedNote = { midi, spelled, startTick, durationTicks }
    if (voices.some((voice) => joins(voice, n))) continue
    if (voices.length < NOTE_VOICES.length) voices.push({ notes: [n], chords: [n] })
  }
  return voices
    .flatMap(({ notes }, at) => notes.map((n) => ({ ...n, ...voiceField(NOTE_VOICES[at] ?? 1) })))
    .toSorted(byTime)
}

export function pianoReduction(draft: Draft): Draft {
  const lines = choirLines(draft)
  if (!lines) return draft
  const { ossia: _hidden, ...kept } = draft
  return {
    ...kept,
    spans: draft.spans.filter((span) => isSingleStaff(span.layer)),
    rests: draft.rests.filter((rest) => isSingleStaff(rest.layer)),
    pedal: [],
    leadSheet: false,
    hands: { rh: oneHand(lines.upper), lh: oneHand(lines.lower) },
  }
}
