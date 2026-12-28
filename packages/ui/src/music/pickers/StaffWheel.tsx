import { useEffect, useEffectEvent, useRef, type KeyboardEvent, type PointerEvent } from 'react'
import { cn } from '../../lib/cn'

const STEP = 28
const WHEEL_STEP = 40

interface WheelFigure {
  readonly label: string
  readonly values: readonly number[]
  readonly value: number
  readonly onChange: (value: number) => void
  readonly text?: (value: number) => string
}

const LINES = [54, 70, 86, 102, 118] as const

function Figure({ figure, place }: { figure: WheelFigure; place: 'top' | 'bottom' }) {
  const { label, values, value, onChange, text = String } = figure
  const at = Math.max(0, values.indexOf(value))
  const turn = (by: number) => {
    const next = values[Math.min(values.length - 1, Math.max(0, at + by))]
    if (next !== undefined && next !== value) onChange(next)
  }
  const neighbour = values[place === 'top' ? at - 1 : at + 1]
  const drag = useRef<{ y: number; moved: number } | null>(null)
  const onKeyDown = (event: KeyboardEvent) => {
    const by = { ArrowUp: 1, ArrowDown: -1, PageUp: 3, PageDown: -3 }[event.key]
    if (by !== undefined) turn(by)
    else if (event.key === 'Home') turn(-values.length)
    else if (event.key === 'End') turn(values.length)
    else return
    event.preventDefault()
  }
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    drag.current = { y: event.clientY, moved: 0 }
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  const onPointerMove = (event: PointerEvent) => {
    const start = drag.current
    if (!start) return
    const steps = Math.trunc((event.clientY - start.y) / STEP)
    if (steps === 0) return
    turn(-steps)
    drag.current = { y: start.y + steps * STEP, moved: start.moved + Math.abs(steps) }
  }
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const start = drag.current
    drag.current = null
    if (!start || start.moved > 0) return
    const box = event.currentTarget.getBoundingClientRect()
    const y = event.clientY - box.top
    if (place === 'top' && y < box.height / 3) turn(-1)
    if (place === 'bottom' && y > (box.height * 2) / 3) turn(1)
  }
  const wheel = useRef<HTMLDivElement>(null)
  const rolled = useRef(0)
  const roll = useEffectEvent((event: WheelEvent) => {
    event.preventDefault()
    rolled.current += event.deltaY
    const steps = Math.trunc(rolled.current / WHEEL_STEP)
    if (steps === 0) return
    rolled.current -= steps * WHEEL_STEP
    turn(-steps)
  })
  useEffect(() => {
    const element = wheel.current
    const onWheel = (event: WheelEvent) => roll(event)
    element?.addEventListener('wheel', onWheel, { passive: false })
    return () => element?.removeEventListener('wheel', onWheel)
  }, [])
  const centre = place === 'top' ? (LINES[0] + LINES[2]) / 2 : (LINES[2] + LINES[4]) / 2
  return (
    <div
      ref={wheel}
      role="spinbutton"
      tabIndex={0}
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={values[0]}
      aria-valuemax={values.at(-1)}
      aria-valuetext={text(value)}
      title={label}
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={() => (drag.current = null)}
      className={cn(
        'absolute inset-x-0 cursor-ns-resize touch-none select-none focus-visible:z-10 focus-visible:-outline-offset-3',
        place === 'top' ? 'top-0 h-[86px]' : 'top-[86px] h-[86px]',
      )}
    >
      {neighbour === undefined ? null : (
        <span
          aria-hidden
          style={{ top: place === 'top' ? 10 : 130 - 86 }}
          className="absolute inset-x-0 grid h-8 place-items-center font-score text-2xl leading-none font-semibold text-foreground/30"
        >
          {text(neighbour)}
        </span>
      )}
      <span
        aria-hidden
        style={{ top: centre - (place === 'top' ? 0 : 86) - 18 }}
        className="absolute inset-x-0 grid h-9 place-items-center font-score text-4xl leading-none font-extrabold tabular-nums"
      >
        {text(value)}
      </span>
    </div>
  )
}

export function StaffWheel({
  label,
  top,
  bottom,
}: {
  label: string
  top: WheelFigure
  bottom: WheelFigure | number
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-col items-center gap-2">
      <span aria-hidden className="text-sm font-semibold text-muted-foreground">
        {label}
      </span>
      <div className="relative h-43 w-28 overflow-hidden rounded-control border border-border bg-background mask-y-from-85%">
        {LINES.map((y) => (
          <i
            key={y}
            aria-hidden
            style={{ top: y }}
            className="absolute inset-x-2 h-px bg-foreground/50"
          />
        ))}
        <Figure figure={top} place="top" />
        {typeof bottom === 'number' ? (
          <span
            aria-hidden
            style={{ top: (LINES[2] + LINES[4]) / 2 - 18 }}
            className="absolute inset-x-0 grid h-9 place-items-center font-score text-4xl leading-none font-extrabold text-foreground/60"
          >
            {bottom}
          </span>
        ) : (
          <Figure figure={bottom} place="bottom" />
        )}
      </div>
    </div>
  )
}
