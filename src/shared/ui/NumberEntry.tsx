import { NumberField } from '@base-ui/react/number-field'
import { Minus, Plus } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { cn } from '@/shared/lib'

// Typing waits for Enter or leaving the field; every other way of changing the number acts at once.
const TYPING = new Set(['input-change', 'input-clear', 'input-paste'])

const LOOKS = {
  // Buttons and number in one framed group, as the kit's Stepper draws it.
  joined: {
    group: 'flex shrink-0 items-center rounded-control bg-card ring-1 ring-border',
    button:
      'flex size-11 shrink-0 items-center justify-center rounded-control text-foreground transition-colors hover:bg-muted disabled:text-muted-foreground/50 disabled:hover:bg-transparent [&_svg]:size-5',
    input:
      'h-11 w-16 bg-transparent px-0 text-center text-subhead font-semibold tabular-nums outline-none',
  },
  // Outlined round buttons either side of a field, as the tempo field draws it.
  apart: {
    group: 'flex items-center gap-2',
    button:
      'grid size-11 shrink-0 place-items-center rounded-control border border-input bg-card text-foreground transition-colors hover:bg-muted disabled:opacity-50 disabled:hover:bg-card [&_svg]:size-5',
    input:
      'h-11 w-20 min-w-0 rounded-control border border-input bg-card text-center text-base font-semibold tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ring',
  },
} as const

// A number to type or step, on Base UI's NumberField: a spinbutton that steps by arrows (Shift
// for the large step), Page Up and Down, Home and End, and repeats while a button is held.
export function NumberEntry({
  label,
  value,
  min,
  max,
  step = 1,
  largeStep = 10,
  disabled = false,
  decrease,
  increase,
  look = 'joined',
  describedBy,
  scrub,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  largeStep?: number
  disabled?: boolean
  decrease: string
  increase: string
  look?: keyof typeof LOOKS
  describedBy?: string
  // A label to drag sideways to change the number, as in a design app.
  scrub?: ReactNode
  onChange: (value: number) => void
}) {
  const [shown, setShown] = useState<number | null>(value)
  const [was, setWas] = useState(value)
  if (was !== value) {
    setWas(value)
    setShown(value)
  }
  const keep = (next: number | null) => {
    if (next === null) return setShown(value)
    const within = Math.min(max, Math.max(min, Math.round(next / step) * step))
    setShown(within)
    if (within !== value) onChange(within)
  }
  const parts = LOOKS[look]
  return (
    <NumberField.Root
      value={shown}
      min={min}
      max={max}
      step={step}
      largeStep={largeStep}
      disabled={disabled}
      onValueChange={(next, details) => (TYPING.has(details.reason) ? setShown(next) : keep(next))}
      onValueCommitted={keep}
    >
      {scrub ? (
        <NumberField.ScrubArea direction="horizontal" className="cursor-ew-resize">
          {scrub}
        </NumberField.ScrubArea>
      ) : null}
      <NumberField.Group aria-label={label} className={parts.group}>
        <NumberField.Decrement aria-label={decrease} title={decrease} className={parts.button}>
          <Minus aria-hidden />
        </NumberField.Decrement>
        <NumberField.Input
          aria-label={label}
          aria-describedby={describedBy}
          enterKeyHint="done"
          className={cn(parts.input)}
        />
        <NumberField.Increment aria-label={increase} title={increase} className={parts.button}>
          <Plus aria-hidden />
        </NumberField.Increment>
      </NumberField.Group>
    </NumberField.Root>
  )
}
