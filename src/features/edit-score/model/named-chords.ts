import {
  chordSymbol,
  harmonyIn,
  readChordSymbol,
  TICKS_PER_BEAT,
  type Chord,
  type Tick,
} from '@piano/music'
import type { BarRange } from './bars'
import { setChord } from './chords'
import { type Draft, barsOf, everyNote, keyAt } from '@/entities/piece'
import { chosenBars } from './form-edits'
import { withBar } from './notes'
import type { EditorState } from './state'

interface Named {
  readonly index: number
  readonly at: Tick
  readonly chord: Chord
}

function* namedIn(draft: Draft, { from, to }: BarRange, everyBar = false): Generator<Named> {
  const notes = everyNote(draft).map((n) => ({
    midi: n.midi,
    start: n.startTick,
    duration: n.durationTicks,
  }))
  let last: string | null = null
  for (const { index, start, bar } of barsOf(draft)) {
    if (index < from || index > to) continue
    if (everyBar) last = null
    const sounding = notes.filter(
      (n) => n.start < start + bar.ticks && n.start + n.duration > start,
    )
    for (let at = 0; at < bar.ticks; at += TICKS_PER_BEAT) {
      const tick = start + at
      const found = harmonyIn(
        sounding,
        { from: tick, to: Math.min(tick + TICKS_PER_BEAT, start + bar.ticks) },
        keyAt(draft, tick),
      )
      const chord = found && readChordSymbol(found.symbol)
      if (!chord) continue
      const symbol = chordSymbol(chord)
      if (symbol === last) continue
      last = symbol
      yield { index, at, chord }
    }
  }
}

export const canNameChords = (state: EditorState): boolean =>
  namedIn(state.draft, chosenBars(state)).next().done === false

export function nameChords(draft: Draft, range: BarRange, everyBar = false): Draft {
  const named = [...namedIn(draft, range, everyBar)]
  if (named.length === 0) return draft
  const cleared = new Set(named.map(({ index }) => index))
  const emptied = [...cleared].reduce(
    (next, index) => withBar(next, index, (bar) => ({ ...bar, chords: [] })),
    draft,
  )
  return named.reduce((next, { index, at, chord }) => setChord(next, index, at, chord), emptied)
}
