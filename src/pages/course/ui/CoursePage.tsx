import { Settings } from 'lucide-react'
import { LAPTOP, useLocale, useMediaQuery } from '@piano/ui/lib'
import { Link, useNavigate, useParams } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { courseStepIds, useCourse, useCourseEditing, type Course } from '@/entities/course'
import { PieceLink, pieceById } from '@/entities/piece'
import { selectLearned, selectRead, useProgress } from '@/entities/progress'
import { stepOf } from '@/entities/step'
import { useSettingsWindow } from '@/shared/lib'
import { localText } from '@/shared/i18n'
import { editsContent, useAccount } from '@/shared/lib/account'
import { ScreenHeader, Button, PlayButton } from '@piano/ui'
import {
  CourseAbout,
  CourseStanding,
  CoursePicture,
  CourseLessonLink,
  CourseLessons,
  LessonsFrame,
  GuidedSongs,
} from '@/widgets/collection'
import { courseProgress, isBegun, openCourseStep } from '@/features/progress'
import { CourseSettingsWindow } from './CourseSettingsWindow'

function CourseAction({ course, editable }: { course: Course; editable: boolean }) {
  const { t } = useTranslation('learn')
  const locale = useLocale()
  const laptop = useMediaQuery(LAPTOP)
  const learned = useProgress(selectLearned)
  const read = useProgress(selectRead)
  const progress = courseProgress(course, learned)
  const open = openCourseStep(course, learned, read)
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
        wide={!laptop}
      >
        {t('edit.order.addLesson')}
      </Button>
    ) : null
  const word = !open ? 'review' : progress.done === 0 && !isBegun(read, open) ? 'start' : 'continue'
  const title = lesson ? localText(lesson.title, locale) : (pieceById(piece ?? '')?.title ?? '')
  return (
    <PlayButton
      render={
        lesson ? (
          <CourseLessonLink course={course} lessonId={lesson.id} />
        ) : (
          <PieceLink entry={pieceById(piece ?? '') ?? { id: piece ?? '', kind: 'song' }} />
        )
      }
      {...(laptop ? { className: 'button-wraps' } : { wide: true })}
    >
      {t(`journey.${word}`, { title })}
    </PlayButton>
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
  const read = useProgress(selectRead)
  const progress = courseProgress(course, learned)
  const next = openCourseStep(course, learned, read)
  const title = localText(course.title, locale)
  return (
    <div className="flex flex-col pb-8">
      <ScreenHeader
        title={title}
        titleStyle="on-page"
        back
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
      <LessonsFrame
        cover={
          <CoursePicture
            course={course}
            size="wide"
            className="aspect-auto h-33 rounded-card py-4"
          />
        }
        about={
          <CourseAbout
            title={title}
            summary={localText(course.summary, locale)}
            facts={[
              t('course.lessonCount', { count: course.lessons.length }),
              ...(course.stage ? [t(`common:stage.${course.stage}`)] : []),
              ...(course.songs.length > 0
                ? [t('course.songCount', { count: course.songs.length })]
                : []),
              ...(course.weeks ? [t('course.weekCount', { count: course.weeks })] : []),
            ]}
          />
        }
        progress={
          <CourseStanding
            progress={progress}
            action={<CourseAction course={course} editable={editable} />}
          />
        }
      >
        <div className="grid gap-6 *:min-w-0 lg:auto-cols-fr lg:grid-flow-col lg:items-start">
          {course.lessons.length > 0 ? <CourseLessons course={course} next={next} /> : null}
          <GuidedSongs course={course} />
        </div>
      </LessonsFrame>
      <CourseSettingsWindow courseId={courseId} {...settingsWindow} />
    </div>
  )
}
