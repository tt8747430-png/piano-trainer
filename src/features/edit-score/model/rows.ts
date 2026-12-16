import { singleStaff } from '@/shared/lib/notation'
import { type Layer, type NoteLayer } from '@/entities/piece'

interface Rows {
  readonly staves: readonly unknown[]
  readonly leadSheet: boolean
}

export function shownRows(draft: Rows): Layer[] {
  return [
    'chords',
    ...draft.staves.map((_, place) => singleStaff(place)),
    ...(draft.leadSheet ? [] : (['rh', 'lh'] as const)),
  ]
}

export const topStaff = (draft: Rows): NoteLayer =>
  shownRows(draft).find((row): row is NoteLayer => row !== 'chords') ?? 'rh'

export const staffLeftFor = (draft: Rows): Layer => (draft.leadSheet ? topStaff(draft) : 'rh')
