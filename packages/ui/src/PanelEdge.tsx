import {
  use,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react'
import { cn } from './lib/cn'
import { PanelMemoryContext } from './panel-memory'

const STEP = 16

const SIDES = {
  left: { along: 'x', grows: -1, place: '-left-1 inset-y-0' },
  right: { along: 'x', grows: 1, place: '-right-1 inset-y-0' },
  top: { along: 'y', grows: -1, place: '-top-1 inset-x-0' },
  bottom: { along: 'y', grows: 1, place: '-bottom-1 inset-x-0' },
} as const

const LOOK = {
  x: 'w-2 cursor-col-resize before:-inset-x-4.5 before:inset-y-0 after:inset-x-0.75 after:inset-y-0',
  y: 'h-2 cursor-row-resize before:inset-x-0 before:-inset-y-4.5 after:inset-x-0 after:inset-y-0.75',
} as const

const ARROWS = {
  x: { ArrowLeft: -STEP, ArrowRight: STEP },
  y: { ArrowUp: -STEP, ArrowDown: STEP },
} as const satisfies Record<string, Readonly<Record<string, number>>>

export function PanelEdge({
  panel,
  side,
  label,
  start,
  least,
  most,
  onSize,
  onFold,
}: {
  panel: string
  side: keyof typeof SIDES
  label: string
  start: number
  least: number
  most: number
  onSize?: (size: number) => void
  onFold?: () => void
}) {
  const { sizeOf, remember } = use(PanelMemoryContext)
  const within = (next: number) => Math.round(Math.max(least, Math.min(most, next)))
  const [size, setSize] = useState(() => within(sizeOf(panel) ?? start))
  const [dragging, setDragging] = useState(false)
  const from = useRef<{ readonly at: number; readonly size: number; now: number } | null>(null)
  const { along, grows, place } = SIDES[side]
  useLayoutEffect(() => {
    document.documentElement.style.setProperty(`--panel-${panel}`, `${size}px`)
    onSize?.(size)
  }, [panel, size, onSize])

  const settle = (next: number) => {
    const settled = within(next)
    setSize(settled)
    remember(panel, settled)
  }
  const at = (event: PointerEvent) => (along === 'x' ? event.clientX : event.clientY)
  const end = () => {
    if (!from.current) return
    const { now } = from.current
    from.current = null
    setDragging(false)
    if (now !== sizeOf(panel)) remember(panel, now)
  }
  const down = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    from.current = { at: at(event), size, now: size }
    setDragging(true)
  }
  const move = (event: PointerEvent<HTMLDivElement>) => {
    if (!from.current) return
    const wanted = from.current.size + grows * (at(event) - from.current.at)
    if (onFold && wanted < least / 2) {
      setSize(from.current.size)
      from.current = null
      setDragging(false)
      onFold()
      return
    }
    from.current.now = within(wanted)
    setSize(from.current.now)
  }
  const keys = (event: KeyboardEvent<HTMLDivElement>) => {
    const arrows: Readonly<Record<string, number>> = ARROWS[along]
    const by = arrows[event.key]
    if (by !== undefined) settle(size + grows * by)
    else if (event.key === 'Home') settle(least)
    else if (event.key === 'End') settle(most)
    else if (event.key === 'Enter' && onFold) onFold()
    else return
    event.preventDefault()
    event.stopPropagation()
  }
  return (
    <div
      role="separator"
      aria-orientation={along === 'x' ? 'vertical' : 'horizontal'}
      aria-label={label}
      aria-valuenow={size}
      aria-valuemin={least}
      aria-valuemax={most}
      tabIndex={0}
      data-dragging={dragging ? '' : undefined}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={end}
      onLostPointerCapture={end}
      onDoubleClick={() => settle(start)}
      onKeyDown={keys}
      className={cn(
        'absolute z-40 touch-none select-none print:hidden pointer-coarse:before:absolute after:absolute after:rounded-pill after:bg-primary after:opacity-0 after:transition-opacity after:duration-quick hover:after:opacity-100 focus-visible:after:opacity-100 data-dragging:after:opacity-100',
        place,
        LOOK[along],
      )}
    />
  )
}
