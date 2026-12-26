import {
  practisedHands,
  waitsForNotes,
  spellPitchClass,
  type BarRange,
  type PracticeState,
} from '@/features/playback'
import { WEAK, weakestBars } from '@/entities/take'
import type { Performance } from '@/shared/lib/arrangement'
import { pitchClass, type SpelledNote } from '@/shared/lib/music'

export type WaitFeedback =
  | { readonly kind: 'play'; readonly notes: readonly SpelledNote[] }
  | { readonly kind: 'right' }
  | {
      readonly kind: 'not'
      readonly note: SpelledNote
      readonly notes: readonly SpelledNote[]
    }
  | {
      readonly kind: 'octave'
      readonly way: 'lower' | 'higher'
      readonly notes: readonly SpelledNote[]
    }
  | {
      readonly kind: 'finished'
      readonly score: number
      readonly hardest: BarRange | null
      readonly slips: PracticeState['slips']
      readonly pauses: PracticeState['pauses']
      readonly bars: number
    }

export function waitFeedback(performance: Performance, state: PracticeState): WaitFeedback | null {
  if (!waitsForNotes(state.mode)) return null
  if (state.outcome === 'finished')
    return {
      kind: 'finished',
      ...passReport(performance, state.hands, state.slips, null, state.pauses),
      slips: state.slips,
      pauses: state.pauses,
      bars: performance.bars.length,
    }
  if (!state.playing) return null
  if (state.outcome === 'correct') return { kind: 'right' }
  const group = performance.beatGroups[state.beatGroup]
  if (!group) return null
  const practised = practisedHands(state.hands)
  const played = group.notes
    .flatMap((index) => performance.notes[index] ?? [])
    .filter((note) => practised[note.hand])
  const spelled = state.expected.map((key) => {
    const written = played.find((note) => note.midi === key)
    return written ? written.spelled : spellPitchClass(performance, group.chord, pitchClass(key))
  })
  const notes = spelled.filter(
    (note, at) =>
      spelled.findIndex(
        ({ letter, accidental }) => letter === note.letter && accidental === note.accidental,
      ) === at,
  )
  if (state.outcome === 'wrong' && state.wrong !== null) {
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
  return notes.length > 0 ? { kind: 'play', notes } : null
}

const FULL_FROM = 96

export function passReport(
  performance: Performance,
  hands: PracticeState['hands'],
  slips: PracticeState['slips'],
  groups: PracticeState['loop'] = null,
  pauses: PracticeState['pauses'] = {},
): { score: number; hardest: BarRange | null } {
  const practised = practisedHands(hands)
  const steps = performance.bars.map(() => 0)
  const { first, last } = groups ?? { first: 0, last: performance.beatGroups.length - 1 }
  for (const group of performance.beatGroups.slice(first, last + 1)) {
    const played = group.notes.some((index) => {
      const note = performance.notes[index]
      return note !== undefined && practised[note.hand]
    })
    if (played) steps[group.bar] = (steps[group.bar] ?? 0) + 1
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
  }
}
