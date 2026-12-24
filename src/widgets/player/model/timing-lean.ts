const LEAN_MS = 20

export type TimingLean = 'rush' | 'drag' | 'steady'

export const timingLean = (offsetMs: number | null): TimingLean | null =>
  offsetMs === null ? null : offsetMs < -LEAN_MS ? 'rush' : offsetMs > LEAN_MS ? 'drag' : 'steady'

export const signedMs = (offsetMs: number): string =>
  offsetMs > 0 ? `+${offsetMs}` : offsetMs < 0 ? `−${-offsetMs}` : '0'
