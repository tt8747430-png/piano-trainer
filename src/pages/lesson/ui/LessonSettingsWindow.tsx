import { Link, useNavigate } from '@tanstack/react-router'
import { Book } from 'lucide-react'
import type { ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { courseLesson } from '@/entities/course'
import { LESSONS, lessonById, lessonPlace, type Lesson } from '@/entities/lesson'
import { courseLessonStepId, lessonStepId, type StepId } from '@/entities/step'
import { selectOwnLesson, useOwnLessons } from '@/entities/own-lessons'
import { DraftPublishing, RemoveGroup, useLessonDraft } from '@/features/edit-original'
import { ResetStepsRow } from '@/features/reset-progress'
import { localText, useLocale } from '@/shared/i18n'
import { shareLink, type SettingsWindowOpen } from '@/shared/lib'
import { editsContent, useAccount } from '@/shared/lib/account'
import { ActionRow, RowLink, say, SettingsGroup, SettingsWindow, ThingHead } from '@/shared/ui'
import { useStanding } from '@/widgets/content-editor'
import { OwnLessonSettings } from './OwnLessonSettings'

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

export function LessonSettingsWindow({
  lessonId,
  ...win
}: { lessonId: string } & SettingsWindowOpen) {
  const locale = useLocale()
  const own = useOwnLessons(selectOwnLesson(lessonId))
  if (own) return <OwnLessonSettings key={lessonId} lesson={own} {...win} />
  const lesson = lessonById(lessonId)
  const place = lessonPlace(lessonId)
  if (!lesson || !place) return null
  return (
    <LessonSettings
      key={lessonId}
      lesson={lesson}
      id={lessonId}
      step={lessonStepId(lessonId)}
      path={`/lessons/${lessonId}`}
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
      path={`/courses/${courseId}/${lessonId}`}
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
  const title = localText(lesson.title, locale)
  const share = async () => {
    const shared = await shareLink({ title, path })
    if (shared === 'copied') say(t('settings.shared'))
    if (shared === 'failed') say(t('settings.shareFailed'))
  }
  const placeLine =
    where.kind === 'level'
      ? `${t('place', { n: where.n, total: where.total })} · ${where.level}`
      : where.course
  return (
    <SettingsWindow open={open} onOpenChange={onOpenChange} title={t('settings.title')}>
      <div className="flex flex-col gap-6">
        <ThingHead
          mark={
            <span className="grid size-16 shrink-0 place-items-center rounded-pill bg-card ring-1 ring-border ring-inset">
              <Book aria-hidden className="size-6" />
            </span>
          }
          name={title}
          line={placeLine}
        />
        <SettingsGroup flush title={t('settings.lesson')}>
          {where.kind === 'level' ? (
            <RowLink
              title={t('settings.place')}
              value={`${where.level} · ${where.chapter} · ${t('lessonNumber', { n: where.n })}`}
              render={where.manage}
            />
          ) : (
            <RowLink title={t('settings.inCourse')} value={where.course} render={where.link} />
          )}
        </SettingsGroup>
        <SettingsGroup flush title={t('settings.share')}>
          <ActionRow title={t('settings.shareLink')} onClick={() => void share()} />
        </SettingsGroup>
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
        {editsContent(account) &&
        where.kind === 'level' &&
        !LESSONS.some((each) => each.id === lesson.id) ? (
          <RemoveGroup
            kind="lesson"
            id={id}
            title={title}
            onDeleted={() =>
              void navigate({
                to: '/levels/$levelId',
                params: { levelId: where.levelId },
                replace: true,
              })
            }
          />
        ) : null}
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
