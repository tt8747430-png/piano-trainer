import { isSingleStaff, stavesInOrder } from '@piano/music/notation'
import { staffLayer, type Layer, type NoteLayer } from '@/entities/piece'

export interface Rows {
  readonly staves: readonly unknown[]
  readonly leadSheet: boolean
  readonly pianoAt?: number | undefined
}

export function shownRows(draft: Rows): Layer[] {
  return [
    'chords',
    ...stavesInOrder(draft.staves.length, draft.pianoAt)
      .filter((staff) => isSingleStaff(staff) || !draft.leadSheet)
      .map(staffLayer),
  ]
}

export const topStaff = (draft: Rows): NoteLayer =>
  shownRows(draft).find((row): row is NoteLayer => row !== 'chords') ?? 'rh'

export const staffLeftFor = (draft: Rows): Layer => (draft.leadSheet ? topStaff(draft) : 'rh')
