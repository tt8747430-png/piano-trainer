import { Link } from '@tanstack/react-router'
import { Check, Book } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useEditableCourses } from '@/entities/course'
import { useEditableLessons, writtenLesson } from '@/entities/lesson'
import { selectLearned, useProgress, isLearned } from '@/entities/progress'
import { lessonStepId } from '@/entities/step'
import { localText } from '@/shared/i18n'
import { cn, useLocale } from '@piano/ui/lib'
import { useFold } from '@/features/preferences'
import { Group, PAINT, Row } from '@piano/ui'

function ItemTile({ learned }: { learned: boolean }) {
  return (
    <span aria-hidden className="grid size-11 shrink-0 place-items-center">
      <span
        className={cn(
          'grid size-10 place-items-center rounded-control [&_svg]:size-5',
          learned
            ? cn(PAINT.grass.full, PAINT.grass.onFull)
            : 'bg-card text-foreground ring-1 ring-border ring-inset',
        )}
      >
        {learned ? <Check strokeWidth={2.6} /> : <Book />}
      </span>
    </span>
  )
}

export function YourLessons() {
  const { t } = useTranslation('learn')
  const locale = useLocale()
  const fold = useFold('learn.personal')
  const lessons = useEditableLessons()
  const courses = useEditableCourses()
  const learned = useProgress(selectLearned)
  const inCourses = new Set(courses.flatMap((course) => course.lessons.map((lesson) => lesson.id)))
  const loose = lessons.filter((lesson) => !inCourses.has(lesson.id))
  if (loose.length === 0) return null
  return (
    <Group
      level="section"
      surface="columns"
      list
      title={t('personal.lessons')}
      fold={fold}
      className="min-w-0"
    >
      {loose.map((lesson) => (
        <li key={lesson.id}>
          <Row
            as="link"
            size="place"
            lead={<ItemTile learned={isLearned(learned, lessonStepId(lesson.id))} />}
            title={localText(lesson.title, locale)}
            detail={t('personal.sectionCount', { count: writtenLesson(lesson).sections.length })}
            render={<Link to="/lessons/$lessonId" params={{ lessonId: lesson.id }} />}
          />
        </li>
      ))}
    </Group>
  )
}
