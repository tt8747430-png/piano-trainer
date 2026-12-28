import { useTranslation } from 'react-i18next'
import { Choice, ControlRow, Picker, Stepper } from '@piano/ui'
import { Input } from '@piano/ui/primitives/input'
import { Switch } from '@piano/ui/primitives/switch'
import type { Control, Value } from '../model/controls'
import type { rangeOf } from '../model/playable'

const UNSET = ''
const LETTERS = 14
const CHIPS = 12

export function ControlField({
  control,
  range,
  onChange,
}: {
  control: Control
  range: ReturnType<typeof rangeOf>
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
            min={part ? 0 : range.min}
            max={part ? 1 : range.max}
            step={part ? 0.1 : range.step}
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
  const pick = (value: (typeof options)[number]['value']) =>
    onChange(value === UNSET ? undefined : value)
  if (options.length > CHIPS)
    return (
      <ControlRow code label={name}>
        {() => (
          <Picker
            look="bare"
            align="start"
            label={name}
            value={control.value ?? UNSET}
            options={options}
            onChange={pick}
          />
        )}
      </ControlRow>
    )
  const beside =
    options.length <= 3 && options.reduce((sum, { label }) => sum + label.length, 0) <= LETTERS
  return (
    <ControlRow code label={name} whole={!beside}>
      {() => (
        <Choice
          look={beside ? 'segments' : 'chips'}
          label={name}
          value={control.value ?? UNSET}
          options={options}
          onChange={pick}
        />
      )}
    </ControlRow>
  )
}
