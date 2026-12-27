export const WHEEL_SIZE = 400
const CENTRE = WHEEL_SIZE / 2

const around = (radius: number, turn: number) => {
  const angle = turn * 2 * Math.PI
  return { x: CENTRE + radius * Math.sin(angle), y: CENTRE - radius * Math.cos(angle) }
}

const point = (radius: number, turn: number) => {
  const { x, y } = around(radius, turn)
  return `${x.toFixed(1)} ${y.toFixed(1)}`
}

export const wheelSector = (
  from: number,
  to: number,
  [inner, outer]: readonly [number, number],
): string =>
  `M${point(outer, from)}A${outer} ${outer} 0 0 1 ${point(outer, to)}L${point(inner, to)}A${inner} ${inner} 0 0 0 ${point(inner, from)}Z`

export const wheelLabelAt = (radius: number, turn: number) => {
  const { x, y } = around(radius, turn)
  return { left: `${(x / WHEEL_SIZE) * 100}%`, top: `${(y / WHEEL_SIZE) * 100}%` }
}
