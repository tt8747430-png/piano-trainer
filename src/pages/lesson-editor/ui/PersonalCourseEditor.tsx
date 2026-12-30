import { ItemPicture, useCoverColours } from '@piano/ui/music'
import {
  Choice,
  Group,
  Row,
  ScreenHeader,
  type AddGroup,
  type ReorderableRow,
  type EditAction,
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
import type { Course, CourseEditing } from '@/entities/course'
import { useFixedT, localText } from '@/shared/i18n'
import { useRestingSave } from '@/shared/lib'
import { CourseParts } from './CourseParts'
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
  edit?: EditAction | undefined
}) {
  const { t } = useTranslation('learn')
  const locale = useLocale()
  const words = useFixedT(locale, 'learn')
  const navigate = useNavigate()
  const personal = useEditableLessons()
  const making = useLessonMaking()
  const [value, setValue] = useState<Written>({
    title: course.title,
    summary: course.summary,
    look: course.look,
    shelf: course.shelf,
    lessons: editing.lessonIds(course.id),
  })
  const saving = useRestingSave((next: Written) => {
    editing.setLook(course.id, next.look)
    if (next.shelf !== undefined) editing.setShelf(course.id, next.shelf)
    return editing.save(course.id, next)
  })
  const change = (next: Written) => {
    setValue(next)
    saving.save(next)
  }
  const personalById = new Map(personal.map((lesson) => [lesson.id, lesson]))
  const level = levelLessons(locale)
  const levelOf = new Map(level.map((each) => [each.key, each]))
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
    const app = levelOf.get(id)
    return app
      ? [
          {
            key: id,
            title: app.title,
            detail: app.detail,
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
    const next = { ...value, lessons: [...value.lessons, id] }
    setValue(next)
    saving.save(next)
    saving.flush()
    await navigate({
      to: '/lessons/$lessonId/edit',
      params: { lessonId: id },
      search: { course: course.id },
    })
    return true
  }
  const done: EditAction = {
    editing: true,
    onEdit: () => undefined,
    onDone: () => {
      saving.flush()
      edit?.onDone()
    },
  }
  return (
    <div className="flex w-full flex-col gap-4 pb-8">
      <ScreenHeader
        title={localText(course.title, locale)}
        back={back}
        titleStyle="on-page"
        edit={done}
      />
      <div className="mx-auto w-full max-w-3xl">
        <CourseParts
          locale={locale}
          title={value.title}
          summary={value.summary}
          onTitle={(title) => change({ ...value, title })}
          onSummary={(summary) => change({ ...value, summary })}
          summaryPlaceholder={words('personal.line')}
          rows={rows}
          found={{
            groups,
            onPick: (id) => change({ ...value, lessons: [...value.lessons, id] }),
          }}
          onAddLesson={create}
          onOrder={(order) => change({ ...value, lessons: order })}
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
    </div>
  )
}
