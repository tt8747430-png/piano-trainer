import type { PinchedSize } from '@piano/ui/music'

export const FINGERS = 36
export const LEDGERS = 16
const SHEET_SCALE = { min: 0.4, max: 1.6 } as const
const FULL_WIDTH = 760
const PHONE_SCALE = 0.62
const LARGE_TEXT_WIDTH = 400
const LARGE_TEXT_SCALE = 0.45

export function widthScale(width: number): number {
  const least = Math.min(PHONE_SCALE, Math.max(LARGE_TEXT_SCALE, width / LARGE_TEXT_WIDTH))
  return Math.min(1, Math.max(least, width / FULL_WIDTH))
}

export function systemFit({
  room,
  natural,
  labels,
  most = 1,
}: {
  room: number
  natural: number
  labels: number
  most?: number
}): number {
  if (room <= 0 || natural <= 0) return most
  return Math.min(most, Math.max(SHEET_SCALE.min, (room - labels) / natural))
}

export function sizesInSight(chosen: PinchedSize, most: number): PinchedSize {
  const inSight = chosen.sizes.filter((each) => each <= most)
  if (chosen.size > most) return { ...chosen, size: most, sizes: [...inSight, most] }
  const next = chosen.sizes.find((each) => each > most)
  return next === undefined ? chosen : { ...chosen, sizes: [...inSight, next] }
}
