import { useCoverColours } from '@piano/ui/music'
import { useLocale } from '@piano/ui/lib'
import type { CoverLook } from '@piano/ui/music'
import { Choice, Dialog, Field, Picker } from '@piano/ui'
import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import {
  DEFAULT_COURSE_LOOK,
  courseShelves,
  courseTemplates,
  ITEM_NAME_MAX,
  useCourseMaking,
  useCoursesRepository,
  useEditableCourses,
} from '@/entities/course'
import { useLessonMaking } from '@/entities/lesson'
import { localText } from '@/shared/i18n'

export type LearnItemKind = 'lesson' | 'course'
const NO_COURSE = 'none'
const EMPTY = 'empty'

export function NewLearnItemSheet({
  kind,
  onClose,
}: {
  kind: LearnItemKind | null
  onClose: () => void
}) {
  const { t } = useTranslation(['learn', 'common'])
  const coverColours = useCoverColours()
  const navigate = useNavigate()
  const lessonMaking = useLessonMaking()
  const courseMaking = useCourseMaking()
  const coursesRepository = useCoursesRepository()
  const locale = useLocale()
  const courses = useEditableCourses()
  const [name, setName] = useState('')
  const [into, setInto] = useState<string>(NO_COURSE)
  const [look, setLook] = useState<CoverLook>(DEFAULT_COURSE_LOOK)
  const [from, setFrom] = useState<string>(EMPTY)
  const shelves = courseShelves()
  const [shelf, setShelf] = useState<string | null>(null)
  const shelfKey = shelf ?? shelves[0]?.key
  const templates = courseTemplates()
  const template = templates.find((each) => each.id === from)
  const givenBy = (each: typeof template) => ({
    name: each ? localText(each.title, locale) : '',
    look: each?.look ?? DEFAULT_COURSE_LOOK,
  })
  const startFrom = (id: string) => {
    const was = givenBy(template)
    const next = givenBy(templates.find((each) => each.id === id))
    setFrom(id)
    if (name.trim() === was.name) setName(next.name)
    if (look.paint === was.look.paint) setLook(next.look)
    setFailed(false)
  }
  const [failed, setFailed] = useState(false)
  const close = (next: boolean) => {
    if (next) return
    onClose()
    setName('')
    setInto(NO_COURSE)
    setLook(DEFAULT_COURSE_LOOK)
    setFrom(EMPTY)
    setShelf(null)
    setFailed(false)
  }
  const create = () => {
    if (kind === 'lesson') {
      const created = lessonMaking?.create(name)
      if (!created) return setFailed(true)
      const course = courses.find((each) => each.id === into)
      if (course) coursesRepository.editing(course.id)?.holdLesson(course.id, created, true)
      close(false)
      void navigate({
        to: '/lessons/$lessonId/edit',
        params: { lessonId: created },
        search: course ? { course: course.id } : {},
      })
      return
    }
    if (shelfKey === undefined) return setFailed(true)
    const created = template
      ? courseMaking?.createFrom(template, name, look, shelfKey)
      : courseMaking?.create(name, look, shelfKey)
    if (!created) return setFailed(true)
    close(false)
    void navigate({ to: '/courses/$courseId/edit', params: { courseId: created } })
  }
  return (
    <Dialog
      open={kind !== null}
      onOpenChange={close}
      title={kind === 'course' ? t('personal.newCourse') : t('personal.newLesson')}
      submit={{
        label: t('personal.create'),
        onSubmit: create,
        reason: name.trim() === '' ? t('common:notYet.name') : undefined,
        error: failed ? t('common:item.nameFailed', { max: ITEM_NAME_MAX }) : null,
      }}
    >
      <Field
        holds="name"
        label={t('common:item.name')}
        value={name}
        maxLength={ITEM_NAME_MAX}
        onChange={setName}
      />
      {kind === 'lesson' && courses.length > 0 ? (
        <Field label={t('personal.inCourse')}>
          <Choice<string>
            look="chips"
            label={t('personal.inCourse')}
            value={into}
            options={[
              { value: NO_COURSE, label: t('personal.noCourse') },
              ...courses.map((course) => ({
                value: course.id,
                label: localText(course.title, locale),
              })),
            ]}
            onChange={setInto}
          />
        </Field>
      ) : null}
      {kind === 'course' ? (
        <Field label={t('personal.startFrom')}>
          <Choice<string>
            look="chips"
            label={t('personal.startFrom')}
            value={from}
            options={[
              { value: EMPTY, label: t('personal.emptyCourse') },
              ...templates.map((each) => ({
                value: each.id,
                label: localText(each.title, locale),
              })),
            ]}
            onChange={startFrom}
          />
        </Field>
      ) : null}
      {kind === 'course' && shelfKey !== undefined ? (
        <Field label={t('personal.shelf')}>
          <Picker<string>
            look="bare"
            label={t('personal.shelf')}
            value={shelfKey}
            options={shelves.map((each) => ({
              value: each.key,
              label: localText(each.name, locale),
            }))}
            onChange={setShelf}
          />
        </Field>
      ) : null}
      {kind === 'course' ? (
        <Field label={t('personal.cover')}>
          <Choice
            {...coverColours}
            value={look.paint}
            onChange={(paint) => setLook({ ...look, paint })}
          />
        </Field>
      ) : null}
    </Dialog>
  )
}
