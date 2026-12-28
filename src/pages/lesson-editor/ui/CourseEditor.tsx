import { useLocale, type Locale } from '@piano/ui/lib'
import { Link, notFound, useNavigate } from '@tanstack/react-router'
import { Undo2 } from 'lucide-react'
import { type ReactElement, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { COURSE_WEEKS, courseShelves, type Course, type CourseRecord } from '@/entities/course'
import { blankCourse, useCourse, useCourseEditing, useCoursesRepository } from '@/entities/course'

const firstShelf = () => {
  const [shelf] = courseShelves()
  if (!shelf) throw new Error('There is no course shelf to put a new course on')
  return shelf
}
import { hasAbout } from '@/entities/lesson'
import { STAGES } from '@/entities/step'
import { useAddLesson, useCourseDraft } from '@/features/edit-score'
import { useFixedT, localText } from '@/shared/i18n'
import { Picker, type EditAction, Group, Field, Row, type WayBack } from '@piano/ui'
import { RichTextEditor, DraftScreen } from '@/widgets/document'
import { CourseParts } from './CourseParts'
import { PersonalCourseEditor } from './PersonalCourseEditor'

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
  const words = useFixedT(locale, 'learn')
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
      found={{
        groups: [
          {
            title: t('learn:edit.order.addBack'),
            icon: Undo2,
            items: course.lessons
              .filter((lesson) => !ids.includes(lesson.id))
              .map((lesson) => ({ key: lesson.id, title: localText(lesson.title, locale) })),
          },
        ],
        onPick: (id) => change({ ...record, lessons: [...ids, id] }),
      }}
      onAddLesson={(name) => onAdd(name, { ...record, lessons: ids })}
      onOrder={(order) => change({ ...record, lessons: order })}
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
        <Row
          as="static"
          title={t('learn:edit.course.shelf')}
          control={
            <Picker
              look="quiet"
              className="max-w-full"
              label={t('learn:edit.course.shelf')}
              value={record.shelf ?? course.shelf ?? ''}
              options={courseShelves().map(({ key, name }) => ({
                value: key,
                label: localText(name, locale),
              }))}
              onChange={(shelf) => change({ ...record, shelf })}
            />
          }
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
  toCourse: ReactElement
  edit?: EditAction | undefined
}

export function CourseEditor({ courseId, ...props }: EditorProps & { courseId: string }) {
  const course = useCourse(courseId)
  const editing = useCourseEditing(courseId)
  if (useCoursesRepository().missing(courseId)) throw notFound()
  return course && editing ? (
    <PersonalCourseEditor {...props} course={course} editing={editing} />
  ) : (
    <CatalogCourseEditor {...props} course={course ?? blankCourse(courseId, firstShelf())} />
  )
}

function CatalogCourseEditor({ course, back, toCourse, edit }: EditorProps & { course: Course }) {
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
    const created = await addLesson(name, ids)
    if (!created.ok) return false
    save({ ...record, lessons: [...ids, created.value] })
    await draft.flush()
    await navigate({
      to: '/courses/$courseId/$lessonId/edit',
      params: { courseId: course.id, lessonId: created.value },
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
