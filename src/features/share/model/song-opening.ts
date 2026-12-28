import { readOpeningHand } from '@/entities/piece'
import type { PublicEntry } from '@/shared/api/public-library'
import { barTicks, beatsPerBar, C_MAJOR, isMeter, parseKey } from '@piano/music'
import { notate, type Score } from '@piano/music/notation'

export function songOpening({
  openingHand,
  meta,
}: Pick<PublicEntry, 'openingHand' | 'meta'>): Score | null {
  if (!openingHand) return null
  const meter = isMeter(meta.meter) ? meta.meter : '4/4'
  const ticks = barTicks(meter)
  const hand = readOpeningHand(openingHand, ticks)
  return (
    hand &&
    notate({
      key: parseKey(meta.key ?? '') ?? C_MAJOR,
      meter,
      plain: true,
      bars: hand.bars.map((bar) => ({ ...bar, beats: beatsPerBar(meter) })),
      notes: hand.notes.map((note) => ({ ...note, hand: 'staff', staff: 0 })),
      chords: [],
      staves: [{ clef: hand.clef ?? 'treble' }],
      piano: false,
    })
  )
}
