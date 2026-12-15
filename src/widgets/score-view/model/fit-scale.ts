export const FINGERS = 36
export const SHEET_SCALE = { min: 0.4, max: 1.6 } as const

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
