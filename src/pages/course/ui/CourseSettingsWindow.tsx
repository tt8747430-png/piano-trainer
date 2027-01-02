import { useCoverColours } from '@piano/ui/music'
import { useLocale } from '@piano/ui/lib'
import { Link, useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import {
  courseShelf,
  courseStepIds,
  isBundledCourse,
  useCourse,
  useCourseEditing,
  type Course,
} from '@/entities/course'
import { DraftHistoryRows, useContentRemoval, useCourseDraft } from '@/features/edit-score'
import { useRenameItem } from '@/features/manage-items'
import { ResetStepsRow } from '@/features/progress'
import { useShareLink } from '@/features/share'
import { localText } from '@/shared/i18n'
import { pathTo, type SettingsWindowOpen, up, useLeaveDeleted } from '@/shared/lib'
import { editsContent, useAccount } from '@/shared/lib/account'
import { Choice, Group, Row, say, sayUndo, Dialog } from '@piano/ui'
import { CoursePicture, useDeleteItems } from '@/widgets/collection'
import { useStanding } from '@/widgets/document'

export function CourseSettingsWindow({
  courseId,
  open,
  onOpenChange,
}: { courseId: string } & SettingsWindowOpen) {
  const { t } = useTranslation(['learn', 'common'])
  const coverColours = useCoverColours()
  const locale = useLocale()
  const { account } = useAccount()
  const navigate = useNavigate()
  const leave = useLeaveDeleted()
  const leaveCourse = () =>
    leave([pathTo('/courses/$courseId', { courseId })], up({ to: '/courses' }))
  const deleteItems = useDeleteItems()
  const renameItem = useRenameItem()
  const shareLink = useShareLink()
  const course = useCourse(courseId)
  const editing = useCourseEditing(courseId)
  const edits = !editing && editsContent(account)
  const title = course ? localText(course.title, locale) : ''
  const removal = useContentRemoval({
    kind: 'course',
    id: courseId,
    title,
    enabled: edits && !isBundledCourse(courseId),
    onDeleted: () => void leaveCourse(),
  })
  if (!course) return null
  const shelf = course.shelf === undefined ? undefined : courseShelf(course.shelf)
  const remove = editing
    ? () => {
        void leaveCourse().then(() => {
          const deleted = deleteItems({ courses: [course.id] })
          sayUndo(t('common:item.deleted', { title }), deleted?.undo)
        })
      }
    : edits && !isBundledCourse(course.id)
      ? removal
      : null
  return (
    <Dialog size="medium" open={open} onOpenChange={onOpenChange} title={t('settings.title')}>
      <div className="flex flex-col gap-6">
        <Row
          as="static"
          size="head"
          lead={<CoursePicture course={course} size="card" />}
          title={title}
          detail={t(editing ? 'personal.courseLine' : 'settings.courseLine', {
            count: course.lessons.length,
          })}
        />
        {editing ? (
          <>
            <Group title={t('settings.course')}>
              <Row
                title={t('common:item.name')}
                value={title}
                opens
                onClick={() =>
                  renameItem({
                    title,
                    asked: t('personal.renameCourse'),
                    rename: (name) => editing.rename(course.id, name, locale),
                  })
                }
              />

              <Row
                tone="link"
                title={t('common:item.duplicate')}
                onClick={() => {
                  const copy = editing.duplicate(
                    course.id,
                    (name) => t('common:item.copyName', { name }),
                    locale,
                  )
                  if (!copy) return say(t('personal.coursesFull'))
                  say(t('common:item.duplicated'))
                  void navigate({ to: '/courses/$courseId', params: { courseId: copy } })
                }}
              />
            </Group>
            <Group surface="bare" title={t('personal.cover')}>
              <Choice
                {...coverColours}
                value={course.look.paint}
                onChange={(paint) => editing.setLook(course.id, { ...course.look, paint })}
              />
            </Group>
          </>
        ) : (
          <>
            {edits && shelf ? (
              <Group title={t('settings.course')}>
                <Row
                  as="link"
                  title={t('edit.course.shelf')}
                  value={localText(shelf.name, locale)}
                  render={<Link to="/courses" search={{ edit: true }} />}
                />
              </Group>
            ) : null}
            <Group title={t('settings.share')}>
              <Row
                tone="link"
                title={t('settings.shareLink')}
                onClick={() =>
                  void shareLink({
                    title,
                    path: pathTo('/courses/$courseId', { courseId: course.id }),
                  })
                }
              />
            </Group>
            {edits ? <CoursePublishing course={course} title={title} /> : null}
          </>
        )}
        <ResetStepsRow
          steps={courseStepIds(course)}
          words={{
            row: t('settings.reset'),
            done: t('settings.resetDone'),
          }}
        />
        {remove ? (
          <Group className="mt-4">
            <Row
              tone="destructive"
              title={t('personal.deleteCourse')}
              onClick={() => void remove()}
            />
          </Group>
        ) : null}
      </div>
    </Dialog>
  )
}

function CoursePublishing({ course, title }: { course: Course; title: string }) {
  const { t } = useTranslation(['editor', 'learn', 'common'])
  const draft = useCourseDraft(course)
  const { published, standing } = useStanding('course', course.id, draft)
  return (
    <DraftHistoryRows
      draft={draft}
      title={title}
      status={published === null ? undefined : t(`publishPage.standing.${standing}`)}
      unreadable={t('learn:edit.course.unreadable')}
      onReset={draft.reopen}
    />
  )
}
