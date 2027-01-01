const THRESHOLD = 0.12
const LOWEST = 27.5
const HIGHEST = 4186
const SILENCE = 0.01

export function detectPitch(samples: Float32Array, sampleRate: number): number | null {
  let power = 0
  for (const sample of samples) power += sample * sample
  if (Math.sqrt(power / samples.length) < SILENCE) return null
  const maxLag = Math.min(Math.floor(sampleRate / LOWEST), Math.floor(samples.length / 2))
  const minLag = Math.max(2, Math.floor(sampleRate / HIGHEST))
  const window = samples.length - maxLag
  const difference = new Float32Array(maxLag + 1)
  for (let lag = 1; lag <= maxLag; lag++) {
    let sum = 0
    for (let i = 0; i < window; i++) {
      const delta = (samples[i] ?? 0) - (samples[i + lag] ?? 0)
      sum += delta * delta
    }
    difference[lag] = sum
  }
  const normalised = new Float32Array(maxLag + 1)
  normalised[0] = 1
  let running = 0
  for (let lag = 1; lag <= maxLag; lag++) {
    running += difference[lag] ?? 0
    normalised[lag] = running === 0 ? 1 : ((difference[lag] ?? 0) * lag) / running
  }
  let period = -1
  for (let lag = minLag; lag <= maxLag; lag++) {
    if ((normalised[lag] ?? 1) < THRESHOLD) {
      while (lag + 1 <= maxLag && (normalised[lag + 1] ?? 1) < (normalised[lag] ?? 1)) lag++
      period = lag
      break
    }
  }
  if (period < 0) return null
  const before = normalised[period - 1] ?? 1
  const at = normalised[period] ?? 1
  const after = normalised[period + 1] ?? 1
  const bend = before + after - 2 * at
  const shift = bend === 0 ? 0 : (before - after) / (2 * bend)
  return sampleRate / (period + shift)
}

const QUICK_FRAMES = 2048
const QUICK_LOWEST = 60

export function detectPitchSoon(samples: Float32Array, sampleRate: number): number | null {
  const quick = detectPitch(samples.subarray(-QUICK_FRAMES), sampleRate)
  return quick !== null && quick >= QUICK_LOWEST ? quick : detectPitch(samples, sampleRate)
}

export const nearestNote = (frequency: number, a4 = 440): number =>
  Math.round(69 + 12 * Math.log2(frequency / a4))

export const centsOff = (frequency: number, key: number, a4 = 440): number =>
  1200 * Math.log2(frequency / (a4 * 2 ** ((key - 69) / 12)))
