import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { FolderLook } from '@/entities/library'
import {
  DEFAULT_COURSE_LOOK,
  courseTemplates,
  ITEM_NAME_MAX,
  selectDeviceCourses,
  useDeviceCourses,
  useDeviceCoursesApi,
  type LearnerCourseId,
} from '@/entities/course'
import {
  LookFields,
  createDeviceCourse,
  createDeviceCourseFrom,
  createDeviceLesson,
  saveDeviceCourse,
  setInCourse,
} from '@/features/manage-items'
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
  const { t } = useTranslation('learn')
  const navigate = useNavigate()
  const store = useDeviceCoursesApi()
  const locale = useLocale()
  const courses = useDeviceCourses(selectDeviceCourses)
  const [name, setName] = useState('')
  const [into, setInto] = useState<LearnerCourseId | typeof NO_COURSE>(NO_COURSE)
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
      const made = createDeviceLesson(store, name)
      if (!made) return setFailed(true)
      if (into !== NO_COURSE) setInCourse(store, into, made, true)
      close(false)
      void navigate({ to: '/lessons/$lessonId/edit', params: { lessonId: made } })
      return
    }
    const made = template
      ? createDeviceCourseFrom(store, template, name)
      : createDeviceCourse(store, name)
    if (!made) return setFailed(true)
    const course = store.getState().courses.find((each) => each.id === made)
    if (course) saveDeviceCourse(store, { ...course, look })
    close(false)
    void navigate({ to: '/courses/$courseId/edit', params: { courseId: made } })
  }
  return (
    <NewSheet
      open={kind !== null}
      onOpenChange={close}
      title={kind === 'course' ? t('own.newCourse') : t('own.newLesson')}
      nameLabel={t('edit.order.name')}
      name={name}
      onName={setName}
      maxLength={ITEM_NAME_MAX}
      createLabel={kind === 'lesson' ? t('own.createLesson') : t('own.createCourse')}
      failed={failed ? t('own.lessonFailed') : null}
      onCreate={create}
    >
      {kind === 'lesson' && courses.length > 0 ? (
        <SheetPart title={t('own.inCourse')}>
          <Choice<LearnerCourseId | typeof NO_COURSE>
            look="chips"
            label={t('own.inCourse')}
            value={into}
            options={[
              { value: NO_COURSE, label: t('own.noCourse') },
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
        <SheetPart title={t('own.startFrom')}>
          <Choice<string>
            look="chips"
            label={t('own.startFrom')}
            value={from}
            options={[
              { value: EMPTY, label: t('own.emptyCourse') },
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
        <SheetPart title={t('own.cover')}>
          <LookFields look={look} onChange={setLook} pictures={false} paintLabel={false} covers />
        </SheetPart>
      ) : null}
    </NewSheet>
  )
}
