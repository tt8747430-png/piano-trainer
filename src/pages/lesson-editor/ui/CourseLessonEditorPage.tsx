import { useUp } from '@piano/ui/lib'
import { Link, useNavigate, useParams } from '@tanstack/react-router'
import { courseLesson } from '@/entities/course'
import { blankLesson } from '@/entities/lesson'
import { LessonEditor } from './LessonEditor'

export function CourseLessonEditorPage() {
  const navigate = useNavigate()
  const goUp = useUp()
  const { courseId, lessonId } = useParams({ from: '/shell/courses/$courseId/$lessonId/edit' })
  const place = courseLesson(courseId, lessonId)
  const id = `${courseId}/${lessonId}`
  const toLesson = {
    to: '/courses/$courseId/$lessonId',
    params: { courseId, lessonId },
  } as const
  return (
    <LessonEditor
      key={id}
      lesson={place?.lesson ?? blankLesson(lessonId)}
      source={{ kind: 'draft', id, course: courseId }}
      back
      toLesson={
        place ? <Link {...toLesson} /> : <Link to="/courses/$courseId/edit" params={{ courseId }} />
      }
      edit={{
        editing: true,
        onDone: () => (place ? void navigate({ ...toLesson, replace: true }) : goUp()),
        onEdit: () => undefined,
      }}
    />
  )
}
