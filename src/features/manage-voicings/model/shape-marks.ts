import { shapeNotes, type Shape, type Midi } from '@/shared/lib/music'
import { nameMark, type KeyMark } from '@/shared/ui'

export function shapeMarks(shape: Shape): Map<Midi, KeyMark> {
  return new Map(
    shapeNotes(shape).map(({ key, note, role }) => [key, nameMark({ role, note })] as const),
  )
}
