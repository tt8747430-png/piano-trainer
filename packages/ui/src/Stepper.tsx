import { NumberField } from '@base-ui/react/number-field'
import { Minus, Plus } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from './lib/cn'

const WAITS_FOR_ENTER_OR_BLUR = new Set(['input-change', 'input-clear', 'input-paste'])

const BUTTON =
  'grid size-11 shrink-0 place-items-center rounded-control text-foreground transition-colors duration-quick ease-out hover:bg-muted active:bg-muted-strong focus-visible:-outline-offset-3 disabled:text-muted-foreground/50 disabled:hover:bg-transparent [&_svg]:size-5'

const LOOKS = {
  joined: {
    group:
      'flex w-fit shrink-0 items-center rounded-control bg-card ring-1 ring-input has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-ring large-text:max-w-full',
    button: cn(BUTTON, 'large-text:w-8'),
    value: 'text-sm font-semibold',
    field: 'h-11 w-16 bg-transparent px-0 outline-none',
  },
  apart: {
    group: 'flex w-fit items-center gap-2',
    button: cn(BUTTON, 'border border-input bg-card disabled:hover:bg-card'),
    value: 'text-base font-semibold',
    field:
      'h-11 w-20 min-w-0 rounded-control border border-input bg-card outline-none focus-visible:ring-2 focus-visible:ring-ring',
  },
} as const

interface StepperProps {
  label: string
  value: number
  min: number
  max: number
  step?: number
  format?: (value: number) => ReactNode
  typed?: boolean
  look?: keyof typeof LOOKS
  wide?: boolean
  disabled?: boolean
  onChange: (value: number) => void
  decrease?: string
  increase?: string
}

export function Stepper({ typed = false, ...props }: StepperProps) {
  const { t } = useTranslation('common')
  const less = props.decrease ?? t('stepper.decrease', { label: props.label })
  const more = props.increase ?? t('stepper.increase', { label: props.label })
  const named = { ...props, less, more }
  return typed ? <TypedNumber {...named} /> : <ShownNumber {...named} />
}

type Named = Omit<StepperProps, 'typed' | 'decrease' | 'increase'> & { less: string; more: string }

function ShownNumber({
  label,
  value,
  min,
  max,
  step = 1,
  format = String,
  look = 'joined',
  wide = false,
  disabled = false,
  onChange,
  less,
  more,
}: Named) {
  const parts = LOOKS[look]
  const button = (by: -1 | 1) => {
    const name = by < 0 ? less : more
    const Icon = by < 0 ? Minus : Plus
    return (
      <button
        type="button"
        aria-label={name}
        title={name}
        disabled={disabled || (by < 0 ? value <= min : value >= max)}
        onClick={() => onChange(Math.min(max, Math.max(min, value + by * step)))}
        className={parts.button}
      >
        <Icon aria-hidden />
      </button>
    )
  }
  return (
    <div role="group" aria-label={label} className={parts.group}>
      {button(-1)}
      <output
        aria-live="polite"
        className={cn(
          'text-center whitespace-nowrap tabular-nums large-text:min-w-0 large-text:flex-1',
          parts.value,
          wide ? 'min-w-24' : 'min-w-16',
        )}
      >
        {format(value)}
      </output>
      {button(1)}
    </div>
  )
}

function TypedNumber({
  label,
  value,
  min,
  max,
  step = 1,
  format,
  look = 'joined',
  wide = false,
  disabled = false,
  onChange,
  less,
  more,
}: Named) {
  const said = useId()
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
      largeStep={10}
      disabled={disabled}
      onValueChange={(next, details) =>
        WAITS_FOR_ENTER_OR_BLUR.has(details.reason) ? setShown(next) : keep(next)
      }
      onValueCommitted={keep}
    >
      <NumberField.Group aria-label={label} className={parts.group}>
        <NumberField.Decrement aria-label={less} title={less} className={parts.button}>
          <Minus aria-hidden />
        </NumberField.Decrement>
        <NumberField.Input
          aria-label={label}
          aria-describedby={format ? said : undefined}
          enterKeyHint="done"
          className={cn('text-center tabular-nums', parts.value, parts.field, wide && 'w-24')}
        />
        <NumberField.Increment aria-label={more} title={more} className={parts.button}>
          <Plus aria-hidden />
        </NumberField.Increment>
      </NumberField.Group>
      {format ? (
        <span id={said} hidden>
          {format(value)}
        </span>
      ) : null}
    </NumberField.Root>
  )
}
