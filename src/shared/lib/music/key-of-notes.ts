import { keySignature, signatureKey, type ChurchMode, type Key } from './key'
import { pitchClassOf } from './note'
import { pitchClass } from './pitch'

const MAJOR = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88]
const MINOR = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17]

const KEYS: readonly Key[] = [false, true].flatMap((minor) =>
  Array.from({ length: 12 }, (_, at) => signatureKey(at - 5, minor)),
)

const correlation = (a: readonly number[], b: readonly number[]) => {
  const mean = (values: readonly number[]) => values.reduce((s, v) => s + v, 0) / values.length
  const [ma, mb] = [mean(a), mean(b)]
  let top = 0
  let da = 0
  let db = 0
  a.forEach((value, i) => {
    const x = value - ma
    const y = (b[i] ?? 0) - mb
    top += x * y
    da += x * x
    db += y * y
  })
  return da === 0 || db === 0 ? 0 : top / Math.sqrt(da * db)
}

const fitsOf = (weights: readonly number[]): number[] =>
  KEYS.map((key) => {
    const profile = key.minor ? MINOR : MAJOR
    const tonic = pitchClassOf(key.tonic)
    return correlation(
      weights,
      profile.map((_, pc) => profile[pitchClass(pc - tonic)] ?? 0),
    )
  })

const weightsOf = (notes: readonly { readonly key: number; readonly length: number }[]) => {
  const weights = Array.from({ length: 12 }, () => 0)
  for (const n of notes) weights[pitchClass(n.key)] = (weights[pitchClass(n.key)] ?? 0) + n.length
  return weights
}

const bestOf = (fits: readonly number[]): number =>
  fits.reduce((best, fit, at) => (fit > (fits[best] ?? -Infinity) ? at : best), 0)

const MAJOR_STEPS: readonly number[] = [0, 2, 4, 5, 7, 9, 11]

const MODE_OF_DEGREE: Readonly<Partial<Record<number, ChurchMode>>> = {
  2: 'dorian',
  4: 'phrygian',
  5: 'lydian',
  7: 'mixolydian',
  11: 'locrian',
}

function finalOf(
  notes: readonly { readonly key: number; readonly length: number; readonly start?: number }[],
): number | null {
  const timed = notes.flatMap((n) => (n.start === undefined ? [] : [{ ...n, start: n.start }]))
  if (timed.length === 0 || timed.length !== notes.length) return null
  const first = Math.min(...timed.map((n) => n.start))
  const last = Math.max(...timed.map((n) => n.start))
  const lowest = (at: number) => Math.min(...timed.filter((n) => n.start === at).map((n) => n.key))
  const [opening, closing] = [pitchClass(lowest(first)), pitchClass(lowest(last))]
  return opening === closing ? closing : null
}

export function keyOfNotes(
  notes: readonly { readonly key: number; readonly length: number; readonly start?: number }[],
): Key {
  const best = KEYS[bestOf(fitsOf(weightsOf(notes)))] ?? signatureKey(0, false)
  const final = finalOf(notes)
  if (final === null) return best
  const heard = new Set(notes.map((n) => pitchClass(n.key)))
  const fitting = Array.from({ length: 15 }, (_, at) => signatureKey(at - 7, false)).filter(
    (major) =>
      [...heard].every((pc) => MAJOR_STEPS.includes(pitchClass(pc - pitchClassOf(major.tonic)))),
  )
  const [major] = fitting
  if (!major || fitting.some((other) => pitchClassOf(other.tonic) !== pitchClassOf(major.tonic)))
    return best
  const mode = MODE_OF_DEGREE[pitchClass(final - pitchClassOf(major.tonic))]
  return mode ? signatureKey(keySignature(major), false, mode) : best
}

const WINDOW_BARS = 4
const SWITCH_COST = 1.5

export function keysOverTime(
  notes: readonly { readonly key: number; readonly start: number; readonly length: number }[],
  barStarts: readonly number[],
  end: number,
): Key[] {
  const bars = barStarts.length
  if (bars === 0) return []
  const startOf = (bar: number) => (bar >= bars ? end : (barStarts[bar] ?? end))
  const whole = keyOfNotes(notes)
  const heard = (from: number, to: number) =>
    notes.flatMap((n) => {
      const length = Math.min(to, n.start + n.length) - Math.max(from, n.start)
      return length > 0 ? [{ key: n.key, length }] : []
    })
  const fits = Array.from({ length: bars }, (_, bar) => {
    const from = startOf(Math.max(0, bar - Math.floor(WINDOW_BARS / 2)))
    const to = startOf(Math.min(bars, bar + Math.ceil(WINDOW_BARS / 2)))
    const within = heard(from, to)
    return within.length === 0 ? null : fitsOf(weightsOf(within))
  })
  let scores = KEYS.map((key) => (key === whole ? 0 : -SWITCH_COST / 2))
  const came: number[][] = []
  for (const fit of fits) {
    const top = bestOf(scores)
    const stay = scores
    const from = KEYS.map((_, at) =>
      (stay[at] ?? -Infinity) >= (stay[top] ?? -Infinity) - SWITCH_COST ? at : top,
    )
    came.push(from)
    scores = KEYS.map((_, at) => {
      const before = from[at] ?? at
      const carried = (stay[before] ?? 0) - (before === at ? 0 : SWITCH_COST)
      return carried + (fit ? (fit[at] ?? 0) : 0)
    })
  }
  const path = [bestOf(scores)]
  for (let bar = bars - 1; bar > 0; bar -= 1)
    path.unshift(came[bar]?.[path[0] ?? 0] ?? path[0] ?? 0)
  return path.map((at) => KEYS[at] ?? whole)
}
