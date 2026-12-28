import { PAINT } from '@piano/ui'
import { cn } from '@piano/ui/lib'
import { OpeningNotes } from '@piano/ui/music'
import type { Course } from '@/entities/course'
import { useCourseOpening } from '../model/course-openings'

const SIZE = {
  row: 'size-12 rounded-control large-text:hidden',
  head: 'size-16 rounded-card',
} as const

export function CourseMark({
  course,
  size = 'head',
}: {
  course: Pick<Course, 'id' | 'look'>
  size?: keyof typeof SIZE
}) {
  const opening = useCourseOpening(course.id)
  return (
    <span
      className={cn(
        'shrink-0 overflow-hidden text-ink picture-edge',
        PAINT[course.look.paint].full,
        SIZE[size],
      )}
    >
      <OpeningNotes opening={opening} spaces={9} />
    </span>
  )
}
