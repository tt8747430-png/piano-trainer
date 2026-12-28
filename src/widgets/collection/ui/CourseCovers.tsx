import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useShelvedCourses, type Course } from '@/entities/course'
import { selectLearned, useProgress } from '@/entities/progress'
import { localText } from '@/shared/i18n'
import { cn, useLocale } from '@piano/ui/lib'
import { useFold } from '@/features/preferences'
import { Group, PAINT, Badge } from '@piano/ui'
import { OpeningNotes } from '@piano/ui/music'
import { continueStep, courseProgress } from '@/features/progress'
import { coursesInFront } from '../model/courses-in-front'
import { useCourseOpening } from '../model/course-openings'
import { useCourseLine } from './use-course-line'

const FILLS_ONE_ROW = [
  'flex',
  'flex',
  'flex',
  'flex lg:@max-[47rem]:hidden',
  'flex lg:@max-[59rem]:hidden',
] as const

function useCoverState() {
  const { t } = useTranslation('learn')
  return (course: Course, learned: Parameters<typeof courseProgress>[1]) => {
    const { done, total } = courseProgress(course, learned)
    if (total > 0 && done === total) return t('coverDone')
    if (done > 0) return t('journey.of', { learned: done, total })
    return t('course.lessonCount', { count: total })
  }
}

function CourseCover({
  course,
  current,
  state,
}: {
  course: Course
  current: boolean
  state: string
}) {
  const locale = useLocale()
  const paint = PAINT[course.look.paint]
  const line = useCourseLine(course)
  const opening = useCourseOpening(course.id)
  return (
    <Link
      to="/courses/$courseId"
      params={{ courseId: course.id }}
      aria-current={current ? 'step' : undefined}
      className="group/cover flex w-42 large-text:w-[80vw] shrink-0 snap-start flex-col gap-2 lg:w-full"
    >
      <span
        className={cn(
          'flex h-40 flex-col gap-2 overflow-hidden rounded-card px-4 py-3 text-ink picture-edge transition-colors duration-quick ease-out hover:duration-0 large-text:h-auto large-text:min-h-40',
          paint.full,
          paint.fullPress,
        )}
      >
        <span className="flex min-h-6 items-center gap-2">
          {current ? <Badge tone="next" /> : null}
          <span className="truncate text-xs font-semibold">{state}</span>
        </span>
        <span className="h-14 shrink-0">
          <OpeningNotes opening={opening} spaces={17} />
        </span>
        <span className="mt-auto text-lg/[1.15] font-semibold text-balance wrap-break-word">
          {localText(course.title, locale)}
        </span>
      </span>
      <span className="line-clamp-2 text-sm/[1.35] text-pretty text-muted-foreground">{line}</span>
    </Link>
  )
}

export function CourseCovers() {
  const { t } = useTranslation('learn')
  const fold = useFold('learn.courses')
  const learned = useProgress(selectLearned)
  const stateOf = useCoverState()
  const next = continueStep(learned)
  const current = next && 'course' in next ? next.course.id : undefined
  const all = useShelvedCourses().flatMap((shelved) => shelved.courses)
  const shown = coursesInFront(all, current).slice(0, FILLS_ONE_ROW.length)
  return (
    <Group
      level="section"
      surface="bare"
      title={t('courses')}
      fold={fold}
      className="min-w-0"
      action={{ label: t('seeAll'), render: <Link to="/courses" /> }}
    >
      <div className="@container min-w-0">
        <ul className="-mx-gutter -my-1.5 flex snap-x snap-mandatory scroll-px-gutter gap-3 overflow-x-auto px-gutter py-1.5 scrollbar-none lg:mx-0 lg:grid lg:grid-cols-[repeat(auto-fit,minmax(11rem,1fr))] lg:gap-4 lg:overflow-visible lg:px-0">
          {shown.map((course, index) => (
            <li key={course.id} className={FILLS_ONE_ROW[index]}>
              <CourseCover
                course={course}
                current={course.id === current}
                state={stateOf(course, learned)}
              />
            </li>
          ))}
        </ul>
      </div>
    </Group>
  )
}
