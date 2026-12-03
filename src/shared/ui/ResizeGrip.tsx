import { useRef, type KeyboardEvent, type PointerEvent } from 'react'
import { cn } from '@/shared/lib'

/** How far an arrow key moves a grip, in CSS px (the boards' 16). */
const STEP = 16

/**
 * A pane's resize grip (R74, EditorLaptop's VGRIP and HGRIP; Flat's panels): a hairline the pane's
 * edge, a 5 × 36 handle of the paper on it, 9 (or 13) to grab; dragged, the pane's size follows the
 * pointer within its bounds; ← → (or ↑ ↓) move it by 16. `vertical` sizes a width by its right edge,
 * `horizontal` a height by its top edge.
 */
export function ResizeGrip({
  orientation,
  label,
  value,
  min,
  max,
  onChange,
}: {
  orientation: 'vertical' | 'horizontal'
  label: string
  value: number
  min: number
  max: number
  onChange: (value: number) => void
}) {
  const start = useRef<{ at: number; value: number } | null>(null)
  const vertical = orientation === 'vertical'
  const within = (next: number) => Math.round(Math.max(min, Math.min(max, next)))
  const point = (event: PointerEvent) => (vertical ? event.clientX : -event.clientY)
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
      ? { ArrowLeft: -STEP, ArrowRight: STEP }[event.key]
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
        'relative z-5 flex shrink-0 touch-none items-center justify-center',
        vertical ? '-mx-1 w-2.25 cursor-col-resize' : '-my-1.5 h-3.25 cursor-row-resize',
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
          'relative rounded-[3px] bg-card shadow-[0_0_0_1px_var(--color-border)]',
          vertical ? 'h-9 w-1.25' : 'h-1.25 w-9',
        )}
      />
    </div>
  )
}
