import { Link, useNavigate, useParams } from '@tanstack/react-router'
import { BackButton } from '@/shared/ui'
import { CourseEditor } from './CourseEditor'

export function CourseEditorPage() {
  const navigate = useNavigate()
  const { courseId } = useParams({ from: '/shell/courses/$courseId/edit' })
  return (
    <CourseEditor
      key={courseId}
      courseId={courseId}
      back={<BackButton />}
      toCourse={<Link to="/courses/$courseId" params={{ courseId }} />}
      edit={{
        editing: true,
        onDone: () =>
          void navigate({ to: '/courses/$courseId', params: { courseId }, replace: true }),
        onEdit: () => undefined,
      }}
    />
  )
}
