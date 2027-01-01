import { keyScale, midi, placeScaleChords, type Key, type Midi } from '@piano/music'

const LOW_OCTAVE = 12

export interface WalkChord {
  readonly symbol: string
  readonly numeral: string
  readonly keys: readonly Midi[]
}

export const keyWalk = (key: Key): WalkChord[] =>
  placeScaleChords(key.tonic, keyScale(key), 3, 0).map(({ symbol, numeral, tones }) => ({
    symbol,
    numeral,
    keys: tones.map((tone) => midi(tone.midi - LOW_OCTAVE)),
  }))
