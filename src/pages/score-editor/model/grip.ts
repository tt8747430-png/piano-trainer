const GRIP_SLOP = 6
export const GRIP_PULL = 24

export function gripRelease(dy: number, folded: boolean): boolean | null {
  if (Math.abs(dy) <= GRIP_SLOP) return !folded
  if (-dy >= GRIP_PULL) return folded ? false : null
  if (dy >= GRIP_PULL) return folded ? null : true
  return null
}
