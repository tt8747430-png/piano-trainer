import { LessonPath, LessonRow, LessonPathStep } from '@piano/ui'
import { useLocale } from '@piano/ui/lib'
import { Link } from '@tanstack/react-router'
import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import { courseLessonStep, type Course } from '@/entities/course'
import { lessonPlace, writtenLesson } from '@/entities/lesson'
import { selectLearned, selectRead, useProgress, isLearned } from '@/entities/progress'
import type { StepId } from '@/entities/step'
import { localText } from '@/shared/i18n'
import { lessonShare } from '@/features/progress'
import { afterWorthSaying } from '../model/after'

export function CourseLessons({ course, next }: { course: Course; next: StepId | undefined }) {
  const { t } = useTranslation('learn')
  const locale = useLocale()
  const id = useId()
  const learned = useProgress(selectLearned)
  const read = useProgress(selectRead)
  const levelOf = (lessonId: string) => {
    const place = lessonPlace(lessonId)
    return place ? localText(place.journey.title, locale) : null
  }
  const numberOf = (lessonId: string) =>
    course.lessons.findIndex((each) => each.id === lessonId) + 1
  return (
    <section aria-labelledby={id} className="flex flex-col gap-2">
      <h2 id={id} className="font-sans text-xl leading-natural font-semibold">
        {t('course.lessons')}
      </h2>
      <LessonPath across={4}>
        {course.lessons.map((lesson, i) => {
          const step = courseLessonStep(course, lesson.id)
          const done = isLearned(learned, step)
          const current = step === next
          const share = lessonShare(writtenLesson(lesson).sections.length, read[step], done)
          const after = afterWorthSaying(
            (lesson.after ?? []).map(numberOf).filter((n) => n > 0),
            i + 1,
          )
          return (
            <LessonPathStep
              key={lesson.id}
              reached={done || current}
              passed={done}
              first={i === 0}
              last={i === course.lessons.length - 1}
            >
              <LessonRow
                render={<CourseLessonLink course={course} lessonId={lesson.id} />}
                done={done}
                share={share}
                current={current}
                title={localText(lesson.title, locale)}
                detail={
                  [
                    t('lessonNumber', { n: i + 1 }),
                    course.lessonsAre === 'gathered' ? levelOf(lesson.id) : null,
                    after.length > 0 ? t('after', { lessons: after.map(String) }) : null,
                  ]
                    .filter(Boolean)
                    .join(' · ') || undefined
                }
              />
            </LessonPathStep>
          )
        })}
      </LessonPath>
    </section>
  )
}

export function CourseLessonLink({
  course,
  lessonId,
  ...props
}: {
  course: Pick<Course, 'id' | 'lessonsAre'>
  lessonId: string
}) {
  return course.lessonsAre === 'contained' ? (
    <Link to="/courses/$courseId/$lessonId" params={{ courseId: course.id, lessonId }} {...props} />
  ) : (
    <Link to="/lessons/$lessonId" params={{ lessonId }} search={{ course: course.id }} {...props} />
  )
}
