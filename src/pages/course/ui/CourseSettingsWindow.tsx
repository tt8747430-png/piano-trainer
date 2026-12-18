import { Link, useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import {
  courseStepIds,
  isBundledCourse,
  OWN_COURSE_LOOK,
  useCourse,
  useDeviceCoursesApi,
  type Course,
} from '@/entities/course'
import { useProgressStoreApi } from '@/entities/progress'
import { DraftPublishing, RemoveGroup, useCourseDraft } from '@/features/edit-score'
import {
  duplicateOwnCourse,
  LookFields,
  renameOwnCourse,
  setOwnCourseLook,
} from '@/features/manage-items'
import { ResetStepsRow } from '@/features/progress'
import { localText, useLocale } from '@/shared/i18n'
import { pathTo, type SettingsWindowOpen, shareLink } from '@/shared/lib'
import { editsContent, useAccount } from '@/shared/lib/account'
import { Group, Row, say, sayUndo, SettingsWindow, ThingHead } from '@/shared/ui'
import { deleteOwn, OwnDeleteGroup, OwnItemRows } from '@/widgets/collection'
import { useStanding } from '@/widgets/document'
import { CourseMark } from './CourseMark'

export function CourseSettingsWindow({
  courseId,
  open,
  onOpenChange,
}: { courseId: string } & SettingsWindowOpen) {
  const { t } = useTranslation('learn')
  const locale = useLocale()
  const { account } = useAccount()
  const navigate = useNavigate()
  const progress = useProgressStoreApi()
  const store = useDeviceCoursesApi()
  const course = useCourse(courseId)
  if (!course) return null
  const device = course.saved === 'device'
  const edits = !device && editsContent(account)
  const title = localText(course.title, locale)
  const share = async () => {
    const shared = await shareLink({
      title,
      path: pathTo('/courses/$courseId', { courseId: course.id }),
    })
    if (shared === 'copied') say(t('settings.shared'))
    if (shared === 'failed') say(t('settings.shareFailed'))
  }
  return (
    <SettingsWindow open={open} onOpenChange={onOpenChange} title={t('settings.title')}>
      <div className="flex flex-col gap-6">
        <ThingHead
          mark={<CourseMark />}
          name={title}
          line={t(device ? 'own.courseLine' : 'settings.courseLine', {
            count: course.lessons.length,
          })}
        />
        {device ? (
          <>
            <OwnItemRows
              title={title}
              words={{ group: t('settings.course'), rename: t('own.renameCourse') }}
              onRename={(name) => renameOwnCourse(store, course.id, name)}
              onDuplicate={() => {
                const copy = duplicateOwnCourse(
                  store,
                  course.id,
                  t('own.copyName', { name: title }),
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
                look={course.look ?? OWN_COURSE_LOOK}
                onChange={(look) => setOwnCourseLook(store, course.id, look)}
              />
            </Group>
          </>
        ) : (
          <>
            {edits && course.shelf ? (
              <Group title={t('settings.course')}>
                <Row
                  as="link"
                  title={t('edit.course.shelf')}
                  value={t(`shelves.${course.shelf}`)}
                  render={<Link to="/courses" search={{ edit: true }} />}
                />
              </Group>
            ) : null}
            <Group title={t('settings.share')}>
              <Row tone="link" title={t('settings.shareLink')} onClick={() => void share()} />
            </Group>
            {edits ? <CoursePublishing course={course} title={title} /> : null}
          </>
        )}
        <ResetStepsRow
          steps={courseStepIds(course)}
          words={{
            row: t('settings.reset'),
            done: t('settings.resetDone'),
            undo: t('settings.undo'),
          }}
        />
        {device ? (
          <OwnDeleteGroup
            words={{ delete: t('own.deleteCourse') }}
            onDelete={() => {
              void navigate({ to: '/your-lessons', replace: true })
              const deleted = deleteOwn(store, progress, { courses: [course.id] })
              if (deleted) sayUndo(t('own.deleted', { title }), deleted.undo)
            }}
          />
        ) : edits && !isBundledCourse(course.id) ? (
          <RemoveGroup
            kind="course"
            id={course.id}
            title={title}
            onDeleted={() => void navigate({ to: '/courses', replace: true })}
          />
        ) : null}
      </div>
    </SettingsWindow>
  )
}

function CoursePublishing({ course, title }: { course: Course; title: string }) {
  const { t } = useTranslation(['editor', 'learn'])
  const draft = useCourseDraft(course)
  const { published, standing } = useStanding('course', course.id, draft)
  return (
    <DraftPublishing
      draft={draft}
      title={title}
      status={published === null ? undefined : t(`publishPage.standing.${standing}`)}
      unreadable={t('learn:edit.course.unreadable')}
      onReset={draft.reopen}
    />
  )
}
