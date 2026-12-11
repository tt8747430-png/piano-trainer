import { isBlackKey } from './keyboard'
import { pitchClassOf, type SpelledNote } from './note'
import { midi, type Midi } from './pitch'
import {
  isHeptatonic,
  isMode,
  relatedScale,
  scaleIntervals,
  spellScale,
  type ScaleKind,
} from './scale'

export type Finger = 1 | 2 | 3 | 4 | 5
export type Hand = 'rh' | 'lh'

export const FINGERS: readonly Finger[] = [1, 2, 3, 4, 5]

export const FINGERINGS = ['thumb', 'scale'] as const
export type Fingering = (typeof FINGERINGS)[number]

type FingeringTable = 'major' | 'natural' | 'pent' | 'blues'

const OWN_TABLE: Readonly<Partial<Record<ScaleKind, FingeringTable>>> = {
  major: 'major',
  natural: 'natural',
  harmonic: 'natural',
  melodic: 'natural',
  harmonicMajor: 'major',
  pent: 'pent',
  blues: 'blues',
}

type Run = Readonly<Record<Hand, string>>
const fingers = (rh: string, lh: string): Run => ({ rh, lh })
const C_SHAPE = fingers('12312345', '54321321')

const RUNS: Readonly<Record<FingeringTable, Readonly<Partial<Record<number, Run>>>>> = {
  major: {
    0: C_SHAPE,
    1: fingers('23123412', '32143213'),
    2: C_SHAPE,
    3: fingers('31234123', '32143213'),
    4: C_SHAPE,
    5: fingers('12341234', '54321321'),
    6: fingers('23412312', '43213214'),
    7: C_SHAPE,
    8: fingers('34123123', '32143213'),
    9: C_SHAPE,
    10: fingers('41231234', '32143213'),
    11: fingers('12312345', '43214321'),
  },
  natural: {
    0: C_SHAPE,
    1: fingers('34123123', '32143213'),
    2: C_SHAPE,
    3: fingers('31234123', '21432132'),
    4: C_SHAPE,
    5: fingers('12341234', '54321321'),
    6: fingers('34123123', '43213214'),
    7: C_SHAPE,
    8: fingers('34123123', '32132143'),
    9: C_SHAPE,
    10: fingers('41231234', '21321432'),
    11: fingers('12312345', '43214321'),
  },
  pent: {
    0: fingers('123123', '321213'),
    1: fingers('231234', '321321'),
    2: fingers('123123', '432121'),
    3: fingers('123123', '432121'),
    4: fingers('123123', '432121'),
    5: fingers('123123', '321213'),
    6: fingers('123123', '432121'),
    7: fingers('123123', '321213'),
    8: fingers('231212', '321321'),
    9: fingers('123123', '432121'),
    10: fingers('212123', '321213'),
    11: fingers('123123', '321321'),
  },
  blues: {
    0: fingers('1234123', '4214321'),
    1: fingers('2123412', '2143212'),
    2: fingers('1234123', '4214321'),
    3: fingers('1231234', '4321321'),
    4: fingers('1234123', '4214321'),
    5: fingers('1231234', '4321321'),
    6: fingers('2123412', '4321214'),
    7: fingers('1234123', '4214321'),
    8: fingers('1231234', '4321432'),
    9: fingers('1234123', '4214321'),
    10: fingers('1231234', '4321321'),
    11: fingers('1231234', '5321321'),
  },
}

function toFinger(n: number): Finger {
  const finger = FINGERS[n - 1]
  if (finger === undefined || finger !== n) throw new RangeError(`${n} is not a finger`)
  return finger
}

function tableRun(table: FingeringTable, root: SpelledNote, hand: Hand): Finger[] {
  const run = RUNS[table][pitchClassOf(root)]
  if (!run) throw new RangeError(`The ${table} table has no fingering on ${pitchClassOf(root)}`)
  return [...run[hand]].map((digit) => toFinger(Number(digit)))
}

function tableFor(kind: ScaleKind, root: SpelledNote, hand: Hand): FingeringTable | undefined {
  const own = OWN_TABLE[kind]
  if (kind !== 'melodic' || own === undefined) return own
  const tones = spellScale(root, kind)
  const thumbOnBlack = tableRun(own, root, hand).some((finger, i) => {
    const tone = tones[i % tones.length]
    return finger === 1 && tone !== undefined && isBlackKey(midi(tone.pitchClass))
  })
  return thumbOnBlack ? 'major' : own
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

export function scaleFingering(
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

export function thumbFingering(keys: readonly Midi[], hand: Hand): Finger[] {
  if (hand === 'rh') return fromTheThumb(keys)
  return fromTheThumb([...keys].reverse()).reverse()
}

const reach = (gap: number, span = 0): Finger => (gap >= 5 || span >= 9 ? 4 : 3)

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
  const gapBelow = (i: number) => {
    const before = keys[i - 1]
    if (before !== undefined) return (keys[i] ?? 0) - before
    const above = keys[i + tones]
    const under = keys[i + tones - 1]
    return above !== undefined && under !== undefined ? above - under : 0
  }
  const fingerAt = (i: number): Finger => {
    if (hand === 'rh' && i < first)
      return keys[i + tones] !== undefined ? fingerAt(i + tones) : toFinger(i + 2)
    const place =
      hand === 'rh'
        ? (i - first) % tones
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
      ? reach(gapBelow(i), (keys[i] ?? 0) - (keys[i - 2] ?? keys[i] ?? 0))
      : reach(gapBelow(i)) === 4
        ? 3
        : 4
  }
  return keys.map((_, i) => fingerAt(i))
}

export function fingerCrossings(
  keys: readonly Midi[],
  fingers: readonly (Finger | undefined)[],
  hand: Hand,
): boolean[] {
  const side = hand === 'rh' ? 1 : -1
  return keys.map((key, i) => {
    const before = keys[i - 1]
    const finger = fingers[i]
    const fingerBefore = fingers[i - 1]
    if (before === undefined || finger === undefined || fingerBefore === undefined) return false
    return Math.sign(key - before) * Math.sign(finger - fingerBefore) * side < 0
  })
}

export const hasStandardFingering = (kind: ScaleKind): boolean =>
  OWN_TABLE[kind] !== undefined || isMode(kind) || kind === 'chromatic'

export const ownFingering = (kind: ScaleKind, start: number): Fingering =>
  (OWN_TABLE[kind] && start === 0) || kind === 'chromatic' ? 'scale' : 'thumb'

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
  return fingering === 'scale'
    ? scaleFingering(root, kind, hand, start, (keys.length - 1) / scaleIntervals(kind).length)
    : thumbFingering(keys, hand)
}

export function handPositions(
  keys: readonly Midi[],
  fingers: readonly (Finger | undefined)[],
  hand: Hand,
): { readonly key: Midi; readonly finger: Finger }[][] {
  const crossings = fingerCrossings(keys, fingers, hand)
  const positions: { readonly key: Midi; readonly finger: Finger }[][] = []
  keys.forEach((key, at) => {
    const finger = fingers[at]
    if (finger === undefined) return
    const last = positions.at(-1)
    if (!last || crossings[at]) positions.push([{ key, finger }])
    else last.push({ key, finger })
  })
  return positions
}
