import type { Lesson } from '@/entities/lesson'
import { Link } from '@tanstack/react-router'
import { Check, ChevronRight, Copy, Library, SearchX, Trash2 } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  courseLessonStep,
  useCoursesRepository,
  useEditableCourses,
  type Course,
} from '@/entities/course'
import { useEditableLessons, useLessonsRepository } from '@/entities/lesson'
import { selectLearned, useProgress, isLearned } from '@/entities/progress'
import { lessonStepId } from '@/entities/step'
import { useDeleteItems } from '../model/delete-items'
import { localText, useLocale } from '@/shared/i18n'
import { cn, flipped, matchesQuery } from '@/shared/lib'
import {
  BackButton,
  CheckMark,
  Choice,
  LessonIcon,
  MoreMenu,
  NewDial,
  PAINT,
  Said,
  say,
  sayUndo,
  ScreenHeader,
  SearchField,
  SelectAct,
  SelectDock,
  SortMenu,
} from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'
import { NewLearnItemSheet, type LearnItemKind } from './NewLearnItemSheet'
import { useNewLearnItemActions } from './use-new-learn-item-actions'
import { useItemRowActions } from './use-item-row-actions'
import type {
  PersonalLibraryView,
  PersonalLibraryShown,
  PersonalLibrarySort,
} from '../model/learn-view'

type Pick = `${'lesson' | 'course'}:${string}`

function Row({
  picking,
  picked,
  onPick,
  name,
  indent,
  link,
  columns,
  more,
  fold,
}: {
  picking: boolean
  picked: boolean
  onPick: () => void
  name: string
  indent: ReactNode
  link: ReactNode
  columns: readonly [string, string]
  more: ReactNode
  fold?: boolean
}) {
  return (
    <div
      className={cn(
        'relative flex min-h-18 items-center py-1.5 pe-1 lg:px-0',
        fold ? 'gap-0 lg:min-h-19 lg:gap-4' : 'gap-3 ps-1 lg:gap-4',
      )}
    >
      {picking ? (
        <button
          type="button"
          role="checkbox"
          aria-checked={picked}
          aria-label={name}
          onClick={onPick}
          className="absolute inset-0 z-1 focus-visible:-outline-offset-3"
        />
      ) : null}
      <div
        className={cn(
          'flex min-w-0 flex-1 items-center lg:flex-[2.4]',
          fold ? 'gap-0 lg:gap-2' : 'gap-3',
        )}
      >
        {picking ? <CheckMark checked={picked} className="mx-2.5" /> : null}
        {indent}
        {link}
      </div>
      <span className="hidden min-w-0 flex-1 text-sm text-muted-foreground tabular-nums lg:block">
        {columns[0]}
      </span>
      <span className="hidden min-w-0 flex-[1.2] text-sm text-muted-foreground tabular-nums lg:block">
        {columns[1]}
      </span>
      <span className={cn('w-11 shrink-0 justify-end', picking ? 'hidden lg:flex' : 'flex')}>
        {picking ? null : more}
      </span>
    </div>
  )
}

function LessonTile({ done }: { done: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        'grid size-11 shrink-0 place-items-center rounded-pill',
        done ? 'bg-paint-grass text-on-paint-grass' : 'bg-card ring-1 ring-border ring-inset',
      )}
    >
      {done ? <Check className="size-5" strokeWidth={2.6} /> : <LessonIcon className="size-5" />}
    </span>
  )
}

function LessonItem({
  lesson,
  nested,
  picking,
  picked,
  onPick,
}: {
  lesson: Lesson
  nested: boolean
  picking: boolean
  picked: boolean
  onPick: () => void
}) {
  const { t } = useTranslation('learn')
  const locale = useLocale()
  const learned = useProgress(selectLearned)
  const step = lessonStepId(lesson.id)
  const done = isLearned(learned, step)
  const title = localText(lesson.title, locale)
  const length = t('personal.sectionCount', { count: lesson.sections.length })
  const actions = useItemRowActions({ kind: 'lesson', id: lesson.id }, title)
  return (
    <Row
      picking={picking}
      picked={picked}
      onPick={onPick}
      name={title}
      indent={
        <span aria-hidden className={cn('shrink-0', nested ? 'w-11 lg:w-14' : 'w-7 lg:w-10')} />
      }
      link={
        <Link
          to="/lessons/$lessonId"
          params={{ lessonId: lesson.id }}
          className="flex min-w-0 flex-1 items-center gap-3 rounded-card focus-visible:-outline-offset-3"
        >
          <LessonTile done={done} />
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="font-semibold text-pretty">{title}</span>
            <span className="text-sm text-muted-foreground lg:hidden">
              {`${t('kind.lesson')} · ${length}`}
            </span>
          </span>
        </Link>
      }
      columns={[length, done ? t('personal.learned') : '—']}
      more={<MoreMenu on="row" label={t('personal.more', { title })} actions={actions} />}
    />
  )
}

