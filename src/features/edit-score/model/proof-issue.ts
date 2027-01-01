import type { PlacedNote } from '@piano/music/arrangement'
import type { Draft, NoteLayer } from '@/entities/piece'
import type { Tick } from '@piano/music'
import { singleStaff } from '@piano/music/notation'

export type ProofKind =
  | 'barLong'
  | 'barShort'
  | 'tooHigh'
  | 'tooLow'
  | 'tooWide'
  | 'tooMany'
  | 'noRepeatEnd'
  | 'noSegno'
  | 'noCoda'
  | 'noToCoda'
  | 'noFine'
  | 'endingNumber'
  | 'endingRepeat'
  | 'sameTime'
  | 'sameTempo'
  | 'sameDynamic'
  | 'noDynamic'

export interface ProofIssue {
  readonly kind: ProofKind
  readonly at: Tick
  readonly layer: NoteLayer | null
  readonly by?: Tick
}

export type StaffNotes = readonly [NoteLayer, readonly PlacedNote[]]

export function staffNotes(draft: Draft): StaffNotes[] {
  return [
    ...(draft.leadSheet ? [] : [['rh', draft.hands.rh] as const, ['lh', draft.hands.lh] as const]),
    ...draft.staves.map((staff, place) => [singleStaff(place), staff.notes] as const),
  ]
}
