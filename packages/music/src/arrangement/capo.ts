import {
  keyInForce,
  transposeChord,
  chordSymbol,
  readChordSymbol,
  transposedKey,
  type CapoChord,
  type CapoPlace,
  type Chord,
  type Key,
  type KeyedBars,
  type Tick,
} from '@piano/music'

export const CAPO_FRETS = { from: 1, to: 11 } as const

const soundingKey = (key: Key): Key => (key.open ? { tonic: key.tonic, minor: key.minor } : key)

const capoKey = (key: Key, fret: number): Key => transposedKey(soundingKey(key), -fret)

const capoChord = (chord: Chord, key: Key, fret: number): Chord =>
  transposeChord(chord, key.tonic, capoKey(key, fret).tonic)

export interface CapoLook {
  readonly fret: number
  readonly place: CapoPlace
}

export function withCapo<Written extends { readonly startTick: Tick; readonly symbol: string }>(
  chords: readonly Written[],
  music: KeyedBars,
  capo: CapoLook | undefined,
): readonly (Written & { readonly capo?: CapoChord })[] {
  if (!capo) return chords
  return chords.map((written) => {
    const chord = readChordSymbol(written.symbol)
    if (!chord) return written
    const key = keyInForce(music, written.startTick)
    const symbol = chordSymbol(capoChord(chord, key, capo.fret))
    return { ...written, capo: { symbol, place: capo.place } }
  })
}
