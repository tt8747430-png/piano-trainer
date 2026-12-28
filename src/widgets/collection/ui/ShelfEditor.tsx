import { openingOf } from '@/features/edit-score'
import { Link } from '@tanstack/react-router'
import { Library, Plus } from 'lucide-react'
import { type ComponentType, Fragment, type ReactNode, useId, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { courseById, courseShelves, type CourseOrder } from '@/entities/course'
import { hasAbout, type About } from '@/entities/lesson'
import { PublishDraftButton, useCourseOrderDraft, NewCourseSheet } from '@/features/edit-score'
import { localText } from '@/shared/i18n'
import { cn, useLocale, type Locale } from '@piano/ui/lib'
import { PAINT, ReorderableList, type RowOrder, StatusMessage } from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'

export interface AboutEditing {
  readonly initial: About
  readonly locale: Locale
  readonly label: string
  readonly onChange: (about: About) => void
}

function withShelves(order: CourseOrder, shelves: RowOrder): CourseOrder {
  const dragged = shelves.flatMap((shelf) => shelf.rows)
  const known = new Set(dragged)
  return { ...order, courses: [...dragged, ...order.courses.filter((id) => !known.has(id))] }
}

function shelvesOf(order: CourseOrder) {
  return courseShelves().map((shelf) => ({
    shelf,
    courses: order.courses.flatMap((id) => {
      const course = courseById(id)
      return course && course.shelf === shelf.key ? [course] : []
    }),
  }))
}

function ShelvesDocument({
  initial,
  locale,
  onChange,
  onNew,
  AboutEditor,
}: {
  initial: CourseOrder
  locale: Locale
  onChange: (order: CourseOrder) => void
  onNew: (shelf: string) => void
  AboutEditor: ComponentType<AboutEditing>
}) {
  const { t } = useTranslation('learn')
  const coursesAboutId = useId()
  const [order, setOrder] = useState(initial)
  const latest = useRef(initial)
  const change = (next: CourseOrder) => {
    latest.current = next
    setOrder(next)
    onChange(next)
  }
  return (
    <>
      <section aria-labelledby={coursesAboutId} className="flex flex-col gap-2">
        <h2 id={coursesAboutId} className="px-3 font-sans text-xl font-bold">
          {t('coursesAbout')}
        </h2>
        <AboutEditor
          initial={order.about ?? []}
          locale={locale}
          label={t('coursesAbout')}
          onChange={(about) => {
            const { about: was, ...rest } = latest.current
            const next = hasAbout(about) ? about : undefined
            if (JSON.stringify(next) === JSON.stringify(was)) return
            change(next ? { ...rest, about: next } : rest)
          }}
        />
      </section>
      <ReorderableList
        fixed
        groups={shelvesOf(order).map(({ shelf, courses }) => ({
          key: shelf.key,
          region: localText(shelf.name, locale),
          label: localText(shelf.name, locale),
          empty: t('edit.courses.empty'),
          head: (
            <h2 className="mt-4 px-3 font-sans text-xl font-bold">
              {localText(shelf.name, locale)}
            </h2>
          ),
          rows: courses.map((course) => {
            const paint = PAINT[course.look.paint]
            return {
              key: course.id,
              title: localText(course.title, locale),
              detail: t('course.lessonCount', { count: course.lessons.length }),
              icon: Library,
              paint: cn(paint.fill, paint.ink),
              link: <Link to="/courses/$courseId/edit" params={{ courseId: course.id }} />,
            }
          }),
          foot: (
            <Button
              variant="ghost"
              className="self-start text-muted-foreground"
              onClick={() => onNew(shelf.key)}
            >
              <Plus data-icon="inline-start" aria-hidden />
              {t('edit.course.new')}
            </Button>
          ),
        }))}
        onChange={(shelves) => change(withShelves(latest.current, shelves))}
      />
    </>
  )
}

export function ShelfEditor({
  bar,
  AboutEditor,
}: {
  bar: (actions: ReactNode) => ReactNode
  AboutEditor: ComponentType<AboutEditing>
}) {
  const { t } = useTranslation(['learn', 'editor'])
  const locale = useLocale()
  const draft = useCourseOrderDraft()
  const [making, setMaking] = useState<string | null>(null)
  const [written, setWritten] = useState<{ opened: number; order: CourseOrder } | null>(null)
  const { load } = draft
  const save = (next: CourseOrder) => {
    setWritten({ opened: draft.opened, order: next })
    draft.save(next)
  }
  return (
    <>
      {bar(
        load.state === 'ready' ? (
          <PublishDraftButton
            draft={draft}
            unreadable={t('learn:edit.courses.editorsOnly')}
            onReset={draft.reopen}
          />
        ) : null,
      )}
      <div className="page-column mt-4 flex min-w-0 flex-col gap-2">
        {load.state !== 'ready' ? (
          <StatusMessage kind={openingOf(load)} onRetry={draft.reopen} />
        ) : (
          <Fragment key={draft.opened}>
            <ShelvesDocument
              initial={written?.opened === draft.opened ? written.order : load.value}
              locale={locale}
              onChange={save}
              onNew={setMaking}
              AboutEditor={AboutEditor}
            />
          </Fragment>
        )}
      </div>
      <NewCourseSheet
        key={making ?? 'shut'}
        open={making !== null}
        shelf={making ?? undefined}
        onOpenChange={(open) => (open ? undefined : setMaking(null))}
      />
    </>
  )
}
