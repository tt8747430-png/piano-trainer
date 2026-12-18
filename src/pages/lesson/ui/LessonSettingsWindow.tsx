import { Link, useNavigate } from '@tanstack/react-router'
import type { ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { courseLesson } from '@/entities/course'
import { isBundledLesson, lessonById, lessonPlace, type Lesson } from '@/entities/lesson'
import { courseLessonStepId, lessonStepId, type StepId } from '@/entities/step'
import {
  ITEM_NAME_MAX,
  selectDeviceLesson,
  useDeviceCourses,
  useDeviceCoursesApi,
} from '@/entities/course'
import { useProgressStoreApi } from '@/entities/progress'
import { duplicateDeviceLesson, renameDeviceLesson } from '@/features/manage-items'
import { DraftPublishing, useContentRemoval, useLessonDraft } from '@/features/edit-score'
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
import { deleteDeviceItems, InCoursesRow } from '@/widgets/collection'
import { useStanding } from '@/widgets/document'
import { LessonMark } from './LessonMark'

type Where =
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
  | { readonly kind: 'learner' }

export function LessonSettingsWindow({
  lessonId,
  ...win
}: { lessonId: string } & SettingsWindowOpen) {
  const locale = useLocale()
  const own = useDeviceCourses(selectDeviceLesson(lessonId))
  if (own)
    return (
      <LessonSettings
        key={lessonId}
        lesson={own}
        id={lessonId}
        step={lessonStepId(lessonId)}
        path={pathTo('/lessons/$lessonId', { lessonId })}
        {...win}
        where={{ kind: 'learner' }}
      />
    )
  const lesson = lessonById(lessonId)
  const place = lessonPlace(lessonId)
  if (!lesson || !place) return null
  return (
    <LessonSettings
      key={lessonId}
      lesson={lesson}
      id={lessonId}
      step={lessonStepId(lessonId)}
      path={pathTo('/lessons/$lessonId', { lessonId })}
      {...win}
      where={{
        kind: 'level',
        levelId: place.journey.id,
        level: localText(place.journey.title, locale),
        chapter: localText(place.chapter.title, locale),
        n: place.n,
        total: place.total,
        manage: <Link to="/levels/$levelId" params={{ levelId: place.journey.id }} />,
      }}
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
        link: <Link to="/courses/$courseId/edit" params={{ courseId }} />,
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
  const { t } = useTranslation('learn')
  const locale = useLocale()
  const { account } = useAccount()
  const navigate = useNavigate()
  const store = useDeviceCoursesApi()
  const progress = useProgressStoreApi()
  const title = localText(lesson.title, locale)
  const removable = editsContent(account) && where.kind === 'level' && !isBundledLesson(lesson.id)
  const removal = useContentRemoval({
    kind: 'lesson',
    id,
    title,
    enabled: removable,
    onDeleted: () =>
      where.kind === 'level'
        ? void navigate({
            to: '/levels/$levelId',
            params: { levelId: where.levelId },
            replace: true,
          })
        : undefined,
  })
  const deletion =
    where.kind === 'learner'
      ? {
          onDelete: () => {
            void navigate({ to: '/your-lessons', replace: true })
            const deleted = deleteDeviceItems(store, progress, { lessons: [lesson.id] })
            if (deleted) sayUndo(t('own.deleted', { title }), deleted.undo)
          },
        }
      : removable
        ? removal
        : null
  const share = async () => {
    const shared = await shareLink({ title, path })
    if (shared === 'copied') say(t('settings.shared'))
    if (shared === 'failed') say(t('settings.shareFailed'))
  }
  const placeLine =
    where.kind === 'level'
      ? `${t('place', { n: where.n, total: where.total })} · ${where.level}`
      : where.kind === 'course'
        ? where.course
        : t('own.lessonLine', { count: lesson.sections.length })
  return (
    <SettingsWindow open={open} onOpenChange={onOpenChange} title={t('settings.title')}>
      <div className="flex flex-col gap-6">
        <ThingHead mark={<LessonMark />} name={title} line={placeLine} />
        {where.kind === 'learner' ? (
          <ItemRows
            title={title}
            group={t('settings.lesson')}
            rename={t('own.renameLesson')}
            maxLength={ITEM_NAME_MAX}
            onRename={(name) => renameDeviceLesson(store, lesson.id, name)}
            onDuplicate={() => {
              const copy = duplicateDeviceLesson(
                store,
                lesson.id,
                t('own.copyName', { name: title }),
              )
              if (!copy) return
              say(t('own.duplicated'))
              void navigate({ to: '/lessons/$lessonId', params: { lessonId: copy } })
            }}
          >
            <InCoursesRow lessonId={lesson.id} />
          </ItemRows>
        ) : (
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
        {where.kind === 'learner' ? null : (
          <Group title={t('settings.share')}>
            <Row tone="link" title={t('settings.shareLink')} onClick={() => void share()} />
          </Group>
        )}
        {editsContent(account) && where.kind === 'level' ? (
          <LessonPublishing lesson={lesson} id={id} title={title} />
        ) : null}
        <ResetStepsRow
          steps={[step]}
          words={{
            row: t('settings.reset'),
            done: t('settings.resetDone'),
            undo: t('settings.undo'),
          }}
        />
        {deletion ? <DeleteGroup label={t('own.deleteLesson')} {...deletion} /> : null}
      </div>
    </SettingsWindow>
  )
}

function LessonPublishing({ lesson, id, title }: { lesson: Lesson; id: string; title: string }) {
  const { t } = useTranslation(['editor', 'learn'])
  const draft = useLessonDraft(lesson, id)
  const { published, standing } = useStanding('lesson', id, draft)
  return (
    <DraftPublishing
      draft={draft}
      title={title}
      status={published === null ? undefined : t(`publishPage.standing.${standing}`)}
      unreadable={t('learn:edit.unreadable')}
      onReset={draft.reopen}
    />
  )
}
