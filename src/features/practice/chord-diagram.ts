import type { ChosenInversions } from '@/entities/diagram-inversion'
import type { Performance, PerformedChord } from '@/shared/lib/arrangement'
import {
  chordSymbol,
  isInversion,
  lowestFirst,
  midi,
  pitchClass,
  pitchClassOf,
  spellChord,
  spellInKey,
  TWO_HANDS_FROM,
  type Chord,
  type Inversion,
  type Key,
  type KeyRange,
  type Midi,
  type PitchClass,
  type SpelledNote,
} from '@/shared/lib/music'

export const DIAGRAM_KEYS: KeyRange = { from: midi(53), to: midi(71) }

const FOLD_FROM = DIAGRAM_KEYS.from

const NONE_CHOSEN: ChosenInversions = {}

export type DiagramInversions =
  | {
      readonly kind: 'free'
      readonly notes: number
      readonly drawn: Inversion
      readonly folded: Inversion
      readonly fitting: readonly Inversion[]
    }
  | {
      readonly kind: 'slash' | 'large'
      readonly notes: number
    }

export interface DiagramChord {
  readonly chord: number
  readonly symbol: string
  readonly keys: readonly Midi[]
  readonly ring: Midi | null
  readonly notes: readonly SpelledNote[]
  readonly pitchClasses: readonly PitchClass[]
  readonly inversions: DiagramInversions
}

const foldedKey = (pc: PitchClass): Midi => midi(FOLD_FROM + pitchClass(pc - FOLD_FROM))

const closeOver = (from: Midi, base: PitchClass, tones: readonly PitchClass[]): Midi[] =>
  tones.map((tone) => midi(from + pitchClass(tone - base)))

const fits = (keys: readonly Midi[]): boolean => keys.every((key) => key <= DIAGRAM_KEYS.to)

const inversionsOf = (tones: readonly PitchClass[]) =>
  tones.flatMap((bass, inversion) =>
    isInversion(inversion)
      ? [{ inversion, keys: lowestFirst(closeOver(foldedKey(bass), bass, tones)) }]
      : [],
  )

type Drawn = Pick<PerformedChord, 'symbol' | 'tones' | 'bass'>

interface Placed {
  readonly keys: Midi[]
  readonly ring: Midi | null
  readonly inversions: DiagramInversions
}

function overBass(tones: readonly PitchClass[], bass: PitchClass): Omit<Placed, 'inversions'> {
  const key = foldedKey(bass)
  const over = lowestFirst([key, ...closeOver(key, bass, tones)])
  if (fits(over)) return { keys: over, ring: tones.includes(bass) ? null : key }
  return { keys: lowestFirst([key, ...tones.map(foldedKey)]), ring: key }
}

function placed(performed: Drawn, chosen: Inversion | undefined): Placed {
  const tones = performed.tones.map((tone) => tone.pitchClass)
  const notes = tones.length
  if (performed.bass) {
    return {
      ...overBass(tones, pitchClassOf(performed.bass)),
      inversions: { kind: 'slash', notes },
    }
  }
  const keys = lowestFirst(tones.map(foldedKey))
  if (notes >= TWO_HANDS_FROM) {
    const [root] = tones
    const [lowest, ...rest] = keys
    const up = root !== undefined && lowest !== undefined && lowest === foldedKey(root)
    const drawn = up ? [...rest, midi(lowest + 12)] : keys
    return { keys: drawn, ring: null, inversions: { kind: 'large', notes } }
  }
  const turned = inversionsOf(tones)
  const fitting = turned.filter((each) => fits(each.keys)).map(({ inversion }) => inversion)
  const folded = turned.find((each) => each.keys[0] === keys[0])?.inversion ?? 0
  const drawn = chosen !== undefined && fitting.includes(chosen) ? chosen : folded
  return {
    keys: turned.find(({ inversion }) => inversion === drawn)?.keys ?? keys,
    ring: null,
    inversions: { kind: 'free', notes, drawn, folded, fitting },
  }
}

const spelledIn = (drawn: Drawn, key: Midi, musicKey: Key): SpelledNote =>
  drawn.tones.find((tone) => tone.pitchClass === pitchClass(key))?.note ??
  (drawn.bass && pitchClassOf(drawn.bass) === pitchClass(key)
    ? drawn.bass
    : spellInKey(pitchClass(key), musicKey))

function diagramOf(
  drawn: Drawn,
  chord: number,
  musicKey: Key,
  chosen: Inversion | undefined,
): DiagramChord {
  const { keys, ring, inversions } = placed(drawn, chosen)
  const tones = drawn.tones.map((tone) => tone.pitchClass)
  const bass = drawn.bass ? pitchClassOf(drawn.bass) : undefined
  return {
    chord,
    symbol: drawn.symbol,
    keys,
    ring,
    notes: keys.map((key) => spelledIn(drawn, key, musicKey)),
    pitchClasses: bass === undefined || tones.includes(bass) ? tones : [...tones, bass],
    inversions,
  }
}

export function diagramChord(
  performance: Performance,
  chord: number,
  chosen: ChosenInversions = NONE_CHOSEN,
): DiagramChord | null {
  const performed = performance.chords[chord]
  return performed ? diagramOf(performed, chord, performance.key, chosen[performed.symbol]) : null
}

export const chordDiagram = (chord: Chord, musicKey: Key, at: number): DiagramChord =>
  diagramOf(
    {
      symbol: chordSymbol(chord),
      tones: spellChord(chord.root, chord.quality),
      ...(chord.bass ? { bass: chord.bass } : {}),
    },
    at,
    musicKey,
    undefined,
  )

export function chordSummary(
  performance: Performance,
  chosen: ChosenInversions = NONE_CHOSEN,
): DiagramChord[] {
  const seen = new Set<string>()
  return performance.chords.flatMap((performed, chord) => {
    if (seen.has(performed.symbol)) return []
    seen.add(performed.symbol)
    return diagramChord(performance, chord, chosen) ?? []
  })
}
