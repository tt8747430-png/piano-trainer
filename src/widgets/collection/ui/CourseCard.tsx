import { Link } from '@tanstack/react-router'
import { Check, Library } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { type Course } from '@/entities/course'
import { selectLearned, useProgress } from '@/entities/progress'
import { localText } from '@/shared/i18n'
import { cn, useLocale } from '@piano/ui/lib'
import { Badge, PAINT, Row } from '@piano/ui'
import { courseProgress, isComplete } from '@/features/progress'
import { useCourseLine } from './use-course-line'

export function CourseCard({ course, current }: { course: Course; current: boolean }) {
  const { t } = useTranslation('learn')
  const locale = useLocale()
  const learned = useProgress(selectLearned)
  const complete = isComplete(courseProgress(course, learned))
  const paint = PAINT[course.look.paint]
  const line = useCourseLine(course)
  return (
    <Row
      as="link"
      size="place"
      title={localText(course.title, locale)}
      detail={line || undefined}
      lead={
        <span
          className={cn(
            'grid size-11 shrink-0 place-items-center rounded-control text-foreground',
            paint.fill,
            !complete && 'large-text:hidden',
          )}
        >
          {complete ? (
            <>
              <Check aria-hidden className="size-5 text-tint-green-text" strokeWidth={2.6} />
              <span className="sr-only">{t('course.done')}</span>
            </>
          ) : (
            <Library aria-hidden className="size-5" />
          )}
        </span>
      }
      trailing={current ? <Badge tone="next" /> : null}
      render={<Link to="/courses/$courseId" params={{ courseId: course.id }} />}
    />
  )
}
