import { isOneOf } from '@piano/ui/lib'
import type { Crossing } from '@piano/music'
import { crossedStaff, isSingleStaff, type SingleStaff, type StaffId } from '@piano/music/notation'
import { HAND_IDS, type HandId } from './parse-hands'

export type Layer = 'chords' | SingleStaff | HandId
export type NoteLayer = Exclude<Layer, 'chords'>
export const isHandLayer = isOneOf<HandId>(HAND_IDS)

export const isNoteLayer = (value: string): value is NoteLayer =>
  isHandLayer(value) || isSingleStaff(value)

export const layerStaff = (layer: NoteLayer): StaffId =>
  isHandLayer(layer) ? (layer === 'lh' ? 'bass' : 'treble') : layer

export const layerAcross = (layer: NoteLayer, crossing: Crossing | undefined): NoteLayer =>
  crossing ? staffLayer(crossedStaff(layerStaff(layer), crossing)) : layer

export const crossingTo = (from: NoteLayer, to: NoteLayer): Crossing | undefined =>
  from === to
    ? undefined
    : isHandLayer(from)
      ? to === (from === 'rh' ? 'lh' : 'rh')
        ? from === 'rh'
          ? 'below'
          : 'above'
        : undefined
      : (['above', 'below'] as const).find((crossing) => layerAcross(from, crossing) === to)

export const staffLayer = (staff: StaffId): NoteLayer =>
  isSingleStaff(staff) ? staff : staff === 'bass' ? 'lh' : 'rh'
