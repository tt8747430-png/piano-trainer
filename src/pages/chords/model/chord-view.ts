import {
  buildChord,
  fitChordInversion,
  fitParts,
  midi,
  sizesOf,
  noteFromParam,
  placeChord,
  placedFingering,
  TWO_HANDS_FROM_TONES,
  voiceChord,
  voicingBar,
  type ChordFingers,
  type Voicing,
  type BuiltChord,
  type Midi,
  type KeyParam,
  type NoteParam,
  type PlacedChord,
  type Triad,
  voicingTakesInversion,
  writtenSymbol,
} from '@piano/music'
import { type PartsParams, partsFromParams, partsParams } from '@/shared/lib'
import type { PerformanceNote } from '@piano/music/arrangement'

export interface ChordView extends PartsParams {
  readonly root: NoteParam
  readonly voicing: Voicing
  readonly inversion: number
  readonly hands: 'rh' | 'lh' | 'both'
  readonly key?: KeyParam | undefined
  readonly chords?: readonly ChordStep[] | undefined
  readonly at?: number | undefined
}

export interface ChordStep extends PartsParams {
  readonly root: NoteParam
  readonly inversion: number
}

export const MOST_CHORDS = 8

export const stepOf = ({
  root,
  triad,
  size,
  seventh,
  colour,
  inversion,
}: ChordView): ChordStep => ({
  root,
  triad,
  size,
  seventh,
  colour,
  inversion,
})

export function chordSteps(view: ChordView): ChordStep[] {
  const at = view.at ?? 0
  return view.chords && view.chords.length > 1
    ? view.chords.map((step, i) => (i === at ? stepOf(view) : step))
    : [stepOf(view)]
}

const stepView = (view: ChordView, step: ChordStep): ChordView => changedView(view, step)

export const chordViews = (view: ChordView): ChordView[] =>
  chordSteps(view).map((step, i) => (i === (view.at ?? 0) ? view : stepView(view, step)))

function withSteps(view: ChordView, steps: readonly ChordStep[], at: number): ChordView {
  const step = steps[at] ?? stepOf(view)
  const chosen = stepView(view, step)
  return steps.length > 1
    ? { ...chosen, chords: steps.map((each, i) => (i === at ? stepOf(chosen) : each)), at }
    : { ...chosen, chords: undefined, at: undefined }
}

export const choseChord = (view: ChordView, at: number): ChordView =>
  withSteps(view, chordSteps(view), at)

export function addedChord(view: ChordView, step: ChordStep): ChordView {
  const steps = chordSteps(view)
  if (steps.length >= MOST_CHORDS) return view
  return withSteps(view, [...steps, step], steps.length)
}

export const changedChord = (view: ChordView, at: number, step: ChordStep): ChordView =>
  withSteps(
    view,
    chordSteps(view).map((each, i) => (i === at ? step : each)),
    at,
  )

export function removedChord(view: ChordView, at: number): ChordView {
  const steps = chordSteps(view)
  if (steps.length < 2) return view
  return withSteps(
    view,
    steps.filter((_, i) => i !== at),
    Math.max(0, at - 1),
  )
}

export const takesTwoHands = (notes: number): boolean => notes >= TWO_HANDS_FROM_TONES

export function viewChord(view: ChordView): {
  chord: BuiltChord
  placed: PlacedChord
  fingers: ChordFingers
  symbol: string
} {
  const chord = buildChord(noteFromParam(view.root), partsFromParams(view))
  const close =
    view.voicing === 'close'
      ? placeChord(chord.tones, {
          inversion: view.inversion,
          bothHands: view.hands === 'both' || takesTwoHands(chord.tones.length),
        })
      : voiceChord(chord.tones, view.voicing, view.inversion)
  const placed =
    view.voicing === 'close' && view.hands === 'lh' && close.lh.length === 0
      ? { ...close, lh: close.rh.map((key) => ({ ...key, midi: midi(key.midi - 12) })), rh: [] }
      : close
  const lowest = [...placed.lh, ...placed.rh][0]?.tone
  const turned = voicingTakesInversion(view.voicing) && lowest?.role !== 'root'
  return {
    chord,
    placed,
    fingers: placedFingering(placed),
    symbol: writtenSymbol(chord, turned ? lowest?.note : undefined),
  }
}

export function chordKeys(view: ChordView): Midi[] {
  const { placed } = viewChord(view)
  return [...placed.lh, ...placed.rh].map((key) => key.midi)
}

const isSuspended = (triad: Triad): triad is 'sus2' | 'sus4' => triad === 'sus2' || triad === 'sus4'

export function changedView(view: ChordView, change: Partial<ChordView>): ChordView {
  const asked = { ...view, ...change }
  const next =
    change.size !== undefined &&
    isSuspended(asked.triad) &&
    !sizesOf(asked.triad).includes(asked.size)
      ? { ...asked, triad: 'maj' as const }
      : asked
  const parts = fitParts(partsFromParams(next))
  const { tones } = buildChord(noteFromParam(next.root), parts)
  return {
    ...next,
    ...partsParams(parts),
    voicing: voicingBar(tones, next.voicing) ? 'close' : next.voicing,
    inversion: fitChordInversion(next.inversion, tones),
  }
}

const HELD_TICKS = 1_000_000

export function chordPerformance(view: ChordView): PerformanceNote[] {
  const { placed, fingers } = viewChord(view)
  return (['lh', 'rh'] as const).flatMap((side) =>
    placed[side].map((key, at) => {
      const finger = fingers[side][at]
      return {
        midi: key.midi,
        spelled: key.tone.note,
        hand: side,
        startTick: 0,
        durationTicks: HELD_TICKS,
        velocity: 80,
        ...(finger === undefined ? {} : { finger }),
      }
    }),
  )
}
