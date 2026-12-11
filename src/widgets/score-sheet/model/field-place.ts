import type { Midi, Tick } from '@/shared/lib/music'
import type { StaffId } from '@/shared/lib/notation'
import {
  leftAt,
  spaceOf,
  VERSE,
  xAtTick,
  type Lyric,
  type PrintedChord,
  type ScoreLayout,
} from '@/shared/ui/score'
import { nearestPlace } from './nearest'

export type SheetField =
  | { readonly kind: 'chord' }
  | { readonly kind: 'lyrics'; readonly verse: number }
  | { readonly kind: 'fingering' }
  | { readonly kind: 'text' }
  | { readonly kind: 'figures' }
  | { readonly kind: 'dynamic' }
  | { readonly kind: 'tempo' }
  | { readonly kind: 'key' }
  | { readonly kind: 'time' }
  | { readonly kind: 'section' }
  | { readonly kind: 'interval' }
  | { readonly kind: 'moveBy' }
  | { readonly kind: 'bars' }
  | { readonly kind: 'holds' }
  | { readonly kind: 'clef' }
  | { readonly kind: 'repeats' }
  | { readonly kind: 'ornaments' }
  | { readonly kind: 'techniques' }
  | { readonly kind: 'tuplet' }

export interface FieldBox {
  readonly left: number
  readonly top: number
  readonly width: number
  readonly height: number
}

const EMPTY_PLACE = 24

export function chordFieldBox(
  layout: Pick<ScoreLayout, 'measures' | 'onsets'>,
  printed: readonly PrintedChord[],
  tick: Tick,
  row: number,
): FieldBox {
  const there = printed.find((chord) => chord.startTick === tick)
  return {
    left: there ? there.x : xAtTick(layout, tick),
    top: -row,
    width: there ? there.width : EMPTY_PLACE,
    height: row,
  }
}

export function chordRowTick(
  printed: readonly PrintedChord[],
  places: readonly Tick[],
  x: number,
  xOf: (tick: Tick) => number,
): Tick | undefined {
  const on = printed.find((chord) => x >= chord.x && x <= chord.x + chord.width)
  return on ? on.startTick : nearestPlace(places, x, xOf)
}

const FIRST_VERSE = 1.1

type Sung = Pick<ScoreLayout, 'measures' | 'onsets' | 'staves' | 'heads' | 'rests' | 'syllables'>

export function lyricsFieldBox(layout: Sung, staff: StaffId, tick: Tick, verse: number): FieldBox {
  const sung = (layout.syllables ?? []).filter((each) => each.staff === staff)
  const there = sung.find((each) => each.tick === tick && each.verse === verse)
  if (there)
    return {
      left: there.left,
      top: there.top,
      width: there.right - there.left,
      height: there.bottom - there.top,
    }
  const space = spaceOf(layout)
  const step = (VERSE * space) / 10
  const near = sung.toSorted((a, b) => Math.abs(a.verse - verse) - Math.abs(b.verse - verse))[0]
  const top = near
    ? near.top + (verse - near.verse) * step
    : (layout.staves[staff]?.bottom ?? 0) + FIRST_VERSE * space + verse * step
  return {
    left: leftAt(layout, tick, [staff]),
    top,
    width: EMPTY_PLACE,
    height: near ? near.bottom - near.top : step,
  }
}

export function fingeringFieldBox(
  layout: Pick<ScoreLayout, 'measures' | 'onsets' | 'staves' | 'heads' | 'rests' | 'columns'>,
  staff: StaffId,
  tick: Tick,
  midi?: Midi,
): FieldBox {
  const at = (drawn: { readonly staff: StaffId; readonly tick: Tick }) =>
    drawn.staff === staff && drawn.tick === tick
  const box =
    (midi === undefined
      ? undefined
      : (layout.heads ?? []).find((head) => at(head) && head.midi === midi)) ??
    (layout.columns ?? []).find(at)
  if (box)
    return {
      left: box.left,
      top: box.top,
      width: box.right - box.left,
      height: box.bottom - box.top,
    }
  const lines = layout.staves[staff] ?? { top: 0, bottom: 0 }
  return {
    left: leftAt(layout, tick, [staff]),
    top: lines.top,
    width: EMPTY_PLACE,
    height: lines.bottom - lines.top,
  }
}

const SYLLABLE_GRAB = 0.3

export function syllableBox(layout: Pick<ScoreLayout, 'staves'>, syllable: Lyric): FieldBox {
  const grab = SYLLABLE_GRAB * spaceOf(layout)
  return {
    left: syllable.left - grab,
    top: syllable.top - grab,
    width: syllable.right - syllable.left + 2 * grab,
    height: syllable.bottom - syllable.top + 2 * grab,
  }
}
