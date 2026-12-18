import { Link } from '@tanstack/react-router'
import { Check, Library } from 'lucide-react'
import { useRender } from '@base-ui/react/use-render'
import type { ReactElement, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { courseLessonStep, useEditableCourses } from '@/entities/course'
import { useEditableLessons } from '@/entities/lesson'
import { selectLearned, useProgress, isLearned } from '@/entities/progress'
import { lessonStepId } from '@/entities/step'
import { localText, useLocale } from '@/shared/i18n'
import { cn } from '@/shared/lib'
import { useFold } from '@/features/preferences'
import { Group, LessonIcon, OpensMark, PAINT, SeeAll } from '@/shared/ui'

const SHOWN = 3

function ItemTile({ kind }: { kind: 'course' | 'lesson' | 'learned' }) {
  return (
    <span aria-hidden className="grid size-11 shrink-0 place-items-center">
      <span
        className={cn(
          'grid place-items-center [&_svg]:size-5',
          kind === 'course'
            ? cn('size-11 rounded-thumb text-foreground', PAINT.grass.fill)
            : kind === 'learned'
              ? cn('size-10 rounded-pill', PAINT.grass.fill, PAINT.grass.ink)
              : 'size-10 rounded-pill bg-card text-foreground ring-1 ring-border ring-inset',
        )}
      >
        {kind === 'course' ? (
          <Library />
        ) : kind === 'learned' ? (
          <Check strokeWidth={2.6} />
        ) : (
          <LessonIcon />
        )}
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

export function PersonalLibraryRow() {
  const { t } = useTranslation('learn')
  const locale = useLocale()
  const fold = useFold('learn.personal')
  const lessons = useEditableLessons()
  const courses = useEditableCourses()
  const learned = useProgress(selectLearned)
  if (lessons.length + courses.length === 0) return null
  const shownCourses = courses.toReversed().slice(0, SHOWN)
  const shownLessons = lessons.toReversed().slice(0, SHOWN - shownCourses.length)
  const rows = [
    ...shownCourses.map((course) => {
      const listed = course.lessons
      const done = listed.filter((lesson) =>
        isLearned(learned, courseLessonStep(course, lesson.id)),
      ).length
      const facts = [
        t('personal.course'),
        t('course.lessonCount', { count: listed.length }),
        ...(done > 0 ? [t('personal.learnedCount', { count: done })] : []),
      ]
      return {
        key: course.id,
        link: <Link to="/courses/$courseId" params={{ courseId: course.id }} />,
        kind: 'course' as const,
        title: localText(course.title, locale),
        detail: facts.join(' · '),
      }
    }),
    ...shownLessons.map((lesson) => ({
      key: lesson.id,
      link: <Link to="/lessons/$lessonId" params={{ lessonId: lesson.id }} />,
      kind: !isLearned(learned, lessonStepId(lesson.id))
        ? ('lesson' as const)
        : ('learned' as const),
      title: localText(lesson.title, locale),
      detail: `${t('kind.lesson')} · ${t('personal.sectionCount', { count: lesson.sections.length })}`,
    })),
  ]
  return (
    <Group
      level="section"
      surface="bare"
      title={t('personal.title')}
      fold={fold}
      className="min-w-0"
      action={<SeeAll label={t('seeAll')} render={<Link to="/your-lessons" />} />}
    >
      <ul className="flex flex-col rows-hairline overflow-hidden card lg:grid lg:grid-cols-[repeat(auto-fit,minmax(15rem,1fr))] lg:gap-4 lg:overflow-visible lg:rounded-none lg:ring-0 lg:bg-transparent lg:[&>li]:after:hidden">
        {rows.map((row) => (
          <li key={row.key}>
            <ItemLink link={row.link}>
              <ItemTile kind={row.kind} />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="font-semibold text-pretty">{row.title}</span>
                <span className="text-sm text-muted-foreground">{row.detail}</span>
              </span>
              <span className="lg:hidden">
                <OpensMark />
              </span>
            </ItemLink>
          </li>
        ))}
      </ul>
    </Group>
  )
}
