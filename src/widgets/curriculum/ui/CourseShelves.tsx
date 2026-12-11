import { lazy, Suspense, useId } from 'react'
import { useTranslation } from 'react-i18next'
import { coursesAbout, coursesOn, SHELVES, type Shelf } from '@/entities/course'
import { hasAbout } from '@/entities/lesson'
import { selectLearned, useProgress } from '@/entities/progress'
import { InfoTip } from '@/shared/ui'
import { continueStep } from '../model/continue-step'
import { CourseCard } from './CourseCard'

const AboutView = lazy(() =>
  import('@/widgets/lesson-view').then((module) => ({ default: module.AboutView })),
)

function ShelfSection({ shelf, current }: { shelf: Shelf; current: string | undefined }) {
  const { t } = useTranslation('learn')
  const id = useId()
  const courses = coursesOn(shelf)
  return (
    <section aria-labelledby={id} className="flex flex-col gap-2 lg:gap-3">
      <h2
        id={id}
        className="px-4 font-sans text-sm leading-[normal] font-semibold text-muted-foreground lg:px-0"
      >
        {t(`shelves.${shelf}`)}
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
  return (
    <div className="flex w-full flex-col gap-4 lg:gap-10">
      {SHELVES.map((shelf) => (
        <ShelfSection key={shelf} shelf={shelf} current={current} />
      ))}
    </div>
  )
}

export function CoursesAbout() {
  const { t } = useTranslation('learn')
  const about = coursesAbout()
  return (
    <InfoTip name={t('courses')} bar>
      <div className="flex flex-col gap-3">
        {hasAbout(about) ? (
          <Suspense fallback={null}>
            <AboutView about={about} label={t('coursesAbout')} />
          </Suspense>
        ) : (
          <p>{t('coursesLine')}</p>
        )}
        <ul aria-label={t('shelvesLabel')} className="flex flex-col rows-hairline">
          {SHELVES.map((shelf) => (
            <li key={shelf} className="flex min-h-9 items-center justify-between gap-3">
              <span>{t(`shelves.${shelf}`)}</span>
              <span className="text-muted-foreground">
                {t('courseCount', { count: coursesOn(shelf).length })}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </InfoTip>
  )
}
