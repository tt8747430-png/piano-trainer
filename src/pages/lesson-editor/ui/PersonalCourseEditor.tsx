import { ItemPicture, useCoverColours } from '@piano/ui/music'
import {
  Choice,
  Group,
  Row,
  type AddGroup,
  type ReorderableRow,
  type EditingAction,
  Sheet,
  Button,
  type WayBack,
} from '@piano/ui'
import { type LocalText, useLocale, type Locale } from '@piano/ui/lib'
import type { CoverLook } from '@piano/ui/music'
import { Link, useNavigate } from '@tanstack/react-router'
import { ChevronDown, Book } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { allJourneys, lessonById, useEditableLessons, useLessonMaking } from '@/entities/lesson'
import {
  COURSE_SUMMARY_MAX,
  ITEM_NAME_MAX,
  useCoursesRepository,
  type Course,
  type CourseEditing,
} from '@/entities/course'
import { useFixedT, localText } from '@/shared/i18n'
import { sameValue, useEditedItem, type ChangedElsewhere } from '@/shared/lib'
import { CourseParts } from './CourseParts'
import { SavedAtOnceScreen } from './SavedAtOnceScreen'
import { ShelfRow } from './ShelfRow'

const levelLessons = (locale: Locale) =>
  allJourneys().flatMap((journey) =>
    journey.chapters.flatMap((chapter) =>
      chapter.steps.flatMap((step) => {
        const lesson = step.kind === 'lesson' ? lessonById(step.lessonId) : undefined
        return lesson
          ? [
              {
                key: lesson.id,
                title: localText(lesson.title, locale),
                detail: localText(journey.title, locale),
              },
            ]
          : []
      }),
    ),
  )

interface Written {
  readonly title: LocalText
  readonly summary: LocalText
  readonly look: CoverLook
  readonly shelf: string | undefined
  readonly lessons: readonly string[]
}

const writtenOf = (course: Course, editing: CourseEditing): Written => ({
  title: course.title,
  summary: course.summary,
  look: course.look,
  shelf: course.shelf,
  lessons: editing.lessonIds(course.id),
})

function withTheirs(mine: Written, { theirs, before }: ChangedElsewhere<Written>): Written {
  const of = <K extends keyof Written>(field: K): Written[K] =>
    sameValue(mine[field], before[field]) ? theirs[field] : mine[field]
  const removed = before.lessons.filter((id) => !theirs.lessons.includes(id))
  const added = theirs.lessons.filter((id) => !before.lessons.includes(id))
  return {
    title: of('title'),
    summary: of('summary'),
    look: of('look'),
    shelf: of('shelf'),
    lessons: sameValue(mine.lessons, before.lessons)
      ? theirs.lessons
      : [...new Set([...mine.lessons.filter((id) => !removed.includes(id)), ...added])],
  }
}

function CoverChoice({ course, onChange }: { course: Written; onChange: (next: Written) => void }) {
  const { t } = useTranslation(['learn', 'music'])
  const coverColours = useCoverColours()
  const value = t(`music:cover.paints.${course.look.paint}`)
  return (
    <Sheet
      title={t('learn:personal.cover')}
      laptop="popover"
      width="w-auto"
      align="end"
      button={
        <Button
          tone="ghost"
          className="h-auto min-h-11 max-w-full gap-3 px-2"
          label={t('learn:personal.coverIs', { cover: value })}
        >
          <ItemPicture picture={{ kind: 'pages', paint: course.look.paint }} size="row" />
          <span className="truncate">{value}</span>
          <ChevronDown aria-hidden className="size-4 shrink-0 text-muted-foreground" />
        </Button>
      }
    >
      <Choice
        {...coverColours}
        value={course.look.paint}
        onChange={(paint) => onChange({ ...course, look: { ...course.look, paint } })}
      />
    </Sheet>
  )
}

