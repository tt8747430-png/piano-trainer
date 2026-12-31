import {
  chordSymbol,
  readChordSymbol,
  transposedKey,
  type CapoChord,
  type CapoPlace,
  type Chord,
  type Key,
  type Tick,
} from '@piano/music'
import { transposeChord } from './arrange'

export const CAPO_FRETS = { from: 1, to: 11 } as const

const soundingKey = (key: Key): Key => (key.open ? { tonic: key.tonic, minor: key.minor } : key)

export const capoKey = (key: Key, fret: number): Key => transposedKey(soundingKey(key), -fret)

export const capoChord = (chord: Chord, key: Key, fret: number): Chord =>
  transposeChord(chord, key.tonic, capoKey(key, fret).tonic)

export interface CapoLook {
  readonly fret: number
  readonly place: CapoPlace
}

interface KeyedMusic {
  readonly key: Key
  readonly bars: readonly { readonly startTick: Tick; readonly key?: Key }[]
}

export function withCapo<Written extends { readonly startTick: Tick; readonly symbol: string }>(
  chords: readonly Written[],
  { key, bars }: KeyedMusic,
  capo: CapoLook | undefined,
): readonly (Written & { readonly capo?: CapoChord })[] {
  if (!capo) return chords
  return chords.map((written) => {
    const chord = readChordSymbol(written.symbol)
    if (!chord) return written
    const here = bars.findLast((bar) => bar.key && bar.startTick <= written.startTick)?.key ?? key
    const symbol = chordSymbol(capoChord(chord, here, capo.fret))
    return { ...written, capo: { symbol, place: capo.place } }
  })
}
