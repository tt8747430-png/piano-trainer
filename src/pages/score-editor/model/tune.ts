import { tuneFrom } from '@/features/record-take'
import { barsOf, type Draft } from '@/features/score-editor'
import type { NoteSound } from '@/shared/lib/schedule'
import { arrangeDraft } from './arrange-draft'

export const hasTune = (draft: Pick<Draft, 'staves'>): boolean =>
  draft.staves.some(({ notes }) => notes.length > 0)

export const tuneOf = (draft: Draft, from: number): NoteSound[] =>
  tuneFrom(arrangeDraft(draft), draft.tempo, barsOf(draft)[from]?.start ?? 0)
