import { Settings } from 'lucide-react'
import { useLocale } from '@piano/ui/lib'
import { Link, useNavigate, useParams } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { courseStepIds, useCourse, useCourseEditing, type Course } from '@/entities/course'
import { PieceLink, pieceById } from '@/entities/piece'
import { selectLearned, useProgress } from '@/entities/progress'
import { stepOf } from '@/entities/step'
import { useSettingsWindow } from '@/shared/lib'
import { localText } from '@/shared/i18n'
import { editsContent, useAccount } from '@/shared/lib/account'
import { PAINT, BackButton, ScreenHeader, Button } from '@piano/ui'
import {
  CourseBanner,
  CourseLessonLink,
  CourseLessons,
  CourseOverview,
  GuidedSongs,
} from '@/widgets/collection'
import { courseProgress, openCourseStep } from '@/features/progress'
import { CourseSettingsWindow } from './CourseSettingsWindow'

function CourseAction({ course, editable }: { course: Course; editable: boolean }) {
  const { t } = useTranslation('learn')
  const locale = useLocale()
  const learned = useProgress(selectLearned)
  const progress = courseProgress(course, learned)
  const open = openCourseStep(course, learned)
  const id = open ?? courseStepIds(course)[0]
  const step = id ? stepOf(id) : undefined
  const lesson =
    step?.kind === 'course-lesson' || step?.kind === 'lesson'
      ? course.lessons.find((each) => each.id === step.lessonId)
      : undefined
  const piece = step?.kind === 'piece' ? step.pieceId : undefined
  if (!lesson && !piece)
    return editable ? (
      <Button
        render={<Link to="/courses/$courseId/edit" params={{ courseId: course.id }} replace />}
        wide
      >
        {t('edit.order.addLesson')}
      </Button>
    ) : null
  const word = !open ? 'review' : progress.done === 0 ? 'start' : 'continue'
  const title = lesson ? localText(lesson.title, locale) : (pieceById(piece ?? '')?.title ?? '')
  return (
    <Button
      render={
        lesson ? (
          <CourseLessonLink course={course} lessonId={lesson.id} />
        ) : (
          <PieceLink entry={pieceById(piece ?? '') ?? { id: piece ?? '', kind: 'song' }} />
        )
      }
      wide
    >
      {t(`journey.${word}`, { title })}
    </Button>
  )
}

export function CoursePage() {
  const { courseId } = useParams({ from: '/shell/courses/$courseId' })
  const course = useCourse(courseId)
  return course ? <CourseScreen key={courseId} course={course} /> : null
}

function CourseScreen({ course }: { course: Course }) {
  const settingsWindow = useSettingsWindow()
  const { t } = useTranslation(['learn', 'common'])
  const locale = useLocale()
  const learned = useProgress(selectLearned)
  const { account } = useAccount()
  const navigate = useNavigate()
  const courseId = course.id
  const editable = useCourseEditing(courseId) !== undefined
  const progress = courseProgress(course, learned)
  const paint = PAINT[course.look.paint]
  const next = openCourseStep(course, learned)
  const title = localText(course.title, locale)
  return (
    <div className="flex flex-col gap-8 pb-8">
      <ScreenHeader
        title={title}
        titleStyle="on-page"
        back={<BackButton />}
        settings={
          <Button
            icon={Settings}
            label={t('settings.open')}
            onClick={() => settingsWindow.onOpenChange(true)}
            aria-haspopup="dialog"
          />
        }
        edit={
          editable || editsContent(account)
            ? {
                editing: false,
                onEdit: () =>
                  void navigate({
                    to: '/courses/$courseId/edit',
                    params: { courseId },
                    replace: true,
                  }),
                onDone: () => undefined,
              }
            : undefined
        }
      />
      <div className="-mt-6 flex min-w-0 flex-col gap-8">
        <CourseOverview
          cover={<CourseBanner fill={paint.fill} ink={paint.ink} />}
          title={
            <p
              aria-hidden
              className="text-3xl/[1.15] font-semibold tracking-title text-balance wrap-break-word hyphens-long-words large-text:text-[10.5vw]/[1.15] lg:text-[2.25rem]/[1.15]"
            >
              {title}
            </p>
          }
          summary={localText(course.summary, locale) || undefined}
          facts={[
            t('course.lessonCount', { count: course.lessons.length }),
            ...(course.stage ? [t(`common:stage.${course.stage}`)] : []),
            ...(course.songs.length > 0
              ? [t('course.songCount', { count: course.songs.length })]
              : []),
            ...(course.weeks ? [t('course.weekCount', { count: course.weeks })] : []),
          ]}
          progress={progress}
          action={<CourseAction course={course} editable={editable} />}
        />
        {course.lessons.length > 0 ? <CourseLessons course={course} next={next} /> : null}
        <GuidedSongs course={course} />
      </div>
      <CourseSettingsWindow courseId={courseId} {...settingsWindow} />
    </div>
  )
}
