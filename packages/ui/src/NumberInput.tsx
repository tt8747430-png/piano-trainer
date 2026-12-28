import { NumberField } from '@base-ui/react/number-field'
import type { ChangeEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from './lib/cn'
import { Input } from './primitives/input'
import { useTypedNumber } from './use-typed-number'

const EITHER_DECIMAL_SIGN = /[.,]/g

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
  const { field } = useTypedNumber({ value, min, max, step, onlySteps: true, onChange })
  const decimalSign = (1.5).toLocaleString(field.locale).charAt(1)
  const readEitherSign = ({ currentTarget: input }: ChangeEvent<HTMLInputElement>) => {
    const { value: typed, selectionEnd: caret } = input
    const read = typed.replace(EITHER_DECIMAL_SIGN, decimalSign)
    if (read === typed) return
    input.value = read
    input.setSelectionRange(caret, caret)
  }
  return (
    <NumberField.Root {...field} className={cn(unit && 'flex items-center gap-2')}>
      <NumberField.Input
        aria-label={unit ? t('withUnit', { label, unit }) : label}
        enterKeyHint="done"
        onChange={readEitherSign}
        onKeyDown={(event) => {
          if (event.key === 'Enter') event.currentTarget.blur()
        }}
        render={
          <Input
            className={cn(
              'text-foreground tabular-nums',
              unit && 'h-10 w-16 shrink-0 text-right pointer-coarse:h-11',
            )}
          />
        }
      />
      {unit ? <span className="w-14 min-w-fit text-sm text-muted-foreground">{unit}</span> : null}
    </NumberField.Root>
  )
}
