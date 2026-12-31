import type { NoteVoice } from '@piano/music'
import type { LyricsPlace, LyricsPlaces } from './beams'
import { isSingleStaff, type Score, type StaffId } from './types'

export function ownLyricsPlace(
  places: LyricsPlaces | undefined,
  { condensed }: Pick<Score, 'condensed'>,
  staff: StaffId,
  voice: NoteVoice,
): LyricsPlace | undefined {
  const others = isSingleStaff(staff) ? condensed?.[staff] : undefined
  if (!others || voice === 1) return places?.[staff]?.[voice]
  const from = others[voice - 2]
  return from && places?.[from]?.[1]
}
