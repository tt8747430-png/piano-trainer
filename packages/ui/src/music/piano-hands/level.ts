export type HandsLevel = 'full' | 'light'

interface DeviceHints {
  readonly deviceMemory?: number
  readonly hardwareConcurrency?: number
}

const LEAST_MEMORY = 4
const LEAST_CORES = 4
const FRAME_BUDGET = 1000 / 30
const FRAMES_MEASURED = 45
const STALL = 100

let measuredSlow = false

export function handsLevel(device: DeviceHints = navigator): HandsLevel {
  if (measuredSlow) return 'light'
  const { deviceMemory, hardwareConcurrency } = device
  const littleMemory = deviceMemory !== undefined && deviceMemory < LEAST_MEMORY
  const fewCores =
    hardwareConcurrency !== undefined &&
    hardwareConcurrency > 0 &&
    hardwareConcurrency < LEAST_CORES
  return littleMemory || fewCores ? 'light' : 'full'
}

export function slowFrames(): (frameMs: number) => boolean {
  const frames: number[] = []
  return (frameMs) => {
    if (measuredSlow || frameMs > STALL) return false
    frames.push(frameMs)
    if (frames.length > FRAMES_MEASURED) frames.shift()
    if (frames.length < FRAMES_MEASURED) return false
    const sorted = frames.toSorted((a, b) => a - b)
    const middle = sorted[Math.floor(sorted.length / 2)] ?? 0
    if (middle <= FRAME_BUDGET) return false
    measuredSlow = true
    return true
  }
}
