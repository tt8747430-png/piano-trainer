import { useRef, useState, type ChangeEvent, type ClipboardEvent, type KeyboardEvent } from 'react'
import type { NumberField } from '@base-ui/react/number-field'
import { useLocale } from './lib/use-locale'

const LARGE_STEP = 10
const WAITS_FOR_ENTER_OR_BLUR = new Set(['input-change', 'input-clear', 'input-paste'])

const EITHER_DECIMAL_SIGN = /[.,]/g
const ONE_DECIMAL_NUMBER = /^\s*[-−]?\d*[.,]\d+\s*$/

function pasteAsTyped(event: ClipboardEvent<HTMLInputElement>) {
  const pasted = event.clipboardData.getData('text/plain')
  if (!ONE_DECIMAL_NUMBER.test(pasted)) return
  event.preventDefault()
  const { currentTarget: box } = event
  const { selectionStart, selectionEnd, value } = box
  box.setRangeText(pasted.trim(), selectionStart ?? 0, selectionEnd ?? value.length, 'end')
  box.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertFromPaste' }))
}

const KEPT_BY_ENTER = {
  enterKeyHint: 'done',
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') event.currentTarget.blur()
  },
} as const

const decimalsOf = (step: number): number => String(step).split('.')[1]?.length ?? 0

export function useTypedNumber({
  value,
  min,
  max,
  step = 1,
  onlySteps = false,
  onChange,
}: {
  value: number
  min: number
  max: number
  step?: number
  onlySteps?: boolean
  onChange: (value: number) => void
}) {
  const locale = useLocale()
  const [shown, setShown] = useState<number | null>(value)
  const [was, setWas] = useState(value)
  if (was !== value) {
    setWas(value)
    setShown(value)
  }
  const grain = !onlySteps && Number.isInteger(step) ? 1 : step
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
    locale,
    format: { useGrouping: false },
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
  const decimalSign = (1.5).toLocaleString(locale).charAt(1)
  const readEitherSign = ({ currentTarget: box }: ChangeEvent<HTMLInputElement>) => {
    const { value: written, selectionEnd: caret } = box
    if (!/\d/.test(written)) setShown(null)
    const read = written.replace(EITHER_DECIMAL_SIGN, decimalSign)
    if (read === written) return
    box.value = read
    box.setSelectionRange(caret, caret)
  }
  const putBack = () => {
    if (shown === null) setShown(value)
  }
  return {
    field,
    input: { ...KEPT_BY_ENTER, onChange: readEitherSign, onPaste: pasteAsTyped, onBlur: putBack },
    keep,
  }
}
