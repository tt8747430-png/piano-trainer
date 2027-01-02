import { midi, type Midi } from '@piano/music'

export const MIDI_QUANTIZE = ['auto', '8', '16', '8t'] as const
export type MidiQuantize = (typeof MIDI_QUANTIZE)[number]

export interface MidiImportChoice {
  readonly split: Midi
  readonly quantize: MidiQuantize
  readonly chords: boolean
}

export const MIDI_IMPORT: MidiImportChoice = { split: midi(60), quantize: 'auto', chords: false }
