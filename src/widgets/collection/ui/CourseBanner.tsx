import { PAINT } from '@piano/ui'
import { cn } from '@piano/ui/lib'
import { OpeningNotes } from '@piano/ui/music'
import type { Course } from '@/entities/course'
import { useCourseOpening } from '../model/course-openings'

export function CourseBanner({ course }: { course: Pick<Course, 'id' | 'look'> }) {
  const opening = useCourseOpening(course.id)
  return (
    <div
      aria-hidden
      className={cn(
        'h-33 overflow-hidden rounded-card py-4 text-ink picture-edge',
        PAINT[course.look.paint].full,
      )}
    >
      <OpeningNotes opening={opening} spaces={26} withClef />
    </div>
  )
}
