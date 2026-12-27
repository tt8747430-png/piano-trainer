export interface Shadow {
  readonly left: number
  readonly top: number
  readonly width: number
  readonly height: number
  readonly ledgers: readonly number[]
}

const WIDTH = 1.3
const BOTTOM_LINE = 8

const ledgerSteps = (steps: number): readonly number[] => {
  const above = Array.from({ length: Math.max(0, Math.floor(-steps / 2)) }, (_, n) => -2 * (n + 1))
  const below = Array.from(
    { length: Math.max(0, Math.floor((steps - BOTTOM_LINE) / 2)) },
    (_, n) => BOTTOM_LINE + 2 * (n + 1),
  )
  return [...above, ...below]
}

export function shadowAt(
  lines: { readonly top: number; readonly bottom: number },
  left: number,
  y: number,
  reach = Infinity,
): Shadow | null {
  const step = (lines.bottom - lines.top) / BOTTOM_LINE
  const steps = Math.round((y - lines.top) / step)
  if (steps < -reach || steps > BOTTOM_LINE + reach) return null
  const height = 2 * step
  return {
    left,
    top: lines.top + (steps - 1) * step,
    width: height * WIDTH,
    height,
    ledgers: ledgerSteps(steps).map((line) => (line - steps + 1) * step),
  }
}
