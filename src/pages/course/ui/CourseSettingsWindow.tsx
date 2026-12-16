import { Link, useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { COURSES, courseById, courseStepIds, type Course } from '@/entities/course'
import { selectOwnCourse, useOwnLessons } from '@/entities/own-lessons'
import { DraftPublishing, RemoveGroup, useCourseDraft } from '@/features/edit-score'
import { ResetStepsRow } from '@/features/progress'
import { localText, useLocale } from '@/shared/i18n'
import { pathTo, type SettingsWindowOpen, shareLink } from '@/shared/lib'
import { editsContent, useAccount } from '@/shared/lib/account'
import { RowButton, RowLink, say, SettingsGroup, SettingsWindow, ThingHead } from '@/shared/ui'
import { useStanding } from '@/widgets/document'
import { CourseMark } from './CourseMark'
import { OwnCourseSettings } from './OwnCourseSettings'

export function CourseSettingsWindow({
  courseId,
  open,
  onOpenChange,
}: { courseId: string } & SettingsWindowOpen) {
  const { t } = useTranslation('learn')
  const locale = useLocale()
  const { account } = useAccount()
  const navigate = useNavigate()
  const own = useOwnLessons(selectOwnCourse(courseId))
  const course = courseById(courseId)
  if (own)
    return <OwnCourseSettings key={courseId} course={own} open={open} onOpenChange={onOpenChange} />
  if (!course) return null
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
          line={t('settings.courseLine', { count: course.lessons.length })}
        />
        {editsContent(account) ? (
          <SettingsGroup flush title={t('settings.course')}>
            <RowLink
              title={t('edit.course.shelf')}
              value={t(`shelves.${course.shelf}`)}
              render={<Link to="/courses" search={{ edit: true }} />}
            />
          </SettingsGroup>
        ) : null}
        <SettingsGroup flush title={t('settings.share')}>
          <RowButton tone="link" title={t('settings.shareLink')} onClick={() => void share()} />
        </SettingsGroup>
        {editsContent(account) ? <CoursePublishing course={course} title={title} /> : null}
        <ResetStepsRow
          steps={courseStepIds(course)}
          words={{
            row: t('settings.reset'),
            done: t('settings.resetDone'),
            undo: t('settings.undo'),
          }}
        />
        {editsContent(account) && !COURSES.some((each) => each.id === course.id) ? (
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
