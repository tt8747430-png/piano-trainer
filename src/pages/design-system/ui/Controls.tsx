import { useId, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Choice, Stepper } from '@piano/ui'
import { Input } from '@piano/ui/primitives/input'
import { Switch } from '@piano/ui/primitives/switch'
import type { Control, Value } from '../model/controls'

const IN_A_ROW = 4
const LETTERS = 20
const MOST = 9999

interface Named<V extends string | number> {
  readonly value: V
  readonly label: string
}

const fitsInARow = (options: readonly Named<string | number>[]) =>
  options.length <= IN_A_ROW &&
  options.reduce((sum, option) => sum + option.label.length, 0) <= LETTERS

export function ControlRow({
  label,
  code = false,
  whole = false,
  children,
}: {
  label: string
  code?: boolean
  whole?: boolean
  children: (id: string) => ReactNode
}) {
  const id = useId()
  return (
    <div
      data-whole={whole ? '' : undefined}
      className="flex min-h-12 items-center gap-x-4 py-1 data-whole:col-span-full max-sm:data-whole:flex-col max-sm:data-whole:items-start max-sm:data-whole:gap-1"
    >
      <label
        htmlFor={id}
        className={`w-24 shrink-0 wrap-anywhere text-footnote text-muted-foreground ${code ? 'font-mono' : ''}`}
      >
        {label}
      </label>
      {children(id)}
    </div>
  )
}

export function OneOf<V extends string | number>({
  label,
  value,
  options,
  joined = fitsInARow(options),
  onChange,
}: {
  label: string
  value: V
  options: readonly Named<V>[]
  joined?: boolean
  onChange: (value: V) => void
}) {
  return joined ? (
    <div>
      <Choice size="dense" label={label} options={options} value={value} onChange={onChange} />
    </div>
  ) : (
    <div className="min-w-0 flex-1">
      <Choice
        look="chips"
        className="flex-wrap"
        label={label}
        options={options}
        value={value}
        onChange={onChange}
      />
    </div>
  )
}

const UNSET = ''

export function ControlField({
  control,
  onChange,
}: {
  control: Control
  onChange: (value: Value) => void
}) {
  const { t } = useTranslation('design')
  const { name } = control
  if (control.kind === 'switch')
    return (
      <ControlRow code label={name}>
        {(id) => <Switch id={id} checked={control.value} onCheckedChange={onChange} />}
      </ControlRow>
    )
  if (control.kind === 'text')
    return (
      <ControlRow code label={name}>
        {(id) => (
          <Input
            id={id}
            className="min-w-0 max-w-64 flex-1"
            value={control.value}
            onChange={(event) => onChange(event.currentTarget.value)}
          />
        )}
      </ControlRow>
    )
  if (control.kind === 'number') {
    const { value } = control
    const part = value !== undefined && !Number.isInteger(value)
    return (
      <ControlRow code label={name}>
        {() => (
          <Stepper
            label={name}
            value={value ?? 0}
            min={0}
            max={part ? 1 : MOST}
            step={part ? 0.1 : 1}
            format={(shown) => (value === undefined ? t('play.unset') : shown)}
            onChange={(next) => onChange(part ? Math.round(next * 10) / 10 : next)}
          />
        )}
      </ControlRow>
    )
  }
  const values = control.values.map((value) => ({ value, label: String(value) }))
  const unset = control.optional || control.value === undefined
  const options = unset ? [{ value: UNSET, label: t('play.unset') }, ...values] : values
  return (
    <ControlRow code label={name} whole={!fitsInARow(options)}>
      {() => (
        <OneOf
          label={name}
          value={control.value ?? UNSET}
          options={options}
          onChange={(value) => onChange(value === UNSET ? undefined : value)}
        />
      )}
    </ControlRow>
  )
}
