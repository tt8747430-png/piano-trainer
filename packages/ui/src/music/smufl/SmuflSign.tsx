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
}: {
  count: number
  unit: number
  symbol?: 'common' | 'cut' | null
  x: number
  y: number
  space: number
}) {
  if (symbol) {
    const name = symbol === 'common' ? 'timeSigCommon' : 'timeSigCutCommon'
    return <SmuflRun names={[name]} x={x} y={y} space={space} />
  }
  return (
    <>
      <SmuflRun names={figures(count, 'timeSig')} x={x} y={y - space} space={space} />
      <SmuflRun names={figures(unit, 'timeSig')} x={x} y={y + space} space={space} />
    </>
  )
}

export function SmuflGlyph({
  names,
  em = 22,
  cell = 44,
}: {
  names: SmuflName | readonly SmuflName[]
  em?: number
  cell?: number
}) {
  const run = typeof names === 'string' ? [names] : names
  const space = em / 4
  const scale = space / UNITS_PER_SPACE
  const foot = Math.min(...run.map((name) => SMUFL[name].box[1]))
  const top = Math.max(...run.map((name) => SMUFL[name].box[3]))
  const baseline = cell / 2 + ((top + foot) / 2) * scale
  return (
    <svg
      aria-hidden
      data-slot="smufl-glyph"
      viewBox={`0 0 ${cell} ${cell}`}
      width={cell}
      height={cell}
      className="size-full max-h-11 max-w-11 shrink-0 overflow-visible"
    >
      <SmuflRun names={run} x={cell / 2} y={baseline} space={space} />
    </svg>
  )
}
