import { nameChords, type FoundChord } from './chord-finder'
import { tonicSpelling } from './key'
import { pitchClassOf, type SpelledNote } from './note'
import { midi, pitchClass, type Midi, type PitchClass } from './pitch'
import { spellInKey } from './scale'
import { roleAbove, type ChordRole } from './tone'
import { lowestFirst, voicingKind, type VoicingKind } from './voicing-kind'

export interface Shape {
  readonly keys: readonly Midi[]
  readonly root: PitchClass
}

export const DRILL_WAYS = ['fifths', 'chromatic'] as const
export type DrillWay = (typeof DRILL_WAYS)[number]

type ShapeKind = VoicingKind | 'rootless'

export interface ShapeName {
  readonly suffix: string
  readonly kind: ShapeKind | undefined
}

export interface ShapeNote {
  readonly key: Midi
  readonly note: SpelledNote
  readonly role: ChordRole
}

const KEYS = 12
const FOURTH = 5
const TRITONE = 6
const FEWEST_KEYS = 2

export const isDrillWay = (value: unknown): value is DrillWay =>
  DRILL_WAYS.some((way) => way === value)

export const canKeep = (keys: readonly Midi[]): boolean => new Set(keys).size >= FEWEST_KEYS

export function likelyRoot(keys: readonly Midi[]): PitchClass {
  const found = nameChords(keys)[0]
  return found ? pitchClassOf(found.chord.root) : pitchClass(Math.min(...keys))
}

const withRoot = (shape: Shape): Midi[] => {
  if (shape.keys.some((key) => pitchClass(key) === shape.root)) return [...shape.keys]
  const low = Math.min(...shape.keys)
  const below = low - pitchClass(low - shape.root)
  return [midi(below < 0 ? below + KEYS : below), ...shape.keys]
}

export function shapeChord(shape: Shape): FoundChord | undefined {
  if (shape.keys.length === 0) return undefined
  return nameChords(withRoot(shape)).find((found) => pitchClassOf(found.chord.root) === shape.root)
}

export function shapeName(shape: Shape): ShapeName | undefined {
  const keys = lowestFirst(shape.keys)
  const found = shapeChord({ keys, root: shape.root })
  const rootless = !keys.some((key) => pitchClass(key) === shape.root)
  const kind = rootless ? 'rootless' : voicingKind(keys, found)
  if (!found && !kind) return undefined
  return { suffix: found?.chord.suffix ?? '', kind }
}

export const nameSymbol = (suffix: string): string =>
  /^m(?!aj)/.test(suffix) ? suffix : suffix.charAt(0).toUpperCase() + suffix.slice(1)

export function shapeRoot(shape: Shape): SpelledNote {
  return shapeChord(shape)?.chord.root ?? tonicSpelling(shape.root, false)
}

export function shapeNotes(shape: Shape): ShapeNote[] {
  const found = shapeChord(shape)
  const home = { tonic: shapeRoot(shape), minor: false }
  return lowestFirst(shape.keys).map((key) => {
    const tone = found?.chord.tones.find((each) => each.pitchClass === pitchClass(key))
    if (tone) return { key, note: tone.note, role: tone.role }
    const note = spellInKey(pitchClass(key), home)
    return { key, note, role: roleAbove(home.tonic, note) }
  })
}

export const transposeShape = (shape: Shape, semitones: number): Shape => ({
  keys: shape.keys.map((key) => midi(key + semitones)),
  root: pitchClass(shape.root + semitones),
})

const nearest = (semitones: number): number => {
  const up = pitchClass(semitones)
  return up > TRITONE ? up - KEYS : up
}

export function drillShapes(shape: Shape, way: DrillWay): Shape[] {
  const step = way === 'fifths' ? FOURTH : 1
  return Array.from({ length: KEYS }, (_, at) => transposeShape(shape, nearest(at * step)))
}

const shapeKey = (shape: Shape): string => {
  const keys = lowestFirst(shape.keys)
  const low = keys[0] ?? 0
  return `${keys.map((key) => key - low).join(' ')}|${pitchClass(shape.root - low)}`
}

export const sameShape = (a: Shape, b: Shape): boolean => shapeKey(a) === shapeKey(b)
