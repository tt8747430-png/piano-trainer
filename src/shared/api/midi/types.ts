import type { NoteOutput } from '@/shared/api/audio'
import type { Midi } from '@/shared/lib/music'
import type { PedalKind } from '@/shared/lib/schedule'

export type MidiStatus =
  | { readonly state: 'connected'; readonly devices: readonly string[] }
  | { readonly state: 'away'; readonly device: string; readonly devices: readonly string[] }
  | { readonly state: 'no-device' }
  | { readonly state: 'denied' }
  | { readonly state: 'off' }

export interface MidiDevice {
  readonly name: string
  readonly manufacturer: string
  readonly input: boolean
  readonly output: boolean
}

export interface MidiLogEntry {
  readonly id: number
  readonly device: string
  readonly data: readonly number[]
  readonly time: number
}

export const MIDI_LOG_SIZE = 200

export interface MidiChoice {
  readonly device: string | null
  readonly octaveShift: number
  readonly reversedPedal: boolean
}

export const DEVICE_NAME_MAX = 100

export const ANY_KEYBOARD: MidiChoice = { device: null, octaveShift: 0, reversedPedal: false }

export interface NoteEvent {
  readonly midi: Midi
  readonly on: boolean
  readonly velocity: number
  readonly time: number
}

export interface PedalEvent {
  readonly pedal: PedalKind
  readonly down: boolean
  readonly time: number
}

export type MidiMessage =
  | ({ readonly kind: 'note' } & NoteEvent)
  | ({ readonly kind: 'pedal' } & PedalEvent)
  | { readonly kind: 'all-off'; readonly time: number }

export interface MidiPort {
  connect(): Promise<MidiStatus>
  disconnect(): void
  reconnect(): Promise<MidiStatus | null>
  onNote(listener: (event: NoteEvent) => void): () => void
  onPedal(listener: (event: PedalEvent) => void): () => void
  pedalsDown(): ReadonlySet<PedalKind>
  onStatus(listener: (status: MidiStatus) => void): () => void
  current(): MidiStatus | null
  configure(choice: MidiChoice): void
  devices(): readonly MidiDevice[]
  log(): readonly MidiLogEntry[]
  onLog(listener: () => void): () => void
  clearLog(): void
  outputs(): readonly string[]
  noteOutput(): NoteOutput | null
}
