import { say, type WayBack, type EditingAction } from '@piano/ui'
import { useLocale } from '@piano/ui/lib'
import { useNavigate } from '@tanstack/react-router'
import { useState, type ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { useLessonsRepository, type Lesson, type LessonEditing } from '@/entities/lesson'
import { useLessonDraft } from '@/features/edit-score'
import { localText } from '@/shared/i18n'
import { useEditedItem } from '@/shared/lib'
import { DraftScreen, inBothLanguages, LessonTextEditor, OpenScore } from '@/widgets/document'
import { SavedAtOnceScreen } from './SavedAtOnceScreen'

type LessonSource =
  | { readonly kind: 'draft'; readonly id: string; readonly course?: string }
  | { readonly kind: 'personal'; readonly editing: LessonEditing }

interface EditorProps {
  lesson: Lesson
  back: WayBack
  edit?: EditingAction | undefined
}

export function LessonEditor({
  source,
  toLesson,
  ...props
}: EditorProps & { source: LessonSource; toLesson: ReactElement }) {
  return source.kind === 'personal' ? (
    <PersonalLessonEditor {...props} editing={source.editing} />
  ) : (
    <DraftLessonEditor {...props} toLesson={toLesson} id={source.id} course={source.course} />
  )
}

function PersonalLessonEditor({
  lesson,
  editing,
  back,
  edit,
}: EditorProps & { editing: LessonEditing }) {
  const { t } = useTranslation('common')
  const locale = useLocale()
  const lessons = useLessonsRepository()
  const [open, setOpen] = useState({ times: 0, lesson })
  const saving = useEditedItem<Lesson>({
    stored: () => lessons.item(lesson.id),
    subscribe: lessons.subscribe,
    write: (next, elsewhere) => {
      if (elsewhere && editing.keepBeside(elsewhere.theirs, t('otherDevice.version')))
        say(t('otherDevice.lesson', { count: 1 }))
      editing.save({ ...next, id: lesson.id })
    },
    reopen: (now) => setOpen(({ times }) => ({ times: times + 1, lesson: now })),
  })
  const change = (typed: Lesson) => {
    const next = inBothLanguages(typed, locale)
    setOpen(({ times }) => ({ times, lesson: next }))
    saving.save(next)
  }
  return (
    <SavedAtOnceScreen
      title={localText(lesson.title, locale)}
      back={back}
      edit={edit}
      flush={saving.flush}
    >
      <LessonTextEditor
        key={`${open.times}-${locale}`}
        locale={locale}
        initial={open.lesson}
        onChange={change}
      />
    </SavedAtOnceScreen>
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
  toLesson: ReactElement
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
  const title = localText((draft.value ?? lesson).title, locale)
  return (
    <DraftScreen
      draft={draft}
      heading={title}
      edit={edit}
      back={back}
      backTo={{ link: toLesson, label: t('edit.back') }}
      editorsOnly={t('edit.editorsOnly')}
      unreadable={t('edit.unreadable')}
      layout="page"
    >
      {(initial) => (
        <OpenScore value={openScore}>
          <LessonTextEditor key={locale} locale={locale} initial={initial} onChange={draft.save} />
        </OpenScore>
      )}
    </DraftScreen>
  )
}
