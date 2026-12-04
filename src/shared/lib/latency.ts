export const CALIBRATION_CLICKS = 16
export const CALIBRATION_BPM = 80
export const CALIBRATION_COUNT_IN = 4
export const CALIBRATION_FEWEST = 8
export const LATENCY_MAX_MS = 300
export const LATENCY_STEP_MS = 5

export const isLatency = (value: unknown): value is number =>
  typeof value === 'number' &&
  Number.isInteger(value) &&
  value >= 0 &&
  value <= LATENCY_MAX_MS &&
  value % LATENCY_STEP_MS === 0

function median(values: readonly number[]): number {
  const sorted = [...values].sort((a, b) => a - b)
  const middle = sorted.slice(Math.ceil(sorted.length / 2) - 1, Math.floor(sorted.length / 2) + 1)
  return middle.reduce((sum, value) => sum + value, 0) / Math.max(1, middle.length)
}

export function calibratedLatency(
  clicks: readonly number[],
  taps: readonly number[],
  bpm: number = CALIBRATION_BPM,
): number | null {
  const half = 30 / bpm
  const offsets = taps.flatMap((tap) => {
    const nearest = clicks.reduce<number | null>(
      (best, click) =>
        best === null || Math.abs(tap - click) < Math.abs(tap - best) ? click : best,
      null,
    )
    return nearest !== null && Math.abs(tap - nearest) < half ? [tap - nearest] : []
  })
  if (offsets.length < CALIBRATION_FEWEST) return null
  const late = Math.round((median(offsets) * 1000) / LATENCY_STEP_MS) * LATENCY_STEP_MS
  return Math.min(LATENCY_MAX_MS, Math.max(0, late))
}
