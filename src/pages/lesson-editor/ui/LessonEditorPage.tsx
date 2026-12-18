import { Link, useNavigate, useParams } from '@tanstack/react-router'
import { blankLesson, useLesson, useLessonEditing } from '@/entities/lesson'
import { BackButton } from '@/shared/ui'
import { LessonEditor } from './LessonEditor'

export function LessonEditorPage() {
  const navigate = useNavigate()
  const { lessonId } = useParams({ from: '/shell/lessons/$lessonId/edit' })
  const lesson = useLesson(lessonId) ?? blankLesson(lessonId)
  const editing = useLessonEditing(lessonId)
  return (
    <LessonEditor
      key={lessonId}
      lesson={lesson}
      source={editing ? { kind: 'personal', editing } : { kind: 'draft', id: lessonId }}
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
