import { readOpeningHand } from '@/entities/piece'
import type { PublicEntry } from '@/shared/api/public-library'
import { barTicks, isMeter } from '@piano/music'
import { openingNotesOf, type Opening } from '@piano/ui/music'

export function songOpening({
  openingHand,
  meta,
}: Pick<PublicEntry, 'openingHand' | 'meta'>): Opening | null {
  if (!openingHand) return null
  const meter = isMeter(meta.meter) ? meta.meter : '4/4'
  const hand = readOpeningHand(openingHand, barTicks(meter))
  return hand && openingNotesOf({ meter, ...hand }, hand.clef === 'bass' ? 'bass' : 'treble')
}
