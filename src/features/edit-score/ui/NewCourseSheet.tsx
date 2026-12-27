import { useLocale } from '@piano/ui/lib'
import { localText } from '@/shared/i18n'
import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { COURSE_WEEKS, courseIds, courseShelves } from '@/entities/course'
import { STAGES, type Stage } from '@/entities/step'
import { Choice, NewSheet, SheetPart, Stepper } from '@piano/ui'
import { useCreateCourse } from '../model/use-create-course'

export function NewCourseSheet({
  open,
  onOpenChange,
  shelf: onShelf,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  shelf?: string | undefined
}) {
  const { t } = useTranslation(['learn', 'common'])
  const locale = useLocale()
  const create = useCreateCourse()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const shelves = courseShelves()
  const [shelf, setShelf] = useState(onShelf ?? shelves[0]?.key ?? '')
  const [stage, setStage] = useState<Stage>('beginner')
  const [weeks, setWeeks] = useState(4)
  const [creating, setCreating] = useState(false)
  const [failed, setFailed] = useState(false)
  const make = async () => {
    setCreating(true)
    setFailed(false)
    const made = await create({ name, shelf, stage, weeks }, [...courseIds(), 'new'])
    setCreating(false)
    if (!made.ok) return setFailed(true)
    onOpenChange(false)
    await navigate({ to: '/courses/$courseId/edit', params: { courseId: made.value } })
  }
  return (
    <NewSheet
      open={open}
      onOpenChange={onOpenChange}
      title={t('learn:edit.course.new')}
      nameLabel={t('learn:edit.course.name')}
      name={name}
      onName={setName}
      createLabel={t('learn:edit.course.create')}
      creatingLabel={t('learn:edit.course.creating')}
      creating={creating}
      failed={failed ? t('learn:edit.course.createFailed') : null}
      onCreate={() => void make()}
    >
      <SheetPart title={t('learn:edit.course.shelf')}>
        <Choice
          look="chips"
          label={t('learn:edit.course.shelf')}
          value={shelf}
          options={shelves.map(({ key, name }) => ({ value: key, label: localText(name, locale) }))}
          onChange={setShelf}
        />
      </SheetPart>
      <SheetPart title={t('learn:edit.course.stage')}>
        <Choice
          look="chips"
          label={t('learn:edit.course.stage')}
          value={stage}
          options={STAGES.map((value) => ({ value, label: t(`common:stage.${value}`) }))}
          onChange={setStage}
        />
      </SheetPart>
      <SheetPart title={t('learn:edit.course.weeks')}>
        <Stepper
          label={t('learn:edit.course.weeks')}
          value={weeks}
          min={COURSE_WEEKS[0] ?? 1}
          max={COURSE_WEEKS.at(-1) ?? 24}
          format={(count) => t('learn:course.weekCount', { count })}
          decrease={t('learn:edit.course.fewerWeeks')}
          increase={t('learn:edit.course.moreWeeks')}
          onChange={setWeeks}
        />
      </SheetPart>
    </NewSheet>
  )
}