function CourseItem({
  course,
  lessons,
  open,
  onToggle,
  picking,
  picked,
  onPick,
}: {
  course: Course
  lessons: readonly Lesson[]
  open: boolean
  onToggle: () => void
  picking: boolean
  picked: boolean
  onPick: () => void
}) {
  const { t } = useTranslation('learn')
  const locale = useLocale()
  const learned = useProgress(selectLearned)
  const listed = course.lessons
  const done = listed.filter((lesson) =>
    isLearned(learned, courseLessonStep(course, lesson.id)),
  ).length
  const length = t('course.lessonCount', { count: listed.length })
  const facts = [
    t('personal.course'),
    length,
    ...(done > 0 ? [t('personal.learnedCount', { count: done })] : []),
  ]
  const personal = listed.filter((lesson) => lessons.some((each) => each.id === lesson.id))
  const paint = PAINT[course.look.paint].fill
  const actions = useItemRowActions(
    { kind: 'course', id: course.id },
    localText(course.title, locale),
  )
  return (
    <Row
      fold
      picking={picking}
      picked={picked}
      onPick={onPick}
      name={localText(course.title, locale)}
      indent={
        <button
          type="button"
          aria-expanded={open}
          aria-label={t('personal.showLessons')}
          title={t('personal.showLessons')}
          onClick={onToggle}
          disabled={personal.length === 0}
          className={cn(
            'grid size-11 shrink-0 place-items-center rounded-pill text-muted-foreground transition-colors duration-quick hover:duration-0 ease-out hover:bg-muted hover:text-foreground disabled:invisible',
            picking && 'ms-3 lg:ms-1',
          )}
        >
          <ChevronRight
            aria-hidden
            className={cn(
              'size-5 transition-transform duration-quick ease-out',
              open && 'rotate-90',
            )}
          />
        </button>
      }
      link={
        <Link
          to="/courses/$courseId"
          params={{ courseId: course.id }}
          className="flex min-w-0 flex-1 items-center gap-3 rounded-card focus-visible:-outline-offset-3"
        >
          <span
            aria-hidden
            className={cn('grid size-11 shrink-0 place-items-center rounded-thumb', paint)}
          >
            <Library className="size-5" />
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="font-semibold text-pretty">{localText(course.title, locale)}</span>
            <span className="text-sm text-muted-foreground lg:hidden">{facts.join(' · ')}</span>
          </span>
        </Link>
      }
      columns={[length, t('personal.learnedOf', { done, total: listed.length })]}
      more={
        <MoreMenu
          on="row"
          label={t('personal.more', { title: localText(course.title, locale) })}
          actions={actions}
        />
      }
    />
  )
}

