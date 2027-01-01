import { lowestFirst, WHITE_KEYS, type Midi } from '@piano/music'

const SIDE_BY_SIDE = 4
const WHITE_SIDE_BY_SIDE = 5

export const isHandful = (keys: readonly Midi[]): boolean => {
  const pressed = new Set(keys)
  const sorted = lowestFirst(pressed)
  return (
    sorted.some((key, at) => sorted[at + SIDE_BY_SIDE - 1] === key + SIDE_BY_SIDE - 1) ||
    WHITE_KEYS.some((_, at) => {
      const hand = WHITE_KEYS.slice(at, at + WHITE_SIDE_BY_SIDE)
      return hand.length === WHITE_SIDE_BY_SIDE && hand.every((key) => pressed.has(key))
    })
  )
}
