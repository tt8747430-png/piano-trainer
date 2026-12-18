import { Link, useNavigate } from '@tanstack/react-router'
import { Settings } from 'lucide-react'
import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import { lessonPlace } from '@/entities/lesson'
import {
  ownCourseLessons,
  selectDeviceLessons,
  useDeviceCourses,
  type CourseLesson,
  type OwnCourse,
} from '@/entities/course'
import { selectLearned, selectRead, useProgress, isLearned } from '@/entities/progress'
import { lessonStepId } from '@/entities/step'
import { useSettingsWindow } from '@/shared/lib'
import { localText, useLocale } from '@/shared/i18n'
import { BackButton, ButtonLink, PAINT, RoundButton, ScreenHeader, PageName } from '@/shared/ui'
import {
  CourseBanner,
  CourseOverview,
  LessonLine,
  LessonRow,
  LessonStop,
} from '@/widgets/collection'
import { lessonShare } from '@/features/progress'
import { CourseSettingsWindow } from './CourseSettingsWindow'

const inCourse = (course: OwnCourse, lessonId: string) => (
  <Link to="/lessons/$lessonId" params={{ lessonId }} search={{ course: course.id }} />
)

function Lessons({
  course,
  lessons,
  next,
}: {
  course: OwnCourse
  lessons: readonly CourseLesson[]
  next: string | undefined
}) {
  const { t } = useTranslation('learn')
  const locale = useLocale()
  const id = useId()
  const learned = useProgress(selectLearned)
  const read = useProgress(selectRead)
  return (
    <section aria-labelledby={id} className="flex flex-col gap-1">
      <h2 id={id} className="font-sans text-xl font-bold">
        {t('course.lessons')}
      </h2>
      {lessons.length === 0 ? (
        <p className="px-1 text-muted-foreground">{t('own.noCourseLessons')}</p>
      ) : (
        <LessonLine across={4}>
          {lessons.map(({ lesson, own }, i) => {
            const step = lessonStepId(lesson.id)
            const done = isLearned(learned, step)
            const place = own ? undefined : lessonPlace(lesson.id)
            return (
              <LessonStop
                key={lesson.id}
                reached={done || lesson.id === next}
                passed={done}
                first={i === 0}
                last={i === lessons.length - 1}
              >
                <LessonRow
                  render={inCourse(course, lesson.id)}
                  done={done}
                  share={lessonShare(lesson.sections.length, read[step], done)}
                  current={lesson.id === next}
                  said={t('lessonNumber', { n: i + 1 })}
                  title={localText(lesson.title, locale)}
                  detail={place ? localText(place.journey.title, locale) : t('own.yourLesson')}
                />
              </LessonStop>
            )
          })}
        </LessonLine>
      )}
    </section>
  )
}

export function OwnCoursePage({ course }: { course: OwnCourse }) {
  const settingsWindow = useSettingsWindow()
  const { t } = useTranslation('learn')
  const navigate = useNavigate()
  const learned = useProgress(selectLearned)
  const lessons = ownCourseLessons(course, useDeviceCourses(selectDeviceLessons))
  const open = lessons.find(({ lesson }) => !isLearned(learned, lessonStepId(lesson.id)))
  const done = lessons.filter(({ lesson }) => isLearned(learned, lessonStepId(lesson.id)))
  const progress = { done: done.length, total: lessons.length }
  const way = open ?? lessons[0]
  const paint = PAINT[course.look.paint]
  const locale = useLocale()
  const word = !open ? 'review' : progress.done === 0 ? 'start' : 'continue'
  return (
    <div className="flex flex-col gap-8 pb-8">
      <ScreenHeader
        title={localText(course.title, locale)}
        titleOnPage
        back={<BackButton />}
        settings={
          <RoundButton
            label={t('settings.open')}
            icon={Settings}
            onClick={() => settingsWindow.onOpenChange(true)}
          />
        }
        edit={{
          editing: false,
          onEdit: () =>
            void navigate({
              to: '/courses/$courseId/edit',
              params: { courseId: course.id },
              replace: true,
            }),
          onDone: () => undefined,
        }}
      />
      <div className="-mt-6 flex min-w-0 flex-col gap-8 lg:-mt-4">
        <CourseOverview
          cover={<CourseBanner fill={paint.fill} ink={paint.ink} />}
          title={<PageName>{localText(course.title, locale)}</PageName>}
          summary={localText(course.line, locale) || undefined}
          facts={[t('own.course'), t('course.lessonCount', { count: lessons.length })]}
          progress={progress}
          action={
            way ? (
              <ButtonLink size="lg" className="w-full" render={inCourse(course, way.lesson.id)}>
                {t(`journey.${word}`, { title: localText(way.lesson.title, locale) })}
              </ButtonLink>
            ) : undefined
          }
        />
        <Lessons course={course} lessons={lessons} next={open?.lesson.id} />
      </div>
      <CourseSettingsWindow courseId={course.id} {...settingsWindow} />
    </div>
  )
}
