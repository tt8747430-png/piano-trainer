import type { Lesson } from '@/entities/lesson'
import { useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useDeviceCoursesApi } from '@/entities/course'
import { useProgressStoreApi } from '@/entities/progress'
import { lessonStepId } from '@/entities/step'
import { duplicateOwnLesson, renameOwnLesson } from '@/features/manage-items'
import { ResetStepsRow } from '@/features/progress'
import { localText, useLocale } from '@/shared/i18n'
import { type SettingsWindowOpen } from '@/shared/lib'
import { say, sayUndo, SettingsWindow, ThingHead } from '@/shared/ui'
import { deleteOwn, InCoursesRow, OwnDeleteGroup, OwnItemRows } from '@/widgets/collection'
import { LessonMark } from './LessonMark'

export function OwnLessonSettings({
  lesson,
  open,
  onOpenChange,
}: { lesson: Lesson } & SettingsWindowOpen) {
  const { t } = useTranslation('learn')
  const locale = useLocale()
  const navigate = useNavigate()
  const store = useDeviceCoursesApi()
  const progress = useProgressStoreApi()
  const title = localText(lesson.title, locale)
  const step = lessonStepId(lesson.id)
  return (
    <SettingsWindow open={open} onOpenChange={onOpenChange} title={t('settings.title')}>
      <div className="flex flex-col gap-6">
        <ThingHead
          mark={<LessonMark />}
          name={title}
          line={t('own.lessonLine', { count: lesson.sections.length })}
        />
        <OwnItemRows
          title={title}
          words={{ group: t('settings.lesson'), rename: t('own.renameLesson') }}
          onRename={(name) => renameOwnLesson(store, lesson.id, name)}
          onDuplicate={() => {
            const copy = duplicateOwnLesson(store, lesson.id, t('own.copyName', { name: title }))
            if (!copy) return
            say(t('own.duplicated'))
            void navigate({ to: '/lessons/$lessonId', params: { lessonId: copy } })
          }}
        >
          <InCoursesRow lessonId={lesson.id} />
        </OwnItemRows>
        <ResetStepsRow
          steps={[step]}
          words={{
            row: t('settings.reset'),
            done: t('settings.resetDone'),
            undo: t('settings.undo'),
          }}
        />
        <OwnDeleteGroup
          words={{
            delete: t('own.deleteLesson'),
          }}
          onDelete={() => {
            void navigate({ to: '/your-lessons', replace: true })
            const deleted = deleteOwn(store, progress, { lessons: [lesson.id] })
            if (deleted) sayUndo(t('own.deleted', { title }), deleted.undo)
          }}
        />
      </div>
    </SettingsWindow>
  )
}
