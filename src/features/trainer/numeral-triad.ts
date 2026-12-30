import {
  midi,
  numeralChord,
  parseNumerals,
  pitchClassOf,
  placeChord,
  spellChord,
  type Key,
  type PlacedTone,
} from '@piano/music'

export function numeralTriad(numeral: string, key: Key) {
  const [read] = parseNumerals(numeral) ?? []
  if (!read) throw new RangeError(`${numeral} is not a numeral`)
  const chord = numeralChord(read, key, 'triads')
  return { chord, notes: spellChord(chord.root, chord.quality) }
}

export function placedTriad(numeral: string, key: Key): PlacedTone[] {
  const { chord, notes } = numeralTriad(numeral, key)
  const lowered = pitchClassOf(chord.root) < pitchClassOf(key.tonic) ? 0 : 12
  return placeChord(notes, { inversion: 0, bothHands: false }).rh.map(({ tone, midi: at }) => ({
    tone,
    midi: midi(at - lowered),
  }))
}
