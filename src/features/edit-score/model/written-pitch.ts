import {
  castStaves,
  isHandLayer,
  keyAt,
  layoutOf,
  type Draft,
  type Layer,
  type LayoutRef,
} from '@/entities/piece'
import {
  C_MAJOR,
  midi,
  transposeChord,
  transposedKey,
  transposeNote,
  type Chord,
  type Key,
  type Midi,
  type SpelledNote,
  type Tick,
} from '@piano/music'
import { isSingleStaff, staffPlace, type StaffId } from '@piano/music/notation'

export interface PitchView {
  readonly transposing: boolean
  readonly hidden: readonly StaffId[]
}

interface NamedNote {
  readonly midi: Midi
  readonly spelled: SpelledNote
}

export interface WrittenPitch {
  readonly shift: number
  readonly keyOf: (key: Key) => Key
  readonly noteOf: <Note extends NamedNote>(note: Note) => Note
  readonly soundingNote: (written: SpelledNote) => SpelledNote
  readonly chordOf: (chord: Chord) => Chord
  readonly soundingChord: (chord: Chord) => Chord
}

export const printsWritten = (draft: Draft, layout: LayoutRef): boolean =>
  layoutOf(draft, layout).full.pitch === 'written'

export function writtenShift(
  draft: Draft,
  layer: Layer,
  { transposing, hidden }: PitchView,
): number {
  if (!transposing || isHandLayer(layer)) return 0
  const staff =
    layer === 'chords' ? castStaves(draft).find((each) => !hidden.includes(each)) : layer
  const place = staff === undefined || !isSingleStaff(staff) ? undefined : staffPlace(staff)
  return place === undefined ? 0 : (draft.staves[place]?.transposition ?? 0)
}

const same = <Value>(value: Value): Value => value

export const CONCERT_PITCH: WrittenPitch = {
  shift: 0,
  keyOf: same,
  noteOf: same,
  soundingNote: same,
  chordOf: same,
  soundingChord: same,
}

export function pitchWritten(key: Key, shift: number): WrittenPitch {
  if (shift === 0) return CONCERT_PITCH
  const { tonic: from } = key.open ? C_MAJOR : key
  const { tonic: to } = transposedKey(key.open ? C_MAJOR : key, shift)
  return {
    shift,
    keyOf: (sounding) => transposedKey(sounding, shift),
    noteOf: (note) => ({
      ...note,
      midi: midi(note.midi + shift),
      spelled: transposeNote(note.spelled, from, to, 2),
    }),
    soundingNote: (written) => transposeNote(written, to, from, 2),
    chordOf: (chord) => transposeChord(chord, from, to),
    soundingChord: (chord) => transposeChord(chord, to, from),
  }
}

export const writtenPitchAt = (
  draft: Draft,
  tick: Tick,
  layer: Layer,
  view: PitchView,
): WrittenPitch => pitchWritten(keyAt(draft, tick), writtenShift(draft, layer, view))
