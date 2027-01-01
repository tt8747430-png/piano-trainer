import { pitchClass, type Midi } from '@piano/music'

export function scalePlace(steps: readonly Midi[], from: number | null, key: Midi): number | null {
  const last = steps.length - 1
  const sounds = (at: number) => {
    const step = steps[at]
    return step !== undefined && pitchClass(step) === pitchClass(key)
  }
  if (from !== null) {
    const up = from === last ? 1 : from + 1
    const down = from === 0 ? last - 1 : from - 1
    const near = [from, up, down].find(sounds)
    if (near !== undefined) return near
  }
  const found = steps.findIndex((_, at) => sounds(at))
  return found === -1 ? from : found
}
