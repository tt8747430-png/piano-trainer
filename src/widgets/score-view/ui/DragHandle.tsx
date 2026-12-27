import type { ReactNode } from 'react'
import { cn } from '@piano/ui/lib'

export type HandleKind = 'end' | 'bend' | 'edge' | 'stem' | 'arc' | 'hairpin'

const SOLID = 'stroke-background'
const OPEN = 'stroke-ring transition-colors'
const HALO = 'fill-none stroke-background'
const LINE = 'fill-none stroke-ring'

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

const square = (held: boolean, turned: boolean): ReactNode => (
  <rect
    x={-3.5}
    y={-3.5}
    width={7}
    height={7}
    rx={1}
    strokeWidth={1.5}
    transform={turned ? 'rotate(45)' : undefined}
    className={cn(
      OPEN,
      held
        ? 'fill-ring'
        : 'fill-background group-hover/handle:fill-ring group-active/handle:fill-ring',
    )}
  />
)

function shapeOf(kind: HandleKind, held: boolean): ReactNode {
  switch (kind) {
    case 'end':
      return square(held, false)
    case 'bend':
      return square(held, true)
    case 'edge':
      return <rect x={-2} y={-7} width={4} height={14} rx={2} className={cn('fill-ring', SOLID)} />
    case 'stem':
      return <rect x={-6} y={-2} width={12} height={4} rx={2} className={cn('fill-ring', SOLID)} />
    case 'arc':
      return drawn('M-5.5 -2 Q0 5 5.5 -2')
    case 'hairpin':
      return drawn('M5 -3.5 L-5 0 L5 3.5')
  }
}

export function HandleShape({
  kind,
  x,
  y,
  held = false,
}: {
  kind: HandleKind
  x: number
  y: number
  held?: boolean
}) {
  return (
    <g data-slot="drag-handle" transform={`translate(${x} ${y})`}>
      {shapeOf(kind, held)}
    </g>
  )
}

const BOX = 18

export function DragHandle({ kind, className }: { kind: HandleKind; className?: string }) {
  return (
    <svg
      aria-hidden
      width={BOX}
      height={BOX}
      viewBox={`${-BOX / 2} ${-BOX / 2} ${BOX} ${BOX}`}
      className={cn('pointer-events-none overflow-visible', className)}
    >
      <HandleShape kind={kind} x={0} y={0} />
    </svg>
  )
}
