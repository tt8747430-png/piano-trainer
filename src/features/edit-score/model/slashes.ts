import {
  isCompound,
  keyScale,
  LETTERS,
  meterParts,
  midiOf,
  note,
  spellScale,
  TICKS_PER_BEAT,
  topLineStep,
  type Meter,
  type Tick,
} from '@/shared/lib/music'
import type { BarRange } from './bars'
import { clefAt } from './clefs'
import {
  type Draft,
  type DraftNote,
  type NoteLayer,
  barsOf,
  keyAt,
  sectionMeter,
} from '@/entities/piece'
import { notesOf, withNotes } from './notes'
import { chosenBars } from './form-edits'
import type { EditorState } from './state'

const beatTicks = (meter: Meter): Tick => {
  const unit = (TICKS_PER_BEAT * 4) / meterParts(meter).unit
  return isCompound(meter) ? unit * 3 : unit
}

function slashesIn(draft: Draft, layer: NoteLayer, index: number): DraftNote[] {
  const placed = barsOf(draft)[index]
  if (!placed) return []
  const step = topLineStep(clefAt(draft, index, layer)) - 4
  const letter = LETTERS[((step % 7) + 7) % 7] ?? 'B'
  const key = keyAt(draft, placed.start)
  const accidental =
    spellScale(key.tonic, keyScale(key)).find((tone) => tone.note.letter === letter)?.note
      .accidental ?? 0
  const spelled = note(letter, accidental)
  const midi = midiOf(spelled, Math.floor(step / 7))
  const beat = beatTicks(sectionMeter(draft, placed.section))
  const slashes: DraftNote[] = []
  for (let at = 0; at < placed.bar.ticks; at += beat)
    slashes.push({
      midi,
      spelled,
      startTick: placed.start + at,
      durationTicks: Math.min(beat, placed.bar.ticks - at),
      marks: { slash: 'beat' },
    })
  return slashes
}

const emptyBars = (draft: Draft, layer: NoteLayer, { from, to }: BarRange) => {
  const notes = notesOf(draft, layer)
  return barsOf(draft)
    .slice(from, to + 1)
    .filter(
      ({ start, bar }) =>
        !notes.some((n) => n.startTick >= start && n.startTick < start + bar.ticks),
    )
}

export function fillSlashes(draft: Draft, layer: NoteLayer, range: BarRange): Draft {
  const empty = emptyBars(draft, layer, range)
  if (empty.length === 0) return draft
  return withNotes(draft, layer, [
    ...notesOf(draft, layer),
    ...empty.flatMap(({ index }) => slashesIn(draft, layer, index)),
  ])
}

export const canFillSlashes = (state: EditorState): boolean =>
  state.layer !== 'chords' && emptyBars(state.draft, state.layer, chosenBars(state)).length > 0
