import { Link } from '@tanstack/react-router'
import { Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { type Course } from '@/entities/course'
import { selectLearned, useProgress } from '@/entities/progress'
import { localText } from '@/shared/i18n'
import { useLocale } from '@piano/ui/lib'
import { Badge, IconTile, Row } from '@piano/ui'
import { courseProgress, isComplete } from '@/features/progress'
import { CourseMark } from './CourseMark'
import { useCourseLine } from './use-course-line'

export function CourseCard({ course, current }: { course: Course; current: boolean }) {
  const { t } = useTranslation('learn')
  const locale = useLocale()
  const learned = useProgress(selectLearned)
  const complete = isComplete(courseProgress(course, learned))
  const line = useCourseLine(course)
  return (
    <Row
      as="link"
      size="place"
      title={localText(course.title, locale)}
      detail={line || undefined}
      lead={
        complete ? (
          <>
            <IconTile icon={Check} paint="grass" size="large" />
            <span className="sr-only">{t('course.done')}</span>
          </>
        ) : (
          <CourseMark course={course} size="row" />
        )
      }
      trailing={current ? <Badge tone="sky">{t('upNext')}</Badge> : null}
      render={<Link to="/courses/$courseId" params={{ courseId: course.id }} />}
    />
  )
}
