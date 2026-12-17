export const JAM_BEATS = 4
export const JAM_LENGTHS = [8, 16, 32] as const
export type JamLength = (typeof JAM_LENGTHS)[number]

export interface JamPlace {
  readonly chord: number
  readonly beat: number
}

export const beatSeconds = (tempo: number): number => 60 / tempo

export const downbeatOf = (start: number, chord: number, tempo: number): number =>
  start + (chord + 1) * JAM_BEATS * beatSeconds(tempo)

export function jamPlace(now: number, start: number, tempo: number): JamPlace {
  const beats = (now - start) / beatSeconds(tempo)
  if (beats < 0) return { chord: 0, beat: 0 }
  const whole = Math.floor(beats)
  return { chord: Math.floor(whole / JAM_BEATS), beat: (whole % JAM_BEATS) + 1 }
}
