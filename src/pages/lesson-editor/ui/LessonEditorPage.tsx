import { useUp } from '@piano/ui/lib'
import { Link, notFound, useNavigate, useParams, useSearch } from '@tanstack/react-router'
import { blankLesson, useLesson, useLessonEditing, useLessonsRepository } from '@/entities/lesson'
import { LessonEditor } from './LessonEditor'

export function LessonEditorPage() {
  const navigate = useNavigate()
  const goUp = useUp()
  const { lessonId } = useParams({ from: '/shell/lessons/$lessonId/edit' })
  const search = useSearch({ from: '/shell/lessons/$lessonId/edit' })
  const lesson = useLesson(lessonId)
  const editing = useLessonEditing(lessonId)
  if (useLessonsRepository().missing(lessonId)) throw notFound()
  const toLesson = { to: '/lessons/$lessonId', params: { lessonId }, search } as const
  return (
    <LessonEditor
      key={lessonId}
      lesson={lesson ?? blankLesson(lessonId)}
      source={editing ? { kind: 'personal', editing } : { kind: 'draft', id: lessonId }}
      back
      toLesson={lesson ? <Link {...toLesson} /> : <Link to="/" />}
      edit={{
        editing: true,
        onDone: () => (lesson ? void navigate({ ...toLesson, replace: true }) : goUp()),
        onEdit: () => undefined,
      }}
    />
  )
}
