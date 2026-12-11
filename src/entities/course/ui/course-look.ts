import type { Paint } from '@/shared/ui'
import type { Shelf } from '../model/types'

export const SHELF_PAINT: Readonly<Record<Shelf, Paint>> = {
  beginner: 'grass',
  intermediate: 'sky',
  technique: 'sand',
  chords: 'yellow',
  'method-books': 'lilac',
}
