import { dataHook } from './data-hook'

type HookedSlot =
  | 'stepper'
  | 'checkbox-picture'
  | 'sheet-system'
  | 'sheet-page'
  | 'song-print'
  | 'written-music'
  | 'system-divider'
  | 'page-canvas'
  | 'score-scroller'
  | 'score'
  | 'line-labels'
  | 'caret'
  | 'caret-place'
  | 'magic-margin'
  | 'insert-stop'
  | 'notes-chosen'
  | 'loop'
  | 'changed'
  | 'weak'
  | 'screen-bar'
  | 'printed-title'
  | 'dialog-content'
  | 'alert-dialog-content'
  | 'notes-zone'
  | 'key-grid'
  | 'keys-scroller'
  | 'table-scroller'
  | 'chord-slot'

export const GRIP_HOOK = dataHook<'start' | 'end'>('grip')
export const BAR_HOOK = dataHook<number>('bar')
export const POINTER_HOOK = dataHook<never>('pointer')
export const DRAWS_RING_HOOK = dataHook<never>('draws-ring')
export const BESIDE_PAGE_HOOK = dataHook<never>('beside-page')
export const SLOT_HOOK = dataHook<HookedSlot>('slot')

export type ScreenArea =
  | 'bar'
  | 'keys'
  | 'sheet'
  | 'status'
  | 'work'
  | 'dock'
  | 'transport'
  | 'lead'
  | 'actions'
  | 'middle'
  | 'title'
  | 'chords'
  | 'strip'
  | 'words'

export const AREA_HOOK = dataHook<ScreenArea>('area')
export const CHOOSE_AT_HOOK = dataHook<number>('choose-at')
export const WHY_OFF_HOOK = dataHook('why-off')
export const SLIDE_ROW_HOOK = dataHook<string>('slide-row')
export const HOLDS_HOOK = dataHook('holds')
export const OWN_TIP_HOOK = dataHook('own-tip')
export const STATUS_BAR_HOOK = dataHook<'bar' | 'page'>('status-bar')
export const MIDI_HOOK = dataHook<number>('midi')
