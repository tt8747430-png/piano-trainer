import { partsFromParams, partsParams } from '@/shared/lib'
import {
  borrowedChords,
  buildChord,
  chordInversions,
  diatonicChords,
  noteFromParam,
  noteParam,
  partsOf,
  pitchClass,
  pitchClassOf,
  numeralText,
  qualityRootSpelling,
  type ChordQuality,
  type ChordSize,
  type DiatonicChord,
  type Key,
} from '@/shared/lib/music'
import {
  changedView,
  chordKeys,
  chordSteps,
  stepOf,
  type ChordStep,
  type ChordView,
} from './chord-view'

export const NEXT_WAYS = ['diatonic', 'borrowed', 'chromatic'] as const
export type NextWay = (typeof NEXT_WAYS)[number]

export interface NextChord {
  readonly step: ChordStep
  readonly numeral?: string
  readonly move?: Move
}

const LIKELY: Readonly<Record<'major' | 'minor', readonly (readonly number[])[]>> = {
  major: [[3, 4, 5, 1], [4, 6], [5, 3], [4, 0, 1], [0, 5], [3, 1, 4], [0]],
  minor: [
    [3, 4, 5, 6],
    [4, 0],
    [5, 3],
    [4, 0, 6],
    [0, 5],
    [3, 1, 4],
    [2, 0],
  ],
}
const MOVES = [1, -1, 2, -2, 3, -3] as const
type Move = (typeof MOVES)[number]
const OFFERED = 6

export function staffKey(view: ChordView): Key {
  const [first = stepOf(view)] = chordSteps(view)
  return { tonic: noteFromParam(first.root), minor: first.triad === 'min' || first.triad === 'dim' }
}

const sameChord = (step: ChordStep): string => {
  const { root, quality } = buildChord(noteFromParam(step.root), partsFromParams(step))
  return `${pitchClassOf(root)}:${quality ?? ''}`
}

function nearest(view: ChordView, step: ChordStep): ChordStep {
  const steps = chordSteps(view)
  const last = steps[steps.length - 1] ?? stepOf(view)
  const before = chordKeys(changedView(view, last))
  const { tones } = buildChord(noteFromParam(step.root), partsFromParams(step))
  const moved = (inversion: number) =>
    chordKeys(changedView(view, { ...step, inversion })).reduce(
      (sum, key) => sum + Math.min(...before.map((other) => Math.abs(other - key))),
      0,
    )
  const [best = 0] = [...chordInversions(tones)].sort((a, b) => moved(a) - moved(b))
  return { ...step, inversion: best }
}

const stepFor = (root: Parameters<typeof noteParam>[0], quality: ChordQuality): ChordStep => ({
  root: noteParam(root),
  ...partsParams(partsOf(quality)),
  inversion: 0,
})

export function nextChords(view: ChordView, way: NextWay): NextChord[] {
  const used = new Set(chordSteps(view).map(sameChord))
  const fresh = ({ step }: NextChord) => !used.has(sameChord(step))
  const chosen = buildChord(noteFromParam(view.root), partsFromParams(view))
  if (way === 'chromatic') {
    const quality = chosen.quality
    if (!quality) return []
    const from = pitchClassOf(chosen.root)
    return MOVES.map((move) => ({
      step: stepFor(qualityRootSpelling(pitchClass(from + move), quality), quality),
      move,
    }))
      .filter(fresh)
      .map((each) => ({ ...each, step: nearest(view, each.step) }))
  }
  const key = staffKey(view)
  const size: ChordSize = view.size >= 7 ? 'sevenths' : 'triads'
  const offer = (chord: DiatonicChord): NextChord => ({
    step: stepFor(chord.root, chord.quality),
    numeral: numeralText(chord.numeral),
  })
  if (way === 'borrowed')
    return borrowedChords(key, size)
      .map(offer)
      .filter(fresh)
      .map((each) => ({ ...each, step: nearest(view, each.step) }))
  const chords = diatonicChords(key, size)
  const mode = key.minor ? 'minor' : 'major'
  const degree =
    chords.find((chord) => pitchClassOf(chord.root) === pitchClassOf(chosen.root))?.degree ?? -1
  const likely = LIKELY[mode][degree] ?? LIKELY[mode][0] ?? []
  return [...likely, ...chords.map((chord) => chord.degree)]
    .filter((each, i, all) => all.indexOf(each) === i && each !== degree)
    .flatMap((each) => chords.filter((chord) => chord.degree === each))
    .map((chord) => ({ degree: chord.degree, next: offer(chord) }))
    .filter(({ next }) => fresh(next))
    .slice(0, OFFERED)
    .toSorted((a, b) => a.degree - b.degree)
    .map(({ next }) => ({ ...next, step: nearest(view, next.step) }))
}
