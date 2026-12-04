import type { Performance } from '@/shared/lib/arrangement'
import type { Tick } from '@/shared/lib/music'
import { schedule, type NoteSound } from '@/shared/lib/schedule'

const STAVES_ONLY = { rh: false, lh: false, staff: true } as const

export function tuneFrom(performance: Performance, tempo: number, fromTick: Tick): NoteSound[] {
  const timing = (performance.timing ?? []).filter(({ marks }) => marks.expression === undefined)
  const { sounds } = schedule({ ...performance, timing }, { tempo, hands: STAVES_ONLY, fromTick })
  return sounds.filter((sound): sound is NoteSound => sound.kind === 'note')
}
