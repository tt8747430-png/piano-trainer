import { dataHook } from './lib/data-hook'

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
export const OWN_TIP_HOOK = dataHook('own-tip')
export const STATUS_BAR_HOOK = dataHook<'card'>('status-bar')
export const MIDI_HOOK = dataHook<number>('midi')
