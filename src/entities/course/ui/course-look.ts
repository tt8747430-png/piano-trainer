import type { Paint } from '@/shared/ui'
import type { Course, Shelf } from '../model/types'

export const SHELF_PAINT: Readonly<Record<Shelf, Paint>> = {
  beginner: 'grass',
  intermediate: 'sky',
  technique: 'sand',
  chords: 'yellow',
  'method-books': 'lilac',
}

export const coursePaint = (course: Pick<Course, 'look' | 'shelf'>): Paint =>
  course.look?.paint ?? (course.shelf ? SHELF_PAINT[course.shelf] : 'sky')
