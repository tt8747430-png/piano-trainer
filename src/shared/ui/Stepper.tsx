import { Minus, Plus } from 'lucide-react'
import { useId } from 'react'
import { cn } from '@/shared/lib'
import { NumberEntry } from './NumberEntry'

export function Stepper({
  label,
  value,
  min,
  max,
  step = 1,
  format = String,
  typed = false,
  disabled = false,
  wide = false,
  onChange,
  decrease,
  increase,
}: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  format?: (value: number) => string
  typed?: boolean
  disabled?: boolean
  wide?: boolean
  onChange: (value: number) => void
  decrease: string
  increase: string
}) {
  const said = useId()
  if (typed)
    return (
      <>
        <NumberEntry
          label={label}
          value={value}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          decrease={decrease}
          increase={increase}
          describedBy={said}
          onChange={onChange}
        />
        <span id={said} hidden>
          {format(value)}
        </span>
      </>
    )
  const button = (by: -1 | 1) => {
    const name = by < 0 ? decrease : increase
    const next = value + by * step
    const Icon = by < 0 ? Minus : Plus
    return (
      <button
        type="button"
        aria-label={name}
        title={name}
        disabled={disabled || (by < 0 ? value <= min : value >= max)}
        onClick={() => onChange(Math.min(max, Math.max(min, next)))}
        className="flex size-11 shrink-0 items-center justify-center rounded-control text-foreground transition-colors hover:bg-muted disabled:text-muted-foreground/50 disabled:hover:bg-transparent [&_svg]:size-5"
      >
        <Icon aria-hidden />
      </button>
    )
  }
  return (
    <div
      role="group"
      aria-label={label}
      className="flex shrink-0 items-center rounded-control bg-card ring-1 ring-border"
    >
      {button(-1)}
      <output
        aria-live="polite"
        className={cn(
          'text-center text-subhead font-semibold whitespace-nowrap tabular-nums',
          wide ? 'min-w-24' : 'min-w-16',
        )}
      >
        {format(value)}
      </output>
      {button(1)}
    </div>
  )
}
