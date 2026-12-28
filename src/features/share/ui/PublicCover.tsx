import { OpeningCover } from '@piano/ui/music'
import type { ComponentProps } from 'react'
import type { PublicEntry } from '@/shared/api/public-library'
import { itemPaint } from '../model/item-paint'
import { openingBars } from '../model/opening-bars'

export function PublicCover({
  entry,
  ...look
}: { entry: PublicEntry } & Omit<ComponentProps<typeof OpeningCover>, 'bars' | 'paint'>) {
  return <OpeningCover bars={openingBars(entry)} paint={itemPaint(entry.id)} {...look} />
}
