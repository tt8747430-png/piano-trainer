import { transposedKey, type Chord, type Key } from '@piano/music'
import { transposeChord } from './arrange'

export const CAPO_FRETS = { from: 1, to: 11 } as const

const soundingKey = (key: Key): Key => (key.open ? { tonic: key.tonic, minor: key.minor } : key)

export const capoKey = (key: Key, fret: number): Key => transposedKey(soundingKey(key), -fret)

export const capoChord = (chord: Chord, key: Key, fret: number): Chord =>
  transposeChord(chord, key.tonic, capoKey(key, fret).tonic)
