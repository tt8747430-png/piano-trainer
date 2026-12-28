import { useState } from 'react'
import type { NumberField } from '@base-ui/react/number-field'

const WAITS_FOR_ENTER_OR_BLUR = new Set(['input-change', 'input-clear', 'input-paste'])

export function useTypedNumber({
  value,
  min,
  max,
  step = 1,
  onChange,
}: {
  value: number
  min: number
  max: number
  step?: number
  onChange: (value: number) => void
}) {
  const [shown, setShown] = useState<number | null>(value)
  const [was, setWas] = useState(value)
  if (was !== value) {
    setWas(value)
    setShown(value)
  }
  const grain = Number.isInteger(step) ? 1 : step
  const keep = (next: number | null) => {
    if (next === null) return setShown(value)
    const within = Math.min(max, Math.max(min, Math.round(next / grain) * grain))
    setShown(within)
    if (within !== value) onChange(within)
  }
  const field: NumberField.Root.Props = {
    value: shown,
    min,
    max,
    step,
    largeStep: 10,
    onValueChange: (next, details) =>
      WAITS_FOR_ENTER_OR_BLUR.has(details.reason) ? setShown(next) : keep(next),
    onValueCommitted: keep,
  }
  return { field, keep }
}
