import { useLocale, type Locale } from '@piano/ui/lib'
import { Link, notFound, useNavigate } from '@tanstack/react-router'
import { Undo2 } from 'lucide-react'
import { type ReactElement, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  blankCourse,
  COURSE_WEEKS,
  courseShelves,
  publishedLessonsOf,
  useCourse,
  useCourseEditing,
  useCoursesRepository,
  type Course,
  type CourseRecord,
} from '@/entities/course'

import { hasAbout } from '@/entities/lesson'
import { STAGES } from '@/entities/step'
import { useAddLesson, useCourseDraft, useUnpublishedLessons } from '@/features/edit-score'
import { useFixedT, localText } from '@/shared/i18n'
import { useStillOpen } from '@/shared/lib'
import {
  Picker,
  type EditingAction,
  Group,
  Field,
  Row,
  useUntilLeft,
  type WayBack,
} from '@piano/ui'
import { RichTextEditor, DraftScreen } from '@/widgets/document'
import { CourseParts } from './CourseParts'
import { PersonalCourseEditor } from './PersonalCourseEditor'
import { ShelfRow } from './ShelfRow'

const firstShelf = () => {
  const [shelf] = courseShelves()
  if (!shelf) throw new Error('There is no course shelf to put a new course on')
  return shelf
}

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
  onAdd: (name: string, ids: readonly string[], now: () => CourseRecord) => Promise<string | null>
}) {
  const { t } = useTranslation(['learn', 'common'])
  const words = useFixedT(locale, 'learn')
  const [record, setRecord] = useState(initial)
  const latest = useRef(initial)
  const change = (next: CourseRecord) => {
    latest.current = next
    setRecord(next)
    onChange(next)
  }
  const untilLeft = useUntilLeft()
  const ids = record.lessons ?? course.lessons.map((lesson) => lesson.id)
  const lessons = new Map(publishedLessonsOf(course.id).map((lesson) => [lesson.id, lesson]))
  const unpublished = useUnpublishedLessons(locale, course.id)
  const titleOf = (id: string) => {
    const lesson = lessons.get(id)
    return lesson ? localText(lesson.title, locale) : unpublished.nameOf(id)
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
      found={{
        groups: [
          {
            title: t('learn:edit.order.addBack'),
            icon: Undo2,
            items: [...new Set([...lessons.keys(), ...unpublished.ids])]
              .filter((id) => !ids.includes(id))
              .map((id) => ({ key: id, title: titleOf(id) })),
          },
        ],
        onPick: (id) => change({ ...record, lessons: [...ids, id] }),
      }}
      onAddLesson={(name) => onAdd(name, ids, () => latest.current)}
      onOrder={(order) => change({ ...record, lessons: order })}
      undoUntil={untilLeft}
    >
      <Group label={t('learn:edit.doc.properties')}>
        <Row as="static" title={t('learn:edit.course.line')}>
          <Field
            bare="text"
            label={t('learn:edit.course.line')}
            placeholder={words('edit.course.linePlaceholder')}
            lang={locale}
            value={(record.line ?? course.line)[locale]}
            onChange={(typed) =>
              change({ ...record, line: { ...(record.line ?? course.line), [locale]: typed } })
            }
          />
        </Row>
        <ShelfRow
          shelf={record.shelf ?? course.shelf}
          onChange={(shelf) => change({ ...record, shelf })}
        />
        <Row
          as="static"
          title={t('learn:edit.course.stage')}
          control={
            <Picker
              look="quiet"
              className="max-w-full"
              label={t('learn:edit.course.stage')}
              value={record.stage ?? course.stage ?? STAGES[0]}
              options={STAGES.map((value) => ({ value, label: t(`common:stage.${value}`) }))}
              onChange={(stage) => change({ ...record, stage })}
            />
          }
        />
        <Row
          as="static"
          title={t('learn:edit.course.weeks')}
          control={
            <Picker
              look="quiet"
              className="max-w-full"
              label={t('learn:edit.course.weeks')}
              value={record.weeks ?? course.weeks ?? 1}
              options={COURSE_WEEKS.map((value) => ({
                value,
                label: t('learn:course.weekCount', { count: value }),
              }))}
              onChange={(weeks) => change({ ...record, weeks })}
            />
          }
        />
      </Group>
      <Group level="section" surface="bare" title={t('learn:course.about')}>
        <RichTextEditor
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
      </Group>
    </CourseParts>
  )
}

interface EditorProps {
  back: WayBack
  edit?: EditingAction | undefined
}

export function CourseEditor({
  courseId,
  toCourse,
  ...props
}: EditorProps & { courseId: string; toCourse: ReactElement }) {
  const course = useCourse(courseId)
  const editing = useCourseEditing(courseId)
  if (useCoursesRepository().missing(courseId)) throw notFound()
  return course && editing ? (
    <PersonalCourseEditor {...props} course={course} editing={editing} />
  ) : (
    <CatalogCourseEditor
      {...props}
      toCourse={toCourse}
      course={course ?? blankCourse(courseId, firstShelf())}
    />
  )
}

function CatalogCourseEditor({
  course,
  back,
  toCourse,
  edit,
}: EditorProps & { course: Course; toCourse: ReactElement }) {
  const { t } = useTranslation(['learn', 'common'])
  const locale = useLocale()
  const draft = useCourseDraft(course)
  const addLesson = useAddLesson(locale, course.id)
  const navigate = useNavigate()
  const stillOpen = useStillOpen()
  const title = localText((draft.value ?? course).title, locale)
  const add = async (name: string, ids: readonly string[], now: () => CourseRecord) => {
    const created = await addLesson(name, [...ids, ...course.lessons.map((lesson) => lesson.id)])
    if (!created.ok)
      return created.reason === 'offline' ? t('common:actOffline') : t('edit.order.addFailed')
    const record = now()
    draft.save({ ...record, lessons: [...(record.lessons ?? ids), created.value] })
    await draft.flush()
    if (stillOpen())
      await navigate({
        to: '/courses/$courseId/$lessonId/edit',
        params: { courseId: course.id, lessonId: created.value },
      })
    return null
  }
  return (
    <DraftScreen
      draft={draft}
      heading={title}
      edit={edit}
      back={back}
      backTo={{ link: toCourse, label: t('edit.course.back') }}
      editorsOnly={t('edit.course.editorsOnly')}
      unreadable={t('edit.course.unreadable')}
    >
      {(initial) => (
        <CourseDocument
          key={locale}
          course={course}
          locale={locale}
          initial={initial}
          onChange={draft.save}
          onAdd={add}
        />
      )}
    </DraftScreen>
  )
}
