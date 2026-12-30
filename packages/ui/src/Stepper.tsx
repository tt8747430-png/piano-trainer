import { NumberField } from '@base-ui/react/number-field'
import { Minus, Plus } from 'lucide-react'
import { use, useId, useState, type ComponentProps, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { ButtonPlaceContext } from './button-place'
import { OWN_TIP_HOOK, SLOT_HOOK } from './lib/dom-hooks'
import { cn } from './lib/cn'
import { useRowSurface } from './row-surface'
import { useTypedNumber } from './use-typed-number'

const TRACK =
  'flex w-fit shrink-0 items-center h-11 rounded-control border border-input bg-card px-0.75 large-text:max-w-full'

const TYPED_IN =
  'has-[input:focus]:border-primary has-[input:focus]:inset-ring has-[input:focus]:inset-ring-primary'

const STEPS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', 'Shift'])

const IN_A_ROW = 'h-9 border-transparent bg-muted px-0'

function useTrack() {
  const inRow = use(ButtonPlaceContext) === 'row'
  const inRows = useRowSurface() !== 'page'
  return cn(TRACK, (inRow || inRows) && IN_A_ROW)
}

const BUTTON =
  'relative grid size-9 shrink-0 place-items-center rounded-inner text-foreground reacts focus-visible:-outline-offset-2 after:absolute after:-inset-1 disabled:text-muted-foreground/50 aria-disabled:text-muted-foreground/50 large-text:w-8 [&_svg]:size-4.5'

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
  const track = useTrack()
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
    <div role="group" aria-label={label} className={track}>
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
  const track = useTrack()
  const said = useId()
  const [stepped, setStepped] = useState(false)
  const { field, input } = useTypedNumber({ value, min, max, step, onChange })
  return (
    <NumberField.Root {...field}>
      <NumberField.Group
        {...SLOT_HOOK.on('stepper')}
        aria-label={label}
        className={cn(track, !stepped && TYPED_IN)}
        onPointerDownCapture={({ target }) => setStepped(!(target instanceof HTMLInputElement))}
        onKeyDownCapture={({ key }) => {
          if (!STEPS.has(key)) setStepped(false)
        }}
        onBlur={() => setStepped(false)}
      >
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
            {...input}
            className={cn(
              VALUE,
              'h-9 w-16 min-w-0 bg-transparent px-0 outline-none',
              format && 'absolute inset-0 size-full opacity-0',
              format && !stepped && 'focus:opacity-100',
            )}
          />
          <Said
            id={said}
            className={cn(
              format ? 'pointer-events-none' : 'sr-only',
              format && !stepped && 'group-has-[input:focus]/value:invisible',
            )}
          >
            {format ? format(value) : value}
          </Said>
        </span>
        <NumberField.Increment aria-label={more} render={<StepButton by={1} />} />
      </NumberField.Group>
    </NumberField.Root>
  )
}
