import type { OptionShape } from './controls'
import type { ComponentName } from './pages'

export const INNER: Partial<Record<ComponentName, readonly string[]>> = {
  Sheet: ['SheetContent'],
}

const INVALID: OptionShape = { name: 'aria-invalid', type: 'boolean', required: false }

export const ADDED: Readonly<Record<string, readonly OptionShape[]>> = {
  Input: [INVALID],
  Textarea: [INVALID],
}

export const HIDDEN: Readonly<Record<string, readonly string[]>> = {
  Avatar: ['picture'],
  Choice: ['again', 'bare'],
  FilterSheet: ['sorted'],
  FormField: ['checked'],
  Group: ['label', 'value', 'loadingRows', 'size'],
  InlineText: ['max'],
  Input: ['checked'],
  NameField: ['checked'],
  NumberEntry: ['largeStep'],
  PianoKeyboard: ['swipe', 'markNotes'],
  Picker: ['spoken', 'none'],
  ProgressRing: ['track'],
  Rail: ['value'],
  ResizeGrip: ['flip'],
  Row: ['as', 'checked', 'description', 'numeral', 'keys'],
  Said: ['primary', 'quiet', 'pair'],
  StatusMark: ['tone'],
  TileMark: ['numeral'],
}

export const ONLY_WITH: Readonly<
  Record<string, Readonly<Record<string, readonly [prop: string, value: unknown]>>>
> = {
  Choice: { columns: ['look', 'tiles'], tone: ['look', 'chips'], scroll: ['look', 'chips'] },
  Row: { reason: ['disabled', true] },
}

interface Range {
  readonly min: number
  readonly max: number
  readonly step: number
}

const RANGES: Readonly<Record<string, Readonly<Record<string, Range>>>> = {
  PanSlider: { value: { min: -100, max: 100, step: 10 } },
  VolumeSlider: { value: { min: 0, max: 100, step: 5 } },
  RunHero: { accuracy: { min: 0, max: 100, step: 5 } },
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
