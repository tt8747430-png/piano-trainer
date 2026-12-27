import {
  COMMONEST_DEGREES,
  diatonicChords,
  harmonicFunction,
  moveWeight,
  type HarmonicFunction,
} from './harmony'
import type { Key } from './key'
import type { Numeral } from './numerals'

const NEXT: Readonly<Record<HarmonicFunction, readonly HarmonicFunction[]>> = {
  tonic: ['subdominant', 'tonic'],
  subdominant: ['dominant', 'subdominant'],
  dominant: ['tonic'],
}

export function randomProgression(key: Key, bars: number, random: () => number): Numeral[] {
  const diatonic = diatonicChords(key, 'triads')
  const chords = COMMONEST_DEGREES.flatMap((degree) =>
    diatonic.filter((chord) => chord.degree === degree).map((chord) => chord.numeral),
  )
  const of = (fn: HarmonicFunction) =>
    chords.filter((numeral) => harmonicFunction(numeral, key.minor) === fn)
  const chordOn = (degree: number): Numeral => {
    const numeral = chords.find((each) => each.degree === degree)
    if (!numeral) throw new RangeError(`A key has a chord on degree ${degree + 1}`)
    return numeral
  }
  const tonic = chordOn(0)
  const dominant = chordOn(4)
  const pick = (options: readonly Numeral[], from: Numeral): Numeral | undefined => {
    const weights = options.map((option) => moveWeight(from.degree, option.degree))
    let left = random() * weights.reduce((sum, weight) => sum + weight, 0)
    return options.find((_, at) => (left -= weights[at] ?? 0) < 0) ?? options.at(-1)
  }
  const count = Math.max(0, Math.floor(bars))
  if (count === 0) return []
  if (count === 1) return [tonic]
  if (count === 2) return [tonic, dominant]
  const line: Numeral[] = [tonic]
  for (let at = 1; at < count - 2; at++) {
    const last = line[at - 1] ?? tonic
    const from = harmonicFunction(last, key.minor)
    const leadsOn = at === count - 3
    const options = NEXT[from]
      .filter((fn) => !(leadsOn && fn === 'dominant'))
      .flatMap((fn) => of(fn))
      .filter((numeral) => numeral !== last)
    line.push(pick(options, last) ?? of('subdominant')[0] ?? tonic)
  }
  return [...line, dominant, tonic]
}
