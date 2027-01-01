import { hundredths } from '@/shared/lib'
import type { PlacedNote } from '@piano/music/arrangement'
import { barNumber } from './bar-marks'
import { draftPickup } from './bars'
import { spellNotesAcross } from './chosen'
import { notesAt, notesOf } from './notes'
import { valueOf } from './values'
import { type EditMode, type EditorState } from './state'
import { CONCERT_PITCH, type WrittenPitch } from './written-pitch'
import { barAt, barsOf, chordAt, keyAt, meterAt, totalTicks } from '@/entities/piece'
import {
  barTicks,
  nameChords,
  printedChord,
  printedSymbol,
  TICKS_PER_BEAT,
  type PitchNamer,
  type Tick,
} from '@piano/music'
import type { Duration } from '@piano/music/notation'

interface Place {
  readonly bar: number
  readonly beat: string
}

type CaretPlace =
  | { readonly kind: 'end' }
  | (Place & {
      readonly kind: 'notes'
      readonly what: string
      readonly value: Duration | null
      readonly harmony?: string
    })
  | (Place & { readonly kind: 'at' | 'held' | 'rest' | 'grace'; readonly what: string })
  | (Place & { readonly kind: 'noChord' })

type CaretSaid = CaretPlace & { readonly mode?: Exclude<EditMode, 'replace'> }

const beatOf = (ticks: number) => String(hundredths(ticks / TICKS_PER_BEAT + 1))

const names = (
  notes: readonly Pick<PlacedNote, 'midi' | 'spelled'>[],
  nameOf: PitchNamer,
  written: WrittenPitch,
) =>
  notes
    .map(written.noteOf)
    .map((n) => nameOf(n.midi, n.spelled))
    .join(' ')

export function caretSaid({
  draft,
  caret,
  layer,
  chordNote = null,
  mode = 'replace',
  grace = false,
  nameOf,
  written = CONCERT_PITCH,
}: Pick<EditorState, 'draft' | 'caret' | 'layer'> &
  Partial<Pick<EditorState, 'chordNote' | 'mode' | 'grace'>> & {
    readonly nameOf: PitchNamer
    readonly written?: WrittenPitch
  }): CaretSaid {
  const said = mode === 'replace' || layer === 'chords' ? {} : { mode }
  const place = placeSaid(draft, caret, layer, chordNote, nameOf, written)
  if (grace && place.kind === 'notes' && layer !== 'chords') {
    const graces = notesAt(draft, layer, caret).flatMap((n) => n.marks?.grace ?? [])
    if (graces.length > 0) {
      const what = names(graces, nameOf, written)
      return { kind: 'grace', bar: place.bar, beat: place.beat, what, ...said }
    }
  }
  return { ...place, ...said }
}

export function barBeatOf(draft: EditorState['draft'], tick: Tick): Place {
  const { index, start, bar } = barAt(draft, tick)
  const pickup = draftPickup(draft)
  const from = pickup && index === 0 ? start + bar.ticks - barTicks(meterAt(draft, tick)) : start
  return {
    bar: barNumber(draft, index),
    beat: beatOf(tick - from),
  }
}

export interface ChosenRange {
  readonly from: Place
  readonly to: Place
  readonly count: number
}

export function chosenRange(state: EditorState): ChosenRange | null {
  if (!state.selection) return null
  const notes = spellNotesAcross(state)
  const ticks = notes.map((note) => note.startTick)
  const first = Math.min(...ticks)
  const last = Math.max(...ticks)
  if (notes.length === 0 || first === last) return null
  return {
    from: barBeatOf(state.draft, first),
    to: barBeatOf(state.draft, last),
    count: notes.length,
  }
}

export function printedBarStart(draft: EditorState['draft'], printed: number): Tick | null {
  const bars = barsOf(draft)
  return bars.find((_, index) => barNumber(draft, index) === printed)?.start ?? null
}

function placeSaid(
  draft: EditorState['draft'],
  caret: Tick,
  layer: EditorState['layer'],
  chordNote: EditorState['chordNote'],
  nameOf: PitchNamer,
  written: WrittenPitch,
): CaretPlace {
  if (caret >= totalTicks(draft)) return { kind: 'end' }
  const at = barBeatOf(draft, caret)
  if (layer === 'chords') {
    const chord = chordAt(draft, caret)
    return chord
      ? { kind: 'at', ...at, what: printedChord(written.chordOf(chord)) }
      : { kind: 'noChord', ...at }
  }
  const all = notesAt(draft, layer, caret)
  const one = all.filter((n) => n.midi === chordNote)
  const notes = one.length > 0 ? one : all
  const [first] = notes
  if (first) {
    const same = notes.every((n) => n.durationTicks === first.durationTicks)
    const value = same ? valueOf(first.durationTicks, draft.meter) : null
    const found =
      notes === all
        ? nameChords(
            all.map((n) => written.noteOf(n).midi).sort((a, b) => a - b),
            written.keyOf(keyAt(draft, caret)),
          )[0]
        : undefined
    const harmony = found ? { harmony: printedSymbol(found.symbol) } : {}
    return { kind: 'notes', ...at, what: names(notes, nameOf, written), value, ...harmony }
  }
  const held = notesOf(draft, layer).filter(
    (n) => n.startTick < caret && n.startTick + n.durationTicks > caret,
  )
  return held.length > 0
    ? { kind: 'held', ...at, what: names(held, nameOf, written) }
    : { kind: 'rest', ...at, what: '' }
}
