import { type LocalText, useLocale, type Locale } from '@piano/ui/lib'
import type { CoverLook } from '@piano/ui/music'
import {
  PanelPopover,
  type AddGroup,
  type DocRow,
  type EditAction,
  Properties,
  PropertyRow,
} from '@piano/ui'
import { Link, useNavigate } from '@tanstack/react-router'
import { ChevronDown, Book } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { allJourneys, lessonById, useEditableLessons, useLessonMaking } from '@/entities/lesson'
import { CoverTile } from '@/entities/library'
import type { Course, CourseEditing } from '@/entities/course'
import { LookFields } from '@/features/manage-items'
import { useFixedT, localText } from '@/shared/i18n'
import { useRestingSave } from '@/shared/lib'
import { Button } from '@piano/ui/primitives/button'
import { LocalScreen } from '@/widgets/document'
import { CourseParts } from './CourseParts'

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
  readonly lessons: readonly string[]
}

function CoverChoice({ course, onChange }: { course: Written; onChange: (next: Written) => void }) {
  const { t } = useTranslation(['learn', 'songs'])
  const value = t(`songs:playlist.paints.${course.look.paint}`)
  const [open, setOpen] = useState(false)
  return (
    <PanelPopover
      title={t('learn:personal.cover')}
      open={open}
      onOpenChange={setOpen}
      align="end"
      className="w-auto"
      trigger={
        <Button
          variant="ghost"
          className="h-auto min-h-11 max-w-full gap-3 px-2"
          aria-label={t('learn:personal.coverIs', { cover: value })}
        >
          <CoverTile look={course.look} />
          <span className="truncate">{value}</span>
          <ChevronDown aria-hidden className="size-4 shrink-0 text-muted-foreground" />
        </Button>
      }
    >
      <LookFields
        pictures={false}
        paintLabel={false}
        covers
        look={course.look}
        onChange={(look) => onChange({ ...course, look })}
      />
    </PanelPopover>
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
  back: ReactNode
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
    lessons: editing.lessonIds(course.id),
  })
  const saving = useRestingSave((next: Written) => {
    editing.setLook(course.id, next.look)
    return editing.save(course.id, next)
  })
  const change = (next: Written) => {
    setValue(next)
    saving.save(next)
  }
  const personalById = new Map(personal.map((lesson) => [lesson.id, lesson]))
  const level = levelLessons(locale)
  const levelOf = new Map(level.map((each) => [each.key, each]))
  const rows = value.lessons.flatMap((id): DocRow[] => {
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
  const found: AddGroup[] = [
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
    <LocalScreen heading={localText(course.title, locale)} back={back} edit={done}>
      <CourseParts
        locale={locale}
        title={value.title}
        summary={value.summary}
        onTitle={(title) => change({ ...value, title })}
        onSummary={(summary) => change({ ...value, summary })}
        summaryPlaceholder={words('personal.line')}
        rows={rows}
        found={found}
        onPick={(id) => change({ ...value, lessons: [...value.lessons, id] })}
        onCreate={create}
        onOrder={(order) => change({ ...value, lessons: order })}
      >
        <Properties label={t('edit.doc.properties')}>
          <PropertyRow name={t('personal.cover')}>
            <CoverChoice course={value} onChange={change} />
          </PropertyRow>
        </Properties>
      </CourseParts>
    </LocalScreen>
  )
}