export function PersonalLibrary({
  view,
  onView,
}: {
  view: PersonalLibraryView
  onView: (change: Partial<PersonalLibraryView>) => void
}) {
  const { t } = useTranslation(['learn', 'common'])
  const locale = useLocale()
  const lessonsRepository = useLessonsRepository()
  const coursesRepository = useCoursesRepository()
  const deleteItems = useDeleteItems()
  const lessons = useEditableLessons()
  const courses = useEditableCourses()
  const { q: query, kind, sort } = view
  const setQuery = (q: string) => onView({ q })
  const [opened, setOpened] = useState<ReadonlySet<string>>(new Set())
  const [picking, setPicking] = useState(false)
  const [picks, setPicks] = useState<ReadonlySet<Pick>>(new Set())
  const [making, setMaking] = useState<LearnItemKind | null>(null)
  const newActions = useNewLearnItemActions(setMaking)
  const searching = query.trim() !== ''
  const matches = (name: string) => matchesQuery([name], query)
  const order = <T,>(items: readonly T[], name: (item: T) => string): readonly T[] =>
    sort === 'name'
      ? items.toSorted((a, b) => name(a).localeCompare(name(b), locale))
      : items.toReversed()
  const lessonName = (lesson: Lesson) => localText(lesson.title, locale)
  const inSome = new Set(courses.flatMap((course) => course.lessons.map((lesson) => lesson.id)))
  const lessonsOf = (course: Course) =>
    course.lessons.filter((lesson) => lessons.some((each) => each.id === lesson.id))
  const shownCourses =
    kind === 'lessons'
      ? []
      : order(
          courses.filter(
            (course) =>
              matches(localText(course.title, locale)) ||
              lessonsOf(course).some((l) => matches(lessonName(l))),
          ),
          (course) => localText(course.title, locale),
        )
  const shownLessons =
    kind === 'courses'
      ? []
      : order(
          lessons.filter(
            (lesson) =>
              (kind === 'lessons' || !inSome.has(lesson.id)) && matches(lessonName(lesson)),
          ),
          lessonName,
        )
  const none = lessons.length === 0 && courses.length === 0
  const any = shownCourses.length + shownLessons.length > 0
  const selecting = picking && any
  const toggle = (id: string) => setOpened((was) => flipped(was, id))
  const pick = (key: Pick) => setPicks((was) => flipped(was, key))
  const stopPicking = () => {
    setPicking(false)
    setPicks(new Set())
  }
  const everyRow: readonly Pick[] = [
    ...shownCourses.flatMap((course): Pick[] => [
      `course:${course.id}`,
      ...lessonsOf(course).map((lesson): Pick => `lesson:${lesson.id}`),
    ]),
    ...shownLessons.map((lesson): Pick => `lesson:${lesson.id}`),
  ]
  const chosen = picks.size > 0 ? [...picks] : everyRow
  const split = (keys: readonly Pick[]) => ({
    lessonIds: lessons.filter((lesson) => keys.includes(`lesson:${lesson.id}`)).map((l) => l.id),
    courseIds: courses.filter((course) => keys.includes(`course:${course.id}`)).map((c) => c.id),
  })
  const counted = (lessonCount: number, courseCount: number) =>
    [
      lessonCount > 0 ? t('personal.lessonsCounted', { count: lessonCount }) : '',
      courseCount > 0 ? t('personal.coursesCounted', { count: courseCount }) : '',
    ]
      .filter(Boolean)
      .join(t('personal.and'))
  const duplicateChosen = () => {
    const { lessonIds, courseIds } = split(chosen)
    let lessonCount = 0
    let courseCount = 0
    for (const id of courseIds) {
      const course = courses.find((each) => each.id === id)
      if (
        course &&
        coursesRepository
          .editing(id)
          ?.duplicate(
            id,
            t('common:item.copyName', { name: localText(course.title, locale) }),
            locale,
          )
      )
        courseCount += 1
    }
    for (const id of lessonIds) {
      const lesson = lessons.find((each) => each.id === id)
      if (
        lesson &&
        lessonsRepository
          .editing(id)
          ?.duplicate(id, t('common:item.copyName', { name: lessonName(lesson) }), locale)
      )
        lessonCount += 1
    }
    stopPicking()
    if (lessonCount + courseCount === 1) say(t('common:item.duplicated'))
    else if (lessonCount + courseCount > 1)
      say(t('personal.copied', { things: counted(lessonCount, courseCount) }))
  }
  const deleteChosen = () => {
    const { lessonIds, courseIds } = split(chosen)
    const firstCourse = courses.find((course) => course.id === courseIds[0])
    const firstLesson = lessons.find((lesson) => lesson.id === lessonIds[0])
    const only = firstCourse
      ? localText(firstCourse.title, locale)
      : firstLesson
        ? lessonName(firstLesson)
        : undefined
    const deleted = deleteItems({ lessons: lessonIds, courses: courseIds })
    stopPicking()
    if (!deleted) return
    sayUndo(
      deleted.lessons + deleted.courses === 1 && only !== undefined
        ? t('common:item.deleted', { title: only })
        : t('personal.deletedMany', { things: counted(deleted.lessons, deleted.courses) }),
      deleted.undo,
    )
  }
  const title = selecting
    ? picks.size > 0
      ? t('personal.selectedCount', { count: picks.size })
      : t('personal.select')
    : t('personal.title')
  const search = (
    <SearchField
      value={query}
      onChange={setQuery}
      label={t('personal.search')}
      hint={t('personal.searchHint')}
      end={
        <SortMenu<PersonalLibrarySort>
          field
          label={t('common:library.sort')}
          sort={sort}
          sorts={[
            { value: 'recent', label: t('personal.sortRecent') },
            { value: 'name', label: t('personal.sortName') },
          ]}
          onSort={(next) => onView({ sort: next })}
        />
      }
    />
  )
  const selectWord = any ? (
    <Button
      variant="bar"
      className="shrink-0 px-4"
      onClick={() => (selecting ? stopPicking() : setPicking(true))}
    >
      {selecting ? t('common:confirm.cancel') : t('personal.select')}
    </Button>
  ) : null
  return (
    <div className="flex flex-col pb-8">
      <ScreenHeader
        title={title}
        large
        back={<BackButton />}
        tools={
          <>
            {none ? null : <div className="hidden w-105 lg:block">{search}</div>}
            {selectWord}
          </>
        }
      />
      <div className="mt-2 flex flex-col gap-3 lg:mt-6 lg:gap-4">
        {none ? null : (
          <>
            <div className="lg:hidden">{search}</div>
            <Choice<PersonalLibraryShown>
              look="chips"
              label={t('personal.show')}
              value={kind}
              options={[
                { value: 'all', label: t('personal.all') },
                { value: 'lessons', label: t('personal.lessonsOnly') },
                { value: 'courses', label: t('personal.coursesOnly') },
              ]}
              onChange={(next) => onView({ kind: next })}
            />
          </>
        )}
        {none ? (
          <Said
            icon={LessonIcon}
            title={t('personal.bareTitle')}
            description={t('personal.bareLine')}
            action={
              <Link
                to="/courses"
                className="inline-flex min-h-11 items-center px-2 font-semibold text-link"
              >
                {t('personal.browseCourses')}
              </Link>
            }
          />
        ) : !any ? (
          <Said
            quiet
            icon={SearchX}
            title={t('personal.noMatch', { query: query.trim() })}
            description={t('personal.noMatchLine')}
            action={<Button onClick={() => setQuery('')}>{t('personal.clear')}</Button>}
          />
        ) : (
          <div className="flex flex-col">
            <div className="hidden gap-4 pb-2 text-footnote/[normal] font-semibold text-muted-foreground line-b lg:flex">
              <span className="min-w-0 flex-[2.4]">
                <span className={selecting ? 'ps-41' : 'ps-27'}>{t('personal.columnName')}</span>
              </span>
              <span className="min-w-0 flex-1">{t('personal.columnLength')}</span>
              <span className="min-w-0 flex-[1.2]">{t('personal.columnProgress')}</span>
              <span className="w-11 shrink-0" />
            </div>
            <ul className="flex flex-col rows-hairline overflow-hidden card ps-2 lg:overflow-visible lg:rounded-none lg:ring-0 lg:bg-transparent lg:ps-0">
              {shownCourses.map((course) => {
                const open = (opened.has(course.id) || searching) && kind !== 'courses'
                const inside = lessonsOf(course).filter(
                  (lesson) =>
                    !searching ||
                    matches(localText(course.title, locale)) ||
                    matches(lessonName(lesson)),
                )
                return [
                  <li key={course.id}>
                    <CourseItem
                      course={course}
                      lessons={lessons}
                      open={open}
                      onToggle={() => toggle(course.id)}
                      picking={selecting}
                      picked={picks.has(`course:${course.id}`)}
                      onPick={() => pick(`course:${course.id}`)}
                    />
                  </li>,
                  ...(open
                    ? inside.map((lesson) => (
                        <li key={`${course.id}/${lesson.id}`}>
                          <LessonItem
                            lesson={lesson}
                            nested
                            picking={selecting}
                            picked={picks.has(`lesson:${lesson.id}`)}
                            onPick={() => pick(`lesson:${lesson.id}`)}
                          />
                        </li>
                      ))
                    : []),
                ]
              })}
              {shownLessons.map((lesson) => (
                <li key={lesson.id}>
                  <LessonItem
                    lesson={lesson}
                    nested={false}
                    picking={selecting}
                    picked={picks.has(`lesson:${lesson.id}`)}
                    onPick={() => pick(`lesson:${lesson.id}`)}
                  />
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      {selecting ? (
        <SelectDock label={title} className="lg:w-110">
          <SelectAct
            icon={Copy}
            label={picks.size > 0 ? t('common:item.duplicate') : t('personal.duplicateAll')}
            onClick={duplicateChosen}
          />
          <SelectAct
            icon={Trash2}
            destructive
            label={picks.size > 0 ? t('personal.delete') : t('personal.deleteAll')}
            onClick={deleteChosen}
          />
        </SelectDock>
      ) : (
        <NewDial label={t('personal.new')} actions={newActions} />
      )}
      <NewLearnItemSheet kind={making} onClose={() => setMaking(null)} />
    </div>
  )
}
