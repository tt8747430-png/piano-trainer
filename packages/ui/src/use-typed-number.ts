import { useRef, useState } from 'react'
import type { NumberField } from '@base-ui/react/number-field'

const LARGE_STEP = 10
const WAITS_FOR_ENTER_OR_BLUR = new Set(['input-change', 'input-clear', 'input-paste'])

const decimalsOf = (step: number): number => String(step).split('.')[1]?.length ?? 0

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
  const whole = (next: number) =>
    Number((Math.round(next / grain) * grain).toFixed(decimalsOf(grain)))
  const typed = useRef(false)
  const keep = (next: number | null) => {
    typed.current = false
    if (next === null) return setShown(value)
    const within = Math.min(max, Math.max(min, whole(next)))
    setShown(within)
    if (within !== value) onChange(within)
  }
  const field: NumberField.Root.Props = {
    value: shown,
    min,
    max,
    step,
    largeStep: step * LARGE_STEP,
    onValueChange: (next, details) => {
      if (!WAITS_FOR_ENTER_OR_BLUR.has(details.reason)) return keep(next)
      typed.current = true
      setShown(next)
    },
    onValueCommitted: (next) => {
      if (typed.current) keep(next)
    },
  }
  return { field, keep }
}
