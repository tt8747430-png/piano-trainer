import { NumberField } from '@base-ui/react/number-field'
import { useTranslation } from 'react-i18next'
import { cn } from './lib/cn'
import { Input } from './primitives/input'
import { useTypedNumber } from './use-typed-number'

export function NumberInput({
  label,
  unit,
  value,
  min,
  max,
  step = 1,
  onChange,
}: {
  label: string
  unit?: string | undefined
  value: number
  min: number
  max: number
  step?: number
  onChange: (value: number) => void
}) {
  const { t } = useTranslation('common')
  const { field, input } = useTypedNumber({ value, min, max, step, onlySteps: true, onChange })
  return (
    <NumberField.Root {...field} className={cn(unit && 'flex items-center gap-2')}>
      <NumberField.Input
        aria-label={unit ? t('withUnit', { label, unit }) : label}
        {...input}
        render={
          <Input
            className={cn('text-foreground tabular-nums', unit && 'w-16 shrink-0 text-right')}
          />
        }
      />
      {unit ? <span className="w-14 min-w-fit text-sm text-muted-foreground">{unit}</span> : null}
    </NumberField.Root>
  )
}
