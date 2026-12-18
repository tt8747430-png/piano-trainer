import { Link, useNavigate, useParams, useSearch } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { lessonById, lessonPlace, nextLessonId, type Lesson } from '@/entities/lesson'
import {
  isDeviceLessonId,
  ownCourseLessons,
  selectDeviceCourse,
  selectDeviceLesson,
  selectDeviceLessons,
  useDeviceCourses,
  type OwnCourse,
} from '@/entities/course'
import { lessonStepId } from '@/entities/step'
import { localText, useLocale } from '@/shared/i18n'
import { editsContent, useAccount } from '@/shared/lib/account'
import { BackButton, type EditAction } from '@/shared/ui'
import { LessonLayout, PlaceLink, type LessonTrack } from './LessonLayout'
import { LessonSettingsWindow } from './LessonSettingsWindow'

const ROUTE = '/shell/lessons/$lessonId'

function useEdit(lessonId: string): EditAction {
  const navigate = useNavigate()
  return {
    editing: false,
    onDone: () => undefined,
    onEdit: () =>
      void navigate({ to: '/lessons/$lessonId/edit', params: { lessonId }, replace: true }),
  }
}

function LessonScreen({
  lesson,
  place,
  track,
  edit,
  course,
}: {
  lesson: Lesson
  place: ReactNode
  track: LessonTrack
  edit: EditAction | undefined
  course?: string
}) {
  const locale = useLocale()
  return (
    <LessonLayout
      key={lesson.id}
      lesson={lesson}
      step={lessonStepId(lesson.id)}
      edit={edit}
      settings={(win) => <LessonSettingsWindow lessonId={lesson.id} {...win} />}
      back={<BackButton />}
      after={(lesson.after ?? []).flatMap((id) => {
        const before = lessonById(id)
        const at = lessonPlace(id)
        return before
          ? [
              {
                title: localText(before.title, locale),
                n: at && at.journey.id === lessonPlace(lesson.id)?.journey.id ? at.n : undefined,
                link: {
                  to: '/lessons/$lessonId',
                  params: { lessonId: id },
                  search: course ? { course } : {},
                } as const,
              },
            ]
          : []
      })}
      place={place}
      track={track}
    />
  )
}

export function LessonPage() {
  const { lessonId } = useParams({ from: ROUTE })
  const { course: courseId } = useSearch({ from: ROUTE })
  const own = useDeviceCourses(selectDeviceLesson(lessonId))
  const course = useDeviceCourses(selectDeviceCourse(courseId ?? ''))
  const lesson = own ?? lessonById(lessonId)
  if (!lesson) return null
  if (course?.lessons.includes(lessonId))
    return <InOwnCourse key={`${course.id}/${lessonId}`} lesson={lesson} course={course} />
  if (isDeviceLessonId(lessonId)) return <DeviceLesson key={lessonId} lesson={lesson} />
  return <LevelLesson key={lessonId} lesson={lesson} />
}

function LevelLesson({ lesson }: { lesson: Lesson }) {
  const { t } = useTranslation('learn')
  const locale = useLocale()
  const { account } = useAccount()
  const edit = useEdit(lesson.id)
  const place = lessonPlace(lesson.id)
  if (!place) return null
  const journey = { to: '/levels/$levelId', params: { levelId: place.journey.id } } as const
  const lessonAt = (id: string | undefined) => (id === undefined ? undefined : lessonById(id))
  const next = lessonAt(nextLessonId(lesson.id))
  const journeyTitle = localText(place.journey.title, locale)
  return (
    <LessonScreen
      lesson={lesson}
      edit={editsContent(account) ? edit : undefined}
      place={
        <>
          {t('place', { n: place.n, total: place.total })} ·{' '}
          <PlaceLink {...journey}>{journeyTitle}</PlaceLink>
        </>
      }
      track={{
        up: { link: <Link {...journey} />, label: t('track.toJourney'), title: journeyTitle },
        next: next
          ? {
              link: <Link to="/lessons/$lessonId" params={{ lessonId: next.id }} />,
              label: t('track.next'),
              title: localText(next.title, locale),
            }
          : { link: <Link {...journey} />, label: t('track.toJourney'), title: journeyTitle },
      }}
    />
  )
}

function DeviceLesson({ lesson }: { lesson: Lesson }) {
  const { t } = useTranslation('learn')
  const edit = useEdit(lesson.id)
  const own = { to: '/your-lessons' } as const
  const title = t('own.title')
  const back = { link: <Link {...own} />, label: t('own.toOwn'), title }
  return (
    <LessonScreen
      lesson={lesson}
      edit={edit}
      place={<PlaceLink {...own}>{title}</PlaceLink>}
      track={{ up: back, next: back }}
    />
  )
}

function InOwnCourse({ lesson, course }: { lesson: Lesson; course: OwnCourse }) {
  const { t } = useTranslation('learn')
  const locale = useLocale()
  const { account } = useAccount()
  const edit = useEdit(lesson.id)
  const lessons = ownCourseLessons(course, useDeviceCourses(selectDeviceLessons))
  const at = lessons.findIndex((each) => each.lesson.id === lesson.id)
  const next = lessons[at + 1]?.lesson
  const home = { to: '/courses/$courseId', params: { courseId: course.id } } as const
  const inCourse = (id: string) => (
    <Link to="/lessons/$lessonId" params={{ lessonId: id }} search={{ course: course.id }} />
  )
  const back = {
    link: <Link {...home} />,
    label: t('track.courseDone'),
    title: localText(course.title, locale),
  }
  return (
    <LessonScreen
      lesson={lesson}
      course={course.id}
      edit={isDeviceLessonId(lesson.id) || editsContent(account) ? edit : undefined}
      place={
        <>
          {t('place', { n: at + 1, total: lessons.length })} ·{' '}
          <PlaceLink {...home}>{localText(course.title, locale)}</PlaceLink>
        </>
      }
      track={{
        up: {
          link: <Link {...home} />,
          label: t('track.toCourseLessons'),
          title: localText(course.title, locale),
        },
        next: next
          ? {
              link: inCourse(next.id),
              label: t('track.next'),
              title: localText(next.title, locale),
            }
          : back,
      }}
    />
  )
}
