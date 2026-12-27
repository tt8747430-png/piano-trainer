import { useId, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Choice, Picker, Stepper } from '@piano/ui'
import { Input } from '@piano/ui/primitives/input'
import { Switch } from '@piano/ui/primitives/switch'
import type { Control, Value } from '../model/controls'

const IN_A_ROW = 4
const LETTERS = 20
const MOST = 9999

export function ControlRow({
  label,
  code = false,
  beside = false,
  children,
}: {
  label: string
  code?: boolean
  beside?: boolean
  children: (id: string) => ReactNode
}) {
  const id = useId()
  return (
    <div
      className={
        beside
          ? 'flex min-h-11 items-center justify-between gap-3'
          : 'flex flex-col items-stretch gap-1.5 py-1.5'
      }
    >
      <label
        htmlFor={id}
        className={code ? 'font-mono text-footnote' : 'text-footnote font-semibold'}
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
  onChange,
}: {
  label: string
  value: V
  options: readonly { readonly value: V; readonly label: string }[]
  onChange: (value: V) => void
}) {
  const letters = options.reduce((sum, option) => sum + option.label.length, 0)
  return options.length <= IN_A_ROW && letters <= LETTERS ? (
    <Choice size="dense" label={label} options={options} value={value} onChange={onChange} />
  ) : (
    <Picker look="bare" label={label} options={options} value={value} onChange={onChange} />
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
      <ControlRow code beside label={name}>
        {(id) => <Switch id={id} checked={control.value} onCheckedChange={onChange} />}
      </ControlRow>
    )
  if (control.kind === 'text')
    return (
      <ControlRow code label={name}>
        {(id) => (
          <Input
            id={id}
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
      <ControlRow code beside label={name}>
        {() => (
          <Stepper
            label={name}
            value={value ?? 0}
            min={0}
            max={part ? 1 : MOST}
            step={part ? 0.1 : 1}
            format={(shown) => (value === undefined ? t('play.none') : shown)}
            onChange={(next) => onChange(part ? Math.round(next * 10) / 10 : next)}
          />
        )}
      </ControlRow>
    )
  }
  const options = control.values.map((value) => ({ value, label: String(value) }))
  const unset = control.optional || control.value === undefined
  return (
    <ControlRow code label={name}>
      {() => (
        <OneOf
          label={name}
          value={control.value ?? UNSET}
          options={unset ? [{ value: UNSET, label: t('play.none') }, ...options] : options}
          onChange={(value) => onChange(value === UNSET ? undefined : value)}
        />
      )}
    </ControlRow>
  )
}
