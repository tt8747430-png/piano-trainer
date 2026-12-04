import { labelRow, staffHeight } from '@/shared/ui/score'

const TEMPO_ROOM = 32
const LEAST_FIT = 0.4
export const PANORAMA_SIZE = 0.8

export function lineFit({
  room,
  staves,
  chordNames = true,
  verses = 0,
  natural,
  gap,
}: {
  gap?: number | undefined
  room: number
  staves: number
  chordNames?: boolean
  verses?: number
  natural?: number | undefined
}): number {
  const system = natural ?? staffHeight(undefined, staves, verses, gap) + TEMPO_ROOM
  const left = room - labelRow(chordNames)
  return Math.min(PANORAMA_SIZE, Math.max(LEAST_FIT, left / system))
}
