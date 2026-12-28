import { ItemPicture } from '@piano/ui/music'
import type { Course } from '@/entities/course'
import { useCourseOpening } from '../model/course-openings'

export function CourseMark({
  course,
  size = 'card',
}: {
  course: Pick<Course, 'id' | 'look'>
  size?: 'row' | 'card'
}) {
  const opening = useCourseOpening(course.id)
  return (
    <ItemPicture picture={{ kind: 'opening', opening, paint: course.look.paint }} size={size} />
  )
}
