import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useShelvedCourses, type Course } from '@/entities/course'
import { selectLearned, useProgress } from '@/entities/progress'
import { localText } from '@/shared/i18n'
import { cn, unbroken, useLocale } from '@piano/ui/lib'
import { useFold } from '@/features/preferences'
import { Group, PAINT, Badge, Shelf, ShelfItem } from '@piano/ui'
import { courseProgress, isComplete, useContinueStep } from '@/features/progress'
import { coursesInFront } from '../model/courses-in-front'
import { CoursePicture } from './CoursePicture'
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
    const progress = courseProgress(course, learned)
    const { done, total } = progress
    if (isComplete(progress)) return t('coverDone')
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
  const { t } = useTranslation('learn')
  return (
    <Link
      to="/courses/$courseId"
      params={{ courseId: course.id }}
      aria-current={current ? 'step' : undefined}
      className="group/cover flex w-42 large-text:w-[80vw] shrink-0 snap-start flex-col gap-2 lg:w-full"
    >
      <span
        className={cn(
          'flex h-52 lg:h-46 flex-col gap-2 overflow-hidden rounded-card px-3 py-3 lg:px-4 text-ink picture-edge transition-colors duration-quick ease-out hover:duration-0 large-text:h-auto large-text:min-h-46',
          paint.full,
          'reacts group-hover/cover:reacts-hover',
        )}
      >
        <span className="flex min-h-6 items-center gap-2">
          {current ? <Badge tone="sky">{t('upNext')}</Badge> : null}
          <span className="truncate text-xs font-semibold">{state}</span>
        </span>
        <CoursePicture
          course={course}
          size="wide"
          className="aspect-auto h-14 rounded-none ring-0"
        />
        <span className="mt-auto text-lg/tight font-semibold text-balance wrap-break-word">
          {unbroken(localText(course.title, locale))}
        </span>
      </span>
      <span className="line-clamp-2 text-sm/tight text-pretty text-muted-foreground">
        {unbroken(line)}
      </span>
    </Link>
  )
}

export function CourseCovers() {
  const { t } = useTranslation('learn')
  const fold = useFold('learn.courses')
  const learned = useProgress(selectLearned)
  const stateOf = useCoverState()
  const next = useContinueStep()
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
        <Shelf laptop="fit">
          {shown.map((course, index) => (
            <ShelfItem key={course.id} className={FILLS_ONE_ROW[index] ?? ''}>
              <CourseCover
                course={course}
                current={course.id === current && !isComplete(courseProgress(course, learned))}
                state={stateOf(course, learned)}
              />
            </ShelfItem>
          ))}
        </Shelf>
      </div>
    </Group>
  )
}
