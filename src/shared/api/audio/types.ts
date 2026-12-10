import type { Midi } from '@/shared/lib/music'
import type { PedalKind, RecordingPlay, Sound } from '@/shared/lib/schedule'

export type LiveEvent =
  | { readonly kind: 'press'; readonly midi: Midi; readonly velocity: number }
  | { readonly kind: 'release'; readonly midi: Midi }
  | { readonly kind: 'pedal'; readonly pedal: PedalKind; readonly down: boolean }

export type SoundGain = (sound: Sound) => number

export type SoundPan = (sound: Sound) => number

export const ROOMS = ['off', 'studio', 'hall', 'cathedral'] as const
export type Room = (typeof ROOMS)[number]

export interface PlayHandle {
  readonly from: number
  readonly until: number
}

export interface AudioOutput {
  unlock(): Promise<void>
  prime(): void
  play(sounds: readonly Sound[], at?: number, gain?: SoundGain, pan?: SoundPan): PlayHandle
  stop(): void
  press(key: Midi, velocity: number): void
  release(key: Midi): void
  pedal(pedal: PedalKind, down: boolean): void
  pedals(): Readonly<Record<PedalKind, boolean>>
  bounce(sounds: readonly Sound[], seconds: number, gain?: SoundGain): Promise<AudioBuffer | null>
  room(room: Room): void
  lean(on: boolean): void
  tune(hz: number): void
  loadRecording(src: string): void
  playRecording(src: string, play: RecordingPlay, volume?: () => number): void
  now(): number
  audioTimeAt(pageTime: number): number
  sounding(): ReadonlySet<Midi>
  struck(): ReadonlySet<Midi>
  live(): ReadonlySet<Midi>
  isPlaying(play: PlayHandle): boolean
  onSounding(onChange: () => void): () => void
}

export const PLAY_DELAY = 0.1
