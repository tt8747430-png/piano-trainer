import { useState, type ReactNode } from 'react'
import { cn } from './lib/cn'
import { Slider as SliderPrimitive, SliderLabel } from './primitives/slider'

type Layout =
  | { layout?: 'under'; labelHidden?: undefined; start?: undefined; end?: undefined }
  | { layout: 'beside'; labelHidden?: boolean; start?: undefined; end?: ReactNode }
  | { layout: 'beside'; labelHidden?: undefined; start: ReactNode; end?: ReactNode }

type Changes =
  | { onChange: (value: number) => void; onCommit?: (value: number) => void }
  | { onChange?: undefined; onCommit: (value: number) => void }

type SliderProps = Layout &
  Changes & {
    label: string
    value: number
    min?: number
    max?: number
    step?: number
    said?: (value: number) => string
    setting?: string
    className?: string
  }

export function Slider({
  label,
  value,
  min = 0,
  max = 100,
  step = 1,
  said,
  layout = 'under',
  labelHidden = false,
  start,
  end,
  onChange,
  onCommit,
  setting,
  className,
}: SliderProps) {
  const [held, setHeld] = useState<number | null>(null)
  const shown = held ?? value
  const words = said?.(shown)
  const beside = layout === 'beside'
  const last = end ?? words
  return (
    <SliderPrimitive
      data-setting={setting}
      min={min}
      max={max}
      step={step}
      value={shown}
      said={said}
      onValueChange={(next) => {
        if (onCommit) setHeld(next)
        onChange?.(next)
      }}
      onValueCommitted={(next) => {
        setHeld(null)
        if (next !== value || onChange) onCommit?.(next)
      }}
      className={cn(beside ? 'flex min-h-10 items-center gap-3' : 'flex flex-col gap-2', className)}
    >
      {beside ? (
        <>
          <SliderLabel className={labelHidden ? 'sr-only' : 'order-first shrink-0 text-sm'}>
            {start === undefined ? (
              label
            ) : (
              <>
                <span aria-hidden>{start}</span>
                <span className="sr-only">{label}</span>
              </>
            )}
          </SliderLabel>
          {last === undefined ? null : (
            <span
              aria-hidden
              className="order-1 min-w-10 shrink-0 text-end text-sm text-muted-foreground tabular-nums"
            >
              {last}
            </span>
          )}
        </>
      ) : (
        <div className="flex justify-between gap-3">
          <SliderLabel>{label}</SliderLabel>
          <span aria-hidden className="text-muted-foreground tabular-nums">
            {words}
          </span>
        </div>
      )}
    </SliderPrimitive>
  )
}
