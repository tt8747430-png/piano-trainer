import {
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react'
import type { FrameEdge, FrameMove } from '@piano/music/notation'
import { cn } from '../lib/cn'
import { useFollowPointer } from '../lib/use-follow-pointer'
import { PX_PER_MM } from '../lib/sheet-views'

const NUDGE_MM = 1
const HELD_FROM_PX = 3

const EDGES = {
  top: 'top-0 -translate-y-1/2',
  bottom: 'bottom-0 translate-y-1/2',
} as const satisfies Record<FrameEdge, string>

interface Moving {
  readonly edge: FrameEdge | undefined
  readonly x: number
  readonly y: number
}

const boxWhile = (moving: Moving | null): CSSProperties => {
  if (!moving) return {}
  if (moving.edge === 'top') return { marginTop: moving.y }
  if (moving.edge === 'bottom') return { marginBottom: -moving.y }
  return { transform: `translate(${moving.x}px, ${moving.y}px)` }
}

export function FrameGrip({
  id,
  label,
  edges,
  side,
  style,
  onMove,
  children,
}: {
  id: string
  label: string
  edges?: Readonly<Record<FrameEdge, string>>
  side: number
  style: CSSProperties
  onMove: (move: FrameMove, height: number) => void
  children?: ReactNode
}) {
  const [moving, setMoving] = useState<Moving | null>(null)
  const follow = useFollowPointer()
  const isSideways = (edge: FrameEdge | undefined) => !edge && side > 0
  const drag = (edge?: FrameEdge) => (event: PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return
    event.stopPropagation()
    const grip = event.currentTarget
    const height = grip.offsetHeight / PX_PER_MM
    const zoom = grip.getBoundingClientRect().width / grip.offsetWidth || 1
    const { clientX, clientY } = event
    let now: Moving | null = null
    const gesture = new AbortController()
    const letGo = follow(
      event,
      (moved) => {
        const x = isSideways(edge) ? (moved.clientX - clientX) / zoom : 0
        const y = (moved.clientY - clientY) / zoom
        if (!now && Math.hypot(x, y) * zoom < HELD_FROM_PX) return
        now = { edge, x, y }
        setMoving(now)
      },
      (end) => {
        if (now && end.type !== 'pointercancel')
          onMove({ across: now.x / PX_PER_MM, down: now.y / PX_PER_MM, edge }, height)
      },
      () => {
        gesture.abort()
        setMoving(null)
      },
    )
    window.addEventListener(
      'keydown',
      (key) => {
        if (key.key !== 'Escape') return
        key.preventDefault()
        key.stopPropagation()
        letGo()
      },
      { signal: gesture.signal, capture: true },
    )
  }
  const keys = (edge?: FrameEdge) => (event: KeyboardEvent<HTMLButtonElement>) => {
    const down = { ArrowUp: -NUDGE_MM, ArrowDown: NUDGE_MM }[event.key]
    const across = isSideways(edge) ? { ArrowLeft: -side, ArrowRight: side }[event.key] : undefined
    if (down === undefined && across === undefined) return
    event.preventDefault()
    event.stopPropagation()
    const height = event.currentTarget.offsetHeight / PX_PER_MM
    onMove({ across: across ?? 0, down: down ?? 0, edge }, height)
  }
  return (
    <div
      data-slot="frame-grip"
      data-frame={id}
      className="absolute print:hidden"
      style={{ ...style, ...boxWhile(moving) }}
    >
      <button
        type="button"
        aria-label={label}
        title={label}
        onPointerDown={drag()}
        onKeyDown={keys()}
        className={cn(
          'block size-full cursor-grab touch-none reacts text-start leading-tight whitespace-pre-line outline-1 outline-primary outline-dashed select-none',
          !edges && 'relative before:absolute before:-inset-3',
          moving && 'cursor-grabbing outline-solid',
        )}
        style={{ textAlign: 'inherit', textDecorationLine: 'inherit' }}
      >
        {children}
      </button>
      {edges
        ? (['top', 'bottom'] as const).map((edge) => (
            <button
              key={edge}
              type="button"
              aria-label={edges[edge]}
              title={edges[edge]}
              onPointerDown={drag(edge)}
              onKeyDown={keys(edge)}
              className={cn(
                'absolute left-1/2 h-3 w-12 -translate-x-1/2 cursor-row-resize touch-none reacts rounded-inner bg-primary before:absolute before:-inset-4',
                EDGES[edge],
              )}
            />
          ))
        : null}
    </div>
  )
}
