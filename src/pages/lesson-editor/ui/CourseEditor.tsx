import { Link, useNavigate } from '@tanstack/react-router'
import { Undo2 } from 'lucide-react'
import { useRef, useState, type ReactElement, use, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { COURSE_WEEKS, SHELVES, type Course, type CourseRecord } from '@/entities/course'
import type { OwnCourse } from '@/entities/own-lessons'
import { hasAbout } from '@/entities/lesson'
import { STAGES } from '@/entities/step'
import { useAddLesson, useCourseDraft } from '@/features/edit-original'
import { i18n, localeReady, localText, useLocale, type Locale } from '@/shared/i18n'
import { Dropdown, type EditAction } from '@/shared/ui'
import { AboutDocument } from '@/widgets/lesson-document'
import { DocText, DraftScreen, Properties, PropertyRow } from '@/widgets/content-editor'
import { CourseParts } from './CourseParts'
import { OwnCourseEditor } from './OwnCourseEditor'

function CourseDocument({
  course,
  initial,
  locale,
  onChange,
  onAdd,
}: {
  course: Course
  initial: CourseRecord
  locale: Locale
  onChange: (record: CourseRecord) => void
  onAdd: (name: string, record: CourseRecord) => Promise<boolean>
}) {
  const { t } = useTranslation(['learn', 'common'])
  use(localeReady(locale))
  const words = i18n.getFixedT(locale, 'learn')
  const [record, setRecord] = useState(initial)
  const latest = useRef(initial)
  const change = (next: CourseRecord) => {
    latest.current = next
    setRecord(next)
    onChange(next)
  }
  const ids = record.lessons ?? course.lessons.map((lesson) => lesson.id)
  const lessons = new Map(course.lessons.map((lesson) => [lesson.id, lesson]))
  const titleOf = (id: string) => {
    const lesson = lessons.get(id)
    return lesson ? localText(lesson.title, locale) : id
  }
  return (
    <CourseParts
      locale={locale}
      title={record.title}
      summary={record.summary}
      onTitle={(title) => change({ ...record, title })}
      onSummary={(summary) => change({ ...record, summary })}
      summaryPlaceholder={words('edit.doc.courseSummary')}
      rows={ids.map((id) => ({
        key: id,
        title: titleOf(id),
        detail: lessons.has(id) ? undefined : t('learn:edit.order.unpublished'),
        link: (
          <Link
            to="/courses/$courseId/$lessonId/edit"
            params={{ courseId: course.id, lessonId: id }}
          />
        ),
      }))}
      found={[
        {
          title: t('learn:edit.order.addBack'),
          icon: Undo2,
          items: course.lessons
            .filter((lesson) => !ids.includes(lesson.id))
            .map((lesson) => ({ key: lesson.id, title: localText(lesson.title, locale) })),
        },
      ]}
      onPick={(id) => change({ ...record, lessons: [...ids, id] })}
      onCreate={(name) => onAdd(name, { ...record, lessons: ids })}
      onOrder={(order) => change({ ...record, lessons: order })}
    >
      <Properties label={t('learn:edit.doc.properties')}>
        <PropertyRow name={t('learn:edit.course.line')}>
          <DocText
            label={t('learn:edit.course.line')}
            value={record.line ?? course.line}
            locale={locale}
            placeholder={words('edit.course.linePlaceholder')}
            onChange={(line) => change({ ...record, line })}
          />
        </PropertyRow>
        <PropertyRow name={t('learn:edit.course.shelf')}>
          <Dropdown
            bare
            className="max-w-full"
            label={t('learn:edit.course.shelf')}
            value={record.shelf ?? course.shelf}
            options={SHELVES.map((value) => ({ value, label: t(`learn:shelves.${value}`) }))}
            onChange={(shelf) => change({ ...record, shelf })}
          />
        </PropertyRow>
        <PropertyRow name={t('learn:edit.course.stage')}>
          <Dropdown
            bare
            className="max-w-full"
            label={t('learn:edit.course.stage')}
            value={record.stage ?? course.stage}
            options={STAGES.map((value) => ({ value, label: t(`common:stage.${value}`) }))}
            onChange={(stage) => change({ ...record, stage })}
          />
        </PropertyRow>
        <PropertyRow name={t('learn:edit.course.weeks')}>
          <Dropdown
            bare
            className="max-w-full"
            label={t('learn:edit.course.weeks')}
            value={record.weeks ?? course.weeks}
            options={COURSE_WEEKS.map((value) => ({
              value,
              label: t('learn:course.weekCount', { count: value }),
            }))}
            onChange={(weeks) => change({ ...record, weeks })}
          />
        </PropertyRow>
      </Properties>
      <section aria-labelledby="course-about" className="flex flex-col gap-2">
        <h2 id="course-about" className="font-sans text-xl font-bold">
          {t('learn:course.about')}
        </h2>
        <AboutDocument
          initial={record.about ?? []}
          locale={locale}
          label={t('learn:course.about')}
          onChange={(about) => {
            const { about: was, ...rest } = latest.current
            const next = hasAbout(about) ? about : undefined
            if (JSON.stringify(next) === JSON.stringify(was)) return
            change(next ? { ...rest, about: next } : rest)
          }}
        />
      </section>
    </CourseParts>
  )
}

type CourseSource =
  | { readonly kind: 'draft'; readonly course: Course }
  | { readonly kind: 'own'; readonly course: OwnCourse }

interface EditorProps {
  back: ReactNode
  toCourse: ReactElement
  edit?: EditAction | undefined
}

export function CourseEditor({ source, ...props }: EditorProps & { source: CourseSource }) {
  return source.kind === 'own' ? (
    <OwnCourseEditor {...props} course={source.course} />
  ) : (
    <DraftCourseEditor {...props} course={source.course} />
  )
}

function DraftCourseEditor({ course, back, toCourse, edit }: EditorProps & { course: Course }) {
  const { t } = useTranslation('learn')
  const locale = useLocale()
  const draft = useCourseDraft(course)
  const addLesson = useAddLesson(course.id)
  const navigate = useNavigate()
  const written = useRef<{ opened: number; record: CourseRecord } | null>(null)
  const title = localText(
    draft.load.state === 'ready' ? draft.load.value.title : course.title,
    locale,
  )
  const save = (record: CourseRecord) => {
    written.current = { opened: draft.opened, record }
    draft.save(record)
  }
  const add = async (name: string, record: CourseRecord) => {
    const ids = record.lessons ?? []
    const made = await addLesson(name, ids)
    if (!made.ok) return false
    save({ ...record, lessons: [...ids, made.value] })
    await draft.flush()
    await navigate({
      to: '/courses/$courseId/$lessonId/edit',
      params: { courseId: course.id, lessonId: made.value },
    })
    return true
  }
  return (
    <DraftScreen
      draft={draft}
      heading={title}
      edit={edit}
      title={title}
      back={back}
      backTo={{ link: toCourse, label: t('edit.course.back') }}
      editorsOnly={t('edit.course.editorsOnly')}
      unreadable={t('edit.course.unreadable')}
      oneTap
    >
      {(initial) => (
        <CourseDocument
          key={locale}
          course={course}
          locale={locale}
          initial={written.current?.opened === draft.opened ? written.current.record : initial}
          onChange={save}
          onAdd={add}
        />
      )}
    </DraftScreen>
  )
}
