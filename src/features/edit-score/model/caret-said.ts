import { draftPickup } from './bars'
import { notesAt, notesOf } from './notes'
import { valueOf } from './values'
import { type EditMode, type EditorState } from './state'
import {
  barAt,
  barsOf,
  chordAt,
  keyAt,
  meterAt,
  totalTicks,
  type DraftNote,
} from '@/entities/piece'
import {
  barTicks,
  shownBarNumber,
  type BarMarks,
  nameChords,
  printedChord,
  printedPitch,
  printedSymbol,
  TICKS_PER_BEAT,
  type Tick,
} from '@/shared/lib/music'
import type { Duration } from '@/shared/lib/notation'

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

const beatOf = (ticks: number) => String(Math.round((ticks / TICKS_PER_BEAT + 1) * 100) / 100)

const names = (notes: readonly DraftNote[], shift: number) =>
  notes.map((n) => printedPitch(n.midi, n.spelled, shift)).join(' ')

export function caretSaid({
  draft,
  caret,
  layer,
  chordNote = null,
  mode = 'replace',
  grace = false,
  shift = 0,
}: Pick<EditorState, 'draft' | 'caret' | 'layer'> &
  Partial<Pick<EditorState, 'chordNote' | 'mode' | 'grace'>> & {
    readonly shift?: number
  }): CaretSaid {
  const said = mode === 'replace' || layer === 'chords' ? {} : { mode }
  const place = placeSaid(draft, caret, layer, chordNote, shift)
  if (grace && place.kind === 'notes' && layer !== 'chords') {
    const graces = notesAt(draft, layer, caret).flatMap((n) => n.marks?.grace ?? [])
    if (graces.length > 0) {
      const what = graces.map((g) => printedPitch(g.midi, g.spelled, shift)).join(' ')
      return { kind: 'grace', bar: place.bar, beat: place.beat, what, ...said }
    }
  }
  return { ...place, ...said }
}

const numberFromPickup = (bars: readonly BarMarks[], index: number, pickup: boolean): number =>
  shownBarNumber(bars, index, pickup) ?? 0

export function barBeatOf(draft: EditorState['draft'], tick: Tick): Place {
  const { index, start, bar } = barAt(draft, tick)
  const pickup = draftPickup(draft)
  const from = pickup && index === 0 ? start + bar.ticks - barTicks(meterAt(draft, tick)) : start
  return {
    bar: numberFromPickup(
      barsOf(draft).map((placed) => placed.bar),
      index,
      pickup,
    ),
    beat: beatOf(tick - from),
  }
}

export function printedBarStart(draft: EditorState['draft'], printed: number): Tick | null {
  const bars = barsOf(draft)
  const marks = bars.map((placed) => placed.bar)
  const pickup = draftPickup(draft)
  return bars.find((_, index) => numberFromPickup(marks, index, pickup) === printed)?.start ?? null
}

function placeSaid(
  draft: EditorState['draft'],
  caret: Tick,
  layer: EditorState['layer'],
  chordNote: EditorState['chordNote'],
  shift: number,
): CaretPlace {
  if (caret >= totalTicks(draft)) return { kind: 'end' }
  const at = barBeatOf(draft, caret)
  if (layer === 'chords') {
    const chord = chordAt(draft, caret)
    return chord ? { kind: 'at', ...at, what: printedChord(chord) } : { kind: 'noChord', ...at }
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
            all.map((n) => n.midi).sort((a, b) => a - b),
            keyAt(draft, caret),
          )[0]
        : undefined
    const harmony = found ? { harmony: printedSymbol(found.symbol) } : {}
    return { kind: 'notes', ...at, what: names(notes, shift), value, ...harmony }
  }
  const held = notesOf(draft, layer).filter(
    (n) => n.startTick < caret && n.startTick + n.durationTicks > caret,
  )
  return held.length > 0
    ? { kind: 'held', ...at, what: names(held, shift) }
    : { kind: 'rest', ...at, what: '' }
}
