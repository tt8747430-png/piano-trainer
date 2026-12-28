import { ScreenHeader } from '@piano/ui'
import { useLocale } from '@piano/ui/lib'
import type { EditAction } from '@piano/ui'
import { useNavigate } from '@tanstack/react-router'
import { useRef, useState, type ReactElement, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { Lesson, LessonEditing } from '@/entities/lesson'
import { useLessonDraft } from '@/features/edit-score'
import { localText } from '@/shared/i18n'
import { useRestingSave } from '@/shared/lib'
import { DraftScreen, inBothLanguages, LessonTextEditor, OpenScore } from '@/widgets/document'

type LessonSource =
  | { readonly kind: 'draft'; readonly id: string; readonly course?: string }
  | { readonly kind: 'personal'; readonly editing: LessonEditing }

interface EditorProps {
  lesson: Lesson
  back: ReactNode
  toLesson: ReactElement
  edit?: EditAction | undefined
}

export function LessonEditor({ source, ...props }: EditorProps & { source: LessonSource }) {
  return source.kind === 'personal' ? (
    <PersonalLessonEditor {...props} editing={source.editing} />
  ) : (
    <DraftLessonEditor {...props} id={source.id} course={source.course} />
  )
}

function PersonalLessonEditor({
  lesson,
  editing,
  back,
  edit,
}: EditorProps & { editing: LessonEditing }) {
  const locale = useLocale()
  const [initial] = useState(lesson)
  const saving = useRestingSave((next: Lesson) =>
    editing.save({ ...inBothLanguages(next, locale), id: lesson.id }),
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
    <div className="flex w-full flex-col pb-8 max-lg:gap-4">
      <ScreenHeader
        title={localText(lesson.title, locale)}
        back={back}
        titleStyle="on-page"
        edit={done}
      />
      <LessonTextEditor locale={locale} initial={initial} onChange={saving.save} />
    </div>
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
      layout="page"
    >
      {(initial) => {
        const last = written.current?.opened === draft.opened ? written.current.lesson : initial
        return (
          <OpenScore value={openScore}>
            <LessonTextEditor key={locale} locale={locale} initial={last} onChange={save} />
          </OpenScore>
        )
      }}
    </DraftScreen>
  )
}
