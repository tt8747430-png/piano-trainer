import { NOTE_VOICES } from '@/shared/lib/music'
import { isSingleStaff, staffPlace } from '@/shared/lib/notation'
import { byTime, type Draft, type DraftNote } from './draft'
import { groupsOf, playersOf } from './players'
import { layoutOf } from './song-layouts'
import { playerStaves } from './types'

type Line = readonly DraftNote[]

function choirStaves(draft: Draft): readonly (readonly number[])[] {
  const closed = layoutOf(draft, 'closed').condensed
  if (closed.length > 0) return closed.map((group) => group.filter(isSingleStaff).map(staffPlace))
  const choir = groupsOf(draft).find((group) => group.choir)
  return playersOf(draft)
    .filter((player) => choir?.players.includes(player.id))
    .map((player) => playerStaves(player).filter(isSingleStaff).map(staffPlace))
}

const linesOf = (draft: Draft, places: readonly number[]): Line[] =>
  places.flatMap((place) => {
    const notes = draft.staves[place]?.notes ?? []
    return NOTE_VOICES.map((voice) => notes.filter((n) => (n.voice ?? 1) === voice)).filter(
      (line) => line.length > 0,
    )
  })

const end = (n: DraftNote) => n.startTick + n.durationTicks

function fits(voice: Line, n: DraftNote): boolean {
  const together = voice.filter((other) => other.startTick < end(n) && n.startTick < end(other))
  return together.every(
    (other) => other.startTick === n.startTick && other.durationTicks === n.durationTicks,
  )
}

function oneHand(lines: readonly Line[]): DraftNote[] {
  const voices: DraftNote[][] = [[]]
  for (const { midi, spelled, startTick, durationTicks } of lines.flat()) {
    const n: DraftNote = { midi, spelled, startTick, durationTicks }
    const doubled = voices
      .flat()
      .some((other) => other.midi === midi && other.startTick <= startTick && end(other) >= end(n))
    if (doubled) continue
    const voice = voices.find((each) => fits(each, n))
    if (voice) voice.push(n)
    else if (voices.length < NOTE_VOICES.length) voices.push([n])
  }
  return voices
    .flatMap((voice, at) => {
      const own = NOTE_VOICES[at]
      return own === undefined || own === 1 ? voice : voice.map((n) => ({ ...n, voice: own }))
    })
    .toSorted(byTime)
}

export function pianoReduction(draft: Draft): Draft {
  const written = draft.hands.rh.length > 0 || draft.hands.lh.length > 0
  if (written && !draft.leadSheet) return draft
  const [upper = [], ...lower] = choirStaves(draft).map((places) => linesOf(draft, places))
  if (upper.length + lower.flat().length < 2) return draft
  const { ossia: _hidden, ...kept } = draft
  return {
    ...kept,
    spans: draft.spans.filter((span) => isSingleStaff(span.layer)),
    rests: draft.rests.filter((rest) => isSingleStaff(rest.layer)),
    pedal: [],
    leadSheet: false,
    hands: { rh: oneHand(upper), lh: oneHand(lower.flat()) },
  }
}
