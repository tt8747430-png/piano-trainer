import {
  keyScale,
  LETTERS,
  midi,
  naturalPitch,
  PIANO,
  spellScale,
  topLineStep,
  type Letter,
  type Midi,
} from '@/shared/lib/music'
import { clefAt } from './clefs'
import type { DraftNote, NoteLayer } from './draft'
import { notesOf } from './notes'
import type { EditorState } from './state'
import { barAt, keyAt } from './timeline'

export type PitchFrom = 'near' | 'above' | 'below'

const stepOf = (n: DraftNote): number =>
  (Math.floor((n.midi - n.spelled.accidental) / 12) - 1) * 7 + LETTERS.indexOf(n.spelled.letter)

function lastWritten(state: EditorState, layer: NoteLayer): DraftNote | undefined {
  const notes = notesOf(state.draft, layer)
  const { struck } = state
  if (struck !== null && struck.layer === layer && struck.written) {
    const key = struck.keys.at(-1)
    const played = notes.find((n) => n.startTick === struck.at && n.midi === key)
    if (played) return played
  }
  return notes.reduce<DraftNote | undefined>(
    (last, n) =>
      n.startTick < state.caret && (last === undefined || n.startTick >= last.startTick) ? n : last,
    undefined,
  )
}

function referenceStep(state: EditorState, layer: NoteLayer): number {
  const last = lastWritten(state, layer)
  if (last) return stepOf(last)
  return topLineStep(clefAt(state.draft, barAt(state.draft, state.caret).index, layer)) - 4
}

function chosenStep(from: number, letter: Letter, toward: PitchFrom): number {
  const below = from - ((((from - LETTERS.indexOf(letter)) % 7) + 7) % 7)
  switch (toward) {
    case 'near':
      return from - below <= 3 ? below : below + 7
    case 'above':
      return below + 7
    case 'below':
      return below === from ? below - 7 : below
  }
}

export function letterKey(state: EditorState, letter: Letter, toward: PitchFrom): Midi | null {
  const { layer } = state
  if (layer === 'chords') return null
  const step = chosenStep(referenceStep(state, layer), letter, toward)
  const key = keyAt(state.draft, state.caret)
  const accidental =
    spellScale(key.tonic, keyScale(key)).find((tone) => tone.note.letter === letter)?.note
      .accidental ?? 0
  const value = 12 * (Math.floor(step / 7) + 1) + naturalPitch(letter) + accidental
  return value < PIANO.from || value > PIANO.to ? null : midi(value)
}
