import { barsOf, type Draft } from '@/features/score-editor'
import { schedule, type NoteSound } from '@/shared/lib/schedule'
import { arrangeDraft } from './arrange-draft'

const STAVES_ONLY = { rh: false, lh: false, staff: true } as const

export const hasTune = (draft: Pick<Draft, 'staves'>): boolean =>
  draft.staves.some(({ notes }) => notes.length > 0)

export function tuneOf(draft: Draft, from: number): NoteSound[] {
  const fromTick = barsOf(draft)[from]?.start ?? 0
  const performance = arrangeDraft(draft)
  const timing = (performance.timing ?? []).filter(({ marks }) => marks.expression === undefined)
  const { sounds } = schedule(
    { ...performance, timing },
    {
      tempo: draft.tempo,
      hands: STAVES_ONLY,
      fromTick,
    },
  )
  return sounds.filter((sound): sound is NoteSound => sound.kind === 'note')
}
