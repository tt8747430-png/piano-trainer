import fingeringRows from './data/fingerings.json'
import { isBlackKey } from './keyboard'
import { pitchClassOf, type SpelledNote } from './note'
import { OCTAVE } from './octave'
import { midi, type Midi } from './pitch'
import {
  isHeptatonic,
  isMode,
  relatedScale,
  SCALE_KINDS,
  scaleFingeringTable,
  scaleThumbOffBlack,
  scaleIntervals,
  spellScale,
  type ScaleKind,
} from './scale'

export type Finger = 1 | 2 | 3 | 4 | 5
export type Hand = 'rh' | 'lh'
export const EACH_HAND: readonly Hand[] = ['rh', 'lh']
export const HANDS = ['both', 'rh', 'lh'] as const
export type Hands = (typeof HANDS)[number]

export const FINGERS: readonly Finger[] = [1, 2, 3, 4, 5]

export const FINGERINGS = ['thumb', 'scale'] as const
export type Fingering = (typeof FINGERINGS)[number]

type FingeringTable = string

type Run = Readonly<Record<Hand, string>>

const RUNS: ReadonlyMap<FingeringTable, readonly Run[]> = new Map(
  Object.entries(fingeringRows).map(([table, runs]): [FingeringTable, readonly Run[]] => {
    if (runs.length !== 12)
      throw new Error(`Fingering table "${table}" needs a run on each of the 12 keys`)
    for (const run of runs)
      if (!/^[1-5]+$/.test(run.rh) || !/^[1-5]+$/.test(run.lh))
        throw new Error(
          `Fingering table "${table}": "${run.rh}" or "${run.lh}" is not a run of fingers`,
        )
    return [table, runs]
  }),
)

for (const kind of SCALE_KINDS) {
  const table = scaleFingeringTable(kind)
  if (table !== undefined && !RUNS.has(table))
    throw new Error(`Scale "${kind}": no fingering table "${table}"`)
}

function toFinger(n: number): Finger {
  const finger = FINGERS[n - 1]
  if (finger === undefined || finger !== n) throw new RangeError(`${n} is not a finger`)
  return finger
}

function tableRun(table: FingeringTable, root: SpelledNote, hand: Hand): Finger[] {
  const run = RUNS.get(table)?.[pitchClassOf(root)]
  if (!run) throw new RangeError(`The ${table} table has no fingering on ${pitchClassOf(root)}`)
  return [...run[hand]].map((digit) => toFinger(Number(digit)))
}

function tableFor(kind: ScaleKind, root: SpelledNote, hand: Hand): FingeringTable | undefined {
  const own = scaleFingeringTable(kind)
  const offBlack = scaleThumbOffBlack(kind)
  if (offBlack === undefined || own === undefined) return own
  const tones = spellScale(root, kind)
  const thumbOnBlack = tableRun(own, root, hand).some((finger, i) => {
    const tone = tones[i % tones.length]
    return finger === 1 && tone !== undefined && isBlackKey(midi(tone.pitchClass))
  })
  return thumbOnBlack ? offBlack : own
}

function continuing(run: readonly Finger[], hand: Hand): Finger[] {
  return Array.from({ length: run.length - 1 }, (_, degree) => continuingAt(run, hand, degree))
}

function continuingAt(run: readonly Finger[], hand: Hand, degree: number): Finger {
  const degrees = run.length - 1
  const thumbs = new Set(run.flatMap((finger, i) => (finger === 1 ? [i % degrees] : [])))
  for (let steps = 0; steps < degrees; steps++) {
    const at = hand === 'rh' ? degree - steps : degree + steps
    if (thumbs.has((at + degrees) % degrees)) return toFinger(steps + 1)
  }
  throw new RangeError('A fingering puts the thumb on no degree')
}

function continuingFingers(root: SpelledNote, kind: ScaleKind, hand: Hand): Finger[] {
  const own = tableFor(kind, root, hand)
  if (own) return continuing(tableRun(own, root, hand), hand)
  const parent = relatedScale(root, kind)
  if (parent?.relation !== 'parent') throw new RangeError(`${kind} has no fingering to carry`)
  const source = continuing(tableRun('major', parent.root, hand), hand)
  return source.map((_, degree) => source[(degree - parent.degree + 7) % 7] ?? 1)
}

