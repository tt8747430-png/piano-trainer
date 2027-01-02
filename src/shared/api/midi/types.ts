import type { Midi } from '@piano/music'
import type { PedalKind } from '@/shared/lib/schedule'

export type MidiStatus =
  | { readonly state: 'connected'; readonly devices: readonly string[] }
  | { readonly state: 'away'; readonly device: string; readonly devices: readonly string[] }
  | { readonly state: 'no-device' }
  | { readonly state: 'denied' }
  | { readonly state: 'failed'; readonly error: unknown }
  | { readonly state: 'unsupported' }
  | { readonly state: 'off' }

export interface MidiDevice {
  readonly name: string
  readonly manufacturer: string
  readonly input: boolean
  readonly output: boolean
}

export interface MidiChoice {
  readonly device: string | null
  readonly suspend?: boolean
  readonly filterControllers?: boolean
  readonly softest?: number
}

export const DEVICE_NAME_MAX = 100

export const ANY_KEYBOARD: MidiChoice = { device: null }

interface KeyMessage {
  readonly midi: Midi
  readonly on: boolean
  readonly velocity: number
  readonly time: number
}

export interface NoteEvent extends KeyMessage {
  readonly device: string
}

interface PedalMessage {
  readonly pedal: PedalKind
  readonly down: boolean
  readonly time: number
}

export interface PedalEvent extends PedalMessage {
  readonly device: string
}

export interface ControlEvent {
  readonly controller: number
  readonly value: number
  readonly time: number
}

export type MidiMessage =
  | ({ readonly kind: 'note' } & KeyMessage)
  | ({ readonly kind: 'pedal' } & PedalMessage)
  | ({ readonly kind: 'control' } & ControlEvent)
  | { readonly kind: 'all-off'; readonly time: number }
  | { readonly kind: 'pedals-up'; readonly time: number }

export type NoteHearing = 'in-turn' | 'alone' | 'always'

export interface MidiPort {
  connect(): Promise<MidiStatus>
  disconnect(): void
  reconnect(): Promise<MidiStatus | null>
  onNote(listener: (event: NoteEvent) => void, hears?: NoteHearing): () => void
  onPedal(listener: (event: PedalEvent) => void): () => void
  onControl(listener: (event: ControlEvent) => void): () => void
  pedalsDown(): ReadonlySet<PedalKind>
  onStatus(listener: (status: MidiStatus) => void): () => void
  current(): MidiStatus | null
  configure(choice: MidiChoice): void
  devices(): readonly MidiDevice[]
}
