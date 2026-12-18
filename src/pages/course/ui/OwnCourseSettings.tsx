import { useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { localText, useLocale } from '@/shared/i18n'
import {
  ownCourseLessons,
  selectDeviceLessons,
  useDeviceCourses,
  useDeviceCoursesApi,
  type OwnCourse,
} from '@/entities/course'
import { useProgressStoreApi } from '@/entities/progress'
import { lessonStepId } from '@/entities/step'
import {
  duplicateOwnCourse,
  renameOwnCourse,
  setOwnCourseLook,
  LookFields,
} from '@/features/manage-items'
import { ResetStepsRow } from '@/features/progress'
import { type SettingsWindowOpen } from '@/shared/lib'
import { Group, say, sayUndo, SettingsWindow, ThingHead } from '@/shared/ui'
import { deleteOwn, OwnDeleteGroup, OwnItemRows } from '@/widgets/collection'
import { CourseMark } from './CourseMark'

export function OwnCourseSettings({
  course,
  open,
  onOpenChange,
}: { course: OwnCourse } & SettingsWindowOpen) {
  const { t } = useTranslation('learn')
  const locale = useLocale()
  const navigate = useNavigate()
  const progress = useProgressStoreApi()
  const store = useDeviceCoursesApi()
  const lessons = ownCourseLessons(course, useDeviceCourses(selectDeviceLessons))
  return (
    <SettingsWindow open={open} onOpenChange={onOpenChange} title={t('settings.title')}>
      <div className="flex flex-col gap-6">
        <ThingHead
          mark={<CourseMark />}
          name={localText(course.title, locale)}
          line={t('own.courseLine', { count: lessons.length })}
        />
        <OwnItemRows
          title={localText(course.title, locale)}
          words={{ group: t('settings.course'), rename: t('own.renameCourse') }}
          onRename={(name) => renameOwnCourse(store, course.id, name)}
          onDuplicate={() => {
            const copy = duplicateOwnCourse(
              store,
              course.id,
              t('own.copyName', { name: localText(course.title, locale) }),
            )
            if (!copy) return
            say(t('own.duplicated'))
            void navigate({ to: '/courses/$courseId', params: { courseId: copy } })
          }}
        />
        <Group surface="bare" title={t('own.cover')}>
          <LookFields
            pictures={false}
            paintLabel={false}
            covers
            look={course.look}
            onChange={(look) => setOwnCourseLook(store, course.id, look)}
          />
        </Group>
        <ResetStepsRow
          steps={lessons.map(({ lesson }) => lessonStepId(lesson.id))}
          words={{
            row: t('settings.reset'),
            done: t('settings.resetDone'),
            undo: t('settings.undo'),
          }}
        />
        <OwnDeleteGroup
          words={{
            delete: t('own.deleteCourse'),
          }}
          onDelete={() => {
            void navigate({ to: '/your-lessons', replace: true })
            const deleted = deleteOwn(store, progress, { courses: [course.id] })
            if (deleted)
              sayUndo(t('own.deleted', { title: localText(course.title, locale) }), deleted.undo)
          }}
        />
      </div>
    </SettingsWindow>
  )
}
