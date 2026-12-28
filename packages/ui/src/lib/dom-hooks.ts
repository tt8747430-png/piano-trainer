import { dataHook } from './data-hook'

export type HookedSlot =
  | 'sheet-system'
  | 'sheet-page'
  | 'system-divider'
  | 'page-canvas'
  | 'sheet-pill'
  | 'score'
  | 'caret'
  | 'caret-place'
  | 'magic-margin'
  | 'notes-chosen'
  | 'loop'
  | 'washed'
  | 'screen-bar'
  | 'sticky-bar'
  | 'dialog-content'
  | 'alert-dialog-content'
  | 'notes-zone'
  | 'key-grid'
  | 'chord-slot'

export const GRIP_HOOK = dataHook<'start' | 'end'>('grip')
export const BAR_HOOK = dataHook<number>('bar')
export const POINTER_HOOK = dataHook<never>('pointer')
export const SLOT_HOOK = dataHook<HookedSlot>('slot')
