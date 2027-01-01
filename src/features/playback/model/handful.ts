import { lowestFirst, type Midi } from '@piano/music'

const NEIGHBOURS = 4

export const isHandful = (keys: readonly Midi[]): boolean => {
  const sorted = lowestFirst(new Set(keys))
  return sorted.some((key, at) => sorted[at + NEIGHBOURS - 1] === key + NEIGHBOURS - 1)
}
