import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { FolderLook } from '@/entities/library'
import {
  DEFAULT_COURSE_LOOK,
  courseTemplates,
  ITEM_NAME_MAX,
  useCourseMaking,
  useCoursesRepository,
  useEditableCourses,
} from '@/entities/course'
import { useLessonMaking } from '@/entities/lesson'
import { LookFields } from '@/features/manage-items'
import { localText, useLocale } from '@/shared/i18n'
import { Choice, NewSheet, SheetPart } from '@/shared/ui'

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
  const navigate = useNavigate()
  const lessonMaking = useLessonMaking()
  const courseMaking = useCourseMaking()
  const coursesRepository = useCoursesRepository()
  const locale = useLocale()
  const courses = useEditableCourses()
  const [name, setName] = useState('')
  const [into, setInto] = useState<string>(NO_COURSE)
  const [look, setLook] = useState<FolderLook>(DEFAULT_COURSE_LOOK)
  const [from, setFrom] = useState<string>(EMPTY)
  const templates = courseTemplates()
  const template = templates.find((each) => each.id === from)
  const startFrom = (id: string) => {
    const next = templates.find((each) => each.id === id)
    setFrom(id)
    setName(next ? localText(next.title, locale) : '')
    setLook(next ? next.look : DEFAULT_COURSE_LOOK)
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
    setFailed(false)
  }
  const create = () => {
    if (kind === 'lesson') {
      const created = lessonMaking?.create(name)
      if (!created) return setFailed(true)
      const course = courses.find((each) => each.id === into)
      if (course)
        coursesRepository.editing(course.id)?.save(course.id, {
          lessons: [...course.lessons.map((lesson) => lesson.id), created],
        })
      close(false)
      void navigate({ to: '/lessons/$lessonId/edit', params: { lessonId: created } })
      return
    }
    const created = template
      ? courseMaking?.createFrom(template, name, look)
      : courseMaking?.create(name, look)
    if (!created) return setFailed(true)
    close(false)
    void navigate({ to: '/courses/$courseId/edit', params: { courseId: created } })
  }
  return (
    <NewSheet
      open={kind !== null}
      onOpenChange={close}
      title={kind === 'course' ? t('personal.newCourse') : t('personal.newLesson')}
      nameLabel={t('edit.order.name')}
      name={name}
      onName={setName}
      maxLength={ITEM_NAME_MAX}
      createLabel={kind === 'lesson' ? t('personal.createLesson') : t('personal.createCourse')}
      failed={failed ? t('common:item.nameFailed', { max: ITEM_NAME_MAX }) : null}
      onCreate={create}
    >
      {kind === 'lesson' && courses.length > 0 ? (
        <SheetPart title={t('personal.inCourse')}>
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
            scroll
          />
        </SheetPart>
      ) : null}
      {kind === 'course' ? (
        <SheetPart title={t('personal.startFrom')}>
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
        </SheetPart>
      ) : null}
      {kind === 'course' ? (
        <SheetPart title={t('personal.cover')}>
          <LookFields look={look} onChange={setLook} pictures={false} paintLabel={false} covers />
        </SheetPart>
      ) : null}
    </NewSheet>
  )
}
