import { isOneOf } from '@piano/ui/lib'
import { isSingleStaff, type SingleStaff, type StaffId } from '@piano/music/notation'
import { HAND_IDS, type HandId } from './parse-hands'

export type Layer = 'chords' | SingleStaff | HandId
export type NoteLayer = Exclude<Layer, 'chords'>
export const isHandLayer = isOneOf<HandId>(HAND_IDS)

export const isNoteLayer = (value: string): value is NoteLayer =>
  isHandLayer(value) || isSingleStaff(value)

export const layerStaff = (layer: NoteLayer): StaffId =>
  isHandLayer(layer) ? (layer === 'lh' ? 'bass' : 'treble') : layer

export const staffLayer = (staff: StaffId): NoteLayer =>
  isSingleStaff(staff) ? staff : staff === 'bass' ? 'lh' : 'rh'
