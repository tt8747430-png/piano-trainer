import { Link, notFound, useNavigate, useParams, useSearch } from '@tanstack/react-router'
import { blankLesson, useLesson, useLessonEditing, useLessonsRepository } from '@/entities/lesson'
import { BackButton } from '@/shared/ui'
import { LessonEditor } from './LessonEditor'

export function LessonEditorPage() {
  const navigate = useNavigate()
  const { lessonId } = useParams({ from: '/shell/lessons/$lessonId/edit' })
  const search = useSearch({ from: '/shell/lessons/$lessonId/edit' })
  const lesson = useLesson(lessonId) ?? blankLesson(lessonId)
  const editing = useLessonEditing(lessonId)
  if (useLessonsRepository().missing(lessonId)) throw notFound()
  return (
    <LessonEditor
      key={lessonId}
      lesson={lesson}
      source={editing ? { kind: 'personal', editing } : { kind: 'draft', id: lessonId }}
      back={<BackButton />}
      toLesson={<Link to="/lessons/$lessonId" params={{ lessonId }} search={search} />}
      edit={{
        editing: true,
        onDone: () =>
          void navigate({ to: '/lessons/$lessonId', params: { lessonId }, search, replace: true }),
        onEdit: () => undefined,
      }}
    />
  )
}