export function PersonalCourseEditor({
  course,
  editing,
  back,
  edit,
}: {
  course: Course
  editing: CourseEditing
  back: WayBack
  edit?: EditingAction | undefined
}) {
  const { t } = useTranslation('learn')
  const locale = useLocale()
  const words = useFixedT(locale, 'learn')
  const navigate = useNavigate()
  const personal = useEditableLessons()
  const making = useLessonMaking()
  const courses = useCoursesRepository()
  const [value, setValue] = useState(() => writtenOf(course, editing))
  const saving = useEditedItem<Written>({
    stored: () => {
      const now = courses.item(course.id)
      return now && writtenOf(now, editing)
    },
    subscribe: courses.subscribe,
    write: (mine, elsewhere) => {
      const next = elsewhere ? withTheirs(mine, elsewhere) : mine
      editing.setLook(course.id, next.look)
      if (next.shelf !== undefined) editing.setShelf(course.id, next.shelf)
      editing.save(course.id, next)
      if (elsewhere) setValue(next)
    },
    reopen: setValue,
  })
  const change = (next: Written) => {
    setValue(next)
    saving.save(next)
  }
  const personalById = new Map(personal.map((lesson) => [lesson.id, lesson]))
  const level = levelLessons(locale)
  const levelOf = new Map(level.map((each) => [each.key, each.detail]))
  const rows = value.lessons.flatMap((id): ReorderableRow[] => {
    const yours = personalById.get(id)
    if (yours)
      return [
        {
          key: id,
          title: localText(yours.title, locale),
          detail: t('personal.yourLesson'),
          link: <Link to="/lessons/$lessonId/edit" params={{ lessonId: id }} />,
        },
      ]
    const app = lessonById(id)
    return app
      ? [
          {
            key: id,
            title: localText(app.title, locale),
            detail: levelOf.get(id),
            link: (
              <Link
                to="/lessons/$lessonId"
                params={{ lessonId: id }}
                search={{ course: course.id }}
              />
            ),
          },
        ]
      : []
  })
  const seen = new Set(rows.map((row) => row.key))
  const withUnseen = (order: readonly string[]) =>
    value.lessons.reduce((ids, id, at) => (seen.has(id) ? ids : ids.toSpliced(at, 0, id)), order)
  const groups: AddGroup[] = [
    {
      title: t('personal.lessons'),
      icon: Book,
      items: personal
        .filter((lesson) => !value.lessons.includes(lesson.id))
        .map((lesson) => ({ key: lesson.id, title: localText(lesson.title, locale) })),
    },
    {
      title: t('personal.appLessons'),
      icon: Book,
      typed: true,
      items: level.filter((each) => !value.lessons.includes(each.key)),
    },
  ]
  const create = async (name: string) => {
    const id = making?.create(name)
    if (!id) return false
    change({ ...value, lessons: [...value.lessons, id] })
    saving.flush()
    await navigate({
      to: '/lessons/$lessonId/edit',
      params: { lessonId: id },
      search: { course: course.id },
    })
    return true
  }
  return (
    <SavedAtOnceScreen
      title={localText(course.title, locale)}
      back={back}
      edit={edit}
      flush={saving.flush}
    >
      <div className="mx-auto w-full max-w-3xl lg:mt-4">
        <CourseParts
          locale={locale}
          title={value.title}
          summary={value.summary}
          onTitle={(title) => change({ ...value, title })}
          onSummary={(summary) => change({ ...value, summary })}
          summaryPlaceholder={words('personal.line')}
          longest={{ title: ITEM_NAME_MAX, summary: COURSE_SUMMARY_MAX }}
          rows={rows}
          found={{
            groups,
            onPick: (id) => change({ ...value, lessons: [...value.lessons, id] }),
          }}
          onAddLesson={create}
          onOrder={(order) => change({ ...value, lessons: withUnseen(order) })}
        >
          <Group label={t('edit.doc.properties')}>
            <Row
              as="static"
              title={t('personal.cover')}
              control={<CoverChoice course={value} onChange={change} />}
            />
            <ShelfRow shelf={value.shelf} onChange={(shelf) => change({ ...value, shelf })} />
          </Group>
        </CourseParts>
      </div>
    </SavedAtOnceScreen>
  )
}
