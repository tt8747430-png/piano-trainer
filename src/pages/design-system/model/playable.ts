import type { ComponentName } from './pages'

export const INNER: Partial<Record<ComponentName, readonly string[]>> = {
  Sheet: ['SheetContent'],
}

export const HIDDEN: Readonly<Record<string, readonly string[]>> = {
  Avatar: ['picture'],
  Group: ['label', 'value', 'loadingRows', 'action'],
  InlineText: ['max'],
  PianoKeyboard: ['swipe', 'markNotes'],
  Picker: ['spoken', 'none'],
  PlayButton: ['title'],
  Rail: ['value'],
  ResizeHandle: ['flip'],
  Row: ['as', 'checked', 'description', 'numeral', 'keys'],
  IconTile: ['numeral'],
}

export const ONLY_WITH: Readonly<
  Record<string, Readonly<Record<string, readonly [prop: string, value: unknown]>>>
> = {
  Choice: { columns: ['look', 'tiles'] },
  Row: { reason: ['disabled', true] },
}

interface Range {
  readonly min: number
  readonly max: number
  readonly step: number
}

const RANGES: Readonly<Record<string, Readonly<Record<string, Range>>>> = {
  MixerSlider: { value: { min: -100, max: 100, step: 5 } },
  RunReport: { accuracy: { min: 0, max: 100, step: 5 } },
}
const ANY: Range = { min: 0, max: 9999, step: 1 }

export function rangeOf(
  name: string,
  prop: string,
  props: Readonly<Record<string, unknown>>,
): Range {
  const known = RANGES[name]?.[prop]
  if (known) return known
  if (prop !== 'value') return ANY
  const { min, max, step } = props
  return {
    min: typeof min === 'number' ? min : ANY.min,
    max: typeof max === 'number' ? max : ANY.max,
    step: typeof step === 'number' ? step : ANY.step,
  }
}
