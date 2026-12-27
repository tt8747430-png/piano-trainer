import { nameMark, type KeyMark } from '@piano/ui/music'
import { shapeNotes, type Shape, type Midi } from '@piano/music'

export function shapeMarks(shape: Shape): Map<Midi, KeyMark> {
  return new Map(
    shapeNotes(shape).map(({ key, note, role }) => [key, nameMark({ role, note })] as const),
  )
}
