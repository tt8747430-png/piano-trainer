import { NumberField } from '@base-ui/react/number-field'
import { Minus, Plus } from 'lucide-react'
import { useId, type ComponentProps, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { OWN_TIP_HOOK } from './lib/dom-hooks'
import { cn } from './lib/cn'
import { useTypedNumber } from './use-typed-number'

const TRACK =
  'flex w-fit shrink-0 items-center rounded-control bg-muted p-1 has-[input:focus]:inset-ring-2 has-[input:focus]:inset-ring-primary large-text:max-w-full'

const BUTTON =
  'relative grid h-9 w-10 shrink-0 place-items-center rounded-inner border border-border bg-card text-foreground reacts after:absolute after:-inset-1 disabled:border-transparent disabled:bg-transparent disabled:text-muted-foreground/50 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-muted-foreground/50 large-text:w-8 [&_svg]:size-4.5'

const VALUE = 'text-center text-base font-semibold tabular-nums'

const WORDS = 'min-w-24 px-2 whitespace-nowrap large-text:min-w-0 large-text:flex-1'

type StepperValue = string | number

interface StepperWords {
  readonly label: string
  readonly decrease?: string
  readonly increase?: string
}

interface NumberSteps {
  readonly value: number
  readonly min: number
  readonly max: number
  readonly step?: number
  readonly values?: undefined
  readonly format?: ((value: number) => ReactNode) | undefined
  readonly onChange: (value: number) => void
}

interface ListSteps<V extends StepperValue> {
  readonly value: V
  readonly values: readonly V[]
  readonly format?: ((value: V) => ReactNode) | undefined
  readonly onChange: (value: V) => void
}

type Named<Steps> = Steps & { readonly label: string; readonly less: string; readonly more: string }

export function Stepper(props: StepperWords & NumberSteps): ReactNode
export function Stepper<V extends StepperValue>(props: StepperWords & ListSteps<V>): ReactNode
export function Stepper<V extends StepperValue>({
  decrease,
  increase,
  ...steps
}: StepperWords & (NumberSteps | ListSteps<V>)) {
  const { t } = useTranslation('common')
  const less = decrease ?? t('stepper.decrease', { label: steps.label })
  const more = increase ?? t('stepper.increase', { label: steps.label })
  return steps.values === undefined ? (
    <NumberStepper {...steps} less={less} more={more} />
  ) : (
    <ListStepper {...steps} less={less} more={more} />
  )
}

function StepButton({
  by,
  disabled = false,
  ...press
}: { by: -1 | 1 } & Omit<ComponentProps<'button'>, 'type' | 'className' | 'children'>) {
  return (
    <button
      {...press}
      {...OWN_TIP_HOOK.on('')}
      type="button"
      aria-disabled={disabled || undefined}
      className={BUTTON}
    >
      {by < 0 ? <Minus aria-hidden /> : <Plus aria-hidden />}
    </button>
  )
}

function Said({
  className,
  ...output
}: { className?: string } & Pick<ComponentProps<'output'>, 'id' | 'children'>) {
  return <output {...output} aria-live="polite" className={cn(VALUE, WORDS, className)} />
}

function ListStepper<V extends StepperValue>({
  label,
  value,
  values,
  format = String,
  onChange,
  less,
  more,
}: Named<ListSteps<V>>) {
  const at = values.indexOf(value)
  const button = (by: -1 | 1) => {
    const next = values[at + by]
    return (
      <StepButton
        by={by}
        aria-label={by < 0 ? less : more}
        disabled={next === undefined}
        onClick={() => {
          if (next !== undefined) onChange(next)
        }}
      />
    )
  }
  return (
    <div role="group" aria-label={label} className={TRACK}>
      {button(-1)}
      <Said>{format(value)}</Said>
      {button(1)}
    </div>
  )
}

function NumberStepper({
  label,
  value,
  min,
  max,
  step = 1,
  format,
  onChange,
  less,
  more,
}: Named<NumberSteps>) {
  const said = useId()
  const { field } = useTypedNumber({ value, min, max, step, onChange })
  return (
    <NumberField.Root {...field}>
      <NumberField.Group aria-label={label} className={TRACK}>
        <NumberField.Decrement aria-label={less} render={<StepButton by={-1} />} />
        <span
          className={cn(
            'group/value relative grid place-items-center *:[grid-area:1/1]',
            format && 'min-w-24 large-text:min-w-0 large-text:flex-1',
          )}
        >
          <NumberField.Input
            aria-label={label}
            aria-describedby={format ? said : undefined}
            enterKeyHint="done"
            onKeyDown={(event) => {
              if (event.key === 'Enter') event.currentTarget.blur()
            }}
            className={cn(
              VALUE,
              'h-9 w-16 min-w-0 bg-transparent px-0 outline-none',
              format && 'absolute inset-0 size-full opacity-0 focus:opacity-100',
            )}
          />
          <Said
            id={said}
            className={
              format ? 'pointer-events-none group-has-[input:focus]/value:invisible' : 'sr-only'
            }
          >
            {format ? format(value) : value}
          </Said>
        </span>
        <NumberField.Increment aria-label={more} render={<StepButton by={1} />} />
      </NumberField.Group>
    </NumberField.Root>
  )
}
