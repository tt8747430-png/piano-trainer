import { keyScale, scaleChordAt, type Chord, type Key } from '@/shared/lib/music'

export function keyChords(key: Key): Chord[] {
  const kindAt = (degree: number) => (key.minor && degree === 4 ? 'harmonic' : keyScale(key))
  const triad = (degree: number) => scaleChordAt(key.tonic, kindAt(degree), degree, 3)
  return [0, 1, 2, 3, 4, 5, 6].map(triad).concat(scaleChordAt(key.tonic, kindAt(4), 4, 4))
}

export const likeliestChords = (key: Key): Chord[] => {
  const chords = keyChords(key)
  return [0, 3, 4, 5, 1, 7, 2].flatMap((at) => chords[at] ?? [])
}
