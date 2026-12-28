import { ItemPicture, type ItemPictureSize } from '@piano/ui/music'
import type { Course } from '@/entities/course'
import { useCourseOpening } from '../model/course-openings'

export function CoursePicture({
  course,
  size,
  className,
}: {
  course: Pick<Course, 'id' | 'look'>
  size: ItemPictureSize
  className?: string
}) {
  const opening = useCourseOpening(course.id)
  return (
    <ItemPicture
      picture={{ kind: 'opening', opening, paint: course.look.paint }}
      size={size}
      className={className}
    />
  )
}
