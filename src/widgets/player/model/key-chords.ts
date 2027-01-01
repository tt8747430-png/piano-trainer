import {
  borrowedChords,
  keyScale,
  likelyAfter,
  pitchClassOf,
  scaleChordAt,
  type Chord,
  type Key,
} from '@piano/music'

const sameChord = (a: Chord, b: Chord) =>
  pitchClassOf(a.root) === pitchClassOf(b.root) && a.quality === b.quality

export function keyChords(key: Key): Chord[] {
  const kindAt = (degree: number) => (key.minor && degree === 4 ? 'harmonic' : keyScale(key))
  const triad = (degree: number) => scaleChordAt(key.tonic, kindAt(degree), degree, 3)
  return [0, 1, 2, 3, 4, 5, 6].map(triad).concat(scaleChordAt(key.tonic, kindAt(4), 4, 4))
}

export function chordsAfter(key: Key, before: Chord | undefined): Chord[] {
  if (!before) return []
  const chords = keyChords(key)
  const degree = chords.findIndex(({ root }) => pitchClassOf(root) === pitchClassOf(before.root))
  return degree < 0 ? [] : likelyAfter(key, degree).flatMap((at) => chords[at] ?? [])
}

export function borrowedTriads(key: Key): Chord[] {
  const own = keyChords(key)
  return borrowedChords(key, 'triads')
    .map(({ root, quality }) => ({ root, quality }))
    .filter((chord) => !own.some((each) => sameChord(each, chord)))
}

export function likeliestChords(key: Key, before: Chord | undefined): Chord[] {
  const chords = keyChords(key)
  const next = chordsAfter(key, before)
  const rest = [0, 3, 4, 5, 1, 7, 2].flatMap((at) => chords[at] ?? [])
  return [...next, ...rest.filter((chord) => !next.some((each) => sameChord(each, chord)))]
}
