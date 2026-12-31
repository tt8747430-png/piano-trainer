import { tuneFrom, arrangeDraft } from '@/features/edit-score'
import { barsOf, type Draft } from '@/entities/piece'
import type { NoteSound } from '@/shared/lib/schedule'

export const hasTune = (draft: Pick<Draft, 'staves'>): boolean =>
  draft.staves.some(({ extra, notes }) => !extra && notes.length > 0)

export const tuneOf = (draft: Draft, from: number): NoteSound[] =>
  tuneFrom(arrangeDraft(draft), draft.tempo, barsOf(draft)[from]?.start ?? 0)
