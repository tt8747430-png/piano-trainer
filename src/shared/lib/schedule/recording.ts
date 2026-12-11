import { TICKS_PER_BEAT } from '@/shared/lib/music'
import type { Pass } from './loop'

export interface Recording {
  readonly src: string
  readonly start: number
  readonly tempo: number
  readonly tuning?: number
}

export const STANDARD_TUNING = 440

export const tuningOf = (recording: Recording | undefined): number =>
  recording?.tuning ?? STANDARD_TUNING

export interface RecordingAlong {
  readonly recording: Recording
  readonly semitones: number
}

export interface RecordingPlay {
  readonly at: number
  readonly offset: number
  readonly rate: number
  readonly until: number
  readonly semitones: number
}

export function recordingPlay({ recording, semitones }: RecordingAlong, pass: Pass): RecordingPlay {
  const rate = pass.tempo / recording.tempo
  const first = recording.start + (pass.fromTick * 60) / (recording.tempo * TICKS_PER_BEAT)
  const lead = Math.min(pass.musicStart, first / rate)
  return {
    at: pass.start + pass.musicStart - lead,
    offset: first - lead * rate,
    rate,
    until: pass.start + pass.end,
    semitones,
  }
}
