import { Link, useNavigate, useParams } from '@tanstack/react-router'
import { blankLesson, lessonById } from '@/entities/lesson'
import { selectDeviceLesson, useDeviceCourses } from '@/entities/course'
import { BackButton } from '@/shared/ui'
import { LessonEditor } from './LessonEditor'

export function LessonEditorPage() {
  const navigate = useNavigate()
  const { lessonId } = useParams({ from: '/shell/lessons/$lessonId/edit' })
  const own = useDeviceCourses(selectDeviceLesson(lessonId))
  const lesson = own ?? lessonById(lessonId) ?? blankLesson(lessonId)
  return (
    <LessonEditor
      key={lessonId}
      lesson={lesson}
      source={own ? { kind: 'own', lesson: own } : { kind: 'draft', id: lessonId }}
      back={<BackButton />}
      toLesson={<Link to="/lessons/$lessonId" params={{ lessonId }} />}
      edit={{
        editing: true,
        onDone: () =>
          void navigate({ to: '/lessons/$lessonId', params: { lessonId }, replace: true }),
        onEdit: () => undefined,
      }}
    />
  )
}
