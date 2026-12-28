import { NumberField } from '@base-ui/react/number-field'
import { Minus, Plus } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from './lib/cn'

const WAITS_FOR_ENTER_OR_BLUR = new Set(['input-change', 'input-clear', 'input-paste'])

const TRACK =
  'flex w-fit shrink-0 items-center rounded-control bg-muted p-1 has-[input:focus]:inset-ring-2 has-[input:focus]:inset-ring-primary large-text:max-w-full'

const BUTTON =
  'relative grid h-9 w-10 shrink-0 place-items-center rounded-inner border border-border bg-card text-foreground transition-colors duration-quick hover:duration-0 ease-out after:absolute after:-inset-1 hover:border-input active:bg-muted-strong disabled:border-transparent disabled:bg-transparent disabled:text-muted-foreground/50 large-text:w-8 [&_svg]:size-4.5'

const VALUE = 'text-center text-base font-semibold tabular-nums'

interface StepperProps {
  label: string
  value: number
  min: number
  max: number
  step?: number
  format?: (value: number) => ReactNode
  typed?: boolean
  wide?: boolean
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
  wide = false,
  onChange,
  less,
  more,
}: Named) {
  const button = (by: -1 | 1) => {
    const name = by < 0 ? less : more
    const Icon = by < 0 ? Minus : Plus
    return (
      <button
        type="button"
        aria-label={name}
        disabled={by < 0 ? value <= min : value >= max}
        onClick={() => onChange(Math.min(max, Math.max(min, value + by * step)))}
        className={BUTTON}
      >
        <Icon aria-hidden />
      </button>
    )
  }
  return (
    <div role="group" aria-label={label} className={TRACK}>
      {button(-1)}
      <output
        aria-live="polite"
        className={cn(
          VALUE,
          'px-2 whitespace-nowrap large-text:min-w-0 large-text:flex-1',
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
  wide = false,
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
  return (
    <NumberField.Root
      value={shown}
      min={min}
      max={max}
      step={step}
      largeStep={10}
      onValueChange={(next, details) =>
        WAITS_FOR_ENTER_OR_BLUR.has(details.reason) ? setShown(next) : keep(next)
      }
      onValueCommitted={keep}
    >
      <NumberField.Group aria-label={label} className={TRACK}>
        <NumberField.Decrement aria-label={less} className={BUTTON}>
          <Minus aria-hidden />
        </NumberField.Decrement>
        <NumberField.Input
          aria-label={label}
          aria-describedby={format ? said : undefined}
          enterKeyHint="done"
          className={cn(VALUE, 'h-9 w-16 min-w-0 bg-transparent px-0 outline-none', wide && 'w-24')}
        />
        <NumberField.Increment aria-label={more} className={BUTTON}>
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
