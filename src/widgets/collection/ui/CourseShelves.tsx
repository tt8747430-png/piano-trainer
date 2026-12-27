import { useLocale } from '@piano/ui/lib'
import { useId, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { coursesAbout, useShelvedCourses, type Course, type CourseShelf } from '@/entities/course'
import { localText } from '@/shared/i18n'
import { hasAbout, type About } from '@/entities/lesson'
import { selectLearned, useProgress } from '@/entities/progress'
import { InfoTip } from '@piano/ui'
import { continueStep } from '@/features/progress'
import { CourseCard } from './CourseCard'

function ShelfSection({
  shelf,
  courses,
  current,
}: {
  shelf: CourseShelf
  courses: readonly Course[]
  current: string | undefined
}) {
  const locale = useLocale()
  const id = useId()
  return (
    <section aria-labelledby={id} className="flex flex-col gap-2 lg:gap-3">
      <h2
        id={id}
        className="px-4 font-sans text-sm leading-natural font-semibold text-muted-foreground lg:px-0"
      >
        {localText(shelf.name, locale)}
      </h2>
      <ul className="flex flex-col rows-hairline overflow-hidden card lg:grid lg:grid-cols-[repeat(auto-fill,minmax(max(15rem,calc((100%-2rem)/3)),1fr))] lg:gap-4 lg:overflow-visible lg:rounded-none lg:ring-0 lg:bg-transparent lg:[&>li]:after:hidden">
        {courses.map((course) => (
          <li key={course.id}>
            <CourseCard course={course} current={course.id === current} />
          </li>
        ))}
      </ul>
    </section>
  )
}

export function CourseShelves() {
  const learned = useProgress(selectLearned)
  const next = continueStep(learned)
  const current = next && 'course' in next ? next.course.id : undefined
  const shelved = useShelvedCourses()
  return (
    <div className="flex w-full flex-col gap-4 lg:gap-10">
      {shelved.map(({ shelf, courses }) => (
        <ShelfSection key={shelf.key} shelf={shelf} courses={courses} current={current} />
      ))}
    </div>
  )
}

export function CoursesAbout({
  aboutView,
}: {
  aboutView: (about: About, label: string) => ReactNode
}) {
  const { t } = useTranslation('learn')
  const locale = useLocale()
  const about = coursesAbout()
  const shelved = useShelvedCourses()
  return (
    <InfoTip name={t('courses')} bar>
      <div className="flex flex-col gap-3">
        {hasAbout(about) ? aboutView(about, t('coursesAbout')) : <p>{t('coursesLine')}</p>}
        <ul aria-label={t('shelvesLabel')} className="flex flex-col rows-hairline">
          {shelved.map(({ shelf, courses }) => (
            <li key={shelf.key} className="flex min-h-9 items-center justify-between gap-3">
              <span>{localText(shelf.name, locale)}</span>
              <span className="text-muted-foreground">
                {t('courseCount', { count: courses.length })}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </InfoTip>
  )
}
