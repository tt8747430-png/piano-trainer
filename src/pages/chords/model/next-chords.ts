import { partsFromParams, partsParams } from '@/shared/lib'
import {
  borrowedChords,
  buildChord,
  chordInversions,
  diatonicChords,
  kindOfParts,
  likelyAfter,
  noteFromParam,
  noteParam,
  partsOf,
  pitchClass,
  pitchClassOf,
  numeralText,
  qualityRootSpelling,
  sameSounding,
  type ChordQuality,
  type ChordSize,
  type DiatonicChord,
  type Key,
} from '@piano/music'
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

const MOVES = [1, -1, 2, -2, 3, -3] as const
type Move = (typeof MOVES)[number]
const OFFERED = 6

export function staffKey(view: ChordView): Key {
  const [first = stepOf(view)] = chordSteps(view)
  return { tonic: noteFromParam(first.root), minor: first.triad === 'min' || first.triad === 'dim' }
}

const chordOf = (step: ChordStep) => {
  const parts = partsFromParams(step)
  return { root: buildChord(noteFromParam(step.root), parts).root, quality: kindOfParts(parts) }
}

function nearest(view: ChordView, step: ChordStep, editing: number | null): ChordStep {
  const steps = chordSteps(view)
  const previous = steps[Math.max(0, (editing ?? steps.length) - 1)] ?? stepOf(view)
  const before = chordKeys(changedView(view, previous))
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

export function nextChords(view: ChordView, way: NextWay, editing: number | null): NextChord[] {
  const used = chordSteps(view).map(chordOf)
  const fresh = ({ step }: NextChord) => !used.some((chord) => sameSounding(chord, chordOf(step)))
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
      .map((each) => ({ ...each, step: nearest(view, each.step, editing) }))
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
      .map((each) => ({ ...each, step: nearest(view, each.step, editing) }))
  const chords = diatonicChords(key, size)
  const degree =
    chords.find((chord) => pitchClassOf(chord.root) === pitchClassOf(chosen.root))?.degree ?? -1
  return [...likelyAfter(key, degree), ...chords.map((chord) => chord.degree)]
    .filter((each, i, all) => all.indexOf(each) === i && each !== degree)
    .flatMap((each) => chords.filter((chord) => chord.degree === each))
    .map((chord) => ({ degree: chord.degree, next: offer(chord) }))
    .filter(({ next }) => fresh(next))
    .slice(0, OFFERED)
    .toSorted((a, b) => a.degree - b.degree)
    .map(({ next }) => ({ ...next, step: nearest(view, next.step, editing) }))
}
