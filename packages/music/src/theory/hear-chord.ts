import { spectrum } from './spectrum'
import { CHORD_QUALITIES, chordFamily, tableIntervals } from './chord-quality'
import { levelOf } from './hear-notes'
import { midi, PITCH_CLASSES, type Midi } from './pitch'

export const CHORD_FRAMES = 16384

const QUIET = 0.004
const LOWEST = 36
const HIGHEST = 88
const KEYS = Array.from({ length: HIGHEST - LOWEST + 1 }, (_, at) => LOWEST + at)

const BANDS_A_KEY = 3
const FROM_KEY = 33
const TO_KEY = 112
const BANDS = Array.from(
  { length: (TO_KEY - FROM_KEY) * BANDS_A_KEY },
  (_, band) => FROM_KEY + band / BANDS_A_KEY,
)

const STRING = {
  partials: 12,
  falls: 0.432,
  stiffness: 0.0004,
  bassBelow: 48,
  bassFundamental: 0.26,
  width: 0.25,
} as const
const LOUDNESS = 0.829
const TREBLE = 0.814
const ROUNDS = 43
const SPARSE = 0.042

const FIT = {
  even: 0.417,
  outside: 0.1,
  weakest: 0.376,
  aNote: 0.107,
  doubled: 0.716,
  deepBelow: 52,
  deepNeeds: 0.019,
} as const
const HEARD_FAMILIES: ReadonlySet<string> = new Set(['tri', 'six', 'sev', 'nin'])
const FEWEST_NOTES = 3
const MOST_NOTES = 5

const SHAPES: readonly ReadonlySet<number>[] = [
  ...new Map(
    CHORD_QUALITIES.filter((quality) => HEARD_FAMILIES.has(chordFamily(quality)))
      .map((quality) => tableIntervals(quality).map(({ semitones }) => semitones % 12))
      .filter(({ length }) => length >= FEWEST_NOTES && length <= MOST_NOTES)
      .flatMap((steps) => PITCH_CLASSES.map((root) => steps.map((step) => (root + step) % 12)))
      .map((shape) => [shape.toSorted((a, b) => a - b).join(), new Set(shape)]),
  ).values(),
]

const inBand = (size: number, key: number): number =>
  (size * Math.min(4, 2 ** ((key - 60) / 12)) ** TREBLE) ** LOUDNESS

function noteBands(key: number): Float32Array {
  const bands = new Float32Array(BANDS.length)
  for (let n = 1; n <= STRING.partials; n += 1) {
    const at = key + 12 * Math.log2(n * Math.sqrt(1 + STRING.stiffness * n * n))
    const bass = n === 1 && key < STRING.bassBelow ? STRING.bassFundamental : 1
    const size = inBand(STRING.falls ** (n - 1) * bass, at)
    BANDS.forEach((band, place) => {
      if (Math.abs(band - at) * BANDS_A_KEY > 4) return
      const near = size * Math.exp(-(((band - at) / STRING.width) ** 2) * 4)
      bands[place] = Math.max(bands[place] ?? 0, near)
    })
  }
  const total = bands.reduce((sum, size) => sum + size, 0)
  return bands.map((size) => size / total)
}

let notes: readonly Float32Array[] | undefined
const pianoNotes = (): readonly Float32Array[] => (notes ??= KEYS.map(noteBands))

function bandsOf(samples: Float32Array, sampleRate: number, a4: number): Float32Array {
  const bins = spectrum(samples)
  const reach = 2 ** (0.5 / BANDS_A_KEY / 12)
  return Float32Array.from(BANDS, (key) => {
    const at = (a4 * 2 ** ((key - 69) / 12) * samples.length) / sampleRate
    const from = at / reach
    const to = at * reach
    if (to - from < 1) {
      const low = Math.floor(at)
      return inBand((bins[low] ?? 0) * (1 + low - at) + (bins[low + 1] ?? 0) * (at - low), key)
    }
    return inBand(Math.max(...bins.subarray(Math.ceil(from), Math.floor(to) + 1)), key)
  })
}

function sharesOf(bands: Float32Array): readonly number[] {
  const piano = pianoNotes()
  const total = bands.reduce((sum, size) => sum + size, 0)
  let shares = piano.map(() => total / piano.length)
  const guess = new Float64Array(bands.length)
  for (let round = 0; round < ROUNDS; round += 1) {
    guess.fill(1e-9)
    piano.forEach((note, n) => {
      const share = shares[n] ?? 0
      if (share < 1e-6 * total) return
      for (let band = 0; band < guess.length; band += 1)
        guess[band] = (guess[band] ?? 0) + share * (note[band] ?? 0)
    })
    shares = piano.map((note, n) => {
      let gain = 0
      for (let band = 0; band < guess.length; band += 1)
        gain += ((note[band] ?? 0) * (bands[band] ?? 0)) / (guess[band] ?? 1)
      return ((shares[n] ?? 0) * gain) / (1 + SPARSE)
    })
  }
  return shares
}

function fitOf(shape: ReadonlySet<number>, classes: readonly number[]): number {
  const inside = classes.filter((_, at) => shape.has(at))
  const all = classes.reduce((sum, size) => sum + size, 0)
  const held = inside.reduce((sum, size) => sum + size, 0)
  return (
    held / Math.sqrt(shape.size) -
    FIT.outside * (all - held) +
    FIT.weakest * Math.min(...inside) -
    FIT.aNote * shape.size
  )
}

export function hearChord(samples: Float32Array, sampleRate: number, a4 = 440): readonly Midi[] {
  if (levelOf(samples) < QUIET) return []
  const bands = bandsOf(samples, sampleRate, a4)
  const loudest = Math.max(...bands)
  const sounds = (key: number) => {
    if (key >= FIT.deepBelow) return true
    const at = (key - FROM_KEY) * BANDS_A_KEY
    return Math.max(...bands.subarray(Math.max(0, at - 1), at + 2)) >= loudest * FIT.deepNeeds
  }
  const sizes = sharesOf(bands).map((share, at) =>
    sounds(LOWEST + at) ? Math.max(0, share) ** FIT.even : 0,
  )
  const most = Math.max(...sizes)
  if (!(most > 0)) return []
  const heard = KEYS.map((key, at) => ({ key, size: (sizes[at] ?? 0) / most }))
  const loudestOf = (pitchClass: number) =>
    heard
      .filter(({ key }) => key % 12 === pitchClass)
      .reduce((best, each) => (each.size > best.size ? each : best), { key: 0, size: 0 })
  const classes = PITCH_CLASSES.map((at) => loudestOf(at).size)
  const shape = SHAPES.reduce<{ readonly shape: ReadonlySet<number>; readonly fit: number }>(
    (best, each) => {
      const fit = fitOf(each, classes)
      return fit > best.fit ? { shape: each, fit } : best
    },
    { shape: new Set(), fit: -Infinity },
  ).shape
  const keys = new Set([
    ...[...shape].map((at) => loudestOf(at)).flatMap(({ key, size }) => (size > 0 ? [key] : [])),
    ...heard.flatMap(({ key, size }) => (size >= FIT.doubled && shape.has(key % 12) ? [key] : [])),
  ])
  return [...keys].toSorted((a, b) => a - b).map(midi)
}
