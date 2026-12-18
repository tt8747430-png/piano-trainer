import { BookOpen, Hand } from 'lucide-react'
import { PAGE_PICTURES, type Paint, type Tile } from '@/shared/ui'
import type { ExerciseGroup, ExerciseShelf } from '../model/types'

const SHELF_TILES: Readonly<Partial<Record<ExerciseShelf, Tile>>> = {
  technique: { icon: Hand, paint: 'grass', picture: PAGE_PICTURES.drill },
  jazz: { icon: BookOpen, paint: 'lilac', picture: PAGE_PICTURES.sixdim },
}

const NEW_SHELF: Tile = { icon: BookOpen, paint: 'sand' }

export const shelfTile = (shelf: ExerciseShelf): Tile => SHELF_TILES[shelf] ?? NEW_SHELF

const GROUP_PAINT: Readonly<Partial<Record<ExerciseGroup, Paint>>> = {
  virtuoso: 'grass',
  fiveFinger: 'grass',
  barryHarris: 'lilac',
  jonny: 'sky',
}

export const groupPaint = (group: ExerciseGroup): Paint => GROUP_PAINT[group] ?? 'sand'
