import { useRef, type KeyboardEvent, type PointerEvent } from 'react'
import { cn } from './lib/cn'

const STEP = 16

export function ResizeHandle({
  orientation,
  label,
  value,
  min,
  max,
  flip = false,
  onChange,
}: {
  orientation: 'vertical' | 'horizontal'
  label: string
  value: number
  min: number
  max: number
  flip?: boolean
  onChange: (value: number) => void
}) {
  const start = useRef<{ at: number; value: number } | null>(null)
  const vertical = orientation === 'vertical'
  const within = (next: number) => Math.round(Math.max(min, Math.min(max, next)))
  const point = (event: PointerEvent) =>
    vertical ? (flip ? -event.clientX : event.clientX) : -event.clientY
  const down = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId)
    start.current = { at: point(event), value }
  }
  const move = (event: PointerEvent<HTMLDivElement>) => {
    if (!start.current) return
    onChange(within(start.current.value + point(event) - start.current.at))
  }
  const up = () => {
    start.current = null
  }
  const keys = (event: KeyboardEvent<HTMLDivElement>) => {
    const by = vertical
      ? { ArrowLeft: flip ? STEP : -STEP, ArrowRight: flip ? -STEP : STEP }[event.key]
      : { ArrowDown: -STEP, ArrowUp: STEP }[event.key]
    if (by === undefined) return
    event.preventDefault()
    onChange(within(value + by))
  }
  return (
    <div
      role="separator"
      aria-orientation={orientation}
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={min}
      aria-valuemax={max}
      tabIndex={0}
      title={label}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onKeyDown={keys}
      className={cn(
        'relative z-5 flex shrink-0 touch-none items-center justify-center pointer-coarse:before:absolute focus-visible:-outline-offset-3',
        vertical
          ? '-mx-1 w-2.25 cursor-col-resize before:-inset-x-4.5 before:inset-y-0'
          : '-my-1.5 h-3.25 cursor-row-resize before:inset-x-0 before:-inset-y-4',
      )}
    >
      <span
        aria-hidden
        className={cn(
          'absolute bg-border',
          vertical ? 'inset-y-0 left-1 w-px' : 'inset-x-0 top-1.5 h-px',
        )}
      />
      <span
        aria-hidden
        className={cn(
          'relative rounded-full bg-card line-out',
          vertical ? 'h-9 w-1.25' : 'h-1.25 w-9',
        )}
      />
    </div>
  )
}
