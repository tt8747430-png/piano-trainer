import type { PlacedNote } from '@piano/music/arrangement'
import {
  LETTERS,
  midi,
  midiOf,
  note,
  pitchClassOf,
  placeChord,
  spellChord,
  topLineStep,
  type Chord,
  type Midi,
  OCTAVE,
} from '@piano/music'
import type { BarRange } from './bars'
import { clefAt } from './clefs'
import { type Draft, type NoteLayer, barsOf, chordsAt } from '@/entities/piece'
import { chosenBars } from './form-edits'
import { doublesJoined, notesOf, withNotes } from './notes'
import type { EditorState } from './state'

const BELOW_STAFF = 4

function lowestLine(draft: Draft, layer: NoteLayer, index: number): Midi {
  const step = topLineStep(clefAt(draft, index, layer)) - 8
  return midiOf(note(LETTERS[((step % 7) + 7) % 7] ?? 'E', 0), Math.floor(step / 7))
}

function chordKeys(chord: Chord, floor: number): { midi: Midi; spelled: PlacedNote['spelled'] }[] {
  const tones = spellChord(chord.root, chord.quality)
  const placed = placeChord(tones, { inversion: 0, bothHands: false }).rh
  const lowest = Math.min(...placed.map((key) => key.midi))
  const shift = OCTAVE * Math.ceil((floor - lowest) / OCTAVE)
  const keys = placed.map((key) => ({ midi: midi(key.midi + shift), spelled: key.tone.note }))
  if (!chord.bass) return keys
  const base = lowest + shift
  const below = base - 1 - ((base - 1 - pitchClassOf(chord.bass) + OCTAVE * 4) % OCTAVE)
  return [{ midi: midi(below), spelled: chord.bass }, ...keys]
}

const chordedBars = (draft: Draft, { from, to }: BarRange) =>
  barsOf(draft)
    .slice(from, to + 1)
    .filter(({ bar }) => bar.chords.length > 0)

export function realizeChords(draft: Draft, layer: NoteLayer, range: BarRange): Draft {
  const bars = chordedBars(draft, range)
  if (bars.length === 0) return draft
  const inside = (n: PlacedNote) =>
    n.voice === undefined &&
    bars.some(({ start, bar }) => n.startTick >= start && n.startTick < start + bar.ticks)
  const written = bars.flatMap(({ index, start, bar }) => {
    const floor = lowestLine(draft, layer, index) - BELOW_STAFF
    return chordsAt(bar).flatMap(({ at, ticks, chord }) =>
      chordKeys(chord, floor).map((key) => ({
        ...key,
        startTick: start + at,
        durationTicks: ticks,
      })),
    )
  })
  return withNotes(
    draft,
    layer,
    doublesJoined([...notesOf(draft, layer).filter((n) => !inside(n)), ...written]),
  )
}

export const canRealizeChords = (state: EditorState): boolean =>
  state.layer !== 'chords' && chordedBars(state.draft, chosenBars(state)).length > 0
