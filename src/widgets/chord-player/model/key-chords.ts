import { keyScale, scaleChordAt, type Chord, type Key } from '@/shared/lib/music'

/**
 * The key's chords in scale order, I to vii, then V7: the laptop's tiles to drag into a bar. A minor
 * key's are its own scale's (natural minor: D minor's F and C), its V and V7 the harmonic minor's
 * major dominant, as a musician plays it and as the editor's and the Circle of fifths' key chords are.
 */
export function keyChords(key: Key): Chord[] {
  const kindAt = (degree: number) => (key.minor && degree === 4 ? 'harmonic' : keyScale(key))
  const triad = (degree: number) => scaleChordAt(key.tonic, kindAt(degree), degree, 3)
  return [0, 1, 2, 3, 4, 5, 6].map(triad).concat(scaleChordAt(key.tonic, kindAt(4), 4, 4))
}

/** The same chords likeliest first, as a chord's sheet suggests them: I, IV, V, vi, ii, V7, iii. */
export const likeliestChords = (key: Key): Chord[] => {
  const chords = keyChords(key)
  return [0, 3, 4, 5, 1, 7, 2].flatMap((at) => chords[at] ?? [])
}
