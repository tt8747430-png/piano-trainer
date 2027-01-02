import { useLocale } from '@piano/ui/lib'
import { Link, useNavigate } from '@tanstack/react-router'
import type { ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { courseLesson } from '@/entities/course'
import {
  isBundledLesson,
  lessonById,
  lessonPlace,
  useLesson,
  useLessonEditing,
  writtenLesson,
  type Lesson,
  type LessonEditing,
} from '@/entities/lesson'
import { courseLessonStepId, lessonStepId, type StepId } from '@/entities/step'
import { DraftHistoryRows, useContentRemoval, useLessonDraft } from '@/features/edit-score'
import { useRenameItem } from '@/features/manage-items'
import { ResetStepsRow } from '@/features/progress'
import { useShareLink } from '@/features/share'
import { localText } from '@/shared/i18n'
import { pathTo, type SettingsWindowOpen, up, useLeaveDeleted } from '@/shared/lib'
import { editsContent, useAccount } from '@/shared/lib/account'
import { ItemPicture, PAGE_TILES } from '@piano/ui/music'
import { Group, Row, say, sayUndo, Dialog } from '@piano/ui'
import { InCoursesRow, useDeleteItems } from '@/widgets/collection'
import { useStanding } from '@/widgets/document'

type Where =
  | { readonly kind: 'unplaced' }
  | {
      readonly kind: 'level'
      readonly levelId: string
      readonly level: string
      readonly chapter: string
      readonly n: number
      readonly total: number
      readonly manage: ReactElement
    }
  | { readonly kind: 'course'; readonly course: string; readonly link: ReactElement }
  | {
      readonly kind: 'personal'
      readonly editing: LessonEditing
      readonly courseId: string | undefined
    }

export function LessonSettingsWindow({
  lessonId,
  courseId,
  ...win
}: { lessonId: string; courseId: string | undefined } & SettingsWindowOpen) {
  const locale = useLocale()
  const personal = useLesson(lessonId)
  const editing = useLessonEditing(lessonId)
  if (personal && editing)
    return (
      <LessonSettings
        key={lessonId}
        lesson={personal}
        id={lessonId}
        step={lessonStepId(lessonId)}
        path={pathTo('/lessons/$lessonId', { lessonId })}
        {...win}
        where={{ kind: 'personal', editing, courseId }}
      />
    )
  const lesson = lessonById(lessonId)
  const place = lessonPlace(lessonId)
  if (!lesson) return null
  return (
    <LessonSettings
      key={lessonId}
      lesson={lesson}
      id={lessonId}
      step={lessonStepId(lessonId)}
      path={pathTo('/lessons/$lessonId', { lessonId })}
      {...win}
      where={
        place
          ? {
              kind: 'level',
              levelId: place.journey.id,
              level: localText(place.journey.title, locale),
              chapter: localText(place.chapter.title, locale),
              n: place.n,
              total: place.total,
              manage: <Link to="/levels/$levelId" params={{ levelId: place.journey.id }} />,
            }
          : { kind: 'unplaced' }
      }
    />
  )
}

export function CourseLessonSettingsWindow({
  courseId,
  lessonId,
  ...win
}: { courseId: string; lessonId: string } & SettingsWindowOpen) {
  const locale = useLocale()
  const place = courseLesson(courseId, lessonId)
  if (!place) return null
  return (
    <LessonSettings
      key={`${courseId}/${lessonId}`}
      lesson={place.lesson}
      id={`${courseId}/${lessonId}`}
      step={courseLessonStepId(courseId, lessonId)}
      path={pathTo('/courses/$courseId/$lessonId', { courseId, lessonId })}
      {...win}
      where={{
        kind: 'course',
        course: localText(place.course.title, locale),
        link: <Link to="/courses/$courseId" params={{ courseId }} />,
      }}
    />
  )
}

function LessonSettings({
  lesson,
  id,
  step,
  path,
  where,
  open,
  onOpenChange,
}: SettingsWindowOpen & {
  lesson: Lesson
  id: string
  step: StepId
  path: string
  where: Where
}) {
  const { t } = useTranslation(['learn', 'common'])
  const locale = useLocale()
  const { account } = useAccount()
  const navigate = useNavigate()
  const leave = useLeaveDeleted()
  const deleteItems = useDeleteItems()
  const renameItem = useRenameItem()
  const shareLink = useShareLink()
  const title = localText(lesson.title, locale)
  const edits = editsContent(account) && (where.kind === 'level' || where.kind === 'unplaced')
  const removable = edits && !isBundledLesson(lesson.id)
  const removal = useContentRemoval({
    kind: 'lesson',
    id,
    title,
    enabled: removable,
    onDeleted: () =>
      void leave(
        [path],
        where.kind === 'level'
          ? up({ to: '/levels/$levelId', params: { levelId: where.levelId } })
          : up({ to: '/' }),
      ),
  })
  const remove =
    where.kind === 'personal'
      ? () => {
          const home =
            where.courseId === undefined
              ? up({ to: '/' })
              : up({ to: '/courses/$courseId', params: { courseId: where.courseId } })
          void leave([path], home).then(() => {
            const deleted = deleteItems({ lessons: [lesson.id] })
            sayUndo(t('common:item.deleted', { title }), deleted?.undo)
          })
        }
      : removable
        ? removal
        : null
  const placeLine =
    where.kind === 'level'
      ? `${t('place', { n: where.n, total: where.total })} · ${where.level}`
      : where.kind === 'course'
        ? where.course
        : where.kind === 'personal'
          ? t('personal.lessonLine', { count: writtenLesson(lesson).sections.length })
          : undefined
  return (
    <Dialog size="medium" open={open} onOpenChange={onOpenChange} title={t('settings.title')}>
      <div className="flex flex-col gap-6">
        <Row
          as="static"
          size="head"
          lead={<ItemPicture picture={{ kind: 'icon', ...PAGE_TILES.lesson }} size="card" />}
          title={title}
          detail={placeLine}
        />
        {where.kind === 'personal' ? (
          <Group title={t('settings.lesson')}>
            <Row
              title={t('common:item.name')}
              value={title}
              opens
              onClick={() =>
                renameItem({
                  title,
                  asked: t('personal.renameLesson'),
                  rename: (name) => where.editing.rename(lesson.id, name, locale),
                })
              }
            />
            <InCoursesRow lessonId={lesson.id} />
            <Row
              tone="link"
              title={t('common:item.duplicate')}
              onClick={() => {
                const copy = where.editing.duplicate(
                  lesson.id,
                  (name) => t('common:item.copyName', { name }),
                  locale,
                )
                if (!copy) return say(t('personal.lessonsFull'))
                say(t('common:item.duplicated'))
                void navigate({ to: '/lessons/$lessonId', params: { lessonId: copy } })
              }}
            />
          </Group>
        ) : where.kind === 'unplaced' ? null : (
          <Group title={t('settings.lesson')}>
            {where.kind === 'level' ? (
              <Row
                as="link"
                title={t('settings.place')}
                value={`${where.level} · ${where.chapter} · ${t('lessonNumber', { n: where.n })}`}
                render={where.manage}
              />
            ) : (
              <Row
                as="link"
                title={t('settings.inCourse')}
                value={where.course}
                render={where.link}
              />
            )}
          </Group>
        )}
        {where.kind === 'personal' ? null : (
          <Group title={t('settings.share')}>
            <Row
              tone="link"
              title={t('settings.shareLink')}
              onClick={() => void shareLink({ title, path })}
            />
          </Group>
        )}
        {edits ? <LessonPublishing lesson={lesson} id={id} title={title} /> : null}
        <ResetStepsRow
          steps={[step]}
          words={{
            row: t('settings.reset'),
            done: t('settings.resetDone'),
          }}
        />
        {remove ? (
          <Group className="mt-4">
            <Row
              tone="destructive"
              title={t('personal.deleteLesson')}
              onClick={() => void remove()}
            />
          </Group>
        ) : null}
      </div>
    </Dialog>
  )
}

function LessonPublishing({ lesson, id, title }: { lesson: Lesson; id: string; title: string }) {
  const { t } = useTranslation(['editor', 'learn', 'common'])
  const draft = useLessonDraft(lesson, id)
  const { published, standing } = useStanding('lesson', id, draft)
  return (
    <DraftHistoryRows
      draft={draft}
      title={title}
      status={published === null ? undefined : t(`publishPage.standing.${standing}`)}
      unreadable={t('learn:edit.unreadable')}
      onReset={draft.reopen}
    />
  )
}
