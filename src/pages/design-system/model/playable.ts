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
