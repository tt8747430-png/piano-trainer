export type Latencies = Readonly<Partial<Record<string, number>>>

export const COMPUTER_KEYBOARD = 'computer-keyboard'
export const CALIBRATION_TAPS = 8
export const CALIBRATION_TEMPO = 80
const WIDE_SPREAD_MS = 120
export const LATENCY_MAX_MS = 500

export interface Calibration {
  readonly offset: number
  readonly low: number
  readonly high: number
  readonly wide: boolean
}

export const lessLatency = (at: number, device: string, latency: Latencies): number =>
  at - (latency[device] ?? 0) / 1000

export function tapOffset(at: number, firstClick: number, beat: number): number {
  const beats = Math.max(0, Math.round((at - firstClick) / beat))
  return Math.round((at - (firstClick + beats * beat)) * 1000)
}

export function calibrationOf(offsets: readonly number[]): Calibration | null {
  if (offsets.length === 0) return null
  const sorted = offsets.toSorted((a, b) => a - b)
  const middle = sorted.length / 2
  const median = Number.isInteger(middle)
    ? ((sorted[middle - 1] ?? 0) + (sorted[middle] ?? 0)) / 2
    : (sorted[Math.floor(middle)] ?? 0)
  const low = sorted[0] ?? 0
  const high = sorted.at(-1) ?? 0
  return {
    offset: Math.max(-LATENCY_MAX_MS, Math.min(LATENCY_MAX_MS, Math.round(median))),
    low,
    high,
    wide: high - low > WIDE_SPREAD_MS,
  }
}
