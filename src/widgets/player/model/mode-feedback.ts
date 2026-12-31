import {
  followsPlayer,
  practisedHands,
  waitsForNotes,
  spellPitchClass,
  type BarRange,
  type PracticeState,
} from '@/features/playback'
import { WEAK, weakestBars, weakZones } from '@/entities/take'
import { isStruck, playedBy, type Performance } from '@piano/music/arrangement'
import { pitchClass, type SpelledNote } from '@piano/music'

interface HandNotes {
  readonly hand: 'lh' | 'rh' | 'both'
  readonly notes: readonly SpelledNote[]
  readonly got: readonly SpelledNote[]
}

export type AskedNotes = readonly [HandNotes] | readonly [left: HandNotes, right: HandNotes]

export type ModeFeedback =
  | { readonly kind: 'follow' }
  | { readonly kind: 'comesIn' }
  | { readonly kind: 'play'; readonly notes: AskedNotes }
  | { readonly kind: 'right' }
  | {
      readonly kind: 'not'
      readonly note: SpelledNote
      readonly notes: AskedNotes
    }
  | {
      readonly kind: 'octave'
      readonly way: 'lower' | 'higher'
      readonly notes: AskedNotes
    }
  | {
      readonly kind: 'finished'
      readonly score: number
      readonly hardest: BarRange | null
      readonly weak: readonly BarRange[]
      readonly slips: PracticeState['slips']
      readonly pauses: PracticeState['pauses']
      readonly played: PracticeState['played']
      readonly bars: number
    }

const sameName = (a: SpelledNote, b: SpelledNote) =>
  a.letter === b.letter && a.accidental === b.accidental

const namedOnce = (notes: readonly SpelledNote[]) =>
  notes.filter((note, at) => notes.findIndex((each) => sameName(each, note)) === at)

const sameNames = (a: readonly SpelledNote[], b: readonly SpelledNote[]) =>
  a.length === b.length && a.every((note) => b.some((each) => sameName(each, note)))

interface AskedKey {
  readonly hand: 'lh' | 'rh'
  readonly note: SpelledNote
  readonly got: boolean
}

function askedOf(asked: readonly AskedKey[]): AskedNotes {
  const keysOf = (hand: HandNotes['hand']) =>
    hand === 'both' ? asked : asked.filter((key) => key.hand === hand)
  const handNotes = (hand: HandNotes['hand']): HandNotes => {
    const keys = keysOf(hand)
    const notes = namedOnce(keys.map(({ note }) => note))
    const got = notes.filter((note) => keys.every((key) => key.got || !sameName(key.note, note)))
    return { hand, notes, got }
  }
  const left = handNotes('lh')
  const right = handNotes('rh')
  if (left.notes.length === 0) return [right]
  if (right.notes.length === 0) return [left]
  if (sameNames(left.notes, right.notes)) return [handNotes('both')]
  return [left, right]
}

export function modeFeedback(performance: Performance, state: PracticeState): ModeFeedback | null {
  if (followsPlayer(state.mode)) return { kind: 'follow' }
  if (!waitsForNotes(state.mode)) return null
  if (state.outcome === 'finished')
    return {
      kind: 'finished',
      ...passReport(performance, state.hands, state.slips, null, state.pauses, state.played),
      slips: state.slips,
      pauses: state.pauses,
      played: state.played,
      bars: performance.bars.length,
    }
  if (state.outcome === 'correct') return state.playing ? { kind: 'right' } : null
  const group = performance.beatGroups[state.beatGroup]
  if (!group) return null
  const practised = practisedHands(state.hands)
  const played = group.notes
    .flatMap((index) => performance.notes[index] ?? [])
    .filter((note) => practised[playedBy(note)])
  const asked = state.expected.map((key): AskedKey => {
    const written = played.find((note) => note.midi === key)
    return {
      hand: written && playedBy(written) === 'lh' ? 'lh' : 'rh',
      note: written?.spelled ?? spellPitchClass(performance, group.chord, pitchClass(key)),
      got: state.received.includes(key),
    }
  })
  const notes = askedOf(asked)
  if (state.playing && state.outcome === 'wrong' && state.wrong !== null) {
    const wrong = state.wrong
    const named = state.expected
      .filter((key) => pitchClass(key) === pitchClass(wrong))
      .toSorted((a, b) => Math.abs(a - wrong) - Math.abs(b - wrong))[0]
    if (named !== undefined)
      return { kind: 'octave', way: named < wrong ? 'lower' : 'higher', notes }
    return {
      kind: 'not',
      note: spellPitchClass(performance, group.chord, pitchClass(wrong)),
      notes,
    }
  }
  if (asked.length > 0) return { kind: 'play', notes }
  return state.playing ? null : { kind: 'comesIn' }
}

const FULL_FROM = 96

export function passReport(
  performance: Performance,
  hands: PracticeState['hands'],
  slips: PracticeState['slips'],
  groups: PracticeState['loop'] = null,
  pauses: PracticeState['pauses'] = {},
  reached: PracticeState['played'] | null = null,
): { score: number; hardest: BarRange | null; weak: readonly BarRange[] } {
  const practised = practisedHands(hands)
  const steps = performance.bars.map(() => 0)
  const { first, last } = groups ?? { first: 0, last: performance.beatGroups.length - 1 }
  for (const group of performance.beatGroups.slice(first, last + 1)) {
    const played = group.notes.some((index) => {
      const note = performance.notes[index]
      return note !== undefined && isStruck(note) && practised[playedBy(note)]
    })
    if (played && (!reached || reached[group.bar])) steps[group.bar] = (steps[group.bar] ?? 0) + 1
  }
  const total = steps.reduce((sum, count) => sum + count, 0)
  const slipped = steps.reduce((sum, count, bar) => sum + Math.min(count, slips[bar] ?? 0), 0)
  const percent = total === 0 ? 100 : Math.round((100 * (total - slipped)) / total)
  const shares = steps.map((count, bar) =>
    count === 0 ? null : 1 - Math.min(count, slips[bar] ?? 0) / count,
  )
  const worst = weakestBars(shares, (bar) => pauses[bar] ?? 0)
  return {
    score: percent >= FULL_FROM ? 100 : percent,
    hardest: worst && worst.share < WEAK ? worst.bars : null,
    weak: weakZones(shares),
  }
}
