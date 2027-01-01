import { qualityIntervals, type Chord, type ChordKind } from './chord'
import { withoutMode, type Key } from './key'
import { readInKey } from './key-of-chords'
import { numeralOf, numeralText, placedInKey, type Numeral } from './numerals'
import { pitchClass } from './pitch'

interface FoundSpan {
  readonly first: number
  readonly last: number
}

const thirdOf = (quality: ChordKind): number | undefined =>
  qualityIntervals(quality).find((each) => each.steps === 2)?.semitones

const tonesOf = (quality: ChordKind): Set<number> =>
  new Set(qualityIntervals(quality).map((each) => pitchClass(each.semitones)))

function holds(heard: ChordKind, wanted: ChordKind): boolean {
  const tones = tonesOf(heard)
  const third = thirdOf(wanted)
  if (thirdOf(heard) === undefined && third !== undefined) tones.add(third)
  return [...tonesOf(wanted)].every((tone) => tones.has(tone))
}

const sameApplied = (a: Numeral['of'], b: Numeral['of']): boolean =>
  a === b ||
  (a !== undefined &&
    b !== undefined &&
    a.degree === b.degree &&
    a.shift === b.shift &&
    a.minor === b.minor)

const standsFor = (heard: Numeral, wanted: Numeral): boolean =>
  heard.degree === wanted.degree &&
  heard.shift === wanted.shift &&
  sameApplied(heard.of, wanted.of) &&
  holds(heard.quality, wanted.quality)

export function numeralReadings(chords: readonly Chord[], key: Key): Numeral[][] {
  const plainKey = withoutMode(key)
  return readInKey(chords, plainKey).map(({ chord, numeral }) => {
    const plain = numeral?.of ? numeralOf(chord, plainKey) : null
    return [numeral, plain].flatMap((each) => (each ? [placedInKey(each, plainKey)] : []))
  })
}

const heldOnce = (numerals: readonly Numeral[]): Numeral[] =>
  numerals.filter((numeral, i) => {
    const previous = numerals[i - 1]
    return previous === undefined || numeralText(numeral) !== numeralText(previous)
  })

export function findNumerals(
  readings: readonly (readonly Numeral[])[],
  wanted: readonly Numeral[],
  key: Key,
): FoundSpan[] {
  const plainKey = withoutMode(key)
  const line = heldOnce(wanted.map((numeral) => placedInKey(numeral, plainKey)))
  if (line.length < 2) return []
  const heardAs = (at: number, step: number): boolean => {
    const want = line[step]
    return want !== undefined && (readings[at] ?? []).some((each) => standsFor(each, want))
  }
  const arrival = (at: number, step: number): number | null => {
    if (!heardAs(at, step)) return null
    if (step === line.length - 1) return at
    let end = at
    while (heardAs(end + 1, step)) end++
    for (let next = end + 1; next > at; next--) {
      const found = arrival(next, step + 1)
      if (found !== null) return found
    }
    return null
  }
  const places: FoundSpan[] = []
  let from = 0
  for (let at = 0; at < readings.length; at++) {
    if (at < from || (at > from && heardAs(at - 1, 0))) continue
    const last = arrival(at, 0)
    if (last === null) continue
    places.push({ first: at, last })
    from = last
    at = last - 1
  }
  return places
}
