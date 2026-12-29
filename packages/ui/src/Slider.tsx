import { useState, type ReactNode } from 'react'
import { cn } from './lib/cn'
import { NumberInput } from './NumberInput'
import { Slider as SliderPrimitive, SliderLabel } from './primitives/slider'

interface Under {
  layout?: 'under'
  labelHidden?: undefined
  start?: undefined
  end?: undefined
}

interface Beside {
  layout: 'beside'
  unit?: undefined
  said?: (value: number) => string
  end?: ReactNode
}

type Layout =
  | (Under & { unit?: undefined; said?: (value: number) => string })
  | (Under & { unit: string; said?: undefined })
  | (Beside & { labelHidden?: boolean; start?: undefined })
  | (Beside & { labelHidden?: undefined; start: ReactNode })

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
  unit,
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
                <span aria-hidden className="text-muted-foreground tabular-nums">
                  {start}
                </span>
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
      ) : unit ? (
        <div className="flex items-center gap-2">
          <SliderLabel className="min-w-0 flex-1">{label}</SliderLabel>
          <NumberInput
            label={label}
            unit={unit}
            value={shown}
            min={min}
            max={max}
            step={step}
            onChange={(next) => {
              onChange?.(next)
              onCommit?.(next)
            }}
          />
        </div>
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
