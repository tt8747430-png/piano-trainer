import { useLocale } from '@piano/ui/lib'
import { BackButton, type EditAction } from '@piano/ui'
import { Link, useNavigate, useParams, useSearch } from '@tanstack/react-router'
import { useMemo, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  lessonById,
  lessonPlace,
  nextLessonId,
  useLesson,
  useLessonEditing,
  writtenLesson,
  type Lesson,
} from '@/entities/lesson'
import { useCourse, type Course } from '@/entities/course'
import { CourseLessonLink } from '@/widgets/collection'
import { lessonStepId } from '@/entities/step'
import { localText } from '@/shared/i18n'
import { editsContent, useAccount } from '@/shared/lib/account'
import { LessonLayout, PlaceLink, type LessonTrack } from './LessonLayout'
import { LessonSettingsWindow } from './LessonSettingsWindow'

const ROUTE = '/shell/lessons/$lessonId'

function useEdit(lessonId: string, course?: string): EditAction {
  const navigate = useNavigate()
  return {
    editing: false,
    onDone: () => undefined,
    onEdit: () =>
      void navigate({
        to: '/lessons/$lessonId/edit',
        params: { lessonId },
        search: course ? { course } : {},
        replace: true,
      }),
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
  const written = useMemo(() => writtenLesson(lesson), [lesson])
  return (
    <LessonLayout
      key={lesson.id}
      lesson={written}
      step={lessonStepId(lesson.id)}
      edit={edit}
      settings={(win) => <LessonSettingsWindow lessonId={lesson.id} courseId={course} {...win} />}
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
  const lesson = useLesson(lessonId)
  const course = useCourse(courseId ?? '')
  if (!lesson) return null
  if (course?.lessons.some((each) => each.id === lessonId))
    return <InCourse key={`${course.id}/${lessonId}`} lesson={lesson} course={course} />
  if (lessonPlace(lessonId)) return <LevelLesson key={lessonId} lesson={lesson} />
  return <PersonalLesson key={lessonId} lesson={lesson} />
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
              ahead: true,
              title: localText(next.title, locale),
            }
          : { link: <Link {...journey} />, label: t('track.toJourney'), title: journeyTitle },
      }}
    />
  )
}

function PersonalLesson({ lesson }: { lesson: Lesson }) {
  const { t } = useTranslation('learn')
  const edit = useEdit(lesson.id)
  const library = { to: '/' } as const
  const title = t('title')
  const back = { link: <Link {...library} />, label: t('personal.back'), title }
  return (
    <LessonScreen
      lesson={lesson}
      edit={edit}
      place={<PlaceLink {...library}>{title}</PlaceLink>}
      track={{ up: back, next: { ...back, label: t('track.toLearn') } }}
    />
  )
}

function InCourse({ lesson, course }: { lesson: Lesson; course: Course }) {
  const { t } = useTranslation('learn')
  const locale = useLocale()
  const { account } = useAccount()
  const edit = useEdit(lesson.id, course.id)
  const editable = useLessonEditing(lesson.id) !== undefined
  const { lessons } = course
  const at = lessons.findIndex((each) => each.id === lesson.id)
  const next = lessons[at + 1]
  const home = { to: '/courses/$courseId', params: { courseId: course.id } } as const
  const back = {
    link: <Link {...home} />,
    label: t('track.courseDone'),
    title: localText(course.title, locale),
  }
  return (
    <LessonScreen
      lesson={lesson}
      course={course.id}
      edit={editable || editsContent(account) ? edit : undefined}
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
              link: <CourseLessonLink course={course} lessonId={next.id} />,
              label: t('track.next'),
              ahead: true,
              title: localText(next.title, locale),
            }
          : back,
      }}
    />
  )
}
