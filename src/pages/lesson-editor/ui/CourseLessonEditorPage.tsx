import { Link, useNavigate, useParams } from '@tanstack/react-router'
import { courseLesson } from '@/entities/course'
import { blankLesson } from '@/entities/lesson'
import { BackButton } from '@/shared/ui'
import { LessonEditor } from './LessonEditor'

export function CourseLessonEditorPage() {
  const navigate = useNavigate()
  const { courseId, lessonId } = useParams({ from: '/shell/courses/$courseId/$lessonId/edit' })
  const place = courseLesson(courseId, lessonId)
  const id = `${courseId}/${lessonId}`
  if (!place)
    return (
      <LessonEditor
        key={id}
        lesson={blankLesson(lessonId)}
        source={{ kind: 'draft', id, course: courseId }}
        back={<BackButton />}
        toLesson={<Link to="/courses/$courseId/edit" params={{ courseId }} />}
      />
    )
  return (
    <LessonEditor
      key={id}
      lesson={place.lesson}
      source={{ kind: 'draft', id, course: courseId }}
      back={<BackButton />}
      toLesson={<Link to="/courses/$courseId/$lessonId" params={{ courseId, lessonId }} />}
      edit={{
        editing: true,
        onDone: () =>
          void navigate({
            to: '/courses/$courseId/$lessonId',
            params: { courseId, lessonId },
            replace: true,
          }),
        onEdit: () => undefined,
      }}
    />
  )
}
