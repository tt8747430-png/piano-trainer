import { useUp } from '@piano/ui/lib'
import { Link, useNavigate, useParams } from '@tanstack/react-router'
import { useCourse } from '@/entities/course'
import { CourseEditor } from './CourseEditor'

export function CourseEditorPage() {
  const navigate = useNavigate()
  const goUp = useUp()
  const { courseId } = useParams({ from: '/shell/courses/$courseId/edit' })
  const course = useCourse(courseId)
  const toCourse = { to: '/courses/$courseId', params: { courseId } } as const
  return (
    <CourseEditor
      key={courseId}
      courseId={courseId}
      back
      toCourse={course ? <Link {...toCourse} /> : <Link to="/courses" />}
      edit={{
        editing: true,
        onDone: () => (course ? void navigate({ ...toCourse, replace: true }) : goUp()),
        onEdit: () => undefined,
      }}
    />
  )
}
