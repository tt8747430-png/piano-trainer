import { Link, useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import {
  courseShelf,
  courseStepIds,
  isBundledCourse,
  ITEM_NAME_MAX,
  useCourse,
  useCourseEditing,
  type Course,
} from '@/entities/course'
import { DraftPublishing, useContentRemoval, useCourseDraft } from '@/features/edit-score'
import { LookFields } from '@/features/manage-items'
import { ResetStepsRow } from '@/features/progress'
import { localText, useLocale } from '@/shared/i18n'
import { pathTo, type SettingsWindowOpen, shareLink } from '@/shared/lib'
import { editsContent, useAccount } from '@/shared/lib/account'
import {
  DeleteGroup,
  Group,
  ItemRows,
  Row,
  say,
  sayUndo,
  SettingsWindow,
  ThingHead,
} from '@/shared/ui'
import { useDeleteItems } from '@/widgets/collection'
import { useStanding } from '@/widgets/document'
import { CourseMark } from './CourseMark'

export function CourseSettingsWindow({
  courseId,
  open,
  onOpenChange,
}: { courseId: string } & SettingsWindowOpen) {
  const { t } = useTranslation(['learn', 'common'])
  const locale = useLocale()
  const { account } = useAccount()
  const navigate = useNavigate()
  const deleteItems = useDeleteItems()
  const course = useCourse(courseId)
  const editing = useCourseEditing(courseId)
  const edits = !editing && editsContent(account)
  const title = course ? localText(course.title, locale) : ''
  const removal = useContentRemoval({
    kind: 'course',
    id: courseId,
    title,
    enabled: edits && !isBundledCourse(courseId),
    onDeleted: () => void navigate({ to: '/courses', replace: true }),
  })
  if (!course) return null
  const shelf = course.shelf === undefined ? undefined : courseShelf(course.shelf)
  const deletion = editing
    ? {
        onDelete: () => {
          void navigate({ to: '/your-lessons', replace: true })
          const deleted = deleteItems({ courses: [course.id] })
          if (deleted) sayUndo(t('common:item.deleted', { title }), deleted.undo)
        },
      }
    : edits && !isBundledCourse(course.id)
      ? removal
      : null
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
          line={t(editing ? 'personal.courseLine' : 'settings.courseLine', {
            count: course.lessons.length,
          })}
        />
        {editing ? (
          <>
            <ItemRows
              title={title}
              group={t('settings.course')}
              rename={t('personal.renameCourse')}
              maxLength={ITEM_NAME_MAX}
              onRename={(name) => editing.rename(course.id, name, locale)}
              onDuplicate={() => {
                const copy = editing.duplicate(
                  course.id,
                  t('common:item.copyName', { name: title }),
                  locale,
                )
                if (!copy) return
                say(t('common:item.duplicated'))
                void navigate({ to: '/courses/$courseId', params: { courseId: copy } })
              }}
            />
            <Group surface="bare" title={t('personal.cover')}>
              <LookFields
                pictures={false}
                paintLabel={false}
                covers
                look={course.look}
                onChange={(look) => editing.setLook(course.id, look)}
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
        {deletion ? <DeleteGroup label={t('personal.deleteCourse')} {...deletion} /> : null}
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