function scaleFingering(
  root: SpelledNote,
  kind: ScaleKind,
  hand: Hand,
  start: number,
  octaves = 1,
): Finger[] {
  if (kind === 'chromatic') {
    const tones = spellScale(root, kind)
    const keys = Array.from({ length: tones.length * octaves + 1 }, (_, i) => {
      const at = start + i
      const tone = tones[at % tones.length]
      return midi(24 + pitchClassOf(root) + (tone?.semitones ?? 0) + 12 * Math.floor(at / 12))
    })
    return chromaticFingering(keys, hand)
  }
  const own = tableFor(kind, root, hand)
  if (own && start === 0) {
    const run = tableRun(own, root, hand)
    const firstThumb = run.indexOf(1, 1)
    const octave = run
      .slice(0, -1)
      .map((finger, degree) => (degree < firstThumb ? continuingAt(run, hand, degree) : finger))
    const turns = Array.from({ length: octaves - 1 }, () => octave)
    return [...run.slice(0, -1), ...turns.flat(), run.at(-1) ?? 1]
  }
  if (!isHeptatonic(kind))
    throw new RangeError(`${kind} is fingered as its scale from its tonic only`)
  const byDegree = continuingFingers(root, kind, hand)
  return Array.from({ length: 7 * octaves + 1 }, (_, i) => byDegree[(start + i) % 7] ?? 1)
}

function chromaticFingering(keys: readonly Midi[], hand: Hand): Finger[] {
  const white = (key: Midi | undefined) => key !== undefined && !isBlackKey(key)
  return keys.map((key, i) => {
    if (isBlackKey(key)) return 3
    const beside = hand === 'rh' ? keys[i - 1] : keys[i + 1]
    return white(beside) && Math.abs((beside ?? key) - key) === 1 ? 2 : 1
  })
}

const GROUP_RANK: Readonly<Record<number, number>> = { 3: 0, 4: 1, 2: 2, 5: 3 }

interface Grouped {
  readonly sizes: readonly number[]
  readonly blackThumbs: number
}

const cost = ({ sizes, blackThumbs }: Grouped): number[] => [
  blackThumbs,
  sizes.length,
  ...sizes.map((size) => GROUP_RANK[size] ?? 4),
]

function cheaper(a: readonly number[], b: readonly number[]): boolean {
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const difference = (a[i] ?? 0) - (b[i] ?? 0)
    if (difference !== 0) return difference < 0
  }
  return false
}

function fromTheThumb(keys: readonly Midi[]): Finger[] {
  const count = keys.length
  if (count === 1) return [1]
  const best: (Grouped | null)[] = Array.from({ length: count + 1 }, () => null)
  for (let at = count - 2; at >= 0; at--) {
    const left = count - at
    const key = keys[at]
    const black = at > 0 && key !== undefined && isBlackKey(key) ? 1 : 0
    for (let size = 2; size <= Math.min(5, left); size++) {
      const rest =
        size === left ? { sizes: [], blackThumbs: 0 } : size <= 4 ? best[at + size] : null
      if (!rest) continue
      const grouped = { sizes: [size, ...rest.sizes], blackThumbs: black + rest.blackThumbs }
      const current = best[at]
      if (!current || cheaper(cost(grouped), cost(current))) best[at] = grouped
    }
  }
  return (best[0]?.sizes ?? [count]).flatMap((size) => FINGERS.slice(0, size))
}

function thumbFingering(keys: readonly Midi[], hand: Hand): Finger[] {
  if (hand === 'rh') return fromTheThumb(keys)
  return fromTheThumb([...keys].reverse()).reverse()
}

const rightReach = (gap: number, span: number): Finger => (gap >= 5 || span >= 9 ? 4 : 3)

const leftReach = (key: Midi, below: number, above: number): Finger =>
  below >= 5 || (below === 4 && above < 5 && isBlackKey(key)) ? 3 : 4

