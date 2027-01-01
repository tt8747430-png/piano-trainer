import { useCoverColours } from '@piano/ui/music'
import { useHeldWhile, useLocale } from '@piano/ui/lib'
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
  MOST_PERSONAL_ITEMS,
  useCourseMaking,
  useCoursesRepository,
  useEditableCourses,
} from '@/entities/course'
import { useLessonMaking } from '@/entities/lesson'
import { localText } from '@/shared/i18n'

export type LearnItemKind = 'lesson' | 'course'
const NO_COURSE = 'none'
const EMPTY = 'empty'

interface LearnItemDraft {
  readonly name: string
  readonly into: string
  readonly look: CoverLook
  readonly from: string
  readonly shelf: string | null
  readonly failed: boolean
}

const NEW_DRAFT: LearnItemDraft = {
  name: '',
  into: NO_COURSE,
  look: DEFAULT_COURSE_LOOK,
  from: EMPTY,
  shelf: null,
  failed: false,
}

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
  const [draft, setDraft] = useState(NEW_DRAFT)
  const change = (next: Partial<LearnItemDraft>) => setDraft((now) => ({ ...now, ...next }))
  const fail = () => change({ failed: true })
  const shownKind = useHeldWhile(kind === null, kind)
  const { name, into, look, from, shelf, failed } = useHeldWhile(kind === null, draft)
  const shelves = courseShelves()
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
    change({
      from: id,
      failed: false,
      ...(name.trim() === was.name ? { name: next.name } : {}),
      ...(look.paint === was.look.paint ? { look: next.look } : {}),
    })
  }
  const lessonsFull = shownKind === 'lesson' || courses.length < MOST_PERSONAL_ITEMS
  const close = () => {
    onClose()
    setDraft(NEW_DRAFT)
  }
  const create = () => {
    if (kind === 'lesson') {
      const created = lessonMaking?.create(name)
      if (!created) return fail()
      const course = courses.find((each) => each.id === into)
      if (course) coursesRepository.editing(course.id)?.holdLesson(course.id, created, true)
      close()
      void navigate({
        to: '/lessons/$lessonId/edit',
        params: { lessonId: created },
        search: course ? { course: course.id } : {},
      })
      return
    }
    if (shelfKey === undefined) return fail()
    const created = template
      ? courseMaking?.createFrom(template, name, look, shelfKey)
      : courseMaking?.create(name, look, shelfKey)
    if (!created) return fail()
    close()
    void navigate({ to: '/courses/$courseId/edit', params: { courseId: created } })
  }
  return (
    <Dialog
      open={kind !== null}
      onOpenChange={(open) => {
        if (!open) close()
      }}
      title={shownKind === 'course' ? t('personal.newCourse') : t('personal.newLesson')}
      submit={{
        label: t('personal.create'),
        onSubmit: create,
        reason: name.trim() === '' ? t('common:notYet.name') : undefined,
        error: failed ? t(lessonsFull ? 'personal.lessonsFull' : 'personal.coursesFull') : null,
      }}
    >
      <Field
        holds="name"
        label={t('common:item.name')}
        value={name}
        maxLength={ITEM_NAME_MAX}
        onChange={(typed) => change({ name: typed })}
      />
      {shownKind === 'lesson' && courses.length > 0 ? (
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
            onChange={(id) => change({ into: id })}
          />
        </Field>
      ) : null}
      {shownKind === 'course' ? (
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
      {shownKind === 'course' && shelfKey !== undefined ? (
        <Field label={t('personal.shelf')}>
          <Picker<string>
            look="bare"
            label={t('personal.shelf')}
            value={shelfKey}
            options={shelves.map((each) => ({
              value: each.key,
              label: localText(each.name, locale),
            }))}
            onChange={(key) => change({ shelf: key })}
          />
        </Field>
      ) : null}
      {shownKind === 'course' ? (
        <Field label={t('personal.cover')}>
          <Choice
            {...coverColours}
            value={look.paint}
            onChange={(paint) => change({ look: { ...look, paint } })}
          />
        </Field>
      ) : null}
    </Dialog>
  )
}
