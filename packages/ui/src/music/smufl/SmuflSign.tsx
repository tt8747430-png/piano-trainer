import { figures, runInk, runOrigins, UNITS_PER_SPACE } from './run'
import { SMUFL, type SmuflName } from './smufl'

export function SmuflPath({
  name,
  x,
  y,
  space,
}: {
  name: SmuflName
  x: number
  y: number
  space: number
}) {
  const scale = space / UNITS_PER_SPACE
  return (
    <path
      data-smufl={name}
      data-scale={scale}
      d={SMUFL[name].d}
      transform={`translate(${x} ${y}) scale(${scale} ${-scale})`}
      fill="currentColor"
      stroke="none"
    />
  )
}

export function SmuflRun({
  names,
  x,
  y,
  space,
}: {
  names: readonly SmuflName[]
  x: number
  y: number
  space: number
}) {
  const scale = space / UNITS_PER_SPACE
  const [from, to] = runInk(names)
  const left = x - ((from + to) / 2) * scale
  const origins = runOrigins(names)
  return (
    <>
      {names.map((name, at) => (
        <SmuflPath
          key={`${name}-${at}`}
          name={name}
          x={left + (origins[at] ?? 0) * scale}
          y={y}
          space={space}
        />
      ))}
    </>
  )
}

export function TimeSignatureSign({
  count,
  unit,
  symbol = null,
  x,
  y,
  space,
  gap = 0,
}: {
  count: number
  unit: number
  symbol?: 'common' | 'cut' | null
  x: number
  y: number
  space: number
  gap?: number
}) {
  if (symbol) {
    const name = symbol === 'common' ? 'timeSigCommon' : 'timeSigCutCommon'
    return <SmuflRun names={[name]} x={x} y={y} space={space} />
  }
  const off = space + gap / 2
  return (
    <>
      <SmuflRun names={figures(count, 'timeSig')} x={x} y={y - off} space={space} />
      <SmuflRun names={figures(unit, 'timeSig')} x={x} y={y + off} space={space} />
    </>
  )
}
