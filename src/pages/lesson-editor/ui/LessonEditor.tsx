import { useNavigate } from '@tanstack/react-router'
import { useRef, useState, type ReactElement, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { Lesson } from '@/entities/lesson'
import { useOwnLessonsStoreApi, type OwnLesson } from '@/entities/own-lessons'
import { useLessonDraft } from '@/features/edit-original'
import { saveOwnLesson } from '@/features/manage-own-lessons'
import { localText, useLocale } from '@/shared/i18n'
import { useRestingSave } from '@/shared/lib'
import type { EditAction } from '@/shared/ui'
import { DraftScreen, LocalScreen } from '@/widgets/content-editor'
import { inBothLanguages, LessonDocument, OpenScore } from '@/widgets/lesson-document'

type LessonSource =
  | { readonly kind: 'draft'; readonly id: string; readonly course?: string }
  | { readonly kind: 'own'; readonly lesson: OwnLesson }

interface EditorProps {
  lesson: Lesson
  back: ReactNode
  toLesson: ReactElement
  edit?: EditAction | undefined
}

export function LessonEditor({ source, ...props }: EditorProps & { source: LessonSource }) {
  return source.kind === 'own' ? (
    <OwnLessonEditor {...props} lesson={source.lesson} />
  ) : (
    <DraftLessonEditor {...props} id={source.id} course={source.course} />
  )
}

function OwnLessonEditor({
  lesson,
  back,
  edit,
}: Omit<EditorProps, 'lesson'> & { lesson: OwnLesson }) {
  const locale = useLocale()
  const store = useOwnLessonsStoreApi()
  const [initial] = useState(lesson)
  const saving = useRestingSave((next: Lesson) =>
    saveOwnLesson(store, { ...inBothLanguages(next, locale), id: lesson.id }),
  )
  const done: EditAction = {
    editing: true,
    onEdit: () => undefined,
    onDone: () => {
      saving.flush()
      edit?.onDone()
    },
  }
  return (
    <LocalScreen heading={localText(lesson.title, locale)} back={back} edit={done}>
      <LessonDocument locale={locale} initial={initial} onChange={saving.save} />
    </LocalScreen>
  )
}

function DraftLessonEditor({
  lesson,
  id,
  back,
  toLesson,
  edit,
  course,
}: EditorProps & {
  id: string
  course: string | undefined
}) {
  const { t } = useTranslation('learn')
  const locale = useLocale()
  const draft = useLessonDraft(lesson, id)
  const navigate = useNavigate()
  const openScore = (n: number) =>
    void draft.flush().then(() =>
      navigate({
        to: '/lessons/$lessonId/example',
        params: { lessonId: lesson.id },
        search: { n, ...(course ? { course } : {}) },
      }),
    )
  const written = useRef<{ opened: number; lesson: Lesson } | null>(null)
  const save = (next: Lesson) => {
    written.current = { opened: draft.opened, lesson: next }
    draft.save(next)
  }
  const opened = draft.load.state === 'ready' ? draft.load.value : lesson
  const title = localText(opened.title, locale)
  return (
    <DraftScreen
      draft={draft}
      heading={title}
      edit={edit}
      title={title}
      back={back}
      backTo={{ link: toLesson, label: t('edit.back') }}
      editorsOnly={t('edit.editorsOnly')}
      unreadable={t('edit.unreadable')}
      oneTap
    >
      {(initial) => {
        const last = written.current?.opened === draft.opened ? written.current.lesson : initial
        return (
          <OpenScore value={openScore}>
            <LessonDocument key={locale} locale={locale} initial={last} onChange={save} />
          </OpenScore>
        )
      }}
    </DraftScreen>
  )
}
