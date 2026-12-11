import { partsFromParams, partsParams } from '@/shared/lib'
import {
  buildChord,
  chordInversions,
  noteFromParam,
  noteParam,
  partsOf,
  pitchClass,
  pitchClassOf,
  qualityRootSpelling,
  spellScale,
  type ChordQuality,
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

export type NextWay = 'diatonic' | 'chromatic'

export interface NextChord {
  readonly step: ChordStep
  readonly numeral?: string
  readonly move?: Move
}

const QUALITIES: Readonly<Record<'major' | 'minor', Record<'triad' | 'seventh', ChordQuality[]>>> =
  {
    major: {
      triad: ['maj', 'min', 'min', 'maj', 'maj', 'min', 'dim'],
      seventh: ['maj7', 'm7', 'm7', 'maj7', 'd7', 'm7', 'hd'],
    },
    minor: {
      triad: ['min', 'dim', 'maj', 'min', 'maj', 'maj', 'maj'],
      seventh: ['m7', 'hd', 'maj7', 'm7', 'd7', 'maj7', 'd7'],
    },
  }
const NUMERALS: Readonly<Record<'major' | 'minor', Record<'triad' | 'seventh', string[]>>> = {
  major: {
    triad: ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'],
    seventh: ['Imaj7', 'ii7', 'iii7', 'IVmaj7', 'V7', 'vi7', 'viiø7'],
  },
  minor: {
    triad: ['i', 'ii°', 'III', 'iv', 'V', 'VI', 'VII'],
    seventh: ['i7', 'iiø7', 'IIImaj7', 'iv7', 'V7', 'VImaj7', 'VII7'],
  },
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
  const mode = key.minor ? 'minor' : 'major'
  const size = view.size >= 7 ? 'seventh' : 'triad'
  const scale = spellScale(key.tonic, key.minor ? 'natural' : 'major')
  const tonic = pitchClassOf(key.tonic)
  const degree = scale.findIndex(
    (tone) =>
      (pitchClassOf(tone.note) - tonic + 12) % 12 === (pitchClassOf(chosen.root) - tonic + 12) % 12,
  )
  const order = [...(LIKELY[mode][degree] ?? LIKELY[mode][0] ?? []), 0, 1, 2, 3, 4, 5, 6].filter(
    (each, i, all) => all.indexOf(each) === i && each !== degree,
  )
  return order
    .map((each): NextChord | null => {
      const tone = scale[each]
      const quality = QUALITIES[mode][size][each]
      if (!tone || !quality) return null
      return { step: stepFor(tone.note, quality), numeral: NUMERALS[mode][size][each] ?? '' }
    })
    .filter((each): each is NextChord => each !== null)
    .filter(fresh)
    .slice(0, OFFERED)
    .sort(
      (a, b) =>
        (NUMERALS[mode][size].indexOf(a.numeral ?? '') ?? 0) -
        (NUMERALS[mode][size].indexOf(b.numeral ?? '') ?? 0),
    )
    .map((each) => ({ ...each, step: nearest(view, each.step) }))
}
