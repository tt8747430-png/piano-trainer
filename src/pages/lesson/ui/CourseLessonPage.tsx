import { useLocale } from '@piano/ui/lib'
import { BackButton } from '@piano/ui'
import { Link, useParams, useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { courseLesson, nextCourseLesson } from '@/entities/course'
import { courseLessonStepId } from '@/entities/step'
import { localText } from '@/shared/i18n'
import { editsContent, useAccount } from '@/shared/lib/account'
import { COURSE_SONGS } from '@/widgets/collection'
import { LessonLayout, PlaceLink } from './LessonLayout'
import { CourseLessonSettingsWindow } from './LessonSettingsWindow'

export function CourseLessonPage() {
  const navigate = useNavigate()
  const { t } = useTranslation('learn')
  const locale = useLocale()
  const { account } = useAccount()
  const { courseId, lessonId } = useParams({ from: '/shell/courses/$courseId/$lessonId' })
  const place = courseLesson(courseId, lessonId)
  if (!place) return null
  const course = { to: '/courses/$courseId', params: { courseId } } as const
  const next = nextCourseLesson(place)
  const courseTitle = localText(place.course.title, locale)
  const lessonLink = (id: string) => (
    <Link to="/courses/$courseId/$lessonId" params={{ courseId, lessonId: id }} />
  )
  return (
    <LessonLayout
      key={lessonId}
      lesson={place.lesson}
      step={courseLessonStepId(courseId, lessonId)}
      edit={
        editsContent(account)
          ? {
              editing: false,
              onDone: () =>
                void navigate({
                  to: '/courses/$courseId/$lessonId',
                  params: { courseId, lessonId },
                  replace: true,
                }),
              onEdit: () =>
                void navigate({
                  to: '/courses/$courseId/$lessonId/edit',
                  params: { courseId, lessonId },
                  replace: true,
                }),
            }
          : undefined
      }
      settings={(win) => (
        <CourseLessonSettingsWindow courseId={courseId} lessonId={lessonId} {...win} />
      )}
      back={<BackButton />}
      after={(place.lesson.after ?? []).flatMap((id) => {
        const at = place.course.lessons.findIndex((each) => each.id === id)
        const before = place.course.lessons[at]
        return before
          ? [
              {
                title: localText(before.title, locale),
                n: at + 1,
                link: {
                  to: '/courses/$courseId/$lessonId',
                  params: { courseId, lessonId: id },
                } as const,
              },
            ]
          : []
      })}
      place={
        <>
          {t('place', { n: place.n, total: place.total })} ·{' '}
          <PlaceLink {...course}>{courseTitle}</PlaceLink>
        </>
      }
      track={{
        up: { link: <Link {...course} />, label: t('track.toCourseLessons'), title: courseTitle },
        next: next
          ? {
              link: lessonLink(next.id),
              label: t('track.next'),
              ahead: true,
              title: localText(next.title, locale),
            }
          : place.course.songs.length > 0
            ? {
                link: <Link {...course} hash={COURSE_SONGS} />,
                label: t('track.toCourseSongs'),
                title: courseTitle,
              }
            : { link: <Link {...course} />, label: t('track.courseDone'), title: courseTitle },
      }}
    />
  )
}