export function arpeggioFingering(keys: readonly Midi[], hand: Hand): Finger[] {
  const pitches = [...new Set(keys.map((key) => key % 12))]
  const tones = pitches.length
  const bottom = keys[0]
  if (bottom === undefined) return []
  const whites = keys.slice(0, tones).filter((key) => !isBlackKey(key))
  const thumbKey =
    hand === 'rh' || isBlackKey(bottom) ? (hand === 'rh' ? whites[0] : whites.at(-1)) : bottom
  const thumbTone = (thumbKey ?? bottom) % 12
  const thumbs = keys.flatMap((key, i) => (key % 12 === thumbTone ? [i] : []))
  const first = thumbs[0] ?? 0
  const last = thumbs.at(-1) ?? 0
  const keyAt = (i: number): number =>
    keys[i] ?? (i < 0 ? (keys[i + tones] ?? bottom) - OCTAVE : (keys[i - tones] ?? bottom) + OCTAVE)
  const gap = (from: number, to: number) => keyAt(to) - keyAt(from)
  const fingerAt = (i: number): Finger => {
    const place =
      hand === 'rh'
        ? (i - first + tones) % tones
        : i > last
          ? (tones - ((i - last) % tones)) % tones
          : ((thumbs.find((thumb) => thumb >= i) ?? i) - i) % tones
    if (place === 0) {
      const outer = hand === 'rh' ? i === keys.length - 1 && i > 0 : i === 0 && keys.length > 1
      return outer ? 5 : 1
    }
    if (place === 1) return 2
    if (place === 3) return 4
    if (tones > 3) return 3
    return hand === 'rh'
      ? rightReach(gap(i - 1, i), gap(i - 2, i))
      : leftReach(keys[i] ?? bottom, gap(i - 1, i), gap(i, i + 1))
  }
  return keys.map((_, i) => fingerAt(i))
}

export const hasStandardFingering = (kind: ScaleKind): boolean =>
  scaleFingeringTable(kind) !== undefined || isMode(kind) || kind === 'chromatic'

export const ownFingering = (kind: ScaleKind, start: number): Fingering =>
  (scaleFingeringTable(kind) !== undefined && start === 0) || kind === 'chromatic'
    ? 'scale'
    : 'thumb'

export const fingeringsOf = (kind: ScaleKind, start: number): readonly Fingering[] =>
  isHeptatonic(kind) && hasStandardFingering(kind) ? FINGERINGS : [ownFingering(kind, start)]

export function runFingering(
  root: SpelledNote,
  kind: ScaleKind,
  start: number,
  keys: readonly Midi[],
  hand: Hand,
  fingering: Fingering,
): Finger[] {
  if (fingering === 'thumb') return thumbFingering(keys, hand)
  const fingers = scaleFingering(
    root,
    kind,
    hand,
    start,
    (keys.length - 1) / scaleIntervals(kind).length,
  )
  return turnsAtThumb(fingers, hand) ? fingers : thumbFingering(keys, hand)
}

function follows(after: Finger, before: Finger, hand: Hand): boolean {
  if (hand === 'rh') return after > before || (after === 1 && before > 1 && before < 5)
  return after < before || (before === 1 && after > 1 && after < 5)
}

function turnsAtThumb(fingers: readonly Finger[], hand: Hand): boolean {
  return fingers.every((after, i) => {
    const before = fingers[i - 1]
    return before === undefined || follows(after, before, hand)
  })
}

export function turnFinger(
  runs: readonly (readonly Finger[])[],
  hand: Hand,
  at: 'top' | 'bottom',
): Finger {
  const top = at === 'top'
  const own = runs.flatMap((run) => run.at(top ? -1 : 0) ?? [])
  const outer: Finger = (hand === 'rh') === top ? 5 : 1
  const fits = (finger: Finger) =>
    runs.every((run) => {
      const beside = run.at(top ? -2 : 1)
      if (beside === undefined) return true
      return top ? follows(finger, beside, hand) : follows(beside, finger, hand)
    })
  return own.find(fits) ?? outer
}
