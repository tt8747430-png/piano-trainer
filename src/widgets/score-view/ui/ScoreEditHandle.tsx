import type { ReactNode } from 'react'
import { cn } from '@piano/ui/lib'

export type HandleKind = 'end' | 'bend' | 'edge' | 'stem' | 'arc' | 'hairpin'

const SOLID = 'stroke-background'
const OPEN =
  'fill-background stroke-chosen-edge transition-colors duration-quick ease-out group-hover/handle:fill-chosen-edge group-active/handle:fill-chosen-edge'
const HALO = 'fill-none stroke-background'
const LINE = 'fill-none stroke-chosen-edge'

const drawn = (path: string): ReactNode => (
  <>
    <path d={path} className={HALO} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
    <path
      d={path}
      className={LINE}
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </>
)

const square = (turned: boolean): ReactNode => (
  <rect
    x={-3.5}
    y={-3.5}
    width={7}
    height={7}
    rx={1}
    strokeWidth={1.5}
    transform={turned ? 'rotate(45)' : undefined}
    className={OPEN}
  />
)

function shapeOf(kind: HandleKind): ReactNode {
  switch (kind) {
    case 'end':
      return square(false)
    case 'bend':
      return square(true)
    case 'edge':
      return (
        <rect
          x={-2}
          y={-7}
          width={4}
          height={14}
          rx={2}
          className={cn('fill-chosen-edge', SOLID)}
        />
      )
    case 'stem':
      return (
        <rect
          x={-6}
          y={-2}
          width={12}
          height={4}
          rx={2}
          className={cn('fill-chosen-edge', SOLID)}
        />
      )
    case 'arc':
      return drawn('M-5.5 -2 Q0 5 5.5 -2')
    case 'hairpin':
      return drawn('M5 -3.5 L-5 0 L5 3.5')
  }
}

function HandleShape({ kind, x, y }: { kind: HandleKind; x: number; y: number }) {
  return (
    <g data-slot="drag-handle" transform={`translate(${x} ${y})`}>
      {shapeOf(kind)}
    </g>
  )
}

const BOX = 18

export function ScoreEditHandle({
  kind,
  x,
  y,
}: { kind: HandleKind } & ({ x: number; y: number } | { x?: undefined; y?: undefined })) {
  if (x !== undefined) return <HandleShape kind={kind} x={x} y={y} />
  return (
    <svg
      aria-hidden
      width={BOX}
      height={BOX}
      viewBox={`${-BOX / 2} ${-BOX / 2} ${BOX} ${BOX}`}
      className="pointer-events-none overflow-visible"
    >
      <HandleShape kind={kind} x={0} y={0} />
    </svg>
  )
}
