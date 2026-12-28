import { Link } from '@tanstack/react-router'
import { Check, Book } from 'lucide-react'
import { useRender } from '@base-ui/react/use-render'
import type { ReactElement, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useEditableCourses } from '@/entities/course'
import { useEditableLessons, writtenLesson } from '@/entities/lesson'
import { selectLearned, useProgress, isLearned } from '@/entities/progress'
import { lessonStepId } from '@/entities/step'
import { localText } from '@/shared/i18n'
import { cn, useLocale } from '@piano/ui/lib'
import { useFold } from '@/features/preferences'
import { Group, OpensPageChevron, PAINT } from '@piano/ui'

function ItemTile({ learned }: { learned: boolean }) {
  return (
    <span aria-hidden className="grid size-11 shrink-0 place-items-center">
      <span
        className={cn(
          'grid size-10 place-items-center rounded-control [&_svg]:size-5',
          learned
            ? cn(PAINT.grass.fill, PAINT.grass.ink)
            : 'bg-card text-foreground ring-1 ring-border ring-inset',
        )}
      >
        {learned ? <Check strokeWidth={2.6} /> : <Book />}
      </span>
    </span>
  )
}

function ItemLink({ link, children }: { link: ReactElement; children: ReactNode }) {
  return useRender({
    render: link,
    props: {
      className:
        'group flex min-h-20 items-center gap-3 px-3 py-2 transition-colors duration-quick hover:duration-0 ease-out hover:bg-muted focus-visible:-outline-offset-3 lg:card lg:min-h-21 lg:py-2.5',
      children,
    },
  })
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
      surface="bare"
      title={t('personal.lessons')}
      fold={fold}
      className="min-w-0"
    >
      <ul className="flex flex-col rows-hairline overflow-hidden card lg:grid lg:grid-cols-[repeat(auto-fit,minmax(15rem,1fr))] lg:gap-4 lg:overflow-visible lg:rounded-none lg:ring-0 lg:bg-transparent lg:[&>li]:after:hidden">
        {loose.map((lesson) => (
          <li key={lesson.id}>
            <ItemLink link={<Link to="/lessons/$lessonId" params={{ lessonId: lesson.id }} />}>
              <ItemTile learned={isLearned(learned, lessonStepId(lesson.id))} />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="font-semibold text-pretty">{localText(lesson.title, locale)}</span>
                <span className="text-sm text-muted-foreground">
                  {t('personal.sectionCount', { count: writtenLesson(lesson).sections.length })}
                </span>
              </span>
              <span className="lg:hidden">
                <OpensPageChevron />
              </span>
            </ItemLink>
          </li>
        ))}
      </ul>
    </Group>
  )
}
