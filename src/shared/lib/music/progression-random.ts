import { harmonicFunction, type HarmonicFunction } from './harmony'
import type { Key } from './key'
import { parseNumeral, type Numeral } from './numerals'

const CHORDS: Readonly<Record<'major' | 'minor', readonly string[]>> = {
  major: ['I', 'IV', 'ii', 'V', 'vi', 'iii', 'vii°'],
  minor: ['i', 'iv', 'ii°', 'V', 'VI', 'III', 'VII'],
}

const NEXT: Readonly<Record<HarmonicFunction, readonly HarmonicFunction[]>> = {
  tonic: ['subdominant', 'tonic'],
  subdominant: ['dominant', 'subdominant'],
  dominant: ['tonic'],
}

const USUAL: readonly Readonly<Partial<Record<number, number>>>[] = [
  { 3: 1, 4: 1, 5: 0.6, 1: 0.3, 2: 0.3 },
  { 4: 1, 3: 0.6, 5: 0.6, 0: 0.3, 2: 0.3 },
  { 5: 1, 3: 0.6, 0: 0.3, 1: 0.3, 4: 0.3 },
  { 4: 1, 0: 0.6, 1: 0.6, 2: 0.3, 5: 0.3 },
  { 0: 1, 3: 0.6, 5: 0.6, 1: 0.3, 2: 0.3 },
  { 1: 1, 4: 1, 2: 0.6, 3: 0.6, 0: 0.3 },
  { 0: 1, 2: 1, 5: 0.6 },
]

const usual = (from: Numeral, to: Numeral): number => USUAL[from.degree]?.[to.degree] ?? 0.1

const read = (text: string): Numeral => {
  const numeral = parseNumeral(text)
  if (!numeral) throw new Error(`randomProgression: ${text} does not read`)
  return numeral
}

export function randomProgression(key: Key, bars: number, random: () => number): Numeral[] {
  const chords = CHORDS[key.minor ? 'minor' : 'major'].map(read)
  const of = (fn: HarmonicFunction) =>
    chords.filter((numeral) => harmonicFunction(numeral, key.minor) === fn)
  const tonic = chords[0] ?? read('I')
  const dominant = chords[3] ?? read('V')
  const pick = (options: readonly Numeral[], from: Numeral): Numeral | undefined => {
    const weights = options.map((option) => usual(from, option))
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
