import { chordSymbol, TICKS_PER_BEAT, type Chord, type Midi, type Tick } from '@/shared/lib/music'
import type { BarRange } from './bars'
import { setChord } from './chords'
import { type Draft, type DraftNote, barsOf, keyAt } from '@/entities/piece'
import { chosenBars } from './form-edits'
import { chordOfKeys } from './keys-played'
import { withBar } from './notes'
import type { EditorState } from './state'

interface Named {
  readonly index: number
  readonly at: Tick
  readonly chord: Chord
}

const everyNote = (draft: Draft): DraftNote[] => [
  ...draft.staves.flatMap((staff) => staff.notes),
  ...draft.hands.rh,
  ...draft.hands.lh,
]

function namedIn(draft: Draft, { from, to }: BarRange, everyBar = false): Named[] {
  const notes = everyNote(draft)
  const named: Named[] = []
  let last: string | null = null
  for (const { index, start, bar } of barsOf(draft)) {
    if (index < from || index > to) continue
    if (everyBar) last = null
    for (let at = 0; at < bar.ticks; at += TICKS_PER_BEAT) {
      const tick = start + at
      const keys: Midi[] = notes
        .filter((n) => n.startTick <= tick && n.startTick + n.durationTicks > tick)
        .map((n) => n.midi)
      const chord = chordOfKeys(keys, keyAt(draft, tick))
      if (!chord) continue
      const symbol = chordSymbol(chord)
      if (symbol === last) continue
      last = symbol
      named.push({ index, at, chord })
    }
  }
  return named
}

export const canNameChords = (state: EditorState): boolean =>
  namedIn(state.draft, chosenBars(state)).length > 0

export function nameChords(draft: Draft, range: BarRange, everyBar = false): Draft {
  const named = namedIn(draft, range, everyBar)
  if (named.length === 0) return draft
  const cleared = new Set(named.map(({ index }) => index))
  const emptied = [...cleared].reduce(
    (next, index) => withBar(next, index, (bar) => ({ ...bar, chords: [] })),
    draft,
  )
  return named.reduce((next, { index, at, chord }) => setChord(next, index, at, chord), emptied)
}
